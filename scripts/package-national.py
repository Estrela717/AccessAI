"""Build offline national submission files only from a clean, committed tree.

Run in a full clone with Python 3.10+ and Git. The MP4 lives outside Git.
This utility does not contact the contest, publish a site or upload files.
"""
from __future__ import annotations

import argparse
import hashlib
import io
import json
import re
import subprocess
import zipfile
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[1]
BRANCH = 'national-2026-submission'
REF = f'refs/heads/{BRANCH}'
DOC = 'docs/national/'
REPORT = DOC + 'AccessAI-national.pdf'
VIDEO = DOC + 'video/'
PACKAGE = 'AccessAI-2026'
PDF_NAME = '01_AccessAI_国赛技术报告.pdf'
MP4_NAME = '02_AccessAI_国赛演示.mp4'
SOURCE_NAME = '03_AccessAI_国赛源码.zip'
BUNDLE_NAME = 'AccessAI-national-2026.bundle'
AUX = '复核备份'
CHECKSUM = 'SHA256SUMS.txt'


def run(*args: str, stdin: bytes | None = None) -> bytes:
    return subprocess.run(
        ['git', *args], cwd=ROOT, check=True, input=stdin, stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    ).stdout


def text(*args: str) -> str:
    return run(*args).decode('utf-8').strip()


def require(condition: bool, reason: str) -> None:
    if not condition:
        raise ValueError(reason)


def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def scan_history() -> int:
    """Check all objects, including earlier versions, without printing matches."""
    ids = [line.split(b' ', 1)[0] for line in run('rev-list','--objects','HEAD').splitlines()]
    data = run('cat-file','--batch',stdin=b'\n'.join(ids)+b'\n')
    signatures = [
        rb'sk-(?:ws-)?[A-Za-z0-9_.-]{15,}', rb'gh[pousr]_[A-Za-z0-9]{27,}',
        rb'github_pat_[A-Za-z0-9_]{30,}', rb'-----BEGIN [A-Z ]*PRIVATE KEY-----',
        rb'llm-[a-z0-9]{10,}\.cn-beijing\.maas\.aliyuncs\.com',
        rb'A[K]ID[A-Za-z0-9]{28,}', rb'AKIA[A-Z0-9]{16}',
    ]
    # Match this project's optional local settings as an extra safeguard.
    env = ROOT / '.env'
    if env.is_file():
        for line in env.read_text(encoding='utf-8-sig').splitlines():
            name, _, value = line.partition('=')
            if name.strip() not in ('AI_API_KEY','AI_BASE_URL'):
                continue
            value = value.split(' #',1)[0].strip().strip('"').strip("'")
            if len(value)>=14 and 'YOUR_WORKSPACE' not in value:
                require(value.encode() not in data,'A local endpoint or key appears in Git history.')
    for pattern in signatures:
        require(re.search(pattern,data) is None,'Review possible credentials in Git before packaging.')
    return len(ids)


def safe_name(name: str) -> bool:
    p = PurePosixPath(name)
    return (not p.is_absolute() and '\\' not in name and ':' not in name
            and '..' not in p.parts and not {'.git','node_modules','artifacts','__pycache__'}.intersection(p.parts)
            and not any(s.startswith('.env') and s!='.env.example' for s in p.parts)
            and p.suffix.lower() not in {'.key','.pem','.p12','.log','.pfx','.wav','.mp4','.bundle'})


def tracked() -> dict[str,bytes]:
    files: dict[str,bytes] = {}
    blob = run('archive','--format=zip','HEAD')
    with zipfile.ZipFile(io.BytesIO(blob)) as source:
        for item in source.infolist():
            name = item.filename
            if item.is_dir():
                continue
            require(safe_name(name), 'Review unexpected tracked path ' + name)
            # Exclude the author-only hosting manifest and superseded provincial
            # deliverables. Their original versions remain in the Git bundle.
            if name.startswith('.openai/'):
                continue
            if name.startswith('docs/competition/') and name!='docs/competition/README.md':
                continue
            b = source.read(item)
            if name.endswith('.cmd'):
                b = b.replace(b'\r\n',b'\n').replace(b'\n',b'\r\n')
            files[name] = b
    for name in ['dist/index.html','dist/app-v5.js','dist/app-v5.css','dist/sw.js',
                 '.env.example','README.md','package-lock.json','package.json','server.cjs',
                 'scripts/verify-national.cjs','scripts/check-fare-zones.cjs','lib/generated/engine.cjs','data/transit.json',
                 REPORT,VIDEO+'AccessAI.srt',VIDEO+'verification.json']:
        require(name in files and files[name], 'Missing required file ' + name)
    return files


