# J-AP Approver
role: Approver
tab: AP Approver
title: Approver journey: from a finished assessment to a decision that stands up later
summary: Loans within the approver's own limit (J-AP-1), above it (J-AP-2) and at committee (J-AP-3); declines and returns (J-AP-4); cover for a colleague (J-AP-5); changes to running loans (J-AP-6); limits for invoice finance (J-AP-7).
description: The person who says yes or no. Reads the analyst's recommendation, tests it against policy, decides within a personal limit or passes it up, and stays answerable for the reasons.

## Storylines
1 | Approves within their own limit
who: Branch credit manager with a personal limit of 50,000.
starts: An analyst submits a recommendation for a loan inside the limit.
ends: The borrower has the offer, and the decision, its reasons and its conditions are on the case.
example: Maren Oduya approves 32,000 for Pell & Daughter Bakery to replace an oven, on condition that the shop's insurance is renewed.
2 | Approves with a second approver
who: Regional credit manager whose limit is lower than the amount asked for.
starts: A case above the limit arrives with a recommendation to approve.
ends: Two different people have approved, and neither could have released the loan alone.
example: Tomas Reinholt supports 85,000 for Corrigan Joinery; Adaeze Lindqvist, whose limit is 150,000, gives the second approval.
3 | Takes a large loan to committee
who: Head of credit who chairs the weekly committee.
starts: A loan above every personal limit is ready for decision.
ends: The committee's vote is recorded, the minutes are signed and the outcome is on the case.
example: Adaeze Lindqvist chairs the vote on 420,000 for Halden Cold Storage. One of five members steps out because her brother supplies the company.
4 | Declines or sends back a weak case
who: Any approver who isn't satisfied with what they have read.
starts: The case has a gap, or doesn't meet policy.
ends: The analyst knows exactly what is missing, or the borrower has a clear and fair reason for the decline and, if they ask for a review, an answer from someone else.
example: Maren Oduya returns Quayside Cycles because two months of statements are missing, then declines it when they show repayments already taking 61% of income.
5 | Covers for a colleague on leave
who: Approver named as the stand-in for someone else.
starts: A colleague hands over their queue for a set period.
setup: the handover accepted = 2.03
ends: The cover has ended by itself, and every decision shows who made it and for whom.
example: Tomas Reinholt covers Maren Oduya's queue from 3 to 14 August. On the 15th her cases no longer open for him.
6 | Decides a change to a running loan
who: Approver of restructured loans and write-offs.
starts: Collections or the relationship officer asks to change the terms of a loan that has been paid out.
ends: The new terms are approved or refused, and the old terms are still readable.
example: Adaeze Lindqvist agrees to let Marlow Print & Sign pay interest only for four months after a flood.
7 | Sets a limit for invoice finance
who: Approver whose borrower wants money against unpaid invoices.
starts: An analyst proposes a limit for one customer of the borrower.
ends: There is a limit with an end date, or a clear no.
example: Tomas Reinholt allows 60,000 for the builder who owes Brandt Scaffolding, for six months.

## Before testing
Platform Admin | Creates three approvers with different limits and one head of credit; sets up a loan product, its policy rules and the decline reasons. | 1.01, 2.01-2.02, 4.07, 5.01
Credit Analyst | Submits five assessed cases: one clean, one above the limit, one for committee, one with statements missing and one outside policy. Also proposes a limit for a customer who owes more than half of a borrower's open invoices. | 3.01-3.03, 4.01-4.08, 9.05-9.06
Borrower | Has an application with every document uploaded, and a second loan already paid out for the change requests. Another borrower asks for a review of a decline. | 4.02, 5.09, 9.01-9.03
Collections | Raises a restructuring, a write-off and a settlement request. | 9.01-9.04
Committee members | Five people who can vote, one of them with a connection to declare. | 7.01-7.04

## 1 Sign in
1.01 Must P1 * ACC-01 ACC-03
I want to sign in with my work account and land on the cases waiting for me.
> I sign in through the company's single sign-on without a separate password. My home page is the approval queue, and the menu shows only what an approver may open: I can't see loan pay-outs or user settings.
1.02 Must P1 * ACC-02
I want approvals protected even if someone learns my password.
> A new device asks for a second check, a code from my authenticator app. A wrong code is refused, five wrong codes lock the account for 15 minutes, and I'm told by email that it happened.
1.03 Must P1 * ACC-02 REP-01
Problem: I left my screen open at a branch and walked away.
> After 10 minutes without activity the screen locks and hides the case. When I sign in again I'm back on the same case with my unsent comment still there. The audit log shows the lock and the new sign-in.

