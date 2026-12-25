# J-CO Collections
role: Collections
tab: CO Collections
title: Collections journey: from a missed payment to a plan, a settlement or an honest loss
summary: A forgotten payment (J-CO-1), a promise (J-CO-2), new terms (J-CO-3), hardship (J-CO-4), a disputed balance (J-CO-5) and a debt that can't be recovered (J-CO-6).
description: The team that talks to borrowers who are late. The aim is a business that recovers and pays, reached with as little pressure as possible and always within the contact rules.

## Storylines
1 | Reminds someone who forgot
who: Collections agent with a loan that is a few days late.
starts: An instalment didn't arrive on its date.
ends: The instalment is paid, and the borrower isn't treated as a problem.
example: Bram Okafor changed banks and forgot the instalment. One text on day two is enough.
2 | Agrees a date and checks it
who: Agent talking to a borrower who needs a week or two.
starts: The borrower answers a message or a call.
ends: The promise was kept, or the next step was agreed.
example: Aya Lindholm promises 480 by the 20th and pays on the 19th.
3 | Works out new terms
who: Senior agent with a borrower whose income has changed for longer.
starts: A second promise in a row wasn't kept, or the borrower asks for a change.
ends: The new plan is approved and signed, and the first instalment has arrived.
example: Callum Reyes and Dorota Marlow agree four months of interest only after the flood.
4 | Helps a borrower in serious difficulty
who: Agent trained to deal with illness, death or distress.
starts: Something the borrower says shows that this isn't an ordinary late payment.
ends: Collection has paused, and one person looks after the case.
example: Mirela Stone takes over when a borrower says that his wife has died.
5 | Handles a disputed balance
who: Agent whose borrower says that the amount is wrong.
starts: The borrower disagrees with what we say is owed.
ends: The balance is confirmed or corrected in writing.
example: Bram Okafor disputes a late fee. It had been charged twice.
6 | Closes a debt that can't be recovered
who: Senior agent with a business that has closed.
starts: Every reasonable attempt has been made.
ends: The debt is with an agency, settled for less or written off, with two approvals.
example: Callum Reyes proposes writing off 3,900 after Low Meadow Printworks is wound up.

## Before testing
Platform Admin | Creates one agent, one senior agent and one hardship agent; sets the contact hours and the weekly limit. | 1.01, 3.01-3.04
Borrower | Has loans that are 2, 9, 35 and 95 days late, with phones that receive texts. The loan that is 35 days late has a guarantor. | 2.01-2.03, 3.01-3.07, 5.06, 7.07
Approver | Is ready to decide one change of terms and one write-off. | 5.04, 7.04
Loan Operations | Has entered one fee twice on purpose, and marks one business as being wound up. | 6.05, 7.08

## 1 Sign in
1.01 Must P1 * ACC-01 ACC-03
I want to sign in and see the borrowers I look after.
> I sign in with my work account and see my own list. I can read a loan's payments, plan and contacts but not the credit score or identity papers. I can't enter a payment or change a balance.
1.02 Must P1 * COL-06 ACC-02
I want calls and notes to be safe when I work from home.
> Calls go through the system, so borrowers never see my own number. The page hides account numbers, and the screen locks after ten minutes. If the network isn't trusted, I can read but not download anything.

## 2 Start the day
2.01 Must P1 * COL-03 REP-05
I want to begin with the people a call can help most.
> The list puts first those where a contact today may change something, and says why. A borrower with three loans appears once. Those with a promise, a dispute or a pause aren't on it.
2.02 Must P1 * COL-03 COM-07
I want to know the story before I dial.
> One page shows what is late, since when, what was agreed and tried, how the borrower likes to be contacted and in which language. Topics that need care are at the top. I can take it in within half a minute.
2.03 Must P1 1,2,3 PAY-07 COL-04
Problem: the borrower paid this morning, but it isn't on my list yet.
> Payments of today are shown even if they aren't matched yet, with the note "arriving". The borrower drops off the list for two days. If I still open the case, a line warns me before I call.

