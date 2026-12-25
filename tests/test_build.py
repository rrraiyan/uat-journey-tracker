"""The build must publish good content and refuse content that has lost something. Run: python -m unittest discover tests"""
import copy
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
import build as b  # noqa: E402

SRC = b.load(ROOT / 'content')
TABS = b.make_tabs(SRC)


def col(tabs, tab, name):
    return tabs[tab][0].index(name)


def row(tabs, tab, name, value):
    c = col(tabs, tab, name)
    return next(r for r in tabs[tab][1:] if r[c] == value)


class GoodContent(unittest.TestCase):
    def test_nothing_is_lost_or_broken(self):
        self.assertEqual(b.source_problems(SRC, TABS), [])
        self.assertEqual(b.structure_problems(TABS), [])

    def test_steps_are_numbered_straight_through(self):
        j, s = col(TABS, 'Steps', 'Journey'), col(TABS, 'Steps', 'Step')
        for journey in {r[j] for r in TABS['Steps'][1:]}:
            ids = [r[s] for r in TABS['Steps'][1:] if r[j] == journey]
            self.assertEqual(ids, [f'{journey}{n}' for n in range(1, len(ids) + 1)])

    def test_steps_are_specific_enough_to_test(self):
        w, s = col(TABS, 'Steps', 'I want to'), col(TABS, 'Steps', 'What should happen')
        lengths = [len(r[w]) + len(r[s]) for r in TABS['Steps'][1:]]
        self.assertGreaterEqual(sum(lengths) / len(lengths), 230)

    def test_sample_results_agree_with_the_build_status(self):
        sample = b.make_sample(SRC, TABS)
        feats = col(TABS, 'Steps', 'Feature IDs')
        for step, saved in sample['steps'].items():
            if saved['Result'] == 'Pass':
                for f in row(TABS, 'Steps', 'Step', step)[feats].split(', '):
                    self.assertIn(sample['features'].get(f, {}).get('Build'), ('Done', 'Ready to check'), f'{step} uses {f}')


class LostContent(unittest.TestCase):
    """Damage the published steps, as a careless edit or merge would; the comparison with the source must notice."""

    def setUp(self):
        self.tabs = copy.deepcopy(TABS)
        self.row = row(self.tabs, 'Steps', 'Workbook ref', 'AP 4.03')

    def refused(self, *words):
        problems = b.source_problems(SRC, self.tabs)
        self.assertTrue(any(all(w in p for w in words) for p in problems), problems)

    def cell(self, name):
        return col(self.tabs, 'Steps', name)

    def test_dropped_sentence(self):
        c = self.cell('What should happen')
        self.row[c] = b.sentences(self.row[c])[0]
        self.refused('AP 4.03', 'sentence')

    def test_changed_priority(self):
        self.row[self.cell('Priority')] = 'Could'
        self.refused('AP 4.03', 'Priority')

    def test_changed_phase(self):
        self.row[self.cell('Phase')] = 'Phase 3'
        self.refused('AP 4.03', 'Phase')

    def test_removed_storyline(self):
        c = self.cell('Storylines')
        self.row[c] = self.row[c].split(', ', 1)[1]
        self.refused('AP 4.03', 'storyline')

    def test_removed_feature(self):
        self.row[self.cell('Feature IDs')] = ''
        self.refused('AP 4.03', 'feature')

    def test_missing_step(self):
        self.tabs['Steps'].remove(self.row)
        self.refused('AP 4.03', 'missing')

    def test_reworded_storyline(self):
        self.tabs['Storylines'][1][col(self.tabs, 'Storylines', 'Ends when')] = 'Something else.'
        self.refused('Ends when')

    def test_reworded_feature(self):
        self.tabs['Features'][1][col(self.tabs, 'Features', 'Description')] = 'Something else.'
        self.refused('Description')


