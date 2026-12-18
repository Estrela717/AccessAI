"""Build a compact, reproducible station index from the three original MTR files.

No online lookups or third-party packages. csv.reader is important here because
airport records contain quoted newlines and some exits contain commas.
"""
import csv
import hashlib
import json
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data' / 'mtr'
CHECKED = '2026-12-18'
hashes = {}


def rows(filename, first, count):
    path = DATA / (filename + '.csv')
    hashes[path.name] = hashlib.sha256(path.read_bytes()).hexdigest()
    with path.open(encoding='utf-8-sig', newline='') as raw:
        reader = csv.reader(raw, strict=True)
        fields = next(reader)
        if fields[0] != first or len(fields) != count:
            raise ValueError(f'Unexpected schema: {path.name}')
        for row in reader:
            if not any(row):
                continue
            if len(row) != count:
                raise ValueError(f'{path.name} row {reader.line_num}')
            yield [v.strip() for v in row]


def build():
    stations, groups, labels = {}, defaultdict(list), {}
    by_number, at_station = {}, defaultdict(dict)
    for line, direction, code, number, name, english, sequence in rows(
            'mtr_lines_and_stations', 'Line Code', 7):
        # Airport Express assigns distinct IDs to three shared stations.
        # Its stations must not inherit another line's facility records.
        if line == 'AEL' or not direction.endswith('UT'):
            continue
        station = dict(id=code, number=number, name=name, en=english)
        if stations.setdefault(code, station) != station or by_number.setdefault(number, code) != code:
            raise ValueError(f'Conflicting station ID: {code}')
        groups[line, direction].append((float(sequence), code))
    for key, group, _, _, _, label, _ in rows('barrier_free_facility_category', 'Item_Code', 7):
        if key in labels or group not in ('VJ', 'MJ', 'HJ', 'AJ'):
            raise ValueError(f'Invalid category {key}')
        labels[key] = label.replace('&#32171;', '綫')
    unused = set()
    for number, key, value, _, info, _ in rows('barrier_free_facilities', 'Station_No', 6):
        if number not in by_number:
            unused.add(number)
            continue
        code = by_number[number]
        if value not in ('Y', 'N') or key not in labels or key in at_station[code]:
            raise ValueError(f'Invalid record {code} {number} {key} {value}')
        at_station[code][key] = ' '.join(info.split()) if value == 'Y' else None
    if not stations or not labels:
        raise ValueError('Empty source')
    for code, station in stations.items():
        data = at_station[code]
        if data.keys() != labels.keys():
            raise ValueError(f'Incomplete source: {code}, {data.keys() ^ labels.keys()}')
        station['yes'] = {key: info for key, info in data.items() if info is not None}
    lines = []
    for (name, direction), group in groups.items():
        sequence, stops = zip(*sorted(group))
        if len(set(sequence)) != len(group) or len(set(stops)) != len(group):
            raise ValueError(f'Ambiguous line order {name} {direction}')
        lines.append(dict(name=name, direction=direction, stops=stops))
    print(f'{len(stations)} stations, {len(set(l["name"] for l in lines))} lines, '
          f'{len(groups)} sequences, {len(labels)} facility classes, '
          f'{sum(len(s["yes"]) for s in stations.values())} positive records. '
          f'Unjoined IDs: {sorted(unused)}')
    return dict(checked=CHECKED, hashes=hashes, labels=labels, stations=list(stations.values()), lines=lines)


if __name__ == '__main__':
    out = ROOT / 'data' / 'transit.json'
    payload = json.dumps(build(), ensure_ascii=False, separators=(',', ':')) + '\n'
    out.write_bytes(payload.encode('utf-8'))
