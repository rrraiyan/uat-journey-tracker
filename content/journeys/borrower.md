# J-BO Borrower
role: Borrower
tab: BO Borrower
title: Borrower journey: from “could we afford this?” to the last repayment
summary: A first loan online (J-BO-1), at a branch (J-BO-2) or with a co-owner and guarantor (J-BO-3); a decline (J-BO-4) and a change of mind (J-BO-5); early repayment and a repeat loan (J-BO-6); money trouble (J-BO-7); invoices paid early (J-BO-8) and an offer through a supplier (J-BO-9).
description: The owner of a small business who needs money for something specific. Usually busy, often on a phone, and entitled to know the full cost, the reasons and what happens next at every point.

## Storylines
1 | Takes a first loan online
who: Owner of a small company with a bank account and a smartphone.
starts: Looks for a way to pay for equipment.
ends: The money has arrived, the first instalments are paid and the owner knows what is left.
example: Hanne Pell of Pell & Daughter Bakery borrows 32,000 for 24 months to replace an oven.
2 | Applies with help at a branch
who: Owner who prefers to sit down with someone.
starts: Walks into a branch or agrees to a visit.
ends: The officer has filled in the form, the owner has confirmed it on their own phone, and the money has arrived.
example: Bram Okafor, who runs a two-chair barber shop, applies for 6,000 with relationship officer Lucia Ferran.
3 | Applies with a co-owner and a guarantor
who: Company with two owners and a loan that needs a guarantee.
starts: One owner starts the application and invites the others.
ends: Everyone has given consent and signed for themselves, and the loan is paid out in stages.
example: Joss and Edie Corrigan of Corrigan Joinery borrow 85,000 for a workshop. Edie's father guarantees part of it.
4 | Is declined and asks for a review
who: Owner whose repayments would take too much of the income.
starts: Applies for the first time.
ends: The owner has a clear reason, an answer to the review and a date to try again.
example: Piet Varga of Quayside Cycles is declined because repayments already take 61% of income.
5 | Changes their mind
who: Owner whose plans change after applying.
starts: Applies for the first time.
ends: The loan is cancelled or handed back at the lowest cost the rules allow.
example: Noor Halabi withdraws a 15,000 application, returns in spring, and gives that loan back on the fourth day.
6 | Repays early and borrows again
who: Existing borrower with a good record.
starts: Signs in with a loan that is nearly repaid.
start: 2.04
ends: The first loan is closed, its security is released, and the answer on the new loan came sooner and with less paperwork.
example: Hanne Pell clears the oven loan five months early and borrows 18,000 for a delivery van.
7 | Falls behind and agrees a new plan
who: Existing borrower whose income has dropped.
starts: Signs in knowing the next instalment can't be paid.
start: 2.04
ends: A plan the business can afford is in place, and the calls have stopped.
example: Dorota Marlow of Marlow Print & Sign pays interest only for four months after a flood.
8 | Gets paid early on invoices
who: Existing borrower whose customers pay after 60 days.
starts: Signs in with an unpaid invoice.
start: 2.04
ends: The customer has paid, the advance is settled and the rest has reached the borrower.
example: Teo Brandt of Brandt Scaffolding gets 80% of a 24,000 invoice the next day.
9 | Accepts an offer through a supplier
who: Shop owner who sees "pay over 12 months" at a wholesaler.
starts: Follows the offer from the supplier's website.
start: 11.06
ends: The supplier is paid, and the borrower repays Tallowbridge directly.
example: Aya Lindholm stocks her toy shop for the holidays through wholesaler Fernway Trade.

## Before testing
Platform Admin | Opens one term loan, one invoice finance product and one partner; loads the letters in two languages. | 1.01-1.04, 11.01-11.09
Relationship Officer | Has a visit booked with the test business and can act for a borrower with consent. | 3.09, 3.10
Credit Analyst | Finishes the assessment of three applications: one to approve, one to decline and one with a question. | 5.01-5.05
Approver | Approves one application, approves one for less than was asked and declines one. | 6.01-6.04, 5.06
Loan Operations | Has a test bank account that accepts pay-outs and collections, and one loan with five instalments left. | 7.01-7.08, 8.01-8.10
Collections | Is ready to agree a new plan for a loan whose next instalment is due tomorrow. | 9.01-9.08

