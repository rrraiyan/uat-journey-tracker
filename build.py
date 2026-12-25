"""Build the tracker site from the plain-text content, and refuse to if anything has been lost.

    python build.py            check the content, write site/ (the web page) and sheet/ (the Google Sheet version)
    python build.py --check    check only
    python build.py --content examples/bookshop    build another project

The content has two sources: the requirements workbook (content/journeys) and feedback from the pilot branch
(content/pilot). make_tabs() merges and numbers them. source_problems() then compares the result with the sources
again, sentence by sentence, so a requirement can only change through content/changes.json, with a reason.
"""
import argparse
import base64
import gzip
import hashlib
import json
import re
import sys
from datetime import datetime, timedelta
from pathlib import Path

PHASES = {'P1': 'Phase 1', 'P2': 'Phase 2', 'P3': 'Phase 3', 'X': 'X (Add-on)'}
RESULTS = {'pass': 'Pass', 'partly': 'Partly', 'fail': 'Fail', 'notbuilt': 'Not built'}
BUILDS = {'': 'Not started', 'progress': 'In progress', 'ready': 'Ready to check', 'done': 'Done', 'blocked': 'Blocked'}
CHECKS = {'': 'Not checked', 'accepted': 'Accepted', 'changes': 'Needs changes'}

STEP = re.compile(r'^([\d.]+|P\d+) (Must|Should|Could) (P[123]|X) (\S+) ((?:[A-Z]{3}-\d\d ?)+)(?:after ([\d.]+))?$')
FEATURE = re.compile(r'^([A-Z]{3}-\d\d) (Must|Should|Could) (P[123]|X) \| ([^|]+) \| ([^|]+?)(?: \| ([^|]+))?$')
HEAD_FIELDS = {'role', 'tab', 'title', 'summary', 'description'}
STORY_FIELDS = {'n', 'name', 'who', 'starts', 'start', 'setup', 'ends', 'example', 'follows', 'leaves', 'key', 'howto', 'note'}
DECISION_FIELDS = {'text', 'details', 'features', 'status', 'answer', 'origin'}
OTHER_ROLES = {'All staff', 'Everyone', 'Compliance'}      # take part, but have no journey of their own
PHASE_ORDER = {'Phase 1': 1, 'Phase 2': 2, 'Phase 3': 3, 'X (Add-on)': 4}

FIELD = re.compile(r'^([a-z]+): (.+)$')


class ContentError(Exception):
    def __init__(self, problems):
        self.problems = [problems] if isinstance(problems, str) else problems
        super().__init__('\n'.join(self.problems))


def words(text):
    return [w for w in re.split(r'[,\s]+', text or '') if w]


def sentences(text):
    return [s for s in re.split(r'(?<=[.!?])\s+', text.strip()) if s]


def plain(text):
    return ' '.join(re.sub(r'[^\w\s]', ' ', text.lower()).split())


# ---------------------------------------------------------------- reading the content files

def read_features(path):
    features, module = [], None
    for n, line in enumerate(path.read_text(encoding='utf-8').splitlines(), 1):
        if not line.strip():
            continue
        if line.startswith('## '):
            module = line[3:].strip()
        elif m := FEATURE.match(line):
            code, pri, phase, name, roles, related = m.groups()
            features.append({'code': code, 'pri': pri, 'phase': PHASES[phase], 'name': name.strip(), 'roles': roles.strip(),
                             'related': words(related), 'module': module, 'desc': '', 'note': '', 'pilot': '', 'only': ''})
        elif features and (m := FIELD.match(line)) and m[1] in ('note', 'pilot', 'only'):
            features[-1][m[1]] = m[2]
        elif features and not features[-1]['desc']:
            features[-1]['desc'] = line.strip()
        else:
            raise ContentError(f'{path.name} line {n}: not understood: {line[:80]}')
    return features


