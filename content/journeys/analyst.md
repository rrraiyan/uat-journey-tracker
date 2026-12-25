# J-CA Credit Analyst
role: Credit Analyst
tab: CA Credit Analyst
title: Credit analyst journey: from a pile of papers to a recommendation someone can rely on
summary: A clean case (J-CA-1), a case with gaps (J-CA-2), a loan with security and a guarantor (J-CA-3), a suspected fraud (J-CA-4), the review of a running loan (J-CA-5) and a customer behind an invoice (J-CA-6).
description: The person who works out whether the business can repay. Checks the facts, turns statements into a picture of the cash flow, weighs the risks and recommends. Doesn't decide.

## Storylines
1 | Assesses a clean case
who: Analyst with a loan below 50,000 and all papers there.
starts: A complete application reaches the front of the queue.
ends: The recommendation has been sent, and the approver has no open question.
example: Yusuf Tennant assesses Pell & Daughter Bakery in under two hours.
2 | Assesses a case with gaps
who: Analyst whose documents are missing, old or don't agree.
starts: An application arrives with a problem in the papers.
ends: Every gap is closed or named openly in the recommendation.
example: Yusuf Tennant finds two months missing at Quayside Cycles and a loan that nobody had mentioned.
3 | Assesses a loan with security and a guarantor
who: Senior analyst with a loan above 50,000.
starts: An application with buildings or machines as security, or with a guarantor, arrives.
ends: The approver can decide without asking for more. Above 150,000 the committee can.
example: Greta Molina assesses 85,000 for Corrigan Joinery, partly guaranteed by Edie's father, and prepares 420,000 for Halden Cold Storage for the committee.
4 | Suspects a fraud
who: Analyst who notices that something doesn't fit.
starts: A figure or a document looks wrong during a normal check.
ends: The case has been cleared or stopped for good, and the applicant was never warned.
example: Yusuf Tennant sees the same invoice layout and phone number in three applications.
5 | Reviews a running loan
who: Analyst looking again at a loan that was paid out a year ago or that needs to change.
starts: The yearly review or a request for new terms arrives.
ends: The risk grade is confirmed or changed, with a reason.
example: Greta Molina lowers Corrigan Joinery's grade after its largest customer leaves.
6 | Checks the customer behind an invoice
who: Analyst working on invoice finance.
starts: A borrower asks for money against an unpaid invoice.
ends: The approver has a proposed limit for that customer, or a clear no.
example: Greta Molina proposes a limit of 60,000 for the builder who owes Brandt Scaffolding.

## Before testing
Platform Admin | Creates one analyst and one senior analyst, and loads scorecard version 3 and the policy rules. | 1.01, 6.01-6.04
Borrower | Has sent five applications: complete, two months missing, large and secured, suspicious, and one with two owners. | 2.01-2.04, 4.01-4.07
Relationship Officer | Has filed a visit report with photos for two of the businesses. | 3.05
Loan Operations | Has one loan that was paid out 11 months ago. | 10.03, 10.04, 10.10
Compliance | Clears one held case and confirms another as fraud. | 10.01, 10.09, 10.11
Borrower with invoices | Has sent two invoices to the same customer, one of them twice, and one without a delivery note. | 10.05-10.08

## 1 Sign in
1.01 Must P1 * ACC-01 ACC-03
I want to sign in and see only the cases I may work on.
> I sign in with my work account and land on my cases. I can't open a case of someone I'm related to or one I entered in another role. Pay-outs and user settings aren't in my menu, and an old link to them is refused.
1.02 Must P1 * APR-06
I want to declare a connection to a business before I see its figures.
> The first time I open a case I confirm that I have no connection. If I have one, the case goes back to the queue without its figures being shown to me. The declaration is on file and not visible to the borrower.

## 2 Pick up a case
2.01 Must P1 1,2,3,4 APR-10 APP-05
I want to take the case that has waited longest for its size.
> The queue is sorted by time left. I take the next one, or give a reason for choosing another. I can hold at most eight cases. If a case is above my level, it is offered to senior analysts only.
2.02 Must P1 1,2,3,4 APP-07
I want to see at once whether we know this business.
> The case opens with earlier applications, loans and declines of the business and its owners, including the ones at other branches. Possible matches are marked as possible. I confirm or reject each match, and that is remembered.
2.03 Must P1 2 DOC-02 COM-02
Problem: the case came to me although papers are missing.
> The list shows what is missing or out of date before I start. I can send it back in one step with the list filled in. The time until it returns isn't counted as mine, and it comes back to me and not to the end of the queue.
2.04 Should P1 1,2,3 ACC-04
I want to hand a case to a colleague halfway through.
> My notes, corrections and open questions go with it. The new analyst confirms the figures I had checked or checks them again. The recommendation later names both of us and who did what.

