# J-PA Platform Admin
role: Platform Admin
tab: PA Platform Admin
title: Platform admin journey: from an empty system to one that can be trusted and explained
summary: A new branch (J-PA-1), a new loan product (J-PA-2), a changed policy rule (J-PA-3), someone who moves or leaves (J-PA-4), an audit (J-PA-5), an outage (J-PA-6) and lending through a partner (J-PA-7).
description: Sets up products, rules, people and letters, and keeps the platform running. Holds a lot of power, so every change is versioned, important ones need a second person, and nobody in this role can decide on or pay out a loan.

## Storylines
1 | Opens a new branch
who: Administrator preparing a branch for its first day.
starts: The company decides to open a branch.
ends: The team can work, each person within the right limits, and a test case went through from start to end.
example: Leona Achebe opens the Harbour Street branch with seven people.
2 | Launches a loan product
who: Product manager with administrator rights for products.
starts: The board has approved a new product.
ends: The first two branches offer it, and borrowers see the right price and documents.
example: Leona Achebe sets up a loan for energy-saving equipment, from 5,000 to 60,000.
3 | Changes a policy rule safely
who: Administrator acting on a decision of the credit committee.
starts: A rule has to become stricter or looser from a certain date.
ends: The rule is live for new cases, and running cases kept the old one.
example: The highest share of income for repayments goes from 40% to 38% on 1 February.
4 | Handles someone who moves or leaves
who: Administrator responsible for access.
starts: The staff directory reports a change.
ends: The person has exactly the access they need now, and their open work has an owner.
example: Tomas Reinholt moves to head office, and Emeka Strand leaves the company.
5 | Answers an auditor
who: Administrator supporting compliance during an inspection.
starts: The regulator, an auditor or a borrower asks what we hold and why we decided as we did.
ends: Every question has been answered from the system, without anyone writing a list by hand.
example: The regulator wants to see 25 declined applications and who decided on them.
6 | Gets through an outage
who: Administrator on duty.
starts: An alarm says that a service isn't working.
ends: Everything runs, everyone affected has been told and the cause is written down.
example: The credit bureau is unreachable for three hours on a Monday morning.
7 | Opens lending through a partner
who: Administrator connecting a supplier's website.
starts: A contract with a partner has been signed.
ends: The partner's customers can apply, and the partner sees only what it may.
example: Leona Achebe connects the wholesaler Fernway Trade.

## Before testing
Approver | Is ready to be the second person for rules, limits and legal wording. | 3.03, 5.04, 6.02
Credit Analyst | Has 50 decided cases from last year for the trial run. | 5.02, 5.03
Loan Operations | Has closed one accounting day with a difference of 12.40. | 8.04
Borrower | Has asked for a copy of their data and for one deletion. | 7.02-7.04

## 1 Sign in
1.01 Must P1 * ACC-01 ACC-02
I want to sign in with stronger protection than everyone else.
> My work account needs a physical security key as well. Administrator rights are off when I sign in, and I switch them on for up to two hours with a reason. A banner shows that they are on, and another administrator is told.
1.02 Must P1 * ACC-03 REP-01
I want it to be impossible for me to help myself to money.
> I can't create a loan, approve one or release a payment, and I can't give myself a role. If I try, I'm refused and the attempt is logged. Two administrators are needed to create a third.
1.03 Must P1 * ACC-02 REP-08
Problem: both administrators are unreachable, and something urgent has to be done.
> A sealed emergency account can be opened by two named managers together. It works for four hours, and everything done with it is sent to compliance. Afterwards it has to be sealed again with a new key.