def read_journey(path, origin):
    """One journey, or the pilot branch's additions to it. See content/README.md for the format."""
    j = {'stories': [], 'before': [], 'steps': [], 'origin': origin}
    part, stage, sub, item = 'head', '', '', None
    for n, line in enumerate(path.read_text(encoding='utf-8').splitlines(), 1):
        line = line.rstrip()
        if not line:
            continue
        if m := re.match(r'^# (J-([A-Z]{2})) (.+)$', line):
            j.update(code=m[1], short=m[2], name=m[3])
        elif line == '## Storylines':
            part = 'stories'
        elif line == '## Before testing':
            part = 'before'
        elif m := re.match(r'^## (\d+) (.+)$', line):
            part, stage, sub = 'steps', f'Stage {m[1]} · {m[2]}', ''
        elif line == '## Steps':
            part = 'steps'
        elif line.startswith('### '):
            sub = line[4:]
        elif part == 'before':
            who, what, refs = (x.strip() for x in line.split(' | '))
            j['before'].append({'who': who, 'what': what, 'refs': refs})
        elif part == 'stories' and (m := re.match(r'^(\+?\d+) \| (.+)$', line)):
            item = {'n': m[1], 'name': m[2]}
            j['stories'].append(item)
        elif part == 'steps' and (m := STEP.match(line)):
            ref, pri, phase, stories, feats, after = m.groups()
            item = {'ref': f"{j['short']} {ref}", 'stage': stage, 'sub': sub, 'pri': pri, 'phase': PHASES[phase],
                    'stories': stories.split(','), 'feats': feats.split(), 'after': f"{j['short']} {after}" if after else '',
                    'want': '', 'should': '', 'origin': origin}
            j['steps'].append(item)
        elif part == 'steps' and item and line.startswith('> '):
            item['should'] = (item['should'] + ' ' + line[2:]).strip()
        elif part == 'steps' and item and not item['want']:
            item['want'] = line
        elif (m := FIELD.match(line)) and (part == 'stories' or part == 'head' and m[1] in HEAD_FIELDS):
            target = j if part == 'head' else item
            if m[1] in target:
                raise ContentError(f'{path.name} line {n}: “{m[1]}” is given twice')
            target[m[1]] = m[2]
        else:
            raise ContentError(f'{path.name} line {n}: not understood: {line[:80]}')
    return j


def load(folder):
    folder = Path(folder)
    read = lambda name: json.loads((folder / name).read_text(encoding='utf-8'))
    settings = read('settings.json')
    src = {'settings': settings, 'features': read_features(folder / 'features.md'), 'changes': read('changes.json'),
           'decisions': read('decisions.json'), 'sample': read('sample.json'), 'journeys': [], 'pilot': {}}
    for name in settings['journeys']:
        j = read_journey(folder / 'journeys' / f'{name}.md', 'Original')
        src['journeys'].append(j)
        extra = folder / 'pilot' / f'{name}.md'
        if extra.exists():
            src['pilot'][j['code']] = read_journey(extra, 'Additional')
    return src


# ---------------------------------------------------------------- merging, numbering, writing the tabs

def merged_steps(src):
    """Every journey's steps in page order: workbook steps with the declared changes, pilot steps in their places."""
    problems, out = [], {}
    company = src['settings']['company']
    for j in src['journeys']:
        steps = [{**s, 'stories': list(s['stories']), 'feats': list(s['feats']), 'refs': [s['ref']], 'note': ''} for s in j['steps']]
        for p in src['pilot'].get(j['code'], {}).get('steps', []):
            at = next((i for i, s in enumerate(steps) if s['ref'] == p['after']), None)
            if at is None:
                problems.append(f"{p['ref']}: placed after unknown step {p['after']}")
                continue
            while at + 1 < len(steps) and steps[at + 1]['after'] == p['after']:
                at += 1
            steps.insert(at + 1, {**p, 'stage': steps[at]['stage'], 'sub': steps[at]['sub'], 'stories': list(p['stories']),
                                  'feats': list(p['feats']), 'refs': [p['ref']], 'note': 'From the pilot branch'})
        out[j['code']] = steps
    find = {s['ref']: s for steps in out.values() for s in steps}

    for c in src['changes']['rewordings']:
        s = find.get(c['ref'])
        if not s or not c.get('why'):
            problems.append(f"Rewording of {c['ref']}: " + ('gives no reason' if s else 'unknown step'))
            continue
        s[c['field']] = c['to']
        s['note'] = f"Revised ({company}, {c['date']}): {c['why']}"
    for c in src['changes']['merges']:
        gone, kept = find.get(c['remove']), find.get(c['into'])
        if not gone or not kept or not c.get('why'):
            problems.append(f"Merge of {c['remove']} into {c['into']}: " + ('gives no reason' if gone and kept else 'unknown step'))
            continue
        if (gone['pri'], gone['phase']) != (kept['pri'], kept['phase']):
            problems.append(f"{c['remove']} and {c['into']} can't be merged: different priority or phase means different requirements")
            continue
        have = plain(kept['want'] + ' ' + kept['should'])
        kept['should'] = ' '.join([kept['should']] + [x for x in sentences(gone['should']) if plain(x) not in have])
        kept['stories'] += [x for x in gone['stories'] if x not in kept['stories']]
        kept['feats'] += [x for x in gone['feats'] if x not in kept['feats']]
        kept['refs'].append(gone['ref'])
        kept['note'] = ' · '.join(x for x in (kept['note'], f"Also covers {gone['ref']}: “{gone['want']}”") if x)
        for steps in out.values():
            steps[:] = [s for s in steps if s is not gone]
    if problems:
        raise ContentError(problems)
    return out


