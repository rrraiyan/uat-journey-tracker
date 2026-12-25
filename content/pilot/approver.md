# J-AP Approver

## Storylines
+1 | Approves from a phone
follows: 1
leaves: 4.09
key: APR-11, ACC-02
who: Approver who spends most days travelling between small branches.
ends: The loan is decided from the phone, with nothing skipped that a desk user would have had to read.
howto: Use a phone about 375 px wide on a slow mobile connection, and switch to flight mode once during the review.
example: Ilse Navarro covers four branches and decides Pell & Daughter Bakery's 18,000 van loan from the car park of the second.
+2 | Decides with a screen reader
follows: 1, 4
key: APR-12, DOC-01
who: Approver who is blind and works by keyboard with a screen reader.
ends: One loan is approved and one is declined without help and without a mouse.
howto: Turn the monitor off. Use only the keyboard and a screen reader such as NVDA or VoiceOver.
example: Samuel Okonjo-Hale reads a case by headings, compares the affordability table month by month, and declines with two reasons.

## Before testing
Pilot branch manager | Lends a phone with a slow connection and a test account whose limit is 20,000. | P01, P02, P03

## Steps
P01 Must P1 +1 APR-11 APP-01 after 4.01
I want to review a case on my phone without missing anything important.
> The five key answers fit on the first screen, and tables turn into cards I can read without scrolling sideways. The approve button appears only after I have opened every section that needs reading, as it does at a desk.
P02 Must P1 +1 APR-11 after 4.03
Problem: the connection drops while I'm reading.
> What I have opened stays readable, and a line says when it was last updated. I can write my reasons offline, but I can't send a decision until I'm connected and the case has been checked for changes.
P03 Must P1 +1 APR-11 ACC-02 after 5.01
I want to confirm an approval on my phone with my fingerprint or face.
> The phone's own check replaces typing a code, only on a phone I registered at a desk. A lost phone can be blocked by me or by support within a minute, and decisions already sent from it stay valid.
P04 Must P1 +2 APR-12 CRD-01 after 4.03
I want to read the charts and tables by ear.
> Every chart has a table with the same figures, headed by one sentence that gives its point. Tables announce their row and column, and marked months are named in words, so nothing depends on colour alone.
P05 Should P1 4,+2 APR-12 APR-03 after 5.06
I want to hear clearly what went wrong when a decision is refused.
> When a form can't be sent, the cursor moves to the first problem and it is read out, with how to fix it. My reasons aren't lost. After a decision, one sentence confirms what was decided and what happens next.