## 2 People and access
2.01 Must P1 1,4 ACC-08 ACC-03
I want new staff to have the right access on their first morning.
> A person in the staff directory appears here with a proposed role from their job. Their manager confirms it. Access starts on the first working day and not before, and a role that breaks the separation of duties can't be chosen.
2.02 Must P1 4 ACC-08 ACC-04
I want a move to another team to leave nothing behind.
> The old role ends before the new one starts. The page lists open cases, handovers and approvals, and each needs a new owner. The person can no longer decide on loans that they prepared in the old role.
2.03 Must P1 4 ACC-08 REP-01
Problem: someone was dismissed ten minutes ago.
> One step closes all sessions and devices within a minute. Their open work goes to the manager. Scheduled exports in their name stop. What they did stays in the log under their name, and nothing is deleted.
2.04 Must P1 4 ACC-04 APR-02
Problem: the person who is leaving was the only one who could approve large loans.
> Before access ends, the page warns that no one at that branch can approve loans above 50,000 any more, and lists the waiting cases. I can name a stand-in from another branch, and the head of credit confirms it.
2.05 Should P2 4,5 ACC-09
I want managers to check their team's access every quarter.
> Each manager gets a list with role, last use and anything unusual, and confirms or removes each entry. After ten working days, access that wasn't confirmed is switched off. The result can be shown to an auditor in one page.
2.06 Must P1 4,5 ACC-03 ACC-08
I want to see who can do what, and why.
> I can ask in both directions: what may this person do, and who may release payments? Each right shows the role it comes from, who gave it and when. Rights given outside a role are listed separately and have an end date.
2.07 Should P1 4 ACC-02
I want lost and old devices to be blocked.
> The list shows devices by person and when they were last used. A device that wasn't used for 90 days is blocked by itself. If I block one, stored data on it can't be opened any more, and the owner is told how to register a new one.

## 3 Branches and limits
3.01 Must P1 1 PRD-02 ACC-08
I want to add a branch without copying another one blindly.
> I start from a checklist: address, hours, team, products, bank account and public holidays. I can take settings from another branch, and each copied value is marked until I confirm it. The branch is invisible to borrowers until it is opened.
3.02 Must P1 1 COL-06 COM-04
I want opening hours, holidays and languages to be right for each branch.
> Deadlines, reminders and call hours follow the local calendar. I see a preview of one month. If a holiday is added later, dates already promised to borrowers are listed, so that someone can tell them.
3.03 Must P1 1,4 APR-02 ACC-03
I want to set approval limits with a second pair of eyes.
> I enter the limit for a person and product with the committee's decision attached. It starts only after the head of credit confirms. A limit above that of the person's own manager is questioned. Old limits stay readable.
3.04 Must P1 1 APP-01 REP-08
I want to try out the whole branch before it opens.
> A practice mode runs a made-up case from application to pay-out with the real team and rules. Everything is marked as practice, no money moves and no credit report is fetched. The cases are removed on opening day.
3.05 Must P1 1 ACC-08 ACC-03
Problem: on the first day an analyst can't see any cases.
> I can look at the system as that person sees it, without being able to act. The page explains step by step why a case is or isn't visible. The person is told that I looked, and it is logged.

## 4 Loan products
4.01 Must P1 2 PRD-02 PRD-01
I want to describe a new product once.
> I enter purpose, amounts, terms, who can apply and which documents are needed. The website, the application form, the calculator and the agreement all use this one description. A missing part is named, and the product can't be opened.
4.02 Must P1 2 PRD-02 PAY-12 PRD-04
I want to set the price and see what the borrower will see.
> I enter the rate and the fees, and the page shows three examples with the total cost and the yearly rate. A rate above the legal limit is refused. A fee that isn't in the agreement can't be charged later.
4.03 Must P1 2 AGR-03 COM-05
I want the agreement to fit the product.
> I choose the clauses for this product and see a filled-in example. A clause that contradicts a setting, for example an early repayment fee that the product doesn't have, is pointed out. The legal team confirms the version.
4.04 Must P1 2 PRD-02 REP-03
I want to start with two branches and a ceiling.
> I choose the branches, the start date and the most that may be lent in total. At 80% of the ceiling I'm told, and at 100% new applications are paused with an honest message. Applications already sent go on.
4.05 Must P1 2 PRD-02 PRD-04
Problem: I notice a wrong fee after the product has opened.
> I can pause the product at once. The page lists every application, offer and loan with the wrong fee. Offers already accepted keep the better terms for the borrower. The correction is a new version and doesn't change the old one.
4.06 Must P1 2 PRD-02 APP-04
I want to close a product without hurting people who are halfway.
> I set the last day for new applications. Drafts get a message with the date and an alternative. Running loans aren't touched. The product stays readable for staff, because its loans will run for years.
4.07 Should P2 2 PRD-07 PRD-05
I want to allow seasonal instalments or invoices for some products only.
> Each option can be switched on for one product with its own limits, such as the longest time without an instalment. The options appear in the form and the calculator only where they are allowed.

