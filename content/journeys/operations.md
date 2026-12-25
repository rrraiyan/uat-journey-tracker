# J-OP Loan Operations
role: Loan Operations
tab: OP Loan Operations
title: Loan operations journey: from an approval to money sent, money matched and a loan closed
summary: A standard pay-out (J-OP-1), a pay-out in stages with security (J-OP-2), the day's repayments (J-OP-3), a mistake put right (J-OP-4), a loan closed (J-OP-5), advances on invoices (J-OP-6) and orders bought through a partner (J-OP-7).
description: The team that makes sure the right amount reaches the right account once, that every repayment finds its loan and that the books agree at the end of the day. Two people for every movement of money.

## Storylines
1 | Pays out a standard loan
who: Operations officer who prepares pay-outs, and a colleague who releases them.
starts: An accepted offer arrives from the borrower.
ends: The money has reached the borrower's account and the schedule is running.
example: Rosa Whitlock prepares 32,000 for Pell & Daughter Bakery, and Idris Falk releases it.
2 | Pays out in stages against security
who: Officer with a building or equipment loan.
starts: A signed loan with security and a stage plan arrives.
ends: The last stage is paid, and every claim on security is registered.
example: Rosa Whitlock pays Corrigan Joinery in three stages as the workshop goes up.
3 | Matches the day's repayments
who: Officer on the morning shift.
starts: The overnight bank and wallet files have arrived.
ends: Every payment is on a loan or on a list with an owner, and the books agree.
example: Idris Falk places 412 of 420 payments before ten and works on the other eight.
4 | Puts a mistake right
who: Officer who finds a wrong amount, date or account.
starts: A borrower, a colleague or the morning check reports a mistake.
ends: The borrower has been put in the position they should have been in, and the file shows how.
example: A fee was charged twice to Bram Okafor. Rosa Whitlock reverses it, and he gets a message with the amount.
5 | Closes a loan and returns the security
who: Officer who closes loans.
starts: A borrower asks for a settlement figure or pays the last instalment, or an approved write-off arrives.
ends: The loan is closed in our books, claims are removed and papers have been returned.
example: Idris Falk closes Hanne Pell's oven loan five months early.
6 | Advances money on invoices
who: Officer for invoice finance.
starts: A borrower's customer has confirmed an invoice.
ends: The customer has paid, and the borrower has received the rest.
example: Rosa Whitlock advances 19,200 on Brandt Scaffolding's invoice of 24,000.
7 | Pays a partner for its customers' orders
who: Officer who settles with suppliers that offer our loans.
starts: The day's orders from a partner have been approved and signed.
ends: The partner has been paid once for all of them, and returned goods have made the loans smaller.
example: Idris Falk pays Fernway Trade for eleven orders. A week later Aya Lindholm sends two boxes of toys back.

## Before testing
Platform Admin | Creates two operations officers and one supervisor, and connects a test bank and a test wallet. | 1.01-1.03, 3.05-3.07, 5.01
Approver | Approves three loans: one simple, one with conditions and stages, one that was withdrawn. Also approves one write-off and one settlement for less. | 2.01-2.05, 7.07
Borrower | Accepts two offers, and changes the bank account on one of them. | 2.01, 3.01-3.03
Collections | Agrees one new payment plan. | 4.03
Compliance | Clears one held payment and stops another. | 2.04, 3.02
Credit Analyst | Has one customer with an approved limit and a confirmed invoice of 24,000. | 8.01-8.04, 8.07
Test partner | Sends a day's orders that borrowers have signed, one of them withdrawn, and reports one return. | 8.05-8.06

## 1 Sign in
1.01 Must P1 * ACC-01 ACC-03
I want to sign in to the work of my shift.
> I sign in with my work account and see today's pay-outs, unmatched payments and closings with their deadlines. I can't open an application that is still being decided, and I can't change a customer's income or score.
1.02 Must P1 * ACC-02 ACC-03
I want to be stopped from preparing and releasing the same payment.
> The release button is off for anything I prepared, changed or requested. It also stays off if I switch role during the day. The second person must use their own device and a second check.
1.03 Must P1 1,3 ACC-04 PAY-01
Problem: only one person is in the office today.
> Payments can be prepared but not released. The page lists who else may release them, also at other branches, and lets me ask them. Nobody can lift the rule for a day, and the supervisor sees that payments are waiting.