## 1 Look around
1.01 Must P1 1,2,3,4,5 PRD-02 COM-04
I want to see what kinds of loan there are and what each is for.
> Each product says in two sentences what it is for, how much, for how long and who can apply. I can switch the language on any page and stay where I was. Nothing asks for my details yet.
1.02 Must P1 1,2,3,4,5,9 PRD-04
I want to know what a loan would really cost.
> I move the amount and the term, and see the instalment, the total I would pay back and the yearly rate including fees. The figures match those in the final agreement for the same loan. A line says that this isn't an offer.
1.03 Must P1 1,3,4,5 APP-03
I want to find out whether I have a chance before giving my details.
> Six questions give "likely", "unlikely" or "we need to talk", with the reason. The page says that my credit record isn't touched, and it isn't. If the answer is unlikely, I'm told what would change it.
1.04 Should P1 1,3,4,5 APP-03 COM-03
Problem: my type of business isn't in the list.
> I can describe it in my own words and carry on. I'm not forced to choose a wrong type. Someone answers within one working day, and businesses we never lend to are named openly on the same page.

## 2 Create an account
2.01 Must P1 1,2,3,4,5,9 ACC-05
I want to open an account with my mobile number.
> I enter my number and a six-digit code sent by text. The code works once and for ten minutes. If the number already has an account, I'm taken to sign in and not told whose it is.
2.02 Must P1 1,2,3,4,5,9 CHK-04
I want to know what I'm agreeing to.
> Consent to the credit check, to storing my data and to marketing are three separate choices in plain words. Marketing starts switched off. I can read later exactly what I agreed to and when, and take marketing consent back in one step.
2.03 Must P1 1,3,4,5,9 CHK-01 DOC-03
I want to prove who I am without visiting a branch.
> I photograph my identity document and take a short video of my face. I'm told within two minutes whether it worked. After three failed attempts I can book a video call or visit a branch, and nothing I entered is lost.
2.07 Must P1 2 CHK-01
I want to prove who I am at the branch desk.
> The officer looks at my document and at me, scans it while I watch and gives it back at once. I'm told before I leave whether it was accepted. If it wasn't, I hear what else I can bring.
2.04 Must P1 6,7,8 ACC-06
I want to sign in again quickly and safely.
> A passkey or a code signs me in. My home page shows my loans, the next payment and anything I need to do. I can see every device that is signed in and sign any of them out.
2.05 Must P1 6,7 ACC-06 PAY-03
Problem: I lost my phone and have a new number.
> I prove who I am again and can read my account the same day. Changing the bank account or asking for money stays blocked for 72 hours, and the old number and my email are told about the change.
2.06 Should P1 1,3,6 ACC-07
I want my bookkeeper to help without being able to borrow in my name.
> I invite them by email and choose read, prepare or sign. Someone who can only prepare sees a disabled submit button that says who must finish. I can remove them at any time and see what they did.

## 3 Apply
3.09 Must P1 2 ACC-10 CHK-04
I want the officer to fill in the form for me while I watch.
> I allow it with a code sent to my own phone, which tells me the officer's name and what they may do. The permission ends when the application is sent or after two hours. I can stop it by replying to the message.
3.01 Must P1 1,2,3,4,5,9 APP-04 CHK-05
I want to enter my business once and have it looked up.
> I type the registration number, and the name, address and owners are filled in from the register. I can correct what is out of date and say why. A business that is closed or belongs to someone else can't go further.
3.02 Must P1 1,2,3,4,5,9 APP-04
I want to say what the money is for in my own words.
> I choose a purpose and add a sentence. The next questions fit that purpose: for equipment, the seller and price; for stock, how fast it sells. A help text shows a good example for each.
3.03 Must P1 1,3,4,5 APP-04 PRD-04
I want to change the amount and see the effect at once.
> The instalment and total cost change as I type. If the amount is above what the product allows, I see the highest amount and which other product fits. My earlier answers stay.
3.04 Must P1 1,2,3,4,5 APP-04
I want to stop halfway and finish tonight on my laptop.
> Every answer is saved as I leave the field. On another device I land on the first unanswered question. After seven days I get one reminder, and after 60 days the draft is deleted with a warning beforehand.
3.05 Must P1 3 APP-06
I want to invite my co-owner and a guarantor.
> Each gets a personal link, enters their own details and gives consent alone. I can see "done" or "waiting" for each person but none of their answers. The application can't be sent until everyone is done.
3.06 Must P1 3 APP-06 CHK-04
Problem: my guarantor says no.
> I'm told only that the person won't take part. I can invite someone else or ask for a smaller loan, and the page shows what each choice changes. The person who refused gets no further messages, and their details are deleted.
3.07 Must P1 1,3,4,5,9 APP-04
I want to check everything before I send it.
> One page shows all my answers with an edit link beside each. It names who will be asked for information about me. I tick that it is true, send it, and get a reference and a copy.
3.08 Must P1 1,4,5 APP-07
Problem: I already sent the same application last week.
> I'm shown the earlier one with its status and asked whether to continue it, replace it or send a second one for another purpose. Pressing send twice never creates two applications.
3.10 Must P1 2 ACC-10 APP-05
I want to confirm what was entered for me.
> Before anything is sent I get the summary on my phone in my language, or on paper at the branch. I can correct it. The application counts only after I confirm it myself, and the officer can't do that step.