def number(src):
    """Published IDs: features F-1 …, steps J-AP1 …, storylines J-AP-1 … and J-AP-ADD1 …"""
    order = list(dict.fromkeys(f['module'] for f in src['features']))
    features = sorted(src['features'], key=lambda f: order.index(f['module']))
    fid = {f['code']: f'F-{n}' for n, f in enumerate(features, 1)}
    steps = merged_steps(src)
    sid = {ref: f'{code}{n}' for code, rows in steps.items() for n, s in enumerate(rows, 1) for ref in s['refs']}
    return features, fid, steps, sid


def story_id(code, n):
    return f"{code}-ADD{n[1:]}" if n.startswith('+') else f'{code}-{n}'


def routes(j, extra):
    """For each storyline, the function of a step that says whether the step is on it."""
    mains = [s['n'] for s in j['stories']]
    out = {n: (lambda s, n=n: n in s['stories'] or '*' in s['stories']) for n in mains}
    for a in extra.get('stories', []):
        follows, leaves = words(a['follows']), {f"{j['short']} {r}" for r in words(a.get('leaves'))}
        out[a['n']] = lambda s, a=a, follows=follows, leaves=leaves: a['n'] in s['stories'] or (
            not leaves & set(s['refs']) and any(out[n](s) for n in follows))
    return out