## 5 Rules and score
5.01 Must P1 3 PRD-01 APR-05
I want to change a rule without a programmer.
> I choose the rule, the new value, the start date and whether exceptions are allowed. The sentence is shown as staff will read it. A rule set by law is locked, and only its explanation can be changed.
5.02 Should P2 3 PRD-03
I want to see what the new rule would have done last year.
> The trial runs on last year's decided cases and changes nothing. It shows how many decisions would be different, which ones, and how those loans turned out. I can compare groups of borrowers to see whether one is hit harder.
5.03 Should P2 3 PRD-03 CRD-02
Problem: the trial shows that the rule would shut out one kind of business almost completely.
> The page marks groups where approvals fall by more than a fifth. I have to write down why it is still right or change the rule. The remark goes to the committee with the result, and it can't be removed.
5.04 Must P1 3 PRD-01 REP-01
I want a second person to confirm before a rule goes live.
> The head of credit sees the old and new value, the trial if there was one, and my reason, and confirms or refuses. The rule starts at midnight on the chosen day. Without a confirmation the old one simply stays.
5.05 Must P1 3 PRD-01 APP-01
I want cases that are already running to keep their rules.
> A case is judged by the rules of the day it was sent. The page counts the cases under each version. If the committee wants a rule to apply to running cases too, that needs its own decision and a message to the borrowers.
5.06 Must P1 3 PRD-01
Problem: the new rule blocks cases it shouldn't.
> I can go back to the last version in one step with a second confirmation. The cases that were blocked in between are listed and checked again. A borrower who was declined because of the mistake is told and gets a new decision.
5.07 Must P1 3 CRD-02 REP-01
I want to replace the scorecard with proof that it works.
> A new version runs beside the old one for a month without affecting decisions. I see where they disagree and how well each predicted late loans. The change needs the committee's decision, and every case shows which version was used.

## 6 Letters and languages
6.01 Must P1 1,2,3 COM-05
I want to change a letter and see it before anyone gets it.
> I edit the text with fields such as name and amount, and see it as a text message, an email and a letter with real-looking data. A field that doesn't exist is marked. I can send a test only to people inside the company.
6.02 Must P1 2,3 COM-05 COM-04
I want legal wording to be protected.
> Paragraphs required by law are locked and marked. A change needs the legal team. The version that a borrower got can always be shown again, word for word, with the date it was sent.
6.03 Must P1 1,2 COM-04 COM-05
Problem: a letter exists in only one of our languages.
> The list shows which translations are missing or older than the original. A product can't be opened in a language until its letters are complete. If something is missing anyway, the letter goes out in the main language with an offer to explain it by phone.

## 7 Personal data
7.01 Must P1 5 DOC-06
I want to set how long each kind of data is kept.
> For each kind I enter the time and the law it is based on. The page shows how much will be deleted next month. The deletion can't be undone, so it is announced 14 days before, and a list of numbers without names is kept as proof.
7.02 Must P1 5 REP-07
I want to answer a request for personal data on time.
> The system collects everything about the person into one file and marks what mentions other people, so that I can black it out. The page shows the days left out of 30. The answer goes to the person's own account and not by email.
7.03 Must P1 5 REP-07 DOC-06
Problem: a borrower wants everything deleted while the loan is running.
> The page separates what must be kept, with the law, from what can be deleted now. The borrower gets an answer that explains both. What has to stay gets a deletion date, and marketing data goes the same day.
7.04 Must P1 5 DOC-06 REP-01
I want to protect a file from deletion because of a court case.
> I place a hold with a reason, a reference and an end date. Deletion is paused only for that file. I'm reminded before the hold ends, and a hold without an end date isn't possible.