## 2 Set up my approvals
2.01 Must P1 1,2,3,5 APR-02
I want to see my own limits before I decide anything.
> My profile lists my limit for each loan product, the most I may approve for one borrower across all their loans, and who set each limit and when. I can read these but can't change them.
2.02 Should P1 * COM-01
I want to choose how I'm told about new cases.
> I can pick email, text message or the app for each kind of alert, and one daily summary instead of single alerts. Alerts about a breached deadline can't be switched off, and the page says why.
2.03 Must P1 5 ACC-04 APR-02
I want to accept a handover from a colleague who will be away.
> I see whose queue it is, the start and end dates and the limit that applies, which is the lower of theirs and mine. Nothing moves to me until I accept. If I refuse, my colleague and our manager are told at once.
2.04 Must P1 5 ACC-04
Problem: the person going on leave names someone who already covers for a third approver.
> The system refuses the handover and says who is already being covered and until when. It suggests approvers who are free on those dates, so that one person never holds three queues.

## 3 Pick up a case
3.01 Must P1 * APR-01 APR-10
I want my queue in the order that matters.
> Cases closest to their deadline come first. Each line shows the borrower, amount, product, the analyst's recommendation, time left and whether it is above my limit. I can filter by product, branch and amount, and my filter is still there tomorrow.
3.02 Must P1 1,2,4,5,6,7 APR-01
I want to take a case so that nobody else decides it at the same time.
> When I open a case to decide it, it shows my name to every other approver, who can read it but not decide. If I do nothing for 30 minutes it is released, and I'm told before that happens.
3.03 Must P1 1,2,3,4,5,6,7 APR-06 ACC-03
Problem: I know the borrower personally.
> Before the case opens for a decision I must say whether I have a connection. If I say yes, I choose what kind, the case leaves my queue for another approver with a high enough limit, and my declaration is kept on the file.
3.04 Must P1 1,2,3,4,5,6,7 APR-06 CHK-01
Problem: I say I have no connection, but the records suggest one.
> If my surname, address or phone number matches an owner or guarantor, the case is held and compliance is asked to look. I'm told only that it is being checked, so that I can't work around it. Compliance lifts the hold with a reason or gives the case to another approver.

## 4 Review the case
4.01 Must P1 1,2,3,4,5 APP-01
I want the whole case on one page.
> The top of the page answers five questions without scrolling: who is asking, how much, what for, how it will be repaid and what the analyst recommends. Everything else opens beneath, and the page says when each figure was last updated.
4.02 Must P1 1,2,3,4,5 DOC-01 DOC-02
I want to open the documents behind a figure.
> Clicking a figure opens the page of the statement or invoice it was taken from, next to the case. The checklist shows which documents were received, checked, missing or out of date. I can't download them to a personal device.
4.03 Must P1 1,2,3,4,5 CRD-01 CRD-04
I want to know whether the business can afford the repayments.
> I see 12 months of money in and out, with the proposed repayment drawn on top. Months in which the repayment would take more than 40% of net income are marked. The page shows what happens if sales fall by 20%.
4.04 Must P1 1,2,3,4,5 CRD-02
I want to understand the credit score, not only read it.
> The score is shown with its band and the five factors that moved it most, up or down, in plain words. I can see which version of the scorecard was used, and what the score was on the borrower's last application.
4.05 Must P1 1,2,3,4,5 CHK-01 CHK-03
I want to be sure the identity and watchlist checks are complete.
> Each owner and guarantor has a result, a date and the name of whoever cleared a possible match. The approve button stays off until every check is complete, and the page names the check that is holding it.
4.06 Must P1 1,2,3,4,5 CHK-02
Problem: the credit bureau report is older than the policy allows.
> A report more than 30 days old is marked as expired and I can't approve on it. I can ask for a new one from the case, and I'm shown what changed between the two. The old report stays on the file.
4.07 Must P1 1,2,3 CRD-04 REP-03
I want to see how much we would have at risk with this borrower in total.
> The page adds the new loan to every running loan of the borrower and of businesses with the same owners. It shows the total against the limit for one group and warns me at 80% of it. Above the limit, approval is blocked.
4.08 Must P1 1,2,3,4 CRD-03 COM-02
I want to ask the analyst a question without sending the case back.
> My question sits beside the paragraph it is about and the analyst is alerted. The deadline keeps running, and the case shows that an answer is awaited. The question and answer stay on the file after the decision.
4.09 Could X 1,2,3 CRD-05 CRD-03
I want a short summary of a long case, written automatically.
> The summary is labelled as written automatically and every statement links to the page it came from. It never recommends approving or declining. If a statement has no source it is left out, and I can report a wrong one.