## 3 Get in touch
3.01 Must P1 1 COL-04 COM-05
I want the first reminders to go out by themselves.
> A message goes on day two and another on day five, in the borrower's language and by their chosen way. Each has the amount and a link to pay. I see what was sent, and that it stops as soon as the borrower pays.
3.02 Must P1 1,2,3,5 COL-06 COM-07
I want to call without breaking a rule.
> The call button works from eight in the morning to seven in the evening in the borrower's time, and at most three times a week. If it is off, the page says when it is on again. A manager can't lift the limit.
3.03 Must P1 1,2,3,4,5 COL-06 CHK-01
I want to be sure who I'm talking to before I mention the loan.
> The page gives me two questions to ask, and changes them each time. Until the answers are right, the amounts are hidden from me too. If someone else picks up, I leave only my name and number.
3.04 Must P1 2,3 COL-06
Problem: the borrower asks us to stop calling and write instead.
> I set it in one step, and it applies to every team at once. The next contact is a letter or a message. I can't call again unless the borrower asks for it, and the page shows the date of the request.
3.05 Must P1 2,3,6 COM-07 COL-03
Problem: the phone number no longer works.
> I mark it, and the page offers the other ways that the borrower gave us. I may ask the relationship officer. I can't search social networks or ask neighbours, and the page says so.
3.06 Must P1 1,2 PAY-06 PAY-10
I want to help the borrower pay during the call.
> I send a payment link by text. The borrower enters the card or wallet on their own phone, and I see only "paid" or "not paid". I can't take card details by voice, and the recording pauses if someone starts reading them out.
3.07 Must P1 3,6 APP-06 COM-05
I want the guarantor to hear about serious arrears from us first.
> When a loan is 30 days late, the guarantor gets a letter with what is late and the most they could owe. It says that nothing has to be paid yet. The borrower is told beforehand that the letter is going out.

## 4 Agree on a date
4.01 Must P1 2 COL-05
I want to note a promise that is realistic.
> I enter the amount, the date and how it will be paid. The page warns if the date is more than 14 days away or the amount is unlikely to fit. The borrower gets it in writing within a minute.
4.02 Must P1 2 COL-05 PAY-05
I want promises to be checked without my help.
> On the evening of the day, the system compares the promise with what arrived. Kept promises are closed with a thank-you. For a broken one I get a task the next day. A payment that is a little short counts as kept and says what is left.
4.03 Must P1 2,3 COL-05 COL-01
Problem: this is the second promise in a row that was broken.
> I can't simply enter a third. The page suggests a talk about the cause and opens the affordability form. If I still want to accept a promise, I give a reason, and a senior agent sees it.
4.04 Should P1 1,2 COL-04 PAY-12
I want to waive a late fee when that is fair.
> I can waive one fee in twelve months with a reason. More than that needs a senior agent. The borrower gets a message, and the fee disappears from the balance the same day.

## 5 Find a plan
5.01 Must P1 3 COL-07 CRD-01
I want to understand what the borrower can really pay.
> We go through income and spending together, using what we already know. A fair minimum for living costs is included and can't be lowered. The page shows what is left and doesn't suggest an instalment above it.
5.02 Must P1 3 COL-01 PAY-04
I want to compare possible plans with the borrower.
> I can show up to three plans: longer term, a pause or interest only. Each has the instalment, the end date and the extra cost. The borrower can see the same page at home and has five days to choose.
5.06 Must P1 3 APP-06 COL-01
I want the guarantor's answer before a plan changes what they could owe.
> The guarantor sees their own part of the new plan and none of the borrower's figures. They can agree, refuse or ask for time. The request waits for their answer before it goes to the approver, and a refusal is shown at the top. After ten days without an answer it goes on, marked as not agreed.
5.03 Must P1 3 COL-01 CRD-04
I want to send the plan for approval with everything needed.
> The request is filled in with the history, the cause, the figures and the cost to us. I add why the plan will work. If an earlier plan failed, I must say what is different. A third change to the same loan goes one approval level higher.
5.04 Must P1 3 COL-01 APR-03
Problem: the approver refuses the plan.
> I see the reason and what would be acceptable. The borrower hears it from me and not from an automatic letter. Reminders stay off for ten days while we look for another way.
5.05 Must P1 3 AGR-02 COL-04
I want the new plan to start cleanly.
> When everyone has signed, reminders follow the new dates and the old lateness is no longer chased. I get a task to call after the first instalment. The borrower's page and mine show the same plan.