## 3 Check who is asking
3.01 Must P1 1,2,3,4 CHK-01 CHK-05
I want to be sure that the business and its owners are real.
> Register entry, owners and signatories are compared with the application. Differences are listed one below the other with the source and the date. An owner with 25% or more who wasn't named in the application is pointed out.
3.02 Must P1 1,2,3,4 CHK-03
I want to clear a possible watchlist match.
> I see why the name matched and compare date of birth, country and photo. I can clear it with a reason or pass it to compliance. I can't clear a strong match alone, and nobody tells the applicant that there was one.
3.03 Must P1 1,2,3,4 CHK-04 CHK-02
I want to fetch the credit report with the borrower's consent.
> The button works only if a valid consent is on file, and it shows the wording the person agreed to. The report opens beside the case. Fetching it twice within 30 days needs a reason, because each request leaves a mark.
3.04 Must P1 2 CHK-02
Problem: the credit bureau doesn't answer.
> I'm told that the service is down and that the request will be repeated by itself. I can continue with the other parts. The case can't be recommended without a report, and the borrower's date moves with an honest reason.
3.05 Must P1 1,2,3 APP-10
I want to use what the officer saw at the business.
> The visit report is part of the case, with photos, time and place. What the officer saw and what the owner said are in separate columns. I can ask the officer about a detail, and the answer is added below it.

## 4 Read the documents
4.01 Must P1 1,2,3,4 DOC-01
I want to read a document and record its figures side by side.
> The page is on the left and my fields are on the right. When I mark a figure on the page, it is entered and linked to that spot. The approver can later click from the figure to the same place.
4.02 Must P1 1,2,3 CRD-06 DOC-04
I want bank transactions sorted for me.
> Money in and out is grouped into sales, wages, rent, loans and private spending. Uncertain ones are collected at the top. When I correct one, I can apply it to all payments with the same name, and the totals change at once.
4.03 Must P1 2 DOC-02 COM-02
I want to ask for one missing document without stopping everything.
> I choose the document and the reason, and see the message to the borrower before it goes. The rest of the case stays open for me. When the document arrives, I'm told and the open point closes itself.
4.04 Must P1 2 CRD-10
Problem: the statement and the tax return show different sales.
> Both figures are shown with their source and period. I choose one, give the reason and attach proof. The other stays visible to the approver. A difference above 15% must be explained in the recommendation.
4.05 Must P1 4 CHK-06
I want to be warned when a document may have been changed.
> The page marks what looks odd, for example a different font in one line or a total that doesn't add up, and says why. It is a hint and not a verdict. I record whether I think it is harmless.
4.06 Could X 1,2 DOC-05
I want long statements read for me automatically.
> Figures are filled in and marked as read automatically, each with how sure it is. I must confirm every figure that goes into the affordability check. Anything below 90% is left empty, and what I correct is counted in a monthly quality report.
4.07 Must P1 2 DOC-01 COM-04
Problem: a contract is in a language I don't read.
> I can ask for a translation from an approved translator, and the case shows that it is waiting. A machine translation is available for a first look, is marked as such and can't be used as proof.