def input_problems(src):
    """Slips in the content files that would otherwise be passed over in silence, such as a misspelt field name."""
    problems, codes = [], {f['code']: f for f in src['features']}
    for j in src['journeys']:
        code, short, extra = j['code'], j['short'], src['pilot'].get(j['code'], {})
        mains, stories = [s['n'] for s in j['stories']], j['stories'] + extra.get('stories', [])
        known = {s['n'] for s in stories} | {'*'}
        rows = j['steps'] + extra.get('steps', [])
        for s in rows:
            if not s['want']:
                problems.append(f"{s['ref']}: no “I want to” or “Problem” line")
            problems += [f"{s['ref']}: on storyline {n}, which doesn't exist" for n in s['stories'] if n not in known]
            problems += [f"{s['ref']}: is in {s['phase']} but needs {f}, which comes in {codes[f]['phase']}" for f in s['feats']
                         if f in codes and PHASE_ORDER[codes[f]['phase']] > PHASE_ORDER[s['phase']]]
        for s in stories:
            name = story_id(code, s['n'])
            needed = ('who', 'ends', 'example') + (('follows', 'howto') if s['n'].startswith('+') else ('starts',))
            problems += [f'{name}: the field “{k}” is missing' for k in needed if not s.get(k)]
            problems += [f'{name}: unknown field “{k}”' for k in s if k not in STORY_FIELDS]
            problems += [f'{name}: unknown key feature {f}' for f in words(s.get('key')) if f not in codes]
            follows = words(s.get('follows'))
            problems += [f"{name}: follows storyline {n}, which doesn't exist" for n in follows if n not in mains]
            route = {x['ref'] for x in j['steps'] if '*' in x['stories'] or set(follows) & set(x['stories'])}
            problems += [f'{name}: leaves out {r}, which is not on its route' for r in words(s.get('leaves')) if f'{short} {r}' not in route]
        for d in j['before'] + extra.get('before', []):
            problems += [f'{code}: a line in Before testing has no “{k}”' for k in ('who', 'what', 'refs') if not d[k]]
        named = re.findall(r'J-[A-Z]{2}-\d+', j['summary'])
        problems += [f'{code}: the summary names {x}, which does not exist' for x in named if x not in {story_id(code, n) for n in mains}]
        problems += [f'{code}: the summary leaves out {story_id(code, n)}' for n in mains if story_id(code, n) not in named]
    for c in src['changes']['rewordings']:
        if c['field'] not in ('want', 'should'):
            problems.append(f"Rewording of {c['ref']}: the field must be “want” or “should”, not “{c['field']}”")
        if not c['to'].strip():
            problems.append(f"Rewording of {c['ref']}: the new text is empty")
    roles = {j['role'] for j in src['journeys']} | OTHER_ROLES
    problems += [f"{f['code']}: unknown role “{r}”" for f in src['features'] for r in f['roles'].split(', ') if r not in roles]
    for d in src['decisions']:
        problems += [f"Decision “{d['text'][:40]}”: unknown field “{k}”" for k in d if k not in DECISION_FIELDS]
        if d.get('origin', 'Original') not in ('Original', 'Additional'):
            problems.append(f"Decision “{d['text'][:40]}”: unknown origin “{d['origin']}”")
        if d['status'] not in ('Open', 'Decided'):
            problems.append(f"Decision “{d['text'][:40]}”: unknown status “{d['status']}”")
        elif (d['status'] == 'Decided') != bool(d.get('answer', '').strip()):
            problems.append(f"Decision “{d['text'][:40]}”: a decided one needs an answer, and an open one can't have it")
    return problems