## 4 Send documents
4.01 Must P1 1,2,3,4,5,9 DOC-02
I want to know exactly which papers are needed.
> The list shows only what my product and business need, with a picture of each and where to get it. Each has a status: missing, received, checked or problem. The list doesn't grow after I send it unless someone explains why.
4.02 Must P1 1,3,4,5,9 DOC-03
I want to take photos of my papers with my phone.
> The page is found and straightened by itself. A blurred, dark or cut-off photo is refused at once with the reason, not two days later. Several pages can be put into one document and put in order.
4.03 Should P1 1,4,5 DOC-04
I want my bank to send the statements directly.
> I choose my bank and sign in on its own page, never on Tallowbridge's. I see which accounts and which months will be shared, and until when. I can end it from my account page, and I'm told it has ended.
4.04 Must P1 1,4,5 DOC-04 DOC-02
Problem: my bank isn't in the list or the connection fails.
> I'm told whether it is my bank or the service that isn't working. I can upload the statements as files instead, and the application isn't treated as weaker for it. What I had already sent is still there.
4.05 Must P1 1,2,3,4 DOC-02 COM-01
Problem: a document was rejected.
> The message names the document, what is wrong and what a correct one looks like. A link opens the camera for that one document. The rest of my application carries on being checked in the meantime.

4.06 Must P1 3,9 CHK-05 DOC-02
I want to show who may sign for the company.
> The register entry names the people who may sign, and I confirm it or upload a newer extract. If two people have to sign together, both are asked later. I'm told if the extract is more than three months old.

## 5 Wait for the answer
5.01 Must P1 1,2,3,4,5,9 APP-05
I want to see where my application is.
> Five stages show what is done, what is happening and who has to act. The expected date is a real one. If it moves, the page says so before I have to ask, and never blames a person.
5.02 Must P1 1,3,4 COM-03 DOC-02
I want to answer a question from the credit team.
> The question says why it is asked. I can answer in writing or with a file, and I see who will read it. The status changes to "waiting for us" as soon as I send it.
5.03 Must P1 1,2,3,4,5 COM-01
I want to choose how I hear from you.
> I pick text, email or app for each kind of message. A message that needs something from me always says what and by when. No message shows an amount or the word "loan" on a locked screen.
5.04 Must P1 5 APP-09 DOC-06
I want to withdraw my application.
> Two taps cancel it at any point before the money is sent, without a fee or a phone call. I'm told what is deleted, what must be kept and for how long. The credit team stops work the same minute.
5.05 Should P1 1,2,3,4 APP-05 COM-03
Problem: the date you promised has passed.
> The page shows a new date and the name of someone I can write to. I don't have to explain my case again. If the delay is longer than five working days, someone calls me without being asked.
5.06 Must P1 4 APR-03 COM-05
I want to understand why I was declined.
> The letter gives the main reason in plain words and what would need to change. It says which outside source was used, if any, and how to see that information. It arrives at a decent hour and not on a Sunday.
5.07 Must P1 4 COM-06 APR-03
I want someone else to look at the decision again.
> I have 30 days to ask, and I can add new facts. A person who wasn't involved decides within ten working days. Asking doesn't touch my credit record, and I'm told the result with a reason either way.
5.08 Should P1 4 COM-01 APP-08
I want to know when it makes sense to try again.
> I'm given a date and two or three things to improve, taken from my own case. If I agree, I get one reminder on that date. My details are kept only that long, and I can delete them sooner.