## 2 Prepare the agreement
2.01 Must P1 1,2,7 AGR-03 AGR-01
I want the agreement to be filled in from the approval.
> Amount, term, rate, conditions and names come from the approved case and can't be typed over. If a clause for this product is missing, the document can't be made. I see a preview in both languages before it goes out.
2.02 Must P1 1,2,7 AGR-02 APP-06
I want to see who has signed.
> Each signatory is listed with sent, opened and signed, and the time. I can correct an email address or a mobile number after a check, and the link sent to the wrong address stops working. The agreement is complete only when everyone has signed. A paper signature counts only after I have compared the scan with the original.
2.03 Must P1 1,2 APR-04 PAY-01
I want to check that every condition before pay-out is met.
> The conditions are a list with the proof beside each. I accept or refuse with a reason. If the approver wanted to see the proof, it goes there. While one is open, the pay-out button names it instead of just being grey.
2.04 Must P1 1,2,7 CHK-03 CHK-02
I want the checks to be fresh on the day we pay.
> Names are screened again on the day of the pay-out, and a credit report older than 30 days blocks it. A new match stops the payment and goes to compliance. I see "being checked" and not the reason.
2.05 Must P1 1 APP-09 AGR-01
Problem: the borrower withdraws while I'm preparing the pay-out.
> The case is stopped at once, and what I prepared is cancelled and can't be released. I see who withdrew and when. If the money left a minute before, the page starts the cooling-off steps instead.

## 3 Pay out
3.01 Must P1 1,2,7 PAY-03
I want to be sure that the account belongs to the borrower.
> The bank confirms the name on the account as match, close or no match. For a close match I compare the names and note why it is right. With no match the payment can't be prepared at all. When the money goes straight to a seller or a partner, the account is checked against the name on the invoice or the contract instead.
3.02 Must P1 1 PAY-03 CHK-06
Problem: the borrower changed the account an hour before the pay-out.
> The change waits 24 hours, and the borrower is called on the old number. I see who called and what was said. An account that is already used by another borrower is stopped and passed to compliance.
3.09 Must P1 1,2 AGR-04 CRD-07
I want to register our claim on the security.
> The register form is filled in from the case. I add the number and the date when it is confirmed. Money for that asset can't leave before then. If someone registered a claim before us, the case goes back to the analyst.
3.03 Must P1 1,2 PAY-01 PAY-04
I want to prepare a pay-out with nothing left to type.
> Amount, account and reference are filled in from the agreement. I confirm the date, and the schedule is worked out from the day the money arrives. A pay-out after three in the afternoon is planned for the next working day.
3.04 Must P1 1,2 PAY-01 ACC-02
I want to release a colleague's payments after really looking at them.
> I see the approved terms and the payment side by side, with differences marked. I release them one by one above 25,000, and smaller ones as a group after opening each. My name and the time are recorded.
3.05 Must P1 1 PAY-10
Problem: the bank connection breaks off just as I press release.
> The payment shows "not yet known" and not "failed". It can't be sent again until the bank has answered. If it did go through, it is marked as sent by itself. I'm told when that is settled.
3.06 Must P1 1 PAY-03 COM-03
Problem: the bank sends a payment back.
> The returned money is held for that loan, interest stops from that day and the borrower gets a message asking to check the account. I see the bank's reason in plain words. The new payment goes through every check again.
3.07 Must P1 2 PAY-02 DOC-01
I want to pay the next stage of a loan.
> The request shows the plan, what has been paid and the new proof. I compare the photo or invoice with the stage. I can pay less than asked with a reason, and the borrower's schedule changes to what was really paid.
3.08 Should P1 2 PAY-02 APP-10
Problem: the stage is finished on paper, but the officer saw an empty site.
> I can put the stage on hold and ask for a visit. The officer's report and the borrower's proof are shown together. The borrower is told that a visit is needed and when, without being accused of anything.
3.10 Should P1 2 AGR-05
I want to know which insurance policies are about to end.
> A list shows policies that end in the next 30 days and those that have ended. The borrower has been reminded already. I can enter a new policy or pass the case on, and nothing is charged without a letter that announced it.
3.11 Should P1 2 AGR-04 AGR-05
Problem: an officer reports that something we hold as security is missing or damaged.
> The report and its photo open beside the entry in the register. No further stage is paid until this is cleared up. I ask the borrower and the insurer, and pass the case to the analyst if the loan isn't covered any more.

