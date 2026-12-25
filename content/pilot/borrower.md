# J-BO Borrower

## Storylines
+1 | Applies with a basic phone
follows: 2
start: P01
leaves: 1.01 1.02 3.04 4.05 5.01 5.05 6.01 6.03 6.05 7.01 8.01 8.02 8.03 12.01 12.05
key: APP-13, COM-04, COL-11
who: Owner with a phone that can only call and text.
ends: The loan is running, and everything important has reached the owner by text or on paper.
howto: Use a phone without internet. Do every borrower step by text message, by call or at the branch desk.
example: Salome Dube sells vegetables from a stall, applies for 1,500 by text and repays at the branch counter.
+2 | Has only cash income
follows: 2
leaves: 8.02 8.03
key: DOC-07, COL-11
who: Market trader who is paid in cash, so the bank account shows almost none of the sales.
ends: Four weeks of recorded takings were accepted as proof of income, and the loan is decided on them.
howto: Use a test business whose bank account shows almost no sales. Enter takings for 28 days, with two days missing.
example: Kofi Brandvold repairs shoes at two markets and records his takings every evening.

## Before testing
Pilot branch manager | Has the text message number switched on, a printed copy of each letter and a second person to witness a signature. | P01, P02, P03, P06
Relationship Officer | Has agreed a four-week cash record with one test trader. | P04, P05

## Steps
P01 Should P1 +1 APP-13 after 1.04
I want to ask for a loan by text message.
> I text one word to the number on the poster and get five short questions, one at a time, in my language. I can stop with one word. At the end I have a visit booked, and the messages cost no more than a normal text.
P02 Must P1 +1 APP-13 COM-04 after 5.05
I want to follow my application without internet.
> I get a text at each stage with what happens next and who will call. If the date moves, I hear it before I have to ask. Texting "status" brings the answer within a minute, and "help" gets me a call the same day. Letters are printed at the branch.
P03 Must P1 +1,+2 COL-11 after 8.05
I want to repay in cash at the branch.
> The money is counted in front of me. I get a printed receipt before I leave the counter, and a text with the amount and what is left, at the latest when the branch is online again. The payment counts from the minute I paid.
P04 Should P1 +2 DOC-07 after 4.05
I want my daily takings to count as proof of income.
> For four weeks I enter one amount each evening, by text or in the app, and photograph what I buy for stock. I see what is still missing. A forgotten day can be added the next day and is marked as added later.
P05 Must P1 +2 DOC-07 APP-05 after 4.05
Problem: my takings and my stock purchases don't fit together.
> I'm asked about the days that look odd before anyone draws a conclusion. I can explain, for example a wedding order. The explanation is kept with the figures, and one odd week doesn't mean starting again.
P06 Must P1 +1 AGR-01 AGR-02 after 6.05
I want the offer explained to me and to sign it on paper.
> The officer reads out the amount, the instalment, the total cost and what I must bring before the money is paid. I sign in front of the officer and a second member of staff, and one copy is mine. I can think about it at home and come back within the 14 days.
