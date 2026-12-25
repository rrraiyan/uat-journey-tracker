# J-OP Loan Operations

## Storylines
+1 | Takes cash at the branch counter
follows: 3
leaves: 4.02 4.03 5.05 5.07 5.08
key: COL-11, PAY-10
who: Teller in a small branch who also does other work.
ends: The cash in the drawer, the receipts and the loans agree at closing time.
howto: Use a counter with a receipt printer. Disconnect the network for ten minutes in the middle of a payment.
example: Nadine Osei takes 140 from Salome Dube while the branch line is down.

## Before testing
Pilot branch manager | Opens a cash drawer with a known amount and a second person for the closing count. | P01, P02, P03

## Steps
P01 Must P1 +1 COL-11 PAY-07 after 5.02
I want to take a cash repayment without a mistake.
> I find the loan by phone number and read the name back. I enter the notes and coins, and the page adds them up. The receipt prints twice, one is signed, and the borrower gets a text before leaving, or as soon as the line is back.
P02 Must P1 +1 COL-11 PAY-10 after 5.04
Problem: the line goes down in the middle of a payment.
> The payment is kept on the counter's computer with its own number, and the receipt says so. When the line is back, it is sent once with the right time. I can see which payments are still waiting to be sent.
P03 Must P1 +1 COL-11 PAY-11 after 5.06
I want to count the drawer at the end of the day.
> A second person counts without seeing the expected amount. A difference is shown to both and to the manager, with the last ten payments to check. We can't balance it from our own pockets, and the page says so.