## 6 Read the offer
6.01 Must P1 1,2,3,5,9 AGR-01 PRD-04
I want to read the offer without a lawyer.
> The first page shows the amount I receive, the instalment, the number of instalments, the total cost and what happens if I pay late. Every legal term can be tapped for a plain meaning. I can save it, send it to my adviser and accept it when I'm ready.
6.02 Must P1 1,3 APP-02 AGR-01
Problem: the offer is for less than I asked for.
> Both amounts are shown side by side with the reason for the difference. I can accept, refuse or ask for a talk. The offer doesn't push me to accept today, and it stays open for the full 14 days.
6.03 Must P1 1,2,3 APR-04 AGR-01
I want to know what I must do before the money is paid.
> Each condition is a task with a date and an example of what proves it. I upload the proof there and see whether it was accepted. The page says plainly which conditions stop the payment and which can follow later.
6.04 Must P1 5 AGR-01 APP-09
I want to refuse the offer.
> I can refuse with one tap, and a reason is optional. Nobody calls to change my mind. If I do nothing for 14 days the offer ends by itself, after one reminder on day ten.

6.05 Must P1 1,2,3,9 AGR-01 COM-03
Problem: there is something in the offer that I don't understand.
> I mark the sentence and ask. The answer comes in writing from a person within one working day, and the 14 days are extended by the time it took. I can't sign by accident while a question is open.

## 7 Sign and get the money
7.01 Must P1 1,2,3,5,9 AGR-02 AGR-03
I want to sign on my phone.
> I must scroll through the agreement and pass a second check before I can sign. I get the signed copy at once, with the date and time. The version in my language and the binding version are both there and clearly marked.
7.02 Must P1 3 AGR-02 APP-06
Problem: my co-owner hasn't signed.
> I see who is still missing and can send one reminder a day. The money isn't paid until everyone has signed. If the offer runs out while we wait, I'm warned three days before.
7.03 Must P1 1,2,3,5 PAY-03
I want to say which account the money goes to.
> I enter the account, and the system confirms that it belongs to my business before anything is sent. An account in someone else's name is refused with the reason. I never have to send a photo of my bank card.
7.04 Must P1 1,2,5,9 PAY-01 COM-01
I want to know when the money will arrive.
> After signing I'm told a date and, later, that it was sent, with a reference. For a purchase the money may go straight to the seller, and I get proof of it. If something holds it up, I'm told what and who is dealing with it.
7.05 Must P1 3 PAY-02
I want the money in stages as the work gets done.
> The plan shows each stage, its amount and the proof it needs. I ask for the next stage with a photo or an invoice. I pay interest only on what I have received, and my instalment grows as each stage is paid.
7.06 Must P1 1,3 PAY-10 COM-03
Problem: the money hasn't arrived although it says "sent".
> I can report it from the payment itself. I get the bank reference to give to my bank and an answer within one working day. If the payment came back, it is sent again only after the account is checked, and never twice.
7.07 Must P1 5 AGR-07 PAY-12
I want to give the money back in the first week.
> A button is there for seven days after the money arrives. It shows the exact amount to return: what I received plus the interest for those days, and no fee. When it arrives, the loan closes and I get written confirmation.
7.08 Should P1 1,3 AGR-05 AGR-04
I want to prove that the machine I bought is insured.
> I upload the policy and see its end date. I'm reminded 30 and 7 days before it ends. If it has ended, I'm told what I risk and by when I have to fix it, before anyone buys cover at my cost.