## 6 Special situations
6.01 Must P1 4 COL-07
I want to recognise when someone needs more than a payment plan.
> The page lists signs such as illness, a death, fear or confusion, and words that help. I can pass the case to a trained colleague during the call. I don't need proof before I do that.
6.02 Must P1 4 COL-07 COL-04
I want to pause everything for a borrower in hardship.
> One button stops messages, calls, fees and automatic collections for 30 days. The borrower gets one letter with the name of the person responsible. If a message still goes out, it is reported as a mistake.
6.03 Must P1 4 COL-07 COM-07
Problem: a relative tells me that the borrower has died.
> I say the right words, take a name and number and stop all contact at once. Nothing more is taken from the account. A trained colleague writes to the family after two weeks. No one asks the relative to pay.
6.04 Must P1 5 COL-08
I want to stop collecting an amount that is in dispute.
> I enter the disputed amount and the borrower's reason in their words. That part leaves my list at once, and the rest goes on as normal. The borrower gets a number and a date for the answer.
6.05 Must P1 5 COL-08 PAY-13
I want to pass on the answer to a dispute.
> I see what was found and the calculation. If we were wrong, the correction has been made before the letter goes, with any fees that followed from it. If we were right, the borrower gets ten days before reminders start again.
6.06 Must P1 4 COL-06 REP-01
Problem: a borrower threatens me or says they may harm themselves.
> A button brings a supervisor into the call and shows what to say and whom to phone. Afterwards no one asks me to call that person again. The note is seen only by people who need it.

6.07 Must P1 4 COL-07 COM-07
I want the pause to end in a careful way.
> A week before the 30 days are over, I'm reminded to go through income and spending with the borrower. I can extend the pause once with a reason. When it ends, there is a plan or a named next step, and never an automatic demand for everything at once.
6.08 Must P1 5 COL-08 COL-04
Problem: a reminder went out for an amount in dispute.
> The borrower gets an apology the same day, and any fee is taken back. The page shows which rule failed. It is counted as a complaint even if the borrower doesn't make one.

## 7 When nothing works
7.01 Must P2 6 COL-09 COL-02
I want to see whether everything reasonable has been tried.
> A checklist shows contacts, offers, plans and visits with their dates. What is missing is named. The case can't go to an agency, a court or a write-off while a dispute or a hardship pause is open.
7.08 Must P2 6 COL-02 AGR-04
Problem: the business is being wound up.
> Contact with the owner about the debt stops, and I deal with the liquidator. The page shows the last day for our claim and fills in the debt and the security. What we receive is entered when it arrives, and only the rest can be written off.
7.07 Must P2 6 APP-06 COL-06
I want to claim on a guarantee without surprising anyone.
> I can claim only after the borrower was asked and the notice time in the guarantee has passed. The page shows the most the guarantor owes. They may pay in parts, the same contact rules protect them, and a letter ends the matter when it is paid.
7.02 Must P2 6 COL-09 APR-08
I want to hand a case to an outside agency properly.
> The borrower gets a letter 14 days before. A second person approves. Only the data the agency needs is sent, and our contact rules go with it. The borrower's page says who to talk to now.
7.03 Should P2 6 COL-09 COM-06
Problem: the agency breaks our rules.
> A complaint about an agency comes to us and not to them. I can pull the case back the same day, and the calls stop. The agency's complaints are counted, and it gets no new cases above a set number.
7.04 Must P2 6 COL-02 APR-08
I want to propose a write-off with a clear reason.
> The request shows the debt, the attempts, the value of the security and why more effort would cost more than it brings. I choose a cause. Two approvers decide, and I can't be one of them.
7.05 Must P2 6 COL-02 AGR-06
I want to accept a smaller amount to end the matter.
> I enter the offer and see what we would lose compared with other ways. After approval the borrower gets a letter saying that the rest won't be asked for again. When the money arrives, the loan is closed and stays closed.
7.06 Must P2 6 COL-02 AGR-04
Problem: we have to sell the security.
> The page takes me through the notices and waiting times that the law asks for, and I can't skip one. The borrower may repay until the last day. The sale price, the costs and any money left for the borrower are listed.

## 8 At any time
8.01 Must P1 * REP-05
I want to see how late loans are developing.
> The report shows loans late by 1, 30, 60 and 90 days, and how many got better or worse since last month. I can click any number to see the loans. My own page shows kept promises before money collected.
8.02 Could X 1,2 CRD-11 COL-03
I want the system to tell me which borrowers may be late next month.
> A short list names the borrower and what was noticed, such as falling sales. I may offer help but not collect, because nothing is late yet. Being on the list is never stored as a mark against the borrower.
8.03 Must P1 * COL-06 REP-01
I want my calls to be checked in a way that helps me.
> Two calls a month are listened to with a fixed list of points. I see the result and can answer it. Borrowers are told that calls are recorded, and a recording is deleted after twelve months.
8.04 Must P1 * REP-08 COL-04
Problem: a fault sent reminders to people who had paid.
> The sending can be stopped with one switch. The page lists who got a wrong message. They get an apology the same day, their record is clean, and I see a note on the case before I speak to them.