def save_zip(target: Path, entries: dict[str,bytes], prefix: str) -> None:
    with zipfile.ZipFile(target,'x',zipfile.ZIP_DEFLATED,compresslevel=7) as z:
        for name, data in sorted(entries.items()):
            z.writestr(prefix+'/'+name,data)
    with zipfile.ZipFile(target) as z:
        require(z.testzip() is None and len(z.namelist())==len(entries),'ZIP validation failed')
        for name, original in entries.items():
            require(z.read(prefix+'/'+name)==original,'Data mismatch in '+name)


def write(target: Path, data: bytes) -> None:
    with target.open('xb') as f:
        f.write(data)
    require(target.read_bytes()==data,'Copy failed: '+target.name)

def main() -> None:
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('--video',type=Path,default=ROOT/'artifacts/national-video/AccessAI-national-1080p.mp4')
    args.add_argument('--output',type=Path,default=ROOT/'artifacts/national-release')
    args.add_argument('--audit-only',action='store_true')
    opts = args.parse_args()
    require(text('branch','--show-current')==BRANCH,'Check out '+BRANCH+' first.')
    require(text('rev-parse','--is-shallow-repository')=='false','Full Git history required.')
    require(not text('status','--porcelain','--untracked-files=normal'),'The tracked project must be clean.')
    commit = text('rev-parse','HEAD')
    count = int(text('rev-list','--count',commit))
    objects = scan_history()
    files = tracked()
    recording = json.loads(files[VIDEO+'verification.json'])
    require(files[REPORT].startswith(b'%PDF-'),'Invalid PDF')
    require(300<=recording['durationSec']<=480 and '1920x1080' in recording['video'],'Review video format')
    print('Audit passed:',count,'commits,',objects,'objects,',len(files),'source files',flush=True)
    if opts.audit_only:
        return
    video = opts.video.read_bytes()
    require(sha(video)==recording['sha256'] and len(video)==recording['bytes'],'Video is not the verified recording.')
    output = opts.output.resolve()
    destination = output.with_name(output.name+'.zip')
    require(not output.exists() and not destination.exists(),'Choose a new output path. Nothing was overwritten.')
    aux = output/AUX
    aux.mkdir(parents=True)
    write(output/PDF_NAME,files[REPORT])
    write(output/MP4_NAME,video)
    write(aux/'02_AccessAI_国赛演示.srt',files[VIDEO+'AccessAI.srt'])
    save_zip(output/SOURCE_NAME,files,'AccessAI')
    bundle = aux/BUNDLE_NAME
    run('bundle','create',str(bundle),REF)
    run('bundle','verify',str(bundle))
    require(text('bundle','list-heads',str(bundle))==commit+' '+REF,'Unexpected bundle ref.')
    manifest = {
        'name':'AccessAI 无障碍出行助手','team':'Estrela717','member':'曲珈莹','group':'A','school':'云南大学',
        'branch':BRANCH, 'commit':commit, 'commits':count, 'sourceFiles':len(files),
        'sourceURL':'https://github.com/Estrela717/AccessAI/tree/'+commit,
        'report':{'file':PDF_NAME,'sha256':sha(files[REPORT])},
        'demo':{'file':MP4_NAME,'durationSec':recording['durationSec'],'sha256':recording['sha256']},
        'licenseNotice':'AccessAI/dist/THIRD-PARTY-NOTICES.txt',
    }
    write(aux/'manifest.json',(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n').encode())
    payload = {p.relative_to(output).as_posix():p.read_bytes() for p in sorted(output.rglob('*')) if p.is_file()}
    sums = ''.join(f'{sha(b)}  {n}\n' for n,b in sorted(payload.items())).encode()
    write(output/CHECKSUM,sums)
    save_zip(destination,{**payload,CHECKSUM:sums},PACKAGE)
    print('Source revision:',commit)
    print('Package SHA-256:',sha(destination.read_bytes()))
    print('Output:',destination)


if __name__=='__main__':
    main()