## 4 Keep the schedule right
4.01 Must P1 1,2,3 PAY-04 PAY-12
I want to see how each instalment was worked out.
> Any figure opens to show the days, the rate and the balance it was based on. The sum of the parts matches the instalment to the last cent. The same calculation is what the borrower and support see.
4.02 Must P1 3 PAY-05
I want the automatic collections for tomorrow to be right.
> The list for tomorrow is ready at noon. It leaves out loans with a plan, a pause, a dispute or a death. I can take one out with a reason. After the file is sent, the total and the number are confirmed by the bank.
4.03 Must P1 3 COL-01 PAY-04
I want to put an agreed new plan in place.
> The approved plan is shown beside the old schedule. When I confirm it, the new one starts on its date, and collections and reminders follow it. The old schedule is kept. I can't change the terms, only accept them or send them back.
4.04 Must P1 5 AGR-07 PAY-12
I want to handle a loan that is given back in the first week.
> The page shows the amount to be returned with interest for the days used and no fee. When it arrives, the loan is cancelled, the claim on security is removed and the borrower gets a letter the same day.

## 5 Match the money
5.01 Must P1 3 PAY-07
I want most payments to find their loan without me.
> Each payment is compared by reference, amount, payer and date. Certain ones are entered with the date they were paid, not the date we saw them. I see how many were matched, and a sample of ten to check.
5.02 Must P1 3 PAY-07 PAY-08
I want to place a payment that wasn't matched.
> I see up to three likely loans with the reason for each. I choose one, split the payment between loans or put it on the list of money we can't place. I can teach the system a payer's usual spelling.
5.03 Must P1 3 PAY-08 COM-03
Problem: nobody knows who sent this payment.
> The money is kept apart and is counted as a debt we owe. After three days I ask the sending bank, and after 30 days it goes back. No borrower with a similar amount open gets a reminder while this is unclear.
5.04 Must P1 3 PAY-05 COL-04
Problem: a collection comes back because the account was empty.
> The instalment is open again, and one more attempt is planned for the day the borrower chose. No fee is added for the first time. Collections sees it the same morning, and the borrower gets a friendly message.
5.05 Must P1 3 PAY-06 PAY-11
I want wallet and card payments to be checked as well.
> Payments the borrower already sees as paid are compared with what the provider really sends us, after its fee. A difference is listed by provider. The borrower's balance doesn't change because a provider is late.
5.06 Must P1 3 PAY-11
I want to close the day with books that agree.
> The page compares loans, bank and accounting. Each difference has an amount, an age and an owner. I can close the day with open differences only if each is explained, and differences older than five days go to the supervisor.
5.07 Must P1 3 REP-09
I want the accounting file to be right the first time.
> The file is made after the day is closed, and its totals are shown beside ours. If accounting refuses it, I see the line and the reason. Sending it again replaces the first one and never doubles it.
5.08 Must P1 3 CHK-02
I want the credit bureau to get the right payment record every month.
> The file gives the state of each loan: paid on time, late, on a new plan or closed. Amounts in dispute are marked. If a borrower shows that an entry is wrong, I correct it within ten working days, and the page shows when the bureau has confirmed it.

## 6 Put mistakes right
6.01 Must P1 4 PAY-13 REP-01
I want to reverse a wrong entry without hiding it.
> I choose the entry and the reason, and see what the balance and schedule would become. A colleague approves it. Both entries stay visible, linked to each other, and interest is worked out as if the mistake hadn't happened.
6.02 Must P1 4 PAY-13 PAY-10
Problem: we paid the same loan out twice.
> The second payment is flagged within minutes. The page asks the bank to recall it, stops the schedule for that amount and gives me the words for a call to the borrower. The borrower never pays interest on our mistake.
6.03 Must P1 4 PAY-07 PAY-13
Problem: a payment was entered on the wrong person's loan.
> I move it with its original date. Late fees and reminders that followed from the mistake are taken back on the right loan. Both borrowers get a correct statement, and neither learns the other's name.
6.04 Must P1 4 PAY-12 PAY-13
I want to refund a fee that shouldn't have been charged.
> I search for all loans with the same mistake and not only this one. The refund goes to the account the money came from. The borrower gets a message with the amount and an apology, and the number of cases is reported.
6.05 Must P1 4 COL-08 COM-02
I want to check a balance that a borrower disputes.
> The loan is shown as a list of every movement since the first day, with my own sum at the side. I can't be the person who made the disputed entry. My answer goes to the person who writes to the borrower.
6.06 Should P1 4 PAY-13 DOC-01
I want to give back money that was paid too much.
> I see the overpayment, where it came from and whether the borrower has another loan. The borrower chooses between a refund and using it there. A refund to a different account needs the same checks as a pay-out.
6.07 Should P1 4 PAY-13 DOC-01
I want to attach the proof for a refund.
> The proof is kept with the refund and can be opened from the payment. A refund above 1,000 can't be released without it.