class Example(unittest.TestCase):
    def test_the_small_example_builds(self):
        with tempfile.TemporaryDirectory() as tmp:
            tabs, _ = b.build(ROOT / 'examples/bookshop', ROOT / 'src', Path(tmp, 'site'), Path(tmp, 'sheet'))
            self.assertEqual(len(tabs['Steps']) - 1, 2)
            self.assertIn('Bookshop', Path(tmp, 'site/index.html').read_text(encoding='utf-8'))


class Docs(unittest.TestCase):
    def test_numbers_in_the_docs(self):
        n = {k: len(TABS[k]) - 1 for k in ('Journeys', 'Storylines', 'Steps', 'Features')}
        readme = (ROOT / 'README.md').read_text(encoding='utf-8')
        setup = (ROOT / 'docs/google-sheet-setup.md').read_text(encoding='utf-8')
        self.assertIn(f"{n['Journeys']} journeys, one per role, split into {n['Storylines']} storylines", readme)
        self.assertIn(f"| {n['Steps']} steps, each with", readme)
        self.assertIn(f"| {n['Features']} features, linked", readme)
        self.assertIn(f"{n['Steps']} steps, {n['Features']} features.", setup)


class BadContent(unittest.TestCase):
    """Break the source files' content; the build must refuse it."""

    def setUp(self):
        self.src = copy.deepcopy(SRC)
        self.steps = self.src['journeys'][0]['steps']

    def refused(self, *words):
        try:
            problems = b.structure_problems(b.make_tabs(self.src))
        except b.ContentError as e:
            problems = e.problems
        self.assertTrue(any(all(w in p for w in words) for p in problems), problems)

    def step(self, ref):
        return next(s for j in self.src['journeys'] for s in j['steps'] if s['ref'] == ref)

    def test_merge_across_phases(self):
        self.src['changes']['merges'].append({'remove': 'AP 9.03', 'into': 'AP 4.03', 'why': 'Looks similar.', 'date': '1 Dec 2026'})
        self.refused('AP 9.03', 'AP 4.03', 'different')

    def test_change_without_a_reason(self):
        self.src['changes']['rewordings'].append({'ref': 'AP 4.03', 'field': 'should', 'to': 'Shorter.', 'why': '', 'date': '1 Dec 2026'})
        self.refused('AP 4.03', 'reason')

    def test_storyline_that_skips_sign_in(self):
        self.step('AP 1.01')['stories'] = ['2']
        self.refused('J-AP-1', 'starts')

    def test_unknown_feature(self):
        self.step('AP 4.03')['feats'].append('ZZZ-99')
        self.refused('AP 4.03', 'ZZZ-99')

    def test_unused_feature(self):
        self.src['features'].append({**self.src['features'][0], 'code': 'ACC-98', 'name': 'Nobody uses this'})
        self.refused('Nobody uses this', 'no step')

    def test_step_on_no_storyline(self):
        self.step('AP 4.03')['stories'] = []
        self.refused('AP 4.03', 'no storyline')

    def test_step_without_a_title(self):
        self.step('AP 4.03')['want'] = ''
        self.refused('AP 4.03', 'I want to')

    def test_misspelt_field(self):
        story = next(s for s in self.src['pilot']['J-AP']['stories'] if s.get('leaves'))
        story['leave'] = story.pop('leaves')
        self.refused('J-AP-ADD1', 'leave')

    def test_storyline_without_an_end(self):
        del self.src['journeys'][0]['stories'][0]['ends']
        del self.src['pilot']['J-AP']['stories'][0]['howto']
        self.refused('J-BO-1', 'ends')
        self.refused('J-AP-ADD1', 'howto')

    def test_the_same_field_twice(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp, 'approver.md')
            text = (ROOT / 'content/journeys/approver.md').read_text(encoding='utf-8')
            path.write_text(text.replace('\nends: ', '\nends: One end.\nends: ', 1), encoding='utf-8')
            with self.assertRaisesRegex(b.ContentError, 'ends.*twice'):
                b.read_journey(path, 'Original')

    def test_rewording_to_nothing(self):
        self.src['changes']['rewordings'][0]['to'] = ' '
        self.refused('AP 9.03', 'empty')

    def test_decision_with_a_blank_answer(self):
        next(d for d in self.src['decisions'] if d['status'] == 'Decided')['answer'] = ' '
        self.refused('Decision', 'answer')

    def test_decision_with_a_misspelt_field_or_origin(self):
        self.src['decisions'][0].update(detail='Something', origin='Aditional')
        self.refused('Decision', '“detail”')
        self.refused('Decision', 'Aditional')

    def test_feature_with_an_unknown_role(self):
        self.src['features'][0]['roles'] = 'All staff, Aprover'
        self.refused(self.src['features'][0]['code'], 'Aprover')

    def test_preparation_with_a_reversed_range(self):
        self.src['journeys'][0]['before'][0]['refs'] = '1.04-1.01'
        self.refused('J-BO', '1.04-1.01')

    def test_preparation_by_nobody(self):
        self.src['journeys'][0]['before'][0]['who'] = ''
        self.refused('J-BO', 'who')

    def test_sample_result_in_the_wrong_journey(self):
        self.src['sample']['journeys']['J-AP']['marks']['BO 2.04'] = ['pass', 'A note.']
        with self.assertRaisesRegex(b.ContentError, 'BO 2.04'):
            b.make_sample(self.src, b.make_tabs(self.src))

    def test_misspelt_sample_result(self):
        self.src['sample']['journeys']['J-AP']['marks']['AP 4.03'] = ['partial', 'A note.']
        with self.assertRaisesRegex(b.ContentError, 'partial'):
            b.make_sample(self.src, b.make_tabs(self.src))

    def test_leaving_out_a_step_that_is_not_on_the_route(self):
        self.src['pilot']['J-AP']['stories'][0]['leaves'] += ' 9.01'
        self.refused('J-AP-ADD1', '9.01')

    def test_unknown_key_feature(self):
        self.src['pilot']['J-AP']['stories'][0]['key'] += ', ZZZ-98'
        self.refused('J-AP-ADD1', 'ZZZ-98')

    def test_following_an_unknown_storyline(self):
        self.src['pilot']['J-AP']['stories'][0]['follows'] = '99'
        self.refused('J-AP-ADD1', '99')

    def test_step_on_an_unknown_storyline(self):
        self.step('AP 4.03')['stories'].append('99')
        self.refused('AP 4.03', '99')

    def test_rewording_an_unknown_field(self):
        self.src['changes']['rewordings'].append({'ref': 'AP 4.03', 'field': 'title', 'to': 'Other.', 'why': 'Clearer.', 'date': '1 Dec 2026'})
        self.refused('AP 4.03', 'title')

    def test_step_that_needs_a_later_feature(self):
        self.step('AP 4.03')['feats'].append('PRD-05')
        self.refused('AP 4.03', 'PRD-05', 'Phase 2')

    def test_decision_with_an_unknown_status(self):
        self.src['decisions'][0]['status'] = 'Opne'
        self.refused('Opne')

    def test_decision_without_its_answer(self):
        self.src['decisions'][0].update(status='Decided', answer='')
        self.refused('Decision', 'answer')

    def test_summary_that_names_an_unknown_storyline(self):
        self.src['journeys'][0]['summary'] += ' And more (J-BO-77).'
        self.refused('J-BO', 'J-BO-77')

    def test_summary_that_misses_a_storyline(self):
        self.src['journeys'][0]['summary'] = self.src['journeys'][0]['summary'].replace('J-BO-7', 'later')
        self.refused('J-BO', 'J-BO-7')

    def test_duplicate_step(self):
        self.step('AP 4.03')['want'] = self.step('AP 4.04')['want']
        self.refused('same', 'AP 4.03')


if __name__ == '__main__':
    unittest.main()
