"""Write Seed.gs for this release and for a made-up next one, for sheet.test.js.   python tests/releases.py FOLDER

The next release does everything that moves a number: steps added, removed, merged and reordered, and a new feature first."""
import copy
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
import build as b  # noqa: E402

CHANGES = {'added': 'BO 1.99', 'removed': 'RO 3.02', 'merged': ['BO 8.09', 'BO 8.07'], 'moved': 'CO 8.03', 'feature': 'ACC-99'}


def next_release(src):
    src = copy.deepcopy(src)
    steps = {j['code']: j['steps'] for j in src['journeys']}
    at = {s['ref']: s for rows in steps.values() for s in rows}
    bo, co, ro = steps['J-BO'], steps['J-CO'], steps['J-RO']
    src['features'].insert(0, {**src['features'][0], 'code': CHANGES['feature'], 'name': 'A new feature', 'related': []})
    bo.insert(1, {**at['BO 1.01'], 'ref': CHANGES['added'], 'want': 'I want to do something the last release did not have.',
                  'feats': [CHANGES['feature']]})
    ro.remove(at[CHANGES['removed']])
    co.remove(at[CHANGES['moved']])
    co.insert(co.index(at['CO 8.01']), at[CHANGES['moved']])
    src['changes']['merges'].append({'remove': CHANGES['merged'][0], 'into': CHANGES['merged'][1], 'date': '1 Mar 2027', 'why': 'A test.'})
    return src


def main(out):
    now = b.load(ROOT / 'content')
    for name, src in (('one', now), ('two', next_release(now))):
        tabs = b.make_tabs(src)
        problems = b.source_problems(src, tabs) + b.structure_problems(tabs)
        if problems:
            raise SystemExit(f'Release {name} is not valid: {problems}')
        files = b.sheet_files('', '', '', f'release-{name}', tabs)
        (out / f'{name}.gs').write_text(files['Seed.gs'], encoding='utf-8', newline='\n')
    (out / 'changes.json').write_text(json.dumps(CHANGES), encoding='utf-8')


if __name__ == '__main__':
    main(Path(sys.argv[1]))