## 8 Repay
8.01 Must P1 1,2,3,6,9 PAY-04
I want to see what I owe and when.
> The next instalment and its date are at the top. Below, each instalment is split into capital, interest and fees. Paid ones have a receipt. The amount left is today's, and it matches what support sees.
8.02 Must P1 1,2,3,9 PAY-05
I want my instalments to be taken automatically.
> I choose the account and one of three dates in the month. I'm reminded three days before. If there isn't enough money, one more attempt is made on the day I picked for that, and I'm told before and after.
8.03 Must P1 1,2,3,6 PAY-06
I want to pay by mobile wallet or card when it suits me.
> I see what each way costs before I choose. The receipt arrives within a minute and the amount left changes at once. I can pay more than the instalment and say whether it is for the next one or for the debt.
8.04 Must P1 1,3 PAY-10 PAY-13
Problem: I was charged twice.
> Pressing pay twice or losing the connection can't take the money twice. If a double payment does come in, it is found the same day, I'm told before I notice it, and I choose to have it returned or counted.
8.05 Must P1 1,6 PAY-07 COM-03
Problem: I paid, but my loan doesn't show it.
> I send the receipt from the payments page. While someone looks for the money, no late fee is added and no reminder is sent. When it is found it is entered with the date I paid.
8.06 Must P1 6 PAY-09
I want to know what it costs to repay everything today.
> The settlement figure shows the debt, the interest up to the day and any fee, and how much interest I save. It is valid for ten days. I can download it for my bank or my accountant.
8.07 Must P1 6 PAY-09 PAY-06
I want to repay the loan early.
> I pay the settlement figure in one go or by transfer with the reference shown. If I pay part of it, I choose between smaller instalments and fewer of them, and see both plans before I decide.
8.08 Must P1 6 AGR-06
I want my security back after the last payment.
> Within a day I'm told the loan is closed. Within ten working days the claim on my machine is removed and any papers are returned, with a receipt for each. My account shows each of these steps with its date.
8.09 Must P1 6 PAY-13
Problem: I paid too much at the end.
> The extra amount is found and returned within three working days to the account it came from, without my asking. I get a message with the sum and the reason. Small sums are returned too.
8.10 Should P1 1,3,6 PAY-04 PAY-12
I want a yearly statement for my accountant.
> I can download any year as a document and as a table. It shows the opening and closing balance, interest and fees, and the totals agree with my payments. My bookkeeper can get it without asking me.

## 9 When money is tight
9.01 Must P1 7 COL-07
I want to say that I can't pay before I'm late.
> The page offers "I can't pay this month" next to the pay button. I answer four short questions and see at once what is possible, such as a new date. Asking doesn't count against me and costs nothing.
9.02 Must P1 7 COL-04 COL-06
I want reminders that help and don't threaten.
> The first message is friendly and has the amount, the date and a link to pay. No message is sent at night, to my family or to my customers. After I answer, the messages stop until something changes.
9.03 Must P1 7 COL-05
I want to promise a date and be left alone until then.
> I choose a date within the next 14 days and an amount. I get it in writing, and nobody calls before that day. If I pay, that's the end of it. If I can't, I may move it once, by up to seven days, without a call.
9.04 Must P1 7 COL-07 COL-01
I want a plan I can keep to.
> I list what comes in and goes out, with my own figures. The new plan is shown beside the old one, with the total cost of each. I have five days to think about it, and I can bring someone to help me.
9.05 Must P1 7 COL-07 COM-03
Problem: I'm ill, or something serious has happened.
> I can say so without giving details I don't want to share. Collection stops for 30 days, one named person deals with me, and it is noted so I never explain it twice. I'm told where to get free advice.
9.06 Must P1 7 COL-08 COM-06
Problem: the amount you say I owe is wrong.
> I mark the amount I disagree with and say why. Collecting that part stops, and I keep paying the rest. Someone from another team answers in writing within ten working days, with the calculation.
9.07 Must P1 7 AGR-02 PAY-04
I want to accept the new plan and see it in my account.
> I sign the change like the first agreement. The new schedule replaces the old one the same day, and the old one can still be read. The automatic payments follow the new dates without my doing anything.
9.08 Should P1 7 CHK-02 COL-07
I want to know what this means for my credit record.
> Before I accept a plan, the page says what will be reported to the credit bureau, from when and for how long. It is the same text that support reads. When I'm up to date again, that is reported too.

