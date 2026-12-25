# Writing the content

Everything the tracker shows comes from this folder. Run `python build.py --check` after a change: it names the line or the step if something is wrong.

To start a project of your own, copy [`examples/bookshop`](../examples/bookshop) and build it with `python build.py --content my-project`. It has the same files as this folder, filled in as briefly as possible.

| File | What is in it |
|---|---|
| `journeys/*.md` | One journey per role, from the requirements workbook |
| `pilot/*.md` | What the pilot branch added to a journey. Optional |
| `features.md` | The features that steps rely on |
| `changes.json` | Steps that were reworded or merged, with the reason |
| `decisions.json` | Open and settled questions |
| `sample.json` | The made-up test results in the demo. In your own project, leave it as it is in the example |
| `settings.json` | Product name, company name and the order of the journeys |

## A journey

```
# J-AP Approver
role: Approver
tab: AP Approver
title: Approver journey: from a finished assessment to a decision that stands up later
summary: Loans within the limit (J-AP-1) and above it (J-AP-2).
description: The person who says yes or no.
```

The summary must name every storyline of the workbook.

### Storylines

```
## Storylines
1 | Approves within their own limit
who: Branch credit manager with a personal limit of 50,000.
starts: An analyst submits a recommendation for a loan inside the limit.
ends: The borrower has the offer, and the decision is on the case.
example: Maren Oduya approves 32,000 for Pell & Daughter Bakery.
```

| Field | Needed | Meaning |
|---|---|---|
| `who`, `starts`, `ends`, `example` | yes | The person, the first event, the result and one concrete case |
| `start` | no | The first step, if it isn't the first one of the journey |
| `setup` | no | Something to do beforehand, and its step: `the handover accepted = 2.03` |

### Before testing

```
## Before testing
Credit Analyst | Submits five assessed cases. | 3.01-3.03, 4.01-4.08
```

Who prepares what, and for which steps.

### Steps

```
## 4 Review the case
4.03 Must P1 1,2 CRD-01 CRD-04
I want to know whether the business can afford the repayments.
> I see 12 months of money in and out, with the proposed repayment drawn on top.
```

The first line holds the reference, the priority (`Must`, `Should`, `Could`), the phase (`P1`, `P2`, `P3`, or `X` for an optional add-on), the storylines (`*` for all) and the features. The second line starts with `I want` or `Problem:`. The third says what should happen.

Steps appear in the order of the file. A reference never changes and is never used twice, because saved results depend on it. To move a step, move its three lines and leave the reference alone.

## The pilot branch

The same format, with a few differences:

- Storylines are numbered `+1`, `+2` and need no `starts`, but always `follows` and `howto`. `follows: 1, 4` names the storylines whose steps they take over, and `leaves: 4.09` the steps they skip. `key` lists the features that matter most, and `howto` tells the tester how to act the part.
- Steps are numbered `P01`, `P02` and end with their place: `after 4.03`.

## A feature

```
ACC-04 Must P1 | Cover for absence | Approver, Platform Admin | APR-02
An approver hands their queue to one named colleague between two dates.
pilot: PB-07 Holiday cover ended a day late in the old system
```

Code, priority and phase, then name, roles and related features. The next line describes it. Three fields are optional: `note`, `pilot` for feedback from the pilot branch, and `only: pilot` for a feature that nobody else asked for.