## 7 Close the loan
7.01 Must P1 5 PAY-09 PAY-12
I want to give a settlement figure that holds.
> The figure shows the debt, interest up to a chosen day and fees named in the agreement. It is valid for ten days. If a normal instalment arrives in that time, the figure is corrected and the borrower is told.
7.02 Must P1 5 PAY-09 PAY-08
Problem: the settlement payment is a few cents short.
> Differences up to 5.00 are closed by the system and listed. Above that I ask the borrower for the rest with one friendly message. The loan never stays open for months, growing fees over a few cents.
7.03 Must P1 5 AGR-06 AGR-04
I want to release the security on time.
> When the balance is zero, each claim becomes a task with a deadline of ten working days. I enter the proof that the claim was removed. If the asset also secures another loan, the page says so and it stays. A guarantor gets a letter saying that the guarantee has ended.
7.04 Must P1 5 AGR-06 COM-05
I want to return original papers safely.
> Each paper is on a list with its place in the vault. I record who took it out, how it was sent and who received it. If one is lost, I must report it the same day, and we pay for the replacement.
7.05 Must P1 5 DOC-06
I want a closed loan to be stored and later deleted.
> The file becomes read-only when the loan is closed. It shows the date on which it will be deleted and which law sets it. If there is a complaint or a court case, the date is paused and the reason is shown.
7.06 Must P1 5 PAY-05 PAY-13
Problem: we collected an instalment after the loan was repaid.
> The closing stops every later collection, including one already prepared for tomorrow. If one still goes through, it is returned the same day without the borrower asking, and the cause is recorded.
7.07 Must P2 5 COL-02 REP-09
I want to book an approved write-off or a settlement for less.
> The amount comes from the approval and can't be typed. The loss is in that day's accounting file. After a write-off the borrower's page still shows what is owed. After a settlement it shows zero, and nothing more is collected.

## 8 Invoices and partners
8.01 Must P2 6 PAY-14 PRD-05
I want to pay an advance as soon as the invoice is confirmed.
> I see the invoice, the customer's confirmation and the limit that is left. The advance of up to 80% is worked out for me. Without a confirmation from an address we checked ourselves, it can't be paid.
8.02 Must P2 6 PAY-14 PAY-07
I want to match a customer's payment to the right invoices.
> One payment can cover several invoices, or part of one. I see the open invoices of that customer and suggestions that add up. The rest is sent to the borrower the next working day, with a calculation.
8.03 Must P2 6 PAY-14 COM-05
Problem: the customer paid the borrower instead of us.
> I can note it with the date the borrower told us. The borrower gets three days to pass the money on. The customer isn't reminded again, and if it happens a second time, the analyst is told.
8.07 Must P2 6 PAY-14 COL-08
Problem: the customer pays late, pays too little or disputes the invoice.
> The invoice is on its own list from the first late day. I enter a part payment or a dispute, and a dispute stops the fee for ten days. On the day named in the agreement the borrower is asked to return the advance, and Collections gets the case only if they don't.
8.04 Should P2 6 COM-03 PAY-14
I want to send each borrower a weekly overview of their invoices.
> Every Monday the borrower gets a list of invoices that are open, paid and late, with the fees so far. I can send it again for any week. The figures are the same as on the borrower's own page.
8.05 Should P3 7 PRD-06 PAY-03
I want to pay a partner for all of the day's orders at once.
> The payment lists each order with its borrower and amount, and the total matches the approved loans. An order that was withdrawn is left out. A colleague releases it like any other payment, and the partner gets the same list without any private details.
8.06 Should P3 7 PRD-06 PAY-13
Problem: a borrower has sent goods back to the partner.
> The partner's notice is matched to the loan, and I confirm the amount. The loan gets smaller from the day the goods arrived, and what the partner owes us comes off its next payment. If the amounts differ, that part of the loan is paused until it is settled.

## 9 At any time
9.01 Must P1 * REP-01 DOC-01
I want to find everything about one payment in a minute.
> I search by amount, date, name or reference. The page shows where the payment came from, who entered, changed or released it, and the documents. A search for a person needs a reason, which is recorded.
9.02 Must P1 1,3 REP-08 PAY-11
Problem: the bank's service is down all morning.
> I see which payments are affected and since when. Pay-outs wait in order and are sent once when it is back. Borrowers whose money is late are told by noon, and nobody is charged for a delay we caused.
9.03 Must P1 * COM-02 APR-10
I want to hand over my shift without losing anything.
> Open items show what I tried and what is next. My colleague confirms that they have taken over. Anything that must be done today is at the top, and an item without an owner is shown to the supervisor.
