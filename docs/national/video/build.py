"""Edit a verified browser recording to the spoken script. No simulated UI frames.

Python >= 3.10, Pillow, imageio-ffmpeg or FFMPEG_EXE. The default font is
Microsoft YaHei installed on Windows. Fonts are never included in the package.
"""
from array import array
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
MEDIA = ROOT / os.environ.get('ACCESSAI_VIDEO_DIR', 'artifacts/national-video')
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
    replacements = [
        ('B 二', 'B2'), ('A 一', 'A1'), ('E 四', 'E4'), ('Access AI', 'AccessAI'),
        ('一百一十厘米', '110 厘米'), ('一百厘米', '100 厘米'), ('九十厘米', '90 厘米'),
        ('十厘米', '10 厘米'), ('五百六十米', '560 米'), ('八百九十米', '890 米'),
        ('三百三十米', '330 米'), ('九十五个车站', '95 个车站'), ('九条线路', '9 条线路'),
        ('二十六道', '26 道'), ('十七次', '17 次'), ('二十二次', '22 次'),
        ('十二个问法', '12 个问法'), ('四个票务区域问题', '4 个票务区域问题'),
        ('点开依据，','点开“依据”，'), ('点开文字步骤','点开“文字步骤”'),
        ('点一下应用', '点一下“应用”'), ('点一下给站员看', '点一下“给站员看”'),
        ('切到听力辅助', '切到“听力辅助”'), ('选视力辅助', '选“视力辅助”'),
        ('助手会标明使用本地查询', '助手会标明使用“本地查询”'),
        ('我再问一句，终点有没有不必买票就能到的洗手间？', '我再问一句，“终点有没有不必买票就能到的洗手间？”'),
        ('不必买票，指的就是在闸外', '“不必买票”，指的就是在闸外')
    ]
    for spoken, written in replacements:
        text = text.replace(spoken, written)
    text = re.sub(r'([A-Z]\d)(?=[\u4e00-\u9fff])', r'\1 ', text)
    return re.sub(r'(?<=[\u4e00-\u9fff])(?=\d)', ' ', text)


# Split at the indicated punctuation marks (1-based), keeping station names,
# facilities, numbers and units together. Zero keeps a short utterance whole.
BREAKS = {
    'opening': [1, 1, 2, 0], 'preflight': [2, 1, 2, (2, 4)],
    'evidence': [1, 0, 2, 2], 'agent': [2, 0, 2, (2, 3)],
    'follow': [0, 2, 2, 2], 'transfer': [1, 1, 3, 2],
    'assist': [2, 2, 2, 2], 'kunming': [2, 2, 2, 2],
    'walk': [(1, 3), 1, 2, 2], 'vision': [2, 1, 3, 1],
    'detour': [2, 1, 2, 2], 'access': [1, 2, 0, 3],
    'engineering': [1, 1, 2, (2, 4, 5)], 'ending': [2, 0, 0]
}


def quiet_spans(pcm_data):
    # 10 ms of mono speech per block. Work on the actual take to locate pauses.
    signal = array('h', pcm_data)
    step = RATE // 100
    start = None
    for i in range(0, len(signal), step):
        block = signal[i:i + step]
        silent = max(block) < 340 and min(block) > -340
        if silent and start is None:
            start = i
        if not silent and start is not None:
            if start > 0 and i - start >= .09 * RATE:
                yield (start + i) / (2 * RATE), (i - start) / RATE
            start = None


