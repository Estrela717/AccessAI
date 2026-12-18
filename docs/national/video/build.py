"""Edit a verified browser recording to the spoken script. No simulated UI frames.

Python >= 3.10, Pillow, imageio-ffmpeg or FFMPEG_EXE. The default font is
Microsoft YaHei installed on Windows. Fonts are never included in the package.
"""
from pathlib import Path
from PIL import Image
import hashlib
import json
import math
import os
import re
import shutil
import subprocess
import sys
import wave

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
MEDIA = ROOT / 'artifacts/national-video'
SPEECH = MEDIA / 'voice'
OUTPUT = MEDIA / 'AccessAI-national-1080p.mp4'
FONT = os.environ.get('ACCESSAI_FONT_NAME', 'Microsoft YaHei')
FONT_PATH = Path(os.environ.get('ACCESSAI_FONT', 'C:/Windows/Fonts/msyh.ttc'))
FFMPEG = os.environ.get('FFMPEG_EXE') or shutil.which('ffmpeg')
if not FFMPEG:
    import imageio_ffmpeg
    FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
RATE, TICKS = 48000, 25


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def write(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def digest(path):
    with path.open('rb') as f:
        h = hashlib.sha256()
        while chunk := f.read(1 << 20):
            h.update(chunk)
        return h.hexdigest()


def ff(*args, info=False):
    call = [FFMPEG, '-hide_banner', '-nostdin', '-nostats', '-loglevel', 'info' if info else 'error', '-y', *args]
    p = subprocess.run(call, cwd=MEDIA, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    log = p.stderr.decode('utf-8', 'replace')
    if p.returncode:
        raise RuntimeError(log[-2000:])
    return log


def normalize_sizes(source, clips):
    # CDP provides viewport-sized action frames and full-resolution display holds.
    # Uniform dimensions keep concat timestamps continuous across transitions.
    frames = {}
    small = []
    for clip in clips:
        for frame in clip['frames']:
            file = frame['file']
            path = source / file
            with Image.open(path) as im:
                assert im.size in ((1920, 970), (1536, 776)), (file, im.size)
                if im.size == (1920, 970):
                    # Chromium can briefly mirror the full-DPR backing surface
                    # into CDP while page.screenshot is being captured. These
                    # duplicates crop the bottom right. Keep the real still
                    # and the preceding action frame at their original times.
                    if frame.get('kind') != 'still':
                        continue
                    frames[file] = path.relative_to(MEDIA).as_posix()
                else:
                    small.append(path.relative_to(MEDIA).as_posix())
                    frames[file] = f'{source.name}/full/{len(small):05d}.jpg'
    folder = source / 'full'
    folder.mkdir(exist_ok=True)
    if small and len(list(folder.glob('*.jpg'))) != len(small):
        (MEDIA / 'resize.txt').write_text('ffconcat version 1.0\n' +
            ''.join(f"file '{name}'\n" for name in small), encoding='utf-8')
        ff('-f', 'concat', '-safe', '0', '-i', 'resize.txt', '-vf', 'scale=1920:970:flags=lanczos,setsar=1',
           '-threads', '4', '-q:v', '2', '-fps_mode', 'passthrough', f'{source.name}/full/%05d.jpg')
    assert len(list(folder.glob('*.jpg'))) == len(small)
    return frames


def stamp(t, kind='ass'):
    scale = 100 if kind == 'ass' else 1000
    seconds, frac = divmod(round(t * scale), scale)
    hours, secs = divmod(seconds, 3600)
    mins, secs = divmod(secs, 60)
    if kind == 'ass':
        return f'{hours}:{mins:02}:{secs:02}.{frac:02}'
    return f'{hours:02}:{mins:02}:{secs:02},{frac:03}'


def printable(text):
    for spoken, written in [('B 二', 'B2'), ('A 一', 'A1'), ('E 四', 'E4'), ('Access AI', 'AccessAI'),
                            ('一百一十厘米', '110 厘米'), ('一百厘米', '100 厘米'), ('五百六十米', '560 米'),
                            ('八百九十米', '890 米'), ('三百三十米', '330 米'), ('九十五个车站', '95 个车站'),
                            ('二十六道', '26 道'), ('十七次', '17 次'), ('二十二次', '22 次'), ('十二个问法', '12 个问法')]:
        text = text.replace(spoken, written)
    return text


def wrap(line):
    if len(line) <= 33:
        return [line]
    indices = [i for i in range(len(line) - 32, 33) if 0 < i < len(line) and line[i - 1] in '。，、？']
    pivot = min(indices, key=lambda i: abs(i - len(line) / 2)) if indices else len(line) // 2
    return [line[:pivot], line[pivot:]]


def ass_header():
    return f"""[Script Info]
Title: AccessAI
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Speech,{FONT},42,&H00FFFFFF,&H00FFFFFF,&H00172A45,&H00172A45,0,0,0,0,100,100,0,0,1,0,0,5,0,0,0,1
Style: Index,{FONT},24,&H00D9DAC0,&H00FFFFFF,&H00172A45,&H00172A45,-1,0,0,0,100,100,1,0,1,0,0,4,0,0,0,1
Style: Name,{FONT},29,&H00FFFFFF,&H00FFFFFF,&H00172A45,&H00172A45,-1,0,0,0,100,100,0,0,1,0,0,4,0,0,0,1
Style: Note,{FONT},38,&H00FFFFFF,&H00FFFFFF,&H00172A45,&H00172A45,-1,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""


def event(a, b, style, x, y, text):
    return 'Dialogue: 0,' + stamp(a) + ',' + stamp(b) + ',' + style + ',,0,0,0,,{\\pos(' + str(x) + ',' + str(y) + ')}' + text + '\n'


def annotations(points):
    # Short enlarged captions sit in the dimmed space beside open dialogs.
    # They never replace the original result or appear over an action.
    notes = [
        ('evidence-2','evidence-2','01   设施清单','YAT-AJ3','B2 有电梯记录'),
        ('evidence-3','evidence-3','02   工程公告','YAT-WORK','B2 电梯有停用公告'),
        ('evidence-4','evidence-4','03   询问站员','A1 可否替代？','由非港铁单位管理'),
        ('agent-2','agent-2','实际调用','qwen-plus','行程与设施核对'),
        ('agent-3','agent-3','工具选择','check_journey','按站序计算换乘'),
        ('agent-4','agent-4','检索结果','YAT-WORK','可查来源和核对日期'),
        ('follow-2','follow-3','连续追问','终点仍是油塘','只查闸外洗手间'),
        ('follow-4','follow-4','核对处理步骤','search_facilities','筛选区域后再排序'),
        ('transfer-2','transfer-2','比较换乘方案','compare_transfer','保留原起点和终点'),
        ('kunming-4','kunming-4','主动联系站方','0871-96596','卡片保留在本机'),
        ('vision-2','vision-2','实际调用 · 自制样图','qwen3.6-flash','告示文字与设施类别'),
        ('vision-3','vision-3','等待使用者确认','E4 疑似停用','路线仍为 560 米'),
        ('access-3','access-3','断网刷新后','本地查询','无需访问模型接口'),
    ]
    lookup = {p['id']: p for p in points}
    for start_id, end_id, label, title, text in notes:
        start = lookup[start_id]['from'] + (2.3 if start_id == 'access-3' else .44)
        end = lookup[end_id]['to'] - .16
        yield event(start, end, 'Note', 48, 349, r'{\fad(240,150)\p1\c&H432610&\alpha&H0A&}m 0 0 l 445 0 445 214 0 214')
        yield event(start, end, 'Note', 48, 349, r'{\fad(240,150)\p1\c&HD9E36C&}m 0 0 l 6 0 6 214 0 214')
        yield event(start, end, 'Note', 82, 377, r'{\fad(240,150)\fs30\c&HD9E36C&}' + label)
        yield event(start, end, 'Note', 82, 422, r'{\fad(240,150)\fs48}' + title)
        yield event(start, end, 'Note', 82, 492, r'{\fad(240,150)\fs35\c&HFDEADF&}' + text)


def pcm(voice, text):
    filename = SPEECH / (voice['id'] + '.wav')
    assert digest(filename) == voice['audioSha256'] and text == voice['text'], voice['id']
    with wave.open(str(filename), 'rb') as f:
        assert (f.getnchannels(), f.getsampwidth(), f.getframerate()) == (1, 2, RATE)
        # A streamed WAV can contain a placeholder data size in its header.
        sound = f.readframes(filename.stat().st_size // 2)
    assert len(sound) % 2 == 0 and len(sound) > RATE
    return sound


def loudness(path):
    log = ff('-i', str(path), '-vn', '-af', 'loudnorm=I=-17:TP=-1.5:LRA=8:print_format=json', '-f', 'null', '-', info=True)
    return json.loads(log[log.rfind('{'):log.rfind('}') + 1]), log


def timeline(record, source):
    sections = read(HERE / 'plan.json')['sections']
    voices = read(SPEECH / 'generation.json')
    clips = record['clips']
    assert record['ok'] and len(record['requests']) == 4
    assert [c['id'] for c in clips] == [v['id'] for v in voices['records']]
    assert voices['config'] == read(HERE / 'voice-config.json')
    files = normalize_sizes(source, clips)
    concat = ['ffconcat version 1.0']
    captions = [ass_header()]
    srt = []
    samples = bytearray()
    points = []
    clock = 0
    cid = 0
    for chapter, section in enumerate(sections, 1):
        ch_start = clock / TICKS
        for i, text in enumerate(section['sentences'], 1):
            clip = clips[cid]
            assert clip['id'] == section['id'] + '-' + str(i)
            pcm_data = pcm(voices['records'][cid], text)
            sound_sec = len(pcm_data) / (RATE * 2)
            lead = .42 if i == 1 else .23
            tail = (.83 if i == len(section['sentences']) else .40)
            if cid == len(clips) - 1:
                tail = 2
            ticks = math.ceil(max(clip['elapsed'] + .5, lead + sound_sec + tail) * TICKS)
            beg, end = clock / TICKS, (clock + ticks) / TICKS
            samples.extend(bytes(2 * round(lead * RATE)))
            samples.extend(pcm_data)
            samples.extend(bytes((clock + ticks) * (RATE // TICKS) * 2 - len(samples)))
            caption = printable(text)
            lines = wrap(caption)
            assert max(map(len, lines)) <= 33, lines
            a = beg + lead - .12
            b = min(end - .10, beg + lead + sound_sec + .38)
            captions.append(event(a, b, 'Speech', 1158, 1024, r'\N'.join(lines)))
            srt.append(f'{cid+1}\n{stamp(a,"srt")} --> {stamp(b,"srt")}\n' + '\n'.join(lines) + '\n\n')
            # Quantize **absolute** local event times, eliminating accumulated
            # rounding drift. Only pad after an action. Never shorten API waits.
            still = clip['frames'][-1]['file']
            slots = {0: still}
            if section['id'] not in ('opening', 'engineering', 'ending'):
                real = [f for f in clip['frames'] if f['file'] in files]
                slots[0] = real[0]['file']
                for f in real:
                    slots[round(f['t'] * TICKS)] = f['file']
            order = sorted(slots) + [ticks]
            for j, start in enumerate(order[:-1]):
                file = files[slots[start]]
                concat.extend([f"file '{file}'", f'duration {(order[j+1]-start)/TICKS:.4f}'])
            points.append({'id': clip['id'], 'chapter': section['title'], 'from': beg, 'to': end,
                           'speech': round(sound_sec, 3), 'interaction': clip['elapsed'], 'caption': caption,
                           'sample': round(min(b - .18, end - .34), 3)})
            clock += ticks
            cid += 1
        captions.append(event(ch_start, clock / TICKS, 'Index', 42, 1003, f'{chapter:02}  /  {len(sections)}'))
        captions.append(event(ch_start, clock / TICKS, 'Name', 42, 1042, section['title']))
    duration = clock / TICKS
    assert 300 <= duration <= 480 and len(points) == len(clips)
    captions.extend(annotations(points))
    concat.append(f"file '{file}'")
    (MEDIA / 'timeline.ffconcat').write_text('\n'.join(concat) + '\n', encoding='utf-8')
    (MEDIA / 'captions.ass').write_text(''.join(captions), encoding='utf-8-sig')
    (MEDIA / 'captions.srt').write_text(''.join(srt), encoding='utf-8-sig')
    write(MEDIA / 'timeline.json', points)
    with wave.open(str(MEDIA / 'voice.wav'), 'wb') as f:
        f.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
        f.writeframes(samples)
    return duration, points


def render(duration):
    fonts = MEDIA / 'fonts'
    fonts.mkdir(exist_ok=True)
    if FONT_PATH.exists():
        shutil.copyfile(FONT_PATH, fonts / FONT_PATH.name)
    measured, _ = loudness('voice.wav')
    gain = ('loudnorm=I=-17:TP=-1.5:LRA=8:linear=true:'
            'measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}:'
            'measured_thresh={input_thresh}:offset={target_offset}').format(**measured)
    vf = ('scale=1920:970:in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709,'
          'format=yuv420p,setsar=1,setparams=range=limited:colorspace=bt709:color_primaries=bt709:color_trc=bt709,'
          'fps=30,pad=1920:1080:0:0:color=0x102440,ass=filename=captions.ass:fontsdir=fonts')
    print('Rendering', duration, 'seconds', flush=True)
    log = ff('-f', 'concat', '-safe', '0', '-i', 'timeline.ffconcat', '-i', 'voice.wav',
             '-t', str(duration), '-map', '0:v:0', '-map', '1:a:0', '-vf', vf,
             '-af', gain, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-threads', '8',
             '-g', '120', '-colorspace', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '160k', '-ar', str(RATE), '-ac', '1',
             '-map_metadata', '-1', '-metadata', 'title=AccessAI · 无障碍出行助手',
             '-movflags', '+faststart', OUTPUT.name, info=True)
    (MEDIA / 'encoding.log').write_text(log, encoding='utf-8')
    assert 'Glyph 0x' not in log, 'Inspect missing subtitle glyphs in encoding.log'


def verify(duration, record, points):
    meter, stream = loudness(OUTPUT.name)
    match = re.search(r'Duration: (\d+):(\d+):([\d.]+)', stream)
    actual = int(match[1]) * 3600 + int(match[2]) * 60 + float(match[3])
    assert abs(actual-duration) < .10 and 300 <= actual <= 480
    assert re.search(r'Video: h264.*yuv420p.*1920x1080.*30 fps', stream)
    assert re.search(r'Audio: aac.*48000 Hz', stream)
    assert -19.5 < float(meter['input_i']) < -15 and float(meter['input_tp']) < -.2, meter
    # Decode every video and audio packet to catch truncation or invalid frames.
    log = ff('-xerror', '-i', OUTPUT.name, '-f', 'null', '-', info=True)
    count = int(re.findall(r'frame=\s*(\d+)', log)[-1])
    assert abs(count - 30 * actual) <= 2
    report = {'file': OUTPUT.name, 'sha256': digest(OUTPUT), 'bytes': OUTPUT.stat().st_size,
              'durationSec': actual, 'decodedFrames': count, 'video': '1920x1080, H.264, yuv420p, 30 fps',
              'audio': 'Mandarin, synthetic narration, AAC 48 kHz', 'integratedLUFS': float(meter['input_i']),
              'truePeakDBTP': float(meter['input_tp']), 'voice': read(HERE / 'voice-config.json')['voice'],
              'captions': len(points), 'chapters': [{'title': p['chapter'], 'startSec': p['from']}
                                                    for p in points if p['id'].endswith('-1')],
              'recordedAt': record['recordedAt'], 'browser': record['browser'], 'method': record['source'],
              'requests': record['requests'], 'provider': record['provider']}
    write(MEDIA / 'verification.json', report)
    print('Verified', count, 'frames,', report['durationSec'], 'seconds,', report['integratedLUFS'], 'LUFS', flush=True)


if __name__ == '__main__':
    source = MEDIA / (MEDIA / 'capture.txt').read_text(encoding='utf-8').strip()
    record = read(source / 'recording.json')
    if '--verify-only' in sys.argv:
        points = read(MEDIA / 'timeline.json')
        duration = points[-1]['to']
    else:
        duration, points = timeline(record, source)
        render(duration)
    verify(duration, record, points)