## 10 Borrow again
10.01 Should P1 6 APP-08
I want to borrow again without starting from zero.
> What you know is filled in and dated. I confirm or change it and add only what is new. The page doesn't promise a yes, and says what I could borrow without new documents.
10.02 Should P2 6 PRD-07
I want instalments that fit my season.
> I see my own sales by month and a plan with larger and smaller instalments. The total cost is compared with equal instalments. No month is above the share of income that the policy allows.
10.04 Should P1 6 APP-08 APP-05
I want to send the new application and get a quick answer.
> I check the summary, send it and see a date that is earlier than for a first loan, because only what is new gets checked. Papers I sent for the last loan aren't asked for again unless they are out of date. The answer comes with a reason, whatever it is.
10.03 Could P2 6 APP-08 COM-01
I want to be told when I could borrow on better terms, but only if I agree.
> Offers are off until I switch them on. An offer says why I got it and that ignoring it has no effect. It never arrives while I'm late or in a hardship plan.

## 11 Invoices and partners
11.01 Must P2 8 PRD-05 PAY-14
I want to turn an unpaid invoice into money now.
> I upload the invoice, and see how much I get now, the fee per week and what I get later. I'm told clearly that my customer will be asked to confirm it, and in which words, before that happens.
11.02 Must P2 8 PAY-14 COM-05
I want my customer to be treated politely.
> The customer gets one clear message in my name and Tallowbridge's, saying where to pay. I see the message before it goes. They aren't told anything about my other loans, and reminders follow a schedule I can read.
11.03 Must P2 8 PAY-14 COL-08
Problem: my customer pays late or only in part.
> I'm told on the first late day. The page shows how the fee grows and from which day I have to pay the advance back. If the customer disputes the invoice, the clock stops for ten days while we clear it up.
11.04 Must P2 8 PAY-14 PAY-12
I want to see what is left for me after my customer has paid.
> The rest reaches my account within one working day. A short calculation shows the invoice, the advance, the days, the fee and the remainder. If the customer paid me directly by mistake, I can pass it on in one step.
11.05 Must P2 8 PRD-05 CRD-04
I want to know how much I can get for my invoices in total.
> The page shows my limit, what is in use and what is free, for each customer and overall. A limit changes when a customer pays. If an invoice doesn't fit, I'm told by how much, and I can use part of it.

11.06 Should P3 9 APP-12 PRD-06
I want to use the offer I saw at my supplier.
> Before I leave the supplier's site I'm told that the loan is from Tallowbridge and which details will be sent. I can remove details. My basket and price come with me, and I can still go back without applying.
11.07 Should P3 9 PRD-06 CHK-04
I want to be sure that my supplier can't see how my loan is doing.
> The supplier learns only whether the purchase will be paid and when. They never see my income, my score or a decline reason. My account lists what was shared, with whom and when, and I can end future sharing.

11.08 Should P3 9 PRD-06 AGR-07
Problem: I send the goods back to the supplier.
> The supplier reports the return, and the loan gets smaller or is cancelled on the day the goods arrive. I pay no fee for that part. If the supplier and I disagree, my instalment for those goods is paused while it is settled.
11.09 Should P3 9 APP-12 COM-03
I want to deal directly with Tallowbridge after the purchase.
> My account shows the loan like any other, with the supplier's name and the order. Questions about the money go to Tallowbridge, and questions about the goods go to the supplier. The page says which is which.

## 12 At any time
12.01 Must P1 * COM-03
I want to ask a question and get an answer from a person.
> I can write from any page, and the page I was on goes with the question. I see when to expect an answer. The reply has a name, and I can write back in the same place without repeating myself.
12.02 Must P1 1,4,7 COM-06
I want to complain and be taken seriously.
> I get a number and the name of the person responsible within one working day, and an answer within 15. If I'm not satisfied, the letter says which independent body to turn to. Complaining never affects my loan.
12.03 Must P1 1,6 REP-07
I want a copy of everything you know about me.
> I ask for it in my account and get it within 30 days as a file I can read. It names the sources and who has received my data. I can ask for a mistake to be corrected and am told what was done.
12.04 Could X 1,6 COM-08
I want quick answers about my loan at midnight from the automatic assistant.
> It says that it is automatic and answers only from my own loan and the published rules. It gives the figure and shows where it is on the page. If it isn't sure, it says so and offers a person the next morning.
12.05 Must P1 * REP-08
Problem: the site is down on the day I have to pay.
> A page that still works says what is wrong and how else I can pay. Nobody is charged a late fee because of our outage. The same message appears in the app, and I'm told when it is over if I ask to be.