## 5 Work out what the business can afford
5.01 Must P1 1,2,3,5 CRD-01 CRD-04
I want to see 12 months of cash flow with the new instalment in it.
> The chart shows money in, money out and what is left each month, with the instalment added. Months below zero are marked. I can add a known change, such as a rent rise, and it is listed as my assumption.
5.02 Must P1 1,2,3 CRD-06
I want to take private spending out of the business figures.
> For a sole owner I mark private payments, and the page shows income with and without them. A minimum for living costs is always deducted, according to the size of the household. I can raise it with a reason but not lower it.
5.03 Must P1 1,2,3,5 CRD-04
I want to test what happens if things go worse.
> Three cases are worked out: sales down 20%, one large customer gone and costs up 10%. I can add one of my own. For each I see the first month in which the instalment couldn't be paid.
5.04 Must P1 2 CRD-06 CHK-02
Problem: I find a loan that the borrower didn't mention.
> A regular payment that looks like a loan is pointed out and compared with the credit report. I can ask the borrower in neutral words. The instalment is counted in the affordability check until it is explained.
5.05 Should P2 1,2,5 CRD-08
I want to compare this business with others like it.
> Margin, stock and season are shown next to businesses of the same trade and size, with the number compared. Below 20 businesses nothing is shown. The page says that being different isn't a reason to decline.
5.06 Should P2 1,3 PRD-07 CRD-01
I want to suggest instalments that follow the season.
> If the same months are weak in two years, a seasonal plan is offered. I can adjust it, and the check runs on the lowest month. The approver sees both plans and their total cost.
5.07 Must P1 3 CRD-04 REP-03
I want to add up all lending to one group of companies.
> Companies with the same owners or that depend on each other are shown as a group, and I can add or remove one with a reason. The total includes this loan and is compared with the limit for one group.

## 6 Score and policy
6.01 Must P1 1,2,3 CRD-02
I want to run the score and understand it.
> The score, the band and the five strongest reasons appear in a few seconds. I see which answers were missing and how they were treated. I can't change the score, only the facts behind it, and each run is kept.
6.02 Must P1 1,2,3 PRD-01 APR-05
I want to know which policy rules the case meets.
> Each rule has a tick, a cross or "needs a person", with the value and the limit. For a cross I see whether an exception is possible and who may allow it. The version of the rules on that day is stored with the case.
6.03 Must P1 2 CRD-10 CRD-02
Problem: the score is wrong because a fact is wrong.
> I correct the fact with proof and run the score again. Both runs stay visible with the difference. If I correct more than three facts in one case, a second analyst is asked to look at it before it goes on.
6.04 Must P1 1,2,3 CRD-02
I want to be sure that the score doesn't treat people unfairly.
> The page lists what the score never uses, such as gender, religion or postcode. Twice a year results by group are published to staff. I can report a case that seems unfair, and I get an answer.

## 7 Security and guarantors
7.01 Must P1 1,3 CRD-07 AGR-04
I want to enter what is offered as security.
> For each asset I record what it is, who owns it, its age and whether someone else already has a claim. The value in a quick sale is worked out from the type. Assets that we can't accept are refused with the rule.
7.02 Must P1 3 CRD-07
I want an independent valuation for a building.
> I choose from approved valuers in turn, not freely. The order, the fee and the date are on the case. A valuation older than 12 months is refused. The valuer never learns the loan amount.
7.03 Must P1 3 APP-06 CRD-04
I want to check that a guarantor can really pay.
> The guarantor's own income and debts are assessed, only with their consent. The borrower can't see the result. The case shows how much of the guarantee counts, and a guarantor who depends on the business is pointed out.
7.04 Must P1 3 CRD-07 AGR-04
Problem: another bank already has a claim on the machine.
> The register check shows the claim, its date and the amount if known. The asset counts only for what would be left, or not at all. I can ask for proof that the claim has ended, and the pay-out waits for it.

## 8 Write the recommendation
8.01 Must P1 1,2,3 CRD-03
I want to write a recommendation that is quick to read.
> Six sections with a guide length: business, purpose, ability to repay, risks, security, proposal. Figures are filled in from the case and can't be typed over. I must name the greatest risk and what makes me accept it.
8.02 Must P1 1,2,3 APR-04 APP-02
I want to propose conditions and a different amount if needed.
> I choose conditions from the list or write one, and say why each is needed. If I propose another amount or term, the affordability is worked out again. The approver sees what was asked for and what I propose.
8.03 Must P1 2 CRD-03 DOC-02
Problem: I can't close every gap.
> I can recommend with open points if I name each one, say what I assumed and how much it matters. Points that policy requires can't be left open. The approver sees them first, before the good news.
8.04 Must P1 3 APR-07 CRD-03
I want to prepare the papers for the committee.
> A set of papers is built from the case with a one-page summary in front. I can mark up to three points for discussion. Names of private persons are shortened. A change after sending is shown as a change.
8.05 Must P1 1,2,3 CRD-03 ACC-03
I want to send my recommendation and be sure that it stays as it was.
> After sending I can read it but not change it. If I notice a mistake, I add a dated correction and the approver is told. I can't choose which approver gets the case.