def make_tabs(src):
    if problems := input_problems(src):
        raise ContentError(problems)
    features, fid, steps, sid = number(src)
    problems = [f"{s['ref']}: unknown feature {f}" for rows in steps.values() for s in rows for f in s['feats'] if f not in fid]
    problems += [f"{f['code']}: unknown related feature {r}" for f in features for r in f['related'] if r not in fid]
    problems += [f"Decision “{d['text'][:40]}”: unknown feature {f}" for d in src['decisions'] for f in d['features'] if f not in fid]

    def step_ref(short, ref):
        if f'{short} {ref}' not in sid:
            problems.append(f'{short} {ref}: referred to, but there is no such step')
        return sid.get(f'{short} {ref}', '?')

    def text(value, short=''):   # {4.03} and {APR-02} in the content become the published IDs
        return re.sub(r'\{([^}]+)\}', lambda m: fid.get(m[1]) or step_ref(short, m[1]), value or '')

    T = {'Journeys': [['Journey', 'Order', 'Name', 'Role', 'Workbook tab', 'Title', 'Summary', 'Description']],
         'Storylines': [['ID', 'Journey', 'Kind', 'Name', 'Who', 'How it starts', 'Starts with', 'Set up first', 'Ends when', 'Follows',
                         'Leaves out', 'How to test', 'Example', 'Note', 'Origin', 'Key features', 'Order']],
         'Steps': [['Journey', 'Stage', 'Sub-stage', 'Step', 'Workbook ref', 'Storylines', 'I want to', 'What should happen',
                    'Feature IDs', 'Priority', 'Phase', 'Origin', 'Source note']],
         'Features': [['ID', 'Feature', 'Module', 'Source', 'Description', 'Roles', 'Phase', 'Priority', 'Notes / decision',
                       'Workbook sources', 'Additional sources', 'Origin', 'Additional roles', 'Related']],
         'Dependencies': [['Journey', 'Who', 'What they must do first', 'Steps that need it', 'Note']],
         'Decisions': [['ID', 'Decision', 'Details', 'Features', 'Status', 'Answer', 'Origin']]}
    for n, j in enumerate(src['journeys'], 1):
        code, short, extra = j['code'], j['short'], src['pilot'].get(j['code'], {})
        T['Journeys'].append([code, n, j['name'], j['role'], j['tab'], j['title'], text(j['summary'], short), j['description']])
        on = routes(j, extra)
        for k, s in enumerate(j['stories'] + extra.get('stories', []), 1):
            added = s['n'].startswith('+')
            setup = '; '.join(f"{label.strip()}: " + ', '.join(step_ref(short, r) for r in words(refs))
                              for label, refs in (g.split('=') for g in s.get('setup', '').split(';') if g.strip()))
            T['Storylines'].append([
                story_id(code, s['n']), code, 'Additional storyline' if added else 'Storyline', s['name'], s.get('who', ''),
                s.get('starts', ''), ', '.join(step_ref(short, r) for r in words(s.get('start'))), setup, s.get('ends', ''),
                ', '.join(story_id(code, x) for x in words(s.get('follows'))), ', '.join(step_ref(short, r) for r in words(s.get('leaves'))),
                s.get('howto', ''), s.get('example', ''), s.get('note', ''), 'Additional' if added else 'Original',
                ', '.join(fid.get(f, f) for f in words(s.get('key'))), k])
        for s in steps[code]:
            T['Steps'].append([
                code, s['stage'], s['sub'], sid[s['ref']], s['ref'], ', '.join(story_id(code, x) for x in on if on[x](s)),
                text(s['want'], short), text(s['should'], short), ', '.join(fid.get(f, f) for f in s['feats']), s['pri'], s['phase'],
                s['origin'], text(s['note'], short)])
        for d in j['before'] + extra.get('before', []):
            for first, last in re.findall(r'([P\d.]+)-([P\d.]+)', d['refs']):
                ends = [sid.get(f'{short} {r}', '') for r in (first, last)]
                if all(ends) and int(ends[0][len(code):]) >= int(ends[1][len(code):]):
                    problems.append(f"{code}: Before testing has {first}-{last}, but {last} doesn't come after {first} on the page")
            refs = re.sub(r'P?[\d.]*\d', lambda m: step_ref(short, m[0]), d['refs']).replace('-J-', '–J-')
            T['Dependencies'].append([code, d['who'], d['what'], refs, ''])
    for f in features:
        only = f['only'] == 'pilot'
        T['Features'].append([fid[f['code']], f['name'], f['module'], ('Additional ' if only else '') + f['code'], text(f['desc']), f['roles'],
                              f['phase'], f['pri'], text(f['note']), '' if only else f['code'], f['pilot'],
                              'Additional' if only else 'Original', '', ', '.join(fid.get(r, r) for r in f['related'])])
    for n, d in enumerate(src['decisions'], 1):
        T['Decisions'].append([f'D-{n}', d['text'], d.get('details', ''), ', '.join(fid.get(f, f) for f in d['features']), d['status'],
                               d.get('answer', ''), d.get('origin', 'Original')])
    T['README'] = [['Section', 'Text']] + src['settings']['readme']
    T['Audit'] = [['Kind', 'Workbook ref', 'Live step', 'Date', 'Why']] + [
        ['Reworded', c['ref'], sid.get(c['ref'], ''), c['date'], c['why']] for c in src['changes']['rewordings']] + [
        ['Merged', c['remove'], sid.get(c['remove'], ''), c['date'], c['why']] for c in src['changes']['merges']]
    if problems:
        raise ContentError(problems)
    return T


# ---------------------------------------------------------------- the checks

def dicts(tabs, name):
    head, *rows = tabs[name]
    return [dict(zip(head, r)) for r in rows]