## 5 Decide
5.01 Must P1 1,2,5 APR-03 AGR-01
I want to approve the loan as recommended.
> I confirm the amount, term, rate and conditions on one screen and enter a second check. The case moves to Loan Operations, the borrower's offer is prepared, and my name, the time and the version of the case I read are recorded.
5.02 Must P1 1,2 APP-02 APR-03
I want to approve a smaller amount or a different term than was asked for.
> When I change the amount or the term, the repayment, affordability and total at risk are worked out again before I can confirm. The borrower's offer shows both what they asked for and what was approved, with my reason.
5.03 Must P1 2 APR-08 APR-02
I want to support a loan above my limit and pass it to someone who can approve it.
> The approve button reads "Support and pass on" and shows who has a high enough limit. My reasons go with the case. The second approver sees my view only after recording a first view of their own.
5.04 Must P1 2 APR-08 ACC-03
Problem: the second approver is the person who prepared the case.
> Nobody can approve a loan they entered, assessed or supported, even if their role has changed since. The name is greyed out in the list with the reason, and an attempt through an old link is refused and logged.
5.05 Must P1 4 APR-03 COM-01
I want to decline a loan with a reason the borrower can understand.
> I pick at least one reason from the policy list and see the letter before it goes. It gives the main reason in plain words, how to ask for a review and when to apply again. It never mentions the score or a watchlist check.
5.06 Must P1 4 APR-03 APP-01
I want to send a case back to the analyst with a list of what is missing.
> I tick the parts that need work and write what I expect for each. The analyst receives the list as tasks. When the case returns, it comes to me again with the changes marked, and the clock shows time spent on each side.
5.09 Must P1 4 APR-03 COM-06
I want to look again at a decline that a borrower has asked us to review.
> The first decision, its reasons and the borrower's new facts are side by side. The request never reaches anyone who worked on the case. I have ten working days to keep the decline or reopen the case, and the borrower gets my reason in writing either way.
5.07 Must P1 5 ACC-04 APR-03
I want a decision I make as a stand-in to show that I was covering.
> The decision is recorded as mine, "covering for" the named colleague, with the limit that applied that day. My colleague gets a list of what I decided when they return, and can ask about a case but can't change the decision.
5.08 Must P1 5 ACC-04
Problem: the cover ends while I'm halfway through a case.
> At the end of the last day the queue goes back. A case I have open stays mine for two more hours with a visible countdown, then returns with my unsent notes attached, so my colleague can carry on from there.

## 6 Conditions and exceptions
6.01 Must P1 1,2,3 APR-04 PAY-01
I want to approve on condition that something is done first.
> I choose conditions from a list or write my own, each with an owner, a due date and whether it must be met before the money is paid out. Loan Operations can't pay out while such a condition is open.
6.02 Must P1 2,3 APR-05 PRD-01
I want to approve a good case that breaks one policy rule.
> The case names the rule, the allowed value and this case's value. I must give a reason and something that reduces the risk. Exceptions need one approval level higher than the amount alone would, and they are counted in the monthly report.
6.03 Must P1 2,3 APR-05
Problem: a case breaks a rule that nobody may waive.
> Rules set by law, such as a watchlist match, can't be sent for an exception at all. The option isn't offered, the page says which rule it is, and the only decisions left are to decline or to send the case back.
6.04 Should P1 1,2,3 APR-04 PAY-01
I want a condition I set to be checked before money moves.
> When someone marks my condition as met, they must attach the proof. I'm asked to accept it if I chose to be. If I refuse it, the pay-out stays on hold and the relationship officer is told what is still needed.
6.05 Should P1 2 APR-04 DOC-01
I want to see the proof that my condition was met.
> The proof opens beside the condition it belongs to, with who added it and when. If it is a photo, the date it was taken is shown.

