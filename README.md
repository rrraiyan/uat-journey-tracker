# UAT Journey Tracker

[![CI](https://github.com/rrraiyan/uat-journey-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/rrraiyan/uat-journey-tracker/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Turns a long list of software requirements into routes a tester can walk from start to finish, and shows what passed, what failed and what is still missing.**

User acceptance testing is the last check before launch, when the people who will use a system try it for themselves. It usually runs from a spreadsheet with hundreds of rows, and nobody can tell which of them belong together. This tracker began as my work on a real product. The demo uses a made-up one: TB-Lend, a loan platform for small businesses.

[![The Approver journey as a map: nine storylines as coloured lines across ten stages, with the number of steps in each, and 40 of 55 steps tested](docs/images/journey.png)](https://rrraiyan.github.io/uat-journey-tracker/#J-AP)

*One role, nine ways through the product. Click a line to see only its steps.*

[![The dashboard: 69% of 410 steps tested, 62% of features built, 19 items that need attention, and the test results of each journey](docs/images/dashboard.png)](https://rrraiyan.github.io/uat-journey-tracker/)

*Where the launch stands. Every number opens the list behind it.*

**[Open the live demo](https://rrraiyan.github.io/uat-journey-tracker/)** and mark a few results. They stay in your browser.

## What it answers

| You want to know | What the tracker shows |
|---|---|
| What does this kind of user do, from beginning to end? | 7 journeys, one per role, split into 55 storylines. Each names a person, a starting point and an end |
| What exactly do I test? | 410 steps, each with what the user wants and what should happen |
| Who has to prepare something first? | A list for every journey, with the steps it is needed for |
| Which feature does this step rely on? | 116 features, linked to their steps in both directions, with build progress |
| What needs attention today? | Failing steps, blocked features and open decisions, on one dashboard |

[![Steps of one storyline, each with what the user wants, what should happen, the features it uses and the result a tester gave it](docs/images/steps.png)](https://rrraiyan.github.io/uat-journey-tracker/#J-AP-2)

*A tester reads a step, tries it in the product and marks the result.*

## Run it on your computer

You need [Git](https://git-scm.com/downloads) and [Python](https://www.python.org/downloads/) 3.10 or newer. There are no packages to install.

**Windows (PowerShell)**

```powershell
git clone https://github.com/rrraiyan/uat-journey-tracker.git
cd uat-journey-tracker
py build.py
py -m http.server 8000 --directory site
```

**macOS and Linux**

```bash
git clone https://github.com/rrraiyan/uat-journey-tracker.git
cd uat-journey-tracker
python3 build.py
python3 -m http.server 8000 --directory site
```

The build prints this line when everything is in order:

```
7 journeys, 55 storylines, 410 steps, 116 features, 12 decisions. Nothing lost from the sources. Sample: 282 steps marked.
```

Open <http://localhost:8000>. Press Ctrl+C in the terminal to stop.

If PowerShell doesn't recognise `py`, use `python` instead. If port 8000 is taken, use another number in both places.

## Use it for your own project

[`examples/bookshop`](examples/bookshop) is a complete project with one journey and two steps. Copy it and build your copy (on macOS and Linux, write `python3` instead of `py`):

```
cp -r examples/bookshop my-project
py build.py --content my-project
py -m http.server 8000 --directory site
```

1. Put your product and company name in `my-project/settings.json`.
2. List your features in `my-project/features.md`.
3. Write your steps in `my-project/journeys/customer.md`. For every other role, add a file and list its name under `journeys` in `settings.json`.
4. Build again and reload the page. If something is missing or misspelt, the build stops and names the line or step.

[Writing the content](content/README.md) explains the format. To share results with a team, [put it in a Google Sheet](docs/google-sheet-setup.md).

## How it is built

```
content/      requirements as plain text, from two sources
   │
build.py      merges and numbers them, then compares the result with the sources, sentence by sentence
   │
   ├─ site/   the web page, in plain JavaScript
   └─ sheet/  the same page for a Google Sheet, with shared results, access codes and a change log
```

- **No requirement disappears.** If one sentence is missing or changed without a recorded reason, the build stops and names it.
- **Results stay on the right step.** Adding a step renumbers the ones after it, so every result is saved with a reference that never changes.
- **Easy to read for everyone.** It works on a phone and in light or dark mode, and its text meets the 4.5:1 contrast standard.

[How it works](docs/how-it-works.md) explains these decisions.

## Tests

The Sheet tests need [Node.js](https://nodejs.org) 22 or newer. Run `build.py` first.

```
py -m unittest discover tests
node --test tests/sheet.test.js
```

The first set breaks the content on purpose, one mistake at a time, and expects the build to refuse it. The second runs the Google Sheet code against a stand-in Sheet. Both run on Windows, macOS and Linux after every push.

## License

[MIT](LICENSE)