## 8 Reports and audit
8.01 Must P1 5 REP-01
I want to show who did what in a case.
> I search by case, person or day and get a list in plain sentences. Entries can't be changed or removed by anyone, and the page warns if one is missing. Looking at the log is logged too.
8.02 Must P1 5 REP-04
I want the regulator's report to be right and on time.
> The report is filled in from the loans, and each total opens to the loans behind it. Checks compare it with last month and with accounting. One person prepares it, another releases it, and the receipt is kept with the version sent.
8.03 Must P1 5 REP-01 ACC-03
I want to give an auditor access without giving away everything.
> The auditor gets a guest account that can only read, covers only the chosen cases and ends on a date. Names are blacked out unless they are needed. I can see what was opened, and nothing can be downloaded in bulk.
8.04 Must P1 5 REP-09 PAY-11
Problem: the report and accounting differ by 12.40.
> The page finds the day and the entries where the totals separate. The report can't be released until the difference is explained. If the mistake was in a report already sent, the page starts a correction and says by when it is due.
8.05 Should P2 5 REP-06 REP-05
I want reports to be sent by themselves to the right people.
> I choose the report, the days and the people. Only colleagues can be added, and personal details are left out unless I give a reason. If someone leaves the company, they drop off the list, and a report without a reader is stopped.
8.06 Must P1 5 COM-06 REP-04
I want to see complaints as a whole.
> The page shows how many there were, about what, how long answers took and what was changed. A sudden rise in one topic is pointed out. The figures for the regulator come from the same list, so they can't differ.

## 9 When something breaks
9.01 Must P1 6 REP-08
I want to know about a problem before users call.
> An alarm says which service is affected since when, and what people can't do because of it. It reaches the person on duty by phone, and the deputy after ten minutes without an answer. Several alarms with one cause are shown as one.
9.02 Must P1 6 REP-08 COM-05
I want to tell everyone affected in one step.
> I choose the service and get a prepared text for staff and one for borrowers. It says what isn't working, what still works and when the next news will come. Borrowers with a payment today get their own message.
9.03 Must P1 6 REP-08 APR-10
Problem: deadlines run out while the system is down.
> Deadlines stop for the affected cases for as long as the outage lasts. Offers that would have ended are extended by a day. No late fee is charged for that day, and I see a list of what was moved.
9.04 Must P1 6 REP-08 PAY-10
I want to start again without doing anything twice.
> What was waiting is shown by type with its number. I release it group by group, starting with the smallest. Messages, collections and pay-outs that already went out are recognised and not repeated.
9.05 Must P1 6 REP-08 REP-01
I want to write down what happened and what we'll change.
> The timeline is filled in from alarms, messages and actions. I add the cause and tasks with an owner and a date. The page asks what went well too. A serious case is reported to the regulator from the same page, with its deadline.

## 10 Partners
10.01 Should P3 7 PRD-06 APP-12
I want to connect a partner and test it safely.
> I enter the contract, the products and the contact person, and the partner gets a test connection with made-up customers. I see each test application arrive. The live connection opens only when ten test cases have passed.
10.02 Should P3 7 APP-12 CHK-04
I want to decide exactly which details go back and forth.
> Two lists show what the partner sends and what it gets back. Income, score and decline reasons can't be put on the second list. The sentence that the customer agrees to is made from these lists, so the two always match.
10.03 Should P3 7 REP-10
I want to pay a partner's fee without revealing private figures.
> The monthly report counts referrals, approvals and pay-outs and works out the fee from the contract. Borrowers are shown as numbers. The partner can question a line, and a loan given back in the first week isn't counted.
10.04 Should P3 7 PRD-06 REP-08
Problem: a partner's customers complain that they were pushed into a loan.
> Complaints are counted by partner. I can pause new applications from that partner within a minute, while running ones continue. The partner sees a message without names, and it is opened again only with a second person's agreement.

## 11 At any time
11.01 Must P1 * REP-01
I want every change to settings to be explained.
> Each setting shows its value, who changed it, when and why, and what it was before. I can compare the settings of two days. A change without a reason can't be saved, and important ones appear on the head of credit's home page.
11.02 Should P1 * REP-08
I want to see how the platform is doing in one look.
> One page shows speed, failed sign-ins, waiting work and open alarms, each with its normal range. Anything outside the range comes first. I can open the days before to see when it began.