def source_problems(src, tabs):
    """Compare what will be published with the two sources. Only a change declared with a reason may differ."""
    problems = []
    fid = number(src)[1]
    published = {f['Source'].replace('Additional ', ''): f for f in dicts(tabs, 'Features')}
    steps = {s['Workbook ref']: s for s in dicts(tabs, 'Steps')}
    stories = {s['ID']: s for s in dicts(tabs, 'Storylines')}
    merged = {c['remove']: c['into'] for c in src['changes']['merges']}
    reworded = {(c['ref'], c['field']) for c in src['changes']['rewordings']}
    unref = lambda t: plain(re.sub(r'\{[^}]+\}|\b(?:F-|J-[A-Z]{2})\d+\b', ' ', t))

    for f in src['features']:
        p = published.get(f['code'])
        if not p:
            problems.append(f"{f['code']} {f['name']}: missing from Features")
            continue
        for key, name in (('name', 'Feature'), ('desc', 'Description'), ('roles', 'Roles'), ('phase', 'Phase'), ('pri', 'Priority')):
            if unref(f[key]) != unref(p[name]):
                problems.append(f"{f['code']}: {name} differs from the source")
    for j in src['journeys']:
        extra = src['pilot'].get(j['code'], {})
        for s in j['stories'] + extra.get('stories', []):
            p = stories.get(story_id(j['code'], s['n']), {})
            for key, name in (('name', 'Name'), ('who', 'Who'), ('starts', 'How it starts'), ('ends', 'Ends when'), ('example', 'Example')):
                if s.get(key, '') != p.get(name):
                    problems.append(f"{story_id(j['code'], s['n'])}: {name} differs from the source")
        for s in j['steps'] + extra.get('steps', []):
            ref = s['ref']
            p = steps.get(merged.get(ref, ref))
            if not p:
                problems.append(f'{ref}: missing from Steps')
                continue
            text = unref(' '.join((p['I want to'], p['What should happen'], p['Source note'])))
            for field in ('want', 'should'):
                if (ref, field) not in reworded:
                    problems += [f'{ref}: a sentence is lost: “{x}”' for x in sentences(s[field]) if unref(x) not in text]
            for key, name in (('pri', 'Priority'), ('phase', 'Phase')):
                if s[key] != p[name]:
                    problems.append(f'{ref}: {name} is {p[name]}, the source says {s[key]}')
            lost = [f for f in s['feats'] if fid.get(f) not in words(p['Feature IDs'])]
            if lost:
                problems.append(f'{ref}: feature lost: {", ".join(lost)}')
            wanted = [x['n'] for x in j['stories']] if '*' in s['stories'] else s['stories']
            lost = [x for x in wanted if story_id(j['code'], x) not in words(p['Storylines'])]
            if lost:
                problems.append(f'{ref}: storyline lost: {", ".join(lost)}')
    return problems


def structure_problems(tabs):
    """Whatever the source says, a tester must be able to follow it."""
    problems = []
    steps, stories, features = dicts(tabs, 'Steps'), dicts(tabs, 'Storylines'), dicts(tabs, 'Features')
    first = {}
    for s in steps:
        first.setdefault(s['Journey'], s['Step'])
        if not s['Storylines']:
            problems.append(f"{s['Workbook ref']}: on no storyline")
        if len(s['What should happen']) < 60:
            problems.append(f"{s['Workbook ref']}: “What should happen” is too short to test against")
    seen = {}
    for s in steps:
        key = (s['Journey'], plain(s['I want to']))
        if key in seen:
            problems.append(f"{seen[key]} and {s['Workbook ref']}: the same “I want to” twice in one journey")
        seen.setdefault(key, s['Workbook ref'])
    for t in stories:
        route = [s['Step'] for s in steps if t['ID'] in words(s['Storylines'])]
        for name in ('Who', 'Ends when', 'Example'):
            if not t[name]:
                problems.append(f"{t['ID']}: no “{name}”")
        opening = words(t['Starts with']) or route[:1]
        if opening[:1] != [first.get(t['Journey'])] and not words(t['Starts with']):
            problems.append(f"{t['ID']}: starts at {opening[0] if opening else 'nothing'}, not at {first.get(t['Journey'])}")
        named = words(t['Starts with']) + [x for g in t['Set up first'].split(';') for x in words(g.rpartition(':')[2])]
        problems += [f"{t['ID']}: names {x}, which is not on it" for x in named if x not in route]
    used = {f for s in steps for f in words(s['Feature IDs'])}
    problems += [f"{f['ID']} {f['Feature']}: no step uses it" for f in features if f['ID'] not in used]
    for name, rows in tabs.items():
        problems += [f'{name}: a cell starts with “{c[0]}”, which a spreadsheet reads as a formula: {c[:40]}'
                     for r in rows[1:] for c in r if isinstance(c, str) and c[:1] in ('=', '+', '@')]
    return problems