## 7 Committee
7.01 Must P1 3 APR-07
I want to put a large loan on the agenda of the next committee.
> The case is added to the next meeting that members have at least two working days to prepare for. Members get the papers together, and the agenda shows who has opened them. A later change to the case is marked for everyone.
7.02 Must P1 3 APR-07 APR-06
I want members with a conflict to step out of the vote.
> Each member declares a conflict or none before the papers open. Someone with a conflict can't read the discussion or vote on that case, and the number needed for a valid vote is worked out without them.
7.03 Must P1 3 APR-07 APR-03
I want each member's vote and reason recorded.
> Members vote to approve, approve with conditions, or decline, each with a reason. Votes are hidden until all are in. The result follows the committee's rule, and a member who disagreed can have that written in the minutes.
7.04 Must P1 3 APR-07
Problem: too few members attend for a valid vote.
> The system won't open the vote and says how many more are needed. I can invite a named stand-in or move the case to the next meeting. If the deadline would pass, the relationship officer is told so the borrower isn't left waiting.
7.05 Should P2 3 APR-07 REP-01
I want the minutes written from what was recorded.
> Minutes are drafted from attendance, declared conflicts, votes, reasons and conditions. I can correct the wording but not the votes. Once signed they are locked, and a later correction is added as a dated note.

## 8 After the decision
8.01 Must P1 1,2 APR-09
Problem: I approved the wrong case.
> For 15 minutes, and only while nothing has been sent to the borrower, I can take the decision back with a reason. After that the change needs a second approver. Both the decision and its withdrawal stay on the file.
8.03 Should P1 1,2,3 AGR-01 COM-01
I want to know what became of the loans I approved.
> I'm told when the borrower accepts, refuses or lets the offer lapse. An offer that lapses after 14 days closes the approval, so a loan can't be paid out months later on old figures.

## 9 Running loans and invoice limits
9.01 Must P1 6 COL-01 CRD-01
I want to decide a request to change the terms of a running loan.
> I see the original terms, the payment history, why the change is asked for and what it costs us, side by side with the new terms. I can approve, change or refuse. The old schedule stays readable next to the new one.
9.02 Must P1 6 COL-01 REP-03
Problem: the same loan has already been restructured twice.
> The request shows each earlier change and whether it was kept to. A third change goes one approval level higher, the loan is marked as higher risk in the reports, and I must say why this time is different.
9.03 Must P2 6 COL-02 APR-08
I want to approve writing off a debt that can't be recovered.
> The request lists every attempt to recover the money and what the security is worth. Two approvers are needed whatever the amount. The write-off changes our books, but the borrower's record still shows what is owed.
9.04 Must P2 6 COL-09 COL-02 APR-08
I want to decide whether a debt goes to an agency or is settled for less.
> The request shows what was tried, what the security would bring and what each way would cost us. I can't decide if I have worked on the case. Handing over needs one approval. Settling for less needs two, like any write-off.
9.05 Must P2 7 PRD-05 APR-02
I want to decide how much we advance against one customer's invoices.
> I see how that customer has paid others, how much is already waiting from them and the limit the analyst proposes. My own approval limit counts for the total, not for a single invoice. The borrower is told the limit and its end date the same day.
9.06 Should P2 7 PRD-05 APR-05
Problem: one customer owes more than half of the borrower's open invoices.
> The page shows the share and the lower advance that the rule gives. I can allow more with a reason and something that reduces the risk. The exception ends with the limit and is counted in the monthly report. It needs one approval level more than the limit alone.

## 10 At any time
8.02 Must P1 * APP-01 REP-01
I want to read later exactly what I saw when I decided.
> The case can be opened as it stood at the moment of the decision, with the figures, documents, score and policy version of that day. Later changes are listed beside it, and nobody can edit the saved version.
10.01 Must P1 * APR-10 COM-01
Problem: a case is about to miss its deadline while I'm in meetings.
> I'm alerted when a quarter of the time is left. At the deadline my manager is alerted too and can give the case to someone else. The borrower's page shows the new expected date and never blames a person.
10.02 Should P1 * REP-02
I want to see how my own decisions are turning out.
> I see my approvals, declines and returns by month, my average time to decide and how many loans I approved are now more than 30 days late, next to the average of approvers with the same limit. Only my manager and I can see it.
10.03 Should P2 1,2,3 REP-03
I want to see whether we are lending too much to one kind of business.
> A chart shows lending by type of business, region and product against the limits set by the board. Opening a case shows where it would move the total. Limits that are more than 90% used are listed first.
