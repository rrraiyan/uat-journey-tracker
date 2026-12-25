# J-CA Credit Analyst

## Storylines
+1 | Assesses a business paid in cash
follows: 1
leaves: 4.02 4.06 7.01
key: DOC-07, CRD-10
who: Analyst whose applicant has four weeks of recorded takings and no bank statements.
ends: The recommendation rests on checked takings, and the approver can see how sure we are.
howto: Use the test trader with 28 days of takings, two of them missing and one unusually high.
example: Yusuf Tennant assesses Kofi Brandvold's shoe repair stall for 2,000.

## Before testing
Pilot branch manager | Provides one trader with a finished four-week cash record. | P01, P02

## Steps
P01 Should P1 +1 DOC-07 CRD-01 after 4.07
I want to turn four weeks of takings into a careful yearly figure.
> The page takes the middle and not the best week, lowers it by season and shows the range. Stock purchases must fit the sales within a margin. The result is marked as an estimate wherever it appears.
P02 Must P1 +1 DOC-07 CHK-06 after 5.04
Problem: the takings look too regular to be true.
> Days with the same amount, round figures or entries made all at once are pointed out. I can ask the officer to visit unannounced on a market day. A strange pattern alone never leads to a decline.