# ---------------------------------------------------------------- sample results for the demo

def working_time(at):
    """Move a moment outside 09:00 to 17:30 on a weekday to the next working morning."""
    if at.hour * 60 + at.minute > 17 * 60 + 30:
        at = (at + timedelta(days=1)).replace(hour=9, minute=4 + at.day % 20)
    while at.weekday() > 4:
        at += timedelta(days=1)
    return at


def make_sample(src, tabs):
    """Results from fictional testers. A step counts as passed only if every feature it uses is built."""
    sample, (_, fid, _, sid) = src['sample'], number(src)
    unknown = [r for j in sample['journeys'].values() for r in list(j['marks']) + j['untested']
               if r not in sid and not (r.endswith('.') and any(x.startswith(r) for x in sid))]
    unknown += [f for f in sample['features'] if f not in fid]
    if unknown:
        raise ContentError([f'Sample results name something unknown: {x}' for x in unknown])
    shorts = {j['code']: j['short'] for j in src['journeys']}
    wrong = [f'Sample result for {r} is filed under {code}' for code, j in sample['journeys'].items()
             for r in list(j['marks']) + j['untested'] if not r.startswith(shorts[code] + ' ')]
    wrong += [f'Sample result for {r}: unknown result “{v[0]}”' for j in sample['journeys'].values()
              for r, v in j['marks'].items() if v[0] not in RESULTS]
    if wrong:
        raise ContentError(wrong)
    code_of = {v: k for k, v in fid.items()}
    out, log = {'steps': {}, 'features': {}}, []

    def record(kind, key, label, field, before, after, by, at):
        log.append({'At': at, 'By': by, 'Kind': kind, 'Key': key, 'Item': label, 'Field': field, 'From': before, 'To': after})

    build = {}
    at = datetime.fromisoformat(sample['build_from'])
    for f in dicts(tabs, 'Features'):
        b, c, note = ([*sample['features'].get(code_of[f['ID']], sample['defaults'].get(f['Phase'], ['', ''])), ''])[:3]
        build[f['ID']] = b
        if b or c or note:
            at = working_time(at + timedelta(hours=1, minutes=17))
            when = at.strftime('%Y-%m-%d %H:%M:%S')
            out['features'][f['ID']] = {'ID': f['ID'], 'Feature': f['Feature'], 'Build': BUILDS[b], 'Check': CHECKS[c], 'Note': note,
                                        'By': sample['builder'], 'At': when}
            record('Feature', f['ID'], f['Feature'], 'Build', BUILDS[''], BUILDS[b], sample['builder'], when)
    for j, plan in sample['journeys'].items():
        at = datetime.fromisoformat(plan['from'])
        marks = {sid[r]: v for r, v in plan['marks'].items()}
        untested = {v for r in plan['untested'] for k, v in sid.items() if k == r or (r.endswith('.') and k.startswith(r))}   # "BO 8." is a whole stage
        for s in dicts(tabs, 'Steps'):
            if s['Journey'] != j or s['Step'] in untested:
                continue
            ready = all(build[f] in ('done', 'ready') for f in words(s['Feature IDs']))
            result, note = marks.get(s['Step'], ['pass' if ready else '', ''])
            if not result:
                continue
            at = working_time(at + timedelta(minutes=8 + len(s['What should happen']) % 9, seconds=len(s['I want to']) % 60))
            when = at.strftime('%Y-%m-%d %H:%M:%S')
            out['steps'][s['Step']] = {'Step': s['Step'], 'Journey': j, 'Stage': s['Stage'], 'I want to': s['I want to'],
                                       'Result': RESULTS[result], 'Note': note, 'By': plan['tester'], 'At': when}
            record('Step', s['Step'], s['I want to'], 'Result', 'Not tested', RESULTS[result], plan['tester'], when)
    out['log'] = sorted(log, key=lambda r: r['At'], reverse=True)[:200]
    return out


# ---------------------------------------------------------------- writing the site

APPS_SCRIPT_FILE_MAX = 100_000   # bytes. Apps Script cuts off a page file at 128 KB without saying so.


