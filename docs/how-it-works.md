# How it works

## Three layers

| Layer | What it is | Example |
|---|---|---|
| Journey | Everything one role does in the product | `J-AP`, the Approver |
| Storyline | One complete route through a journey, for one kind of person | `J-AP-2`, approves with a second approver |
| Step | One thing to test: what the user wants, and what should happen | `J-AP21`. A step has no dash before its number |

A step can belong to several storylines, so signing in is written once and tested on every route. A storyline from the pilot branch follows an existing one: it takes over its steps, adds its own and names the ones it leaves out.

## Nothing gets lost

The content comes from two sources, a requirements workbook and feedback from a pilot branch. `build.py` works in two halves that don't trust each other:

1. `make_tabs()` merges the sources, puts the steps in order and numbers them.
2. `source_problems()` reads the sources again and compares them with the result, one sentence at a time: wording, priority, phase, storylines and features.

A requirement can be reworded or merged only through `content/changes.json`, with a reason and a date. The build refuses anything else and names the step. The page repeats part of this check in the browser, under **Content check** on the Dashboard.

Other mistakes that stop the build: a step on no storyline, a feature no step uses, a first-phase step that needs a later feature, a storyline that doesn't start with its own first step, and a misspelt field name.

## Numbers that change, references that don't

Steps are numbered in page order, so a new step moves every number after it. That is good for reading and bad for saved results: a note about step 43 would end up on another step.

So each step also has a permanent reference, such as `AP 4.03`. The page sends it with every result, and the Sheet stores it. When new content is imported, results are looked up by reference and get their new number. If two steps were merged, the result follows the merge. If a step was removed, its result is kept and marked `retired`.

An import can stop halfway, because Google ends a script after a few minutes. While it runs, the page says that the content is being updated and shows nothing half-finished. Running it again completes it.

## One page, two places to run

`src/app.js` talks to a small interface with a handful of calls: load the content, load the results, save one, check an access code. There are two versions of it.

| | Demo site | Google Sheet |
|---|---|---|
| Content | JSON files made by the build | Tabs in the Sheet |
| Results | The visitor's own browser | Tabs in the Sheet, shared by the team |
| Who may mark | Everyone | The owner's organisation, and people with an access code |

The demo can imitate the awkward cases. Add one of these to the address:

| Address ends in | What happens |
|---|---|
| `?mock=vendor` | You are an outside visitor. You can only look until you enter the code `DEMO-CODE-0001` |
| `?mock=readonly` | Saving is refused |
| `?mock=fail` | Saving fails as if the connection had dropped |
| `?mock=down` | Nothing can be loaded |

## Tests

```
python build.py
python -m unittest discover tests
node --test tests/sheet.test.js
```

The Python tests break the content on purpose, one mistake at a time, and expect the build to refuse it. The Node tests run the real server code against a strict stand-in for Google Sheets: they import one release, save results, import a second release with steps added, moved, merged and removed, and check that every result is still on the right step.