## 9 Answer questions
9.01 Must P1 1,2,3 COM-02
I want to answer the approver without rewriting everything.
> The question appears beside my paragraph. I answer there and can add a document or a new calculation. The approver is told, and the time I took is shown on the case.
9.02 Must P1 2 APR-03 COM-02
I want to know exactly why a case came back.
> The returned case opens on the list of points, each linked to its section. I tick each point as done or explain why it can't be. The approver later sees only what has changed.
9.03 Should P1 1,2,3 REP-02
I want to learn how my recommendations turned out.
> I see what was decided on my cases and, after six and twelve months, whether the loans are paid on time. Cases where the approver decided differently show their reason. Only my manager and I can see this page.

## 10 Fraud and running loans
10.01 Must P1 4 CHK-06 REP-01
I want to pass a suspicion to compliance without warning anyone.
> I describe what I saw and attach the marked pages. The case shows "being checked" to everyone else, and the borrower's page shows a normal delay. From then on I can't write to the borrower about it.
10.02 Must P1 4 CHK-06 APP-07
I want to see whether the same pattern appears elsewhere.
> Applications that share a phone, account, address or document layout are shown as a web of links. I can open only the cases I may see, and the others are counted. Compliance can link them into one investigation.
10.03 Should P2 5 CRD-09 CRD-01
I want to look at a running loan again after a year.
> Last year's figures and assumptions stand beside the new ones, with what came true and what didn't. I confirm or change the grade with a reason. A lower grade is passed on to the relationship officer and to the reports.
10.04 Must P1 5 COL-01 CRD-04
I want to check whether new terms would really help.
> For a restructuring request I test the new instalment on current income, not on last year's. I say whether the problem will pass or stay. If no plan is affordable, I can say so, and that is a valid answer.
10.05 Must P2 6 PRD-05 CHK-02
I want to check the customer who has to pay the invoice.
> I see how that customer has paid others, how much we already have waiting from them and whether they are connected to the borrower. I propose a limit and an end date, and an approver decides. An invoice above the limit is refused by the system.
10.06 Must P2 6 PAY-14 CHK-06
Problem: the same invoice has been used twice.
> The number, amount and customer are compared with every invoice we have paid on and with the shared register. A second use is blocked before money moves. I see both, and decide whether it was a mistake or goes to compliance.

10.07 Must P2 6 PRD-05 DOC-01
I want to check that the invoice is for work that was really done.
> I see the order, the delivery note and the invoice side by side, with differences in amount or date marked. For work in stages, only a stage that the customer has accepted counts. A missing delivery note can be asked for in one step.
10.08 Must P2 6 CRD-04 REP-03
I want to avoid depending on a single customer.
> The page shows how much of the borrower's open invoices one customer owes. Above 50% the advance goes down by a rule. I can allow more with a reason, and the approver confirms it.
10.09 Must P1 4 CHK-06 COM-03
Problem: the suspicion turns out to be wrong.
> Compliance closes the check with a reason, and the case goes on from where it stopped. Nothing about the suspicion stays on the borrower's record. The borrower gets a new date and an apology for the delay, without details.
10.11 Must P1 4 CHK-06 REP-04
I want a confirmed fraud to be stopped for good.
> Compliance closes the case with its reasons and sends the report to the authorities from the same page. The people, accounts and documents are marked, so a new application that uses any of them is held. The applicant gets a neutral decline, and I'm told that the case is closed.
10.10 Must P2 5 CRD-09 CRD-07
Problem: the security is worth much less than a year ago.
> The new value is shown beside the old one, with the part of the loan that is no longer covered. I can propose more security, a faster repayment or no change. A higher rate can't be proposed for this reason alone.

## 11 At any time
11.01 Could X 1,3,5 CRD-05 CRD-11
I want an automatic draft summary of a long case, to check and correct.
> The draft is marked as written automatically, and every sentence links to its source. I must accept, change or delete each paragraph before it can be used. It gives no recommendation, and the approver sees which parts I accepted unchanged.
11.02 Must P1 * REP-01 CRD-10
I want to be able to show later how I reached a figure.
> Each figure has a history: where it came from, who changed it, when and why. An auditor can read the case as it was on the day I sent it. I don't have to keep notes of my own.
11.03 Must P1 * REP-08
Problem: the system goes down while I'm typing.
> My text is saved every few seconds. When I come back I land in the same section with a note of what was saved. If someone else opened the case in the meantime, I'm asked before anything is merged.