def packed(text):
    """gzip + base64, as lines of a JavaScript array."""
    data = base64.b64encode(gzip.compress(text.encode('utf-8'), 9, mtime=0)).decode('ascii')
    return ',\n'.join(f'  "{data[i:i + 8000]}"' for i in range(0, len(data), 8000))


def sheet_files(source, page, app, version, tabs):
    """The four files to paste into Apps Script. The page's code and the content travel compressed: see getAppCode in Code.gs."""
    if re.search(r'</script|<!--', app, re.I):
        raise ContentError('app.js must not contain "</script" or "<!--": it runs inside the page')
    if any(ord(c) > 0xFFFF for c in app):
        raise ContentError('app.js has a character that Python and JavaScript count differently, which breaks the length check')
    seed = json.dumps({'version': version, 'tabs': tabs}, ensure_ascii=False, separators=(',', ':'))
    files = {'Code.gs': source,
             'Page.gs': '/** The code of the page, compressed. Paste into a script file named Page and keep it. */\n'
                        f'const PAGE_CODE = {{\n length: {len(app)},\n chunks: [\n{packed(app)}\n ],\n}};\n',
             'Seed.gs': '/** The content of one release, compressed. Paste into a script file named Seed, then run importContent\n'
                        f' * (first time) or updateContent. Release {version}. */\nconst SEED_CHUNKS = [\n{packed(seed)}\n];\n',
             'Index.html': page}
    for name, text in files.items():
        if len(text.encode('utf-8')) > APPS_SCRIPT_FILE_MAX:
            raise ContentError(f'sheet/{name} is too large for Apps Script')
    return files


def build(content, source, out, sheet=None, check_only=False):
    src = load(content)
    tabs = make_tabs(src)
    problems = source_problems(src, tabs) + structure_problems(tabs)
    if problems:
        raise ContentError(problems)
    sample = make_sample(src, tabs)
    if not check_only:
        out.mkdir(exist_ok=True)
        text = json.dumps(tabs, ensure_ascii=False, separators=(',', ':'))
        version = f"{src['settings']['release']}-{hashlib.sha1(text.encode()).hexdigest()[:7]}"
        (out / 'content.json').write_text(json.dumps({'version': version, 'tabs': tabs}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
        (out / 'sample.json').write_text(json.dumps(sample, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
        pages = {}
        for name in ('index.html', 'app.js', 'sheet/Code.gs'):
            page = (source / name).read_text(encoding='utf-8')
            for key in ('product', 'company', 'badge'):
                page = page.replace('{{' + key + '}}', src['settings'][key])
            if re.search(r'\{\{\w+\}\}', page):
                raise ContentError(f'{name}: a setting was not filled in')
            pages[name] = page
        for name in ('index.html', 'app.js'):
            (out / name).write_text(pages[name], encoding='utf-8', newline='\n')
        if sheet:
            sheet.mkdir(exist_ok=True)
            for name, text in sheet_files(pages['sheet/Code.gs'], pages['index.html'], pages['app.js'], version, tabs).items():
                (sheet / name).write_text(text, encoding='utf-8', newline='\n')
    return tabs, sample


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--check', action='store_true', help='check the content without writing anything')
    ap.add_argument('--content', default='content', help='the folder that holds the project (default: content)')
    args = ap.parse_args()
    sys.stdout.reconfigure(encoding='utf-8')
    root = Path(__file__).resolve().parent
    if not (root / args.content / 'settings.json').is_file():
        print(f'Not built. There is no settings.json in {args.content}')
        return 1
    try:
        tabs, sample = build(root / args.content, root / 'src', root / 'site', root / 'sheet', args.check)
    except ContentError as e:
        print(f'Not built. {len(e.problems)} problem(s):')
        print('\n'.join('  ' + p for p in e.problems))
        return 1
    n = {k: len(v) - 1 for k, v in tabs.items()}
    print(f"{n['Journeys']} journeys, {n['Storylines']} storylines, {n['Steps']} steps, {n['Features']} features, "
          f"{n['Decisions']} decisions. Nothing lost from the sources. Sample: {len(sample['steps'])} steps marked.")
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