def phrase_cues(clip_id, text, pcm_data, offset, a, b):
    name, number = clip_id.rsplit('-', 1)
    cut = BREAKS[name][int(number) - 1]
    marks = [m.end() for m in re.finditer('[，。？！、]', text)]
    indices = ([cut] if isinstance(cut, int) and cut else cut) or []
    edges = [0, *(marks[i-1] for i in indices), len(text)]
    duration = len(pcm_data) / (RATE * 2)
    pauses = list(quiet_spans(pcm_data)) if indices else []
    times = [a]
    for edge in edges[1:-1]:
        estimate = duration * edge / len(text)
        candidates = [(t, span) for t, span in pauses
                      if abs(t-estimate) < .79 and times[-1] + 1.23 < t + offset < b - 1.28]
        if candidates:
            estimate = min(candidates, key=lambda pair: abs(pair[0]-estimate) - min(pair[1], .40))[0]
        times.append(round(offset + estimate, 2))
    times.append(b)
    for i, (start, end) in enumerate(zip(times, times[1:])):
        phrase = printable(text[edges[i]:edges[i+1]])
        assert end - start >= 1.1 and 0 < len(phrase) <= 26, (clip_id, start, end, phrase)
        yield {'from': round(start, 2), 'to': round(end, 2), 'text': phrase}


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
Style: Speech,{FONT},50,&H00FFFFFF,&H00FFFFFF,&H00172A45,&H00172A45,0,0,0,0,100,100,0,0,1,0,0,5,0,0,0,1
Style: Index,{FONT},26,&H00D9DAC0,&H00FFFFFF,&H00172A45,&H00172A45,-1,0,0,0,100,100,1,0,1,0,0,4,0,0,0,1
Style: Name,{FONT},31,&H00FFFFFF,&H00FFFFFF,&H00172A45,&H00172A45,-1,0,0,0,100,100,0,0,1,0,0,4,0,0,0,1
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
        ('evidence-2','evidence-2','01   设施清单','B2 出口','设施表列有闸外电梯'),
        ('evidence-3','evidence-3','02   工程公告','B2 电梯翻新','公告注明暂停使用'),
        ('evidence-4','evidence-4','03   询问站员','A1 能走吗？','电梯由其他单位管理'),
        ('agent-2','agent-2','实际调用','qwen-plus','行程与设施核对'),
        ('agent-3','agent-3','工具选择','行程查询','先算路线，再查设施'),
        ('agent-4','agent-4','检索结果','工程公告','可查看原文和日期'),
        ('follow-2','follow-3','连续追问','终点仍是油塘','只查闸外洗手间'),
        ('follow-4','follow-4','核对处理步骤','设施查询','先筛选区域，再排序'),
        ('transfer-2','transfer-2','比较换乘方案','避开北角换乘','改在鲗鱼涌换乘'),
        ('kunming-4','kunming-4','昆明地铁服务热线','0871-96596','卡片保留在本机'),
        ('vision-2','vision-2','告示识别 · 演练样图','qwen3.6-flash','告示文字与设施类别'),
        ('vision-3','vision-3','等待使用者确认','E4 疑似停用','路线仍为 560 米'),
        ('access-3','access-3','断网刷新后','本地查询','无需访问模型接口'),
    ]
    lookup = {p['id']: p for p in points}
    for start_id, end_id, label, title, text in notes:
        start = lookup[start_id]['from'] + (.96 if start_id == 'access-3' else .44)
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
    # Always redraw the editorial plates. Original live frames and waits stay intact.
    subprocess.run(['node', str(HERE / 'titles.cjs')], cwd=ROOT, check=True)
    plates = read(MEDIA / 'titles/frames.json')
    assert set(plates) == {c['id'] for c in clips if c['id'].split('-')[0] in ('opening','engineering','ending')}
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
            lead = .36 if i == 1 else .18
            tail = .62 if i == len(section['sentences']) else .30
            if clip['id'] == 'opening-1':
                lead = .54
            if clip['id'] == 'agent-2':
                lead = .85  # allow time for the question to appear in the composer
            if clip['id'] == 'vision-4':
                tail = .04
            if clip['id'] == 'detour-1':
                lead = .14
            if cid == len(clips) - 1:
                tail = 2
            ticks = math.ceil(max(clip['elapsed'] + .5, lead + sound_sec + tail) * TICKS)
            beg, end = clock / TICKS, (clock + ticks) / TICKS
            samples.extend(bytes(2 * round(lead * RATE)))
            samples.extend(pcm_data)
            samples.extend(bytes((clock + ticks) * (RATE // TICKS) * 2 - len(samples)))
            caption = printable(text)
            a = beg + lead - .12
            b = min(end - .10, beg + lead + sound_sec + .38)
            cues = list(phrase_cues(clip['id'], text, pcm_data, beg + lead, a, b))
            assert ''.join(cue['text'] for cue in cues) == caption
            for cue in cues:
                start, stop, line = cue['from'], cue['to'], cue['text']
                captions.append(event(start, stop, 'Speech', 1138, 1024, line))
                srt.append(f'{len(srt)+1}\n{stamp(start,"srt")} --> {stamp(stop,"srt")}\n{line}\n\n')
            # Quantize **absolute** local event times, eliminating accumulated
            # rounding drift. Only pad after an action. Never shorten API waits.
            if clip['id'] in plates:
                still = 'titles/' + plates[clip['id']] + '.jpg'
                files[still] = still
                slots = {0: still}
            else:
                slots = {}
                real = [f for f in clip['frames'] if f['file'] in files]
                slots[0] = real[0]['file']
                for f in real:
                    slots[round(f['t'] * TICKS)] = f['file']
            order = sorted(slots) + [ticks]
            for j, start in enumerate(order[:-1]):
                file = files[slots[start]]
                concat.extend([f"file '{file}'", f'duration {(order[j+1]-start)/TICKS:.4f}'])
            points.append({'id': clip['id'], 'chapter': section['title'], 'from': beg, 'to': end,
                           'speech': round(sound_sec, 3), 'interaction': clip['elapsed'], 'caption': caption, 'cues': cues,
                           'sample': round(min(b - .18, end - .34), 3)})
            clock += ticks
            cid += 1
        captions.append(event(ch_start, clock / TICKS, 'Index', 42, 1003, f'{chapter:02}  /  {len(sections)}'))
        captions.append(event(ch_start, clock / TICKS, 'Name', 42, 1042, section['title']))
    duration = clock / TICKS
    print('Timeline', duration, 'seconds,', len(srt), 'subtitle cues', flush=True)
    assert 300 <= duration <= 480 and len(points) == len(clips)
    captions.extend(annotations(points))
    concat.append(f"file '{file}'")
    (MEDIA / 'timeline.ffconcat').write_text('\n'.join(concat) + '\n', encoding='utf-8')
    (MEDIA / 'captions.ass').write_text(''.join(captions), encoding='utf-8-sig')
    (MEDIA / 'captions.srt').write_text(''.join(srt), encoding='utf-8-sig')
    write(MEDIA / 'timeline.json', points)
    chapters = [';FFMETADATA1']
    starts = [p for p in points if p['id'].endswith('-1')]
    for p, nxt in zip(starts, starts[1:] + [{'from': duration}]):
        chapters.extend(['[CHAPTER]', 'TIMEBASE=1/1000', 'START=' + str(round(1000*p['from'])),
                         'END=' + str(round(1000*nxt['from'])), 'title=' + p['chapter']])
    (MEDIA / 'chapters.ffmeta').write_text('\n'.join(chapters) + '\n', encoding='utf-8')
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
             '-f', 'ffmetadata', '-i', 'chapters.ffmeta', '-map_chapters', '2', '-t', str(duration), '-map', '0:v:0', '-map', '1:a:0', '-vf', vf,
             '-af', gain, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-threads', '8',
             '-g', '120', '-colorspace', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '160k', '-ar', str(RATE), '-ac', '1',
             '-map_metadata', '2', '-metadata', 'title=AccessAI · 无障碍出行助手',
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
    # FFmpeg repeats chapter entries for the temporary loudness output.
    header = stream.partition('Stream mapping:')[0]
    chapters = re.findall(r'Chapter #0:\d+: start ([\d.]+), end ([\d.]+)', header)
    expected = [p for p in points if p['id'].endswith('-1')]
    starts = [p['from'] for p in expected]
    assert 'Referenced QT chapter track not found' not in stream
    names = re.findall(r'(?m)^\s+title\s+: (.+)$', header)
    assert [n.strip() for n in names[-len(expected):]] == [p['chapter'] for p in expected], names
    assert len(chapters) == len(starts)
    for (a, b), start, stop in zip(chapters, starts, starts[1:] + [duration]):
        assert abs(float(a)-start) < .002 and abs(float(b)-stop) < .002
    assert -19.5 < float(meter['input_i']) < -15 and float(meter['input_tp']) < -.2, meter
    # Decode every video and audio packet to catch truncation or invalid frames.
    log = ff('-xerror', '-i', OUTPUT.name, '-f', 'null', '-', info=True)
    count = int(re.findall(r'frame=\s*(\d+)', log)[-1])
    assert 'Referenced QT chapter track not found' not in log
    assert abs(count - 30 * actual) <= 2
    report = {'file': OUTPUT.name, 'sha256': digest(OUTPUT), 'bytes': OUTPUT.stat().st_size,
              'durationSec': actual, 'decodedFrames': count, 'video': '1920x1080, H.264, yuv420p, 30 fps',
              'audio': 'Mandarin, synthetic narration, AAC 48 kHz', 'integratedLUFS': float(meter['input_i']),
              'truePeakDBTP': float(meter['input_tp']), 'voice': read(HERE / 'voice-config.json')['voice'],
              'captions': sum(len(p['cues']) for p in points), 'chapters': [{'title': p['chapter'], 'startSec': p['from']}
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
        if '--timeline-only' in sys.argv:
            sys.exit(0)
        render(duration)
    verify(duration, record, points)
