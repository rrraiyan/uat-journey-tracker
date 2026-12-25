## Access and identity
ACC-01 Must P1 | Single sign-on for staff | All staff | ACC-02
Staff sign in with their company account. Leavers lose access as soon as that account is closed, and nobody keeps a separate password.
ACC-02 Must P1 | Two-step check and screen lock | All staff | ACC-01
A second check on new devices and before every approval, a lock after 10 minutes without activity, and a list of registered devices that can be blocked one by one.
ACC-03 Must P1 | Roles and separation of duties | Platform Admin, All staff | APR-08
Each role opens only what its work needs. Nobody can enter, assess and approve the same loan, even after changing role.
ACC-04 Must P1 | Cover for absence | Approver, Platform Admin, Relationship Officer, Credit Analyst, Loan Operations | APR-02
An approver hands their queue to one named colleague between two dates. The lower of the two limits applies, and the cover ends by itself. Other teams hand over visits, cases and payments the same way.
pilot: PB-07 Holiday cover ended a day late in the old system
ACC-05 Must P1 | Borrower account by mobile number | Borrower | ACC-06
A business owner opens an account with a mobile number and a code sent by text. An email address is optional.
ACC-06 Must P1 | Borrower sign-in and recovery | Borrower, Relationship Officer | ACC-05
Sign-in by code or passkey, a list of signed-in devices, and recovery when a phone or number is lost, with a waiting time before money can move.
ACC-07 Should P1 | Several people in one business | Borrower | ACC-06
The owner invites a bookkeeper or partner and chooses whether each may read, prepare or sign. Only an owner can accept a loan.
ACC-08 Must P1 | Joiners, movers and leavers | Platform Admin | ACC-03
Access follows the staff directory. A move removes the old role before the new one starts, and open work is handed to someone else.
ACC-09 Should P2 | Quarterly access review | Platform Admin | ACC-08
Each manager confirms or removes their team's access every quarter. Access nobody confirms is switched off.
ACC-10 Must P1 | Acting for a borrower with consent | Relationship Officer, Borrower | CHK-04
A staff member may fill in an application only after the borrower agrees by code. The borrower confirms the finished application themselves.

## Loan products and policy
PRD-01 Must P1 | Policy rules for each product | Platform Admin, Credit Analyst, Approver | APR-05
Amounts, terms, rates and lending rules for each product, with a start date and a version. Each rule says whether it may be waived and by whom.
PRD-02 Must P1 | Loan products | Platform Admin, Borrower | PRD-01
Each product has its purpose, amounts, terms, documents, fees and who can apply. A product can be opened to some branches first.
PRD-03 Should P2 | Trial run of a rule change | Platform Admin | PRD-01
Runs a new rule on last year's cases and shows which decisions would have been different before the rule goes live.
PRD-04 Must P1 | Repayment calculator | Borrower, Relationship Officer | PRD-02
Shows the instalment, the total cost and the yearly rate for an amount and a term, using the same sums as the final agreement.
PRD-05 Must P2 | Invoice finance product | Borrower, Loan Operations, Platform Admin | PAY-14
Pays most of an unpaid invoice early and the rest, less a fee, when the customer pays.
PRD-06 Should P3 | Lending through partners | Platform Admin, Borrower | APP-12
Suppliers and marketplaces offer loans to their own customers. Tallowbridge still checks, decides and carries the loan.
PRD-07 Should P2 | Seasonal repayments | Borrower, Credit Analyst | PAY-04
Larger instalments in strong months and smaller ones in weak months, set from the business's own sales history.

## Applications
APP-01 Must P1 | One page for the whole case | Relationship Officer, Credit Analyst, Approver, Loan Operations | DOC-01, REP-01
Everything about an application on one page, with the date of each figure. The case can be opened as it stood at the moment of any decision.
APP-02 Must P1 | Change to amount or term during review | Credit Analyst, Approver | CRD-04
Changing the amount or the term works out the repayment, affordability and total at risk again, and keeps what the borrower first asked for.
APP-03 Must P1 | Eligibility check that leaves no trace | Borrower | PRD-02
A few questions give a likely yes or no before an account is opened. It doesn't touch the borrower's credit record.
APP-04 Must P1 | Application that saves itself | Borrower, Relationship Officer | DOC-02
A form in short sections that saves every answer, can be continued on another device and asks only what the product needs.
APP-05 Must P1 | Status page for the borrower | Borrower, Relationship Officer | APR-10
Where the application stands, what happens next, who has to act and the expected date, in plain words.
APP-06 Must P1 | Co-owners and guarantors | Borrower, Credit Analyst, Collections | CHK-01
Each person is invited, gives their own details and consent in private, and can refuse without the others seeing why. A guarantor hears about serious arrears, changes and the end of the guarantee.
APP-07 Must P1 | Duplicate application check | Credit Analyst, Relationship Officer | CHK-06
Finds applications from the same business or owners, whatever branch or spelling was used, before work starts on both.
APP-08 Should P1 | Repeat loan with less paperwork | Borrower | APP-04
A borrower with a good record applies again with known details filled in, and confirms or corrects what has changed.
APP-09 Must P1 | Withdrawing an application | Borrower, Loan Operations | DOC-06
The borrower can stop at any point before money is paid out, without a fee, and is told what is kept and for how long.
APP-10 Must P1 | Visit report | Relationship Officer, Credit Analyst, Approver | CRD-03
What the officer saw at the business, with photos, place and time, separated from what the owner said.
APP-11 Should P1 | Leads and visits plan | Relationship Officer | APP-10
Businesses to contact, their history with us and a sensible order for the day's visits.
APP-12 Should P3 | Referral from a partner | Borrower, Platform Admin | PRD-06
An application started on a partner's site arrives with the details the borrower agreed to share.
APP-13 Should P1 | Applying by text message | Borrower, Relationship Officer | COM-04
A short conversation by text collects the first answers and books a visit, for people without a smartphone.
only: pilot
pilot: PB-03 A third of the market traders have a basic phone

## Documents
DOC-01 Must P1 | Document viewer linked to figures | Credit Analyst, Approver, Loan Operations | DOC-02
Documents open beside the case at the page a figure came from. Viewing is logged, and downloads to unmanaged devices are blocked.
DOC-02 Must P1 | Document checklist with expiry | Borrower, Relationship Officer, Credit Analyst, Approver | DOC-01
Each product lists the documents it needs. Each one is shown as received, checked, missing or out of date, with who checked it.
DOC-03 Must P1 | Document upload from a phone | Borrower, Relationship Officer | DOC-02
Takes a photo or a file, straightens it and says at once if it is blurred, cut off or the wrong kind of document.
DOC-04 Should P1 | Bank statements straight from the bank | Borrower, Credit Analyst | CRD-06
With the borrower's permission, statements arrive directly from the bank for a set period. The permission can be ended at any time.
DOC-05 Could X | Automatic reading of documents | Credit Analyst | DOC-01
Fills in figures from statements and invoices and says how sure it is of each. A person confirms any figure that affects the decision.
DOC-06 Must P1 | Keeping and deleting documents | Platform Admin, Borrower | REP-07
Each kind of document has a time after which it is deleted. A legal hold can pause this, with a reason and an end date.
DOC-07 Should P1 | Proof of cash income | Relationship Officer, Credit Analyst | CRD-01
Daily takings recorded for four weeks, checked against stock purchases, for businesses that are paid in cash.
only: pilot
pilot: PB-05 Traders with steady sales were declined for having no statements

## Checks and credit bureau
CHK-01 Must P1 | Identity checks on owners and guarantors | Relationship Officer, Credit Analyst, Approver | CHK-03
Confirms who each owner and guarantor is, compares their details with staff records, and holds the case if there is a possible connection.
CHK-02 Must P1 | Credit bureau reports | Credit Analyst, Approver, Loan Operations | CRD-02
Fetches the bureau report with the borrower's consent, marks it as expired after 30 days, and shows what changed between two reports. Payment records go back to the bureau every month.
CHK-03 Must P1 | Watchlist screening | Credit Analyst, Approver, Compliance | CHK-01
Compares names with sanctions and fraud lists when an application arrives and again before money is paid out. A possible match must be cleared by a named person.
CHK-04 Must P1 | Record of consent | Borrower, Relationship Officer, Compliance | CHK-02
What each person agreed to, in which words, when and how, and when they took it back.
CHK-05 Must P1 | Business registration check | Credit Analyst | CHK-01
Confirms the business exists, is active and belongs to the people applying, and shows recent changes of owner or address.
CHK-06 Must P1 | Signs of fraud | Credit Analyst, Compliance | CHK-03
Flags altered documents, shared phone numbers and accounts, and other patterns. A flag starts an investigation and never declines by itself.

## Credit assessment
CRD-01 Must P1 | Cash-flow view | Credit Analyst, Approver, Collections | CRD-04
Twelve months of money in and out, taken from statements and sales records, with the proposed repayment drawn on top.
CRD-02 Must P1 | Scorecard with reasons | Credit Analyst, Approver | CHK-02
A score and band with the five factors that moved it most, the version of the scorecard, and the score on earlier applications.
CRD-03 Must P1 | Analyst's recommendation | Credit Analyst, Approver | APR-03
The analyst's view, risks and suggested conditions in fixed sections, so two cases can be compared side by side.
CRD-04 Must P1 | Affordability and total at risk | Credit Analyst, Approver | REP-03
Tests repayments against income, including a 20% fall in sales, and adds up all lending to one borrower and to businesses with the same owners.
CRD-05 Could X | Automatic case summary with sources | Credit Analyst, Approver | CRD-03
A short summary in which every statement links to its page. It gives no recommendation and leaves out anything it can't source.
note: A person always makes the credit decision. See the open decision on where case data may be processed.
CRD-06 Must P1 | Sorted bank transactions | Credit Analyst | CRD-01
Groups money in and out into sales, wages, rent, loans and private spending. Every correction is kept with the name of who made it.
CRD-07 Must P1 | Value of security | Credit Analyst, Approver | AGR-04
What an asset would bring in a quick sale, who valued it and when, and how much of the loan that would cover.
CRD-08 Should P2 | Comparison with similar businesses | Credit Analyst | REP-03
Margins, stock and seasonality next to businesses of the same type and size, with the number of businesses compared.
CRD-09 Should P2 | Yearly review of running loans | Relationship Officer, Credit Analyst | CRD-11
Larger loans are looked at again each year with fresh figures, and the risk grade is confirmed or changed.
CRD-10 Must P1 | Corrections to figures with a reason | Credit Analyst, Approver | REP-01
An analyst may replace a calculated figure only with a reason and proof. The approver sees both figures.
CRD-11 Could X | Early warning of trouble | Relationship Officer, Collections, Credit Analyst | COL-03
Points out running loans that may be heading for trouble and says what it noticed. It never changes a loan or contacts a borrower.

## Approvals
APR-01 Must P1 | Approval queue | Approver | APR-10
Cases in order of deadline, with filters that are remembered. A case being decided is locked to one approver and released after 30 minutes without activity.
APR-02 Must P1 | Personal approval limits | Platform Admin, Approver | APR-08
A limit for each person, product and borrower group, with who set it and when. Approvers can read their limits but can't change them.
APR-03 Must P1 | Decision with reasons | Approver | COM-01
Approve, approve with changes, decline or send back. Every decision needs a reason, and declines use reasons from the policy list.
APR-04 Must P1 | Conditions | Approver, Loan Operations, Relationship Officer | PAY-01
Conditions with an owner, a due date and proof. Each is marked as due before or after the money is paid out.
APR-05 Must P1 | Policy exceptions | Approver | PRD-01
A rule that may be waived needs a reason, something that reduces the risk and one approval level more. Rules set by law can't be waived.
APR-06 Must P1 | Conflicts of interest | Approver, Compliance | APR-07
Every approver declares a connection or none before deciding. Records that suggest a hidden connection hold the case for compliance.
APR-07 Must P1 | Credit committee | Approver | APR-06
Agenda, papers, attendance, hidden votes, minutes and stand-ins, with the number needed for a valid vote worked out for each case.
APR-08 Must P1 | Second approval | Approver | ACC-03
Loans above a limit, policy exceptions and all write-offs need two different people. The second gives a first view before seeing the other's.
APR-09 Must P1 | Taking a decision back | Approver | APR-03
A decision can be withdrawn within 15 minutes if nothing has reached the borrower. Later changes need a second approver.
APR-10 Must P1 | Deadlines and escalation | Approver, Credit Analyst | COM-01
A target time for each stage, an alert when a quarter of it is left, and the manager brought in when it is missed.
APR-11 Must P1 | Deciding on a phone | Approver | ACC-02
The full review on a small screen, readable when the connection drops, and confirmed with the phone's own fingerprint or face check.
only: pilot
pilot: PB-02 Approvers travel between branches three days a week
APR-12 Must P1 | Deciding by keyboard and screen reader | Approver | APR-03
Every part of a review works without a mouse and without sight: headings, tables behind charts, errors read out and a spoken confirmation.
only: pilot
pilot: PB-11 One of the pilot's four approvers uses a screen reader

## Agreements and security
AGR-01 Must P1 | Offer letter | Borrower, Loan Operations, Approver | APR-03
Prepared from the approved terms, showing what was asked for and what was agreed. An offer lapses after 14 days.
AGR-02 Must P1 | Signing online or at a branch | Borrower, Loan Operations, Relationship Officer | AGR-03
Everyone who must sign does so on their own device after a second check, or on paper in front of a witness. The signed copy can be proved unchanged.
AGR-03 Must P1 | Loan agreement from approved terms | Loan Operations, Borrower | AGR-01
Filled from the approved terms with the right clauses for the product. Nobody can edit an amount or a rate in the document.
AGR-04 Must P1 | Security register | Loan Operations, Credit Analyst | CRD-07
Each asset held as security, its papers, where they are and whether our claim has been registered.
AGR-05 Should P1 | Insurance on secured assets | Loan Operations, Borrower | AGR-04
Tracks each policy and its end date, reminds the borrower and tells us when cover lapses.
AGR-06 Must P1 | Releasing security | Loan Operations, Borrower | AGR-04
When the loan is repaid, claims are removed, guarantors released and papers returned within ten working days, with a receipt.
AGR-07 Must P1 | Cooling-off period | Borrower, Loan Operations | PAY-09
For seven days after the money arrives the borrower may give it back and pay only the interest for those days.

## Payments
PAY-01 Must P1 | Pay-out hold | Loan Operations, Approver | APR-04
Money can't leave while a condition due before pay-out is open, a check has expired or the agreement is unsigned.
PAY-02 Must P1 | Pay-out in stages | Loan Operations, Borrower | PAY-01
Money is paid in parts as work is done or goods arrive, each part with its own proof. Interest runs only on what has been paid.
PAY-03 Must P1 | Checking a bank account | Loan Operations, Borrower | CHK-06
Confirms that an account belongs to the business, or to the seller or partner being paid, before money is sent. A changed account waits 24 hours and is confirmed by a call.
PAY-04 Must P1 | Repayment schedule | Borrower, Loan Operations, Collections | PRD-04
Every instalment with its date, capital, interest and fees. A change makes a new version and keeps the old one.
PAY-05 Must P1 | Automatic collection | Borrower, Loan Operations | PAY-07
Takes the instalment from the borrower's account on the due date and tries once more, on a day the borrower chose.
PAY-06 Must P1 | Paying by mobile wallet, card or transfer | Borrower | PAY-07
Several ways to pay, with the cost of each shown first and a receipt within a minute.
PAY-07 Must P1 | Matching repayments to loans | Loan Operations | PAY-08
Payments find their loan by reference, amount and payer. Anything uncertain waits for a person.
PAY-08 Must P1 | Money we can't place | Loan Operations | PAY-07
Payments without a clear owner are held apart, worked on by age and returned if nobody claims them.
PAY-09 Must P1 | Early repayment | Borrower, Loan Operations | AGR-06
A settlement figure valid for ten days, with the interest saved. Part of the loan can be repaid early too.
PAY-10 Must P1 | Protection against paying twice | Loan Operations, Borrower | PAY-11
The same payment can't be sent or taken twice, even after a timeout or a second click.
PAY-11 Must P1 | Daily reconciliation | Loan Operations | REP-09
Compares our records with the bank and wallet statements every morning and lists each difference with its age.
PAY-12 Must P1 | Interest and fees | Loan Operations, Borrower | PAY-04
Works out interest by day, charges only fees named in the agreement and shows how each figure was reached.
PAY-13 Must P1 | Refunds and corrections | Loan Operations, Borrower | PAY-12
Returns overpayments and reverses mistakes with a second person's approval. The first entry is never deleted.
PAY-14 Must P2 | Advance on an invoice | Loan Operations, Borrower | PRD-05
Pays up to 80% of a confirmed invoice, collects from the customer and pays the rest to the borrower.

## Collections and restructuring
COL-01 Must P1 | Restructuring request | Collections, Relationship Officer, Approver | CRD-01
Compares the old and new terms with the cost of the change and the borrower's payment history. The old schedule stays on record.
COL-02 Must P2 | Write-off request | Collections, Approver | APR-08
Lists every attempt to recover the debt and what the security is worth. The borrower's own record still shows what is owed.
COL-03 Must P1 | Work list for late loans | Collections | COL-04
Late loans in order of what a call today could change, with one owner for each borrower.
COL-04 Must P1 | Reminders before and after the due date | Collections, Borrower | COM-05
Messages get firmer in steps and stop the moment a payment, a promise, a dispute or a hardship request arrives.
COL-05 Must P1 | Promise to pay | Collections, Borrower | COL-04
An amount and a date the borrower agreed to, confirmed in writing and checked automatically on the day.
COL-06 Must P1 | Rules for contacting borrowers | Collections, Platform Admin | COL-07
Allowed hours, the most contacts in a week and who may be spoken to. The system blocks a contact that breaks a rule.
COL-07 Must P1 | Help for borrowers in hardship | Borrower, Collections | COL-01
A borrower in serious difficulty gets a pause of 30 days, a named contact and a plan based on what they can afford.
COL-08 Must P1 | Disputed balance | Borrower, Collections, Loan Operations | COL-04
Collection of the disputed part stops until someone outside the team has looked at it and answered in writing.
COL-09 Must P2 | Handing over to an agency or lawyer | Collections | COL-02
A checklist, a second approval and the full history go with the case. The agency must follow our contact rules.
COL-10 Should P1 | Collection visit | Collections | COL-06
A visit agreed in advance, with a safety check-in and a record of what was said. Collectors never accept cash.
COL-11 Must P1 | Cash paid at a branch counter | Loan Operations, Collections, Borrower | PAY-07
Counted in front of the borrower, with a printed receipt before they leave. It is matched to the loan and confirmed by text at once, or as soon as the branch is online.
only: pilot
pilot: PB-09 Paper receipts were entered up to three days late

## Messages and alerts
COM-01 Must P1 | Alerts by email, text and app | Everyone | APR-10
Each person chooses how they are told about each kind of event, or takes one daily summary. Deadline alerts can't be switched off.
COM-02 Must P1 | Questions on a case | Relationship Officer, Credit Analyst, Approver | APP-01
A question sits beside the paragraph it is about, with its answer, and both stay on the file after the decision.
COM-03 Must P1 | Borrower's message centre | Borrower, Relationship Officer | COM-01
Every message and letter in one place, with a reply to a named person and the time an answer can be expected.
COM-04 Must P1 | Choice of language | Borrower, Platform Admin | COM-05
Pages, letters and agreements in the borrower's language. The language of the binding version is stated.
COM-05 Must P1 | Message templates | Platform Admin | COM-04
Approved wording with a version and a preview. Legal wording can be changed only with a second approval.
COM-06 Must P1 | Complaints | Borrower, Relationship Officer, Platform Admin | COM-03
A number, a named owner and a deadline for each complaint, and an answer from someone who wasn't involved.
COM-07 Should P1 | Record of calls and visits | Relationship Officer, Collections | COM-03
Who spoke to whom, about what and what was agreed, on the borrower's file for everyone who may read it.
COM-08 Could X | Automatic help for borrowers | Borrower | COM-03
Answers questions about the borrower's own loan from our records and hands over to a person when asked or unsure.

## Reports and audit
REP-01 Must P1 | Audit log | Platform Admin, Compliance, Approver | APP-01
Who saw, changed and decided what, and when. Entries can't be edited or removed, including by an administrator.
REP-02 Should P1 | Own results | Approver, Credit Analyst, Relationship Officer | REP-03
Each person sees how their own cases turned out, next to the average of colleagues in the same role or, for approvers, with the same limit. Visible only to them and their manager.
REP-03 Must P1 | Lending against limits | Approver, Platform Admin | CRD-04
Total lending by borrower group, type of business, region and product, against the limits set by the board.
REP-04 Must P1 | Regulator's reports | Platform Admin, Compliance | REP-01
Fixed reports with the figures traceable to loans, checked by one person and released by another.
REP-05 Must P1 | Late loans report | Collections, Platform Admin | COL-03
Loans late by 1, 30, 60 and 90 days, how they moved since last month and what was recovered.
REP-06 Should P2 | Scheduled exports | Platform Admin | REP-01
A report sent on a schedule to named people inside the company, with personal details left out unless they are needed.
REP-07 Must P1 | Seeing and correcting personal data | Borrower, Platform Admin | DOC-06
A person can get a copy of what we hold and ask for a correction or deletion, with an answer in 30 days.
REP-08 Must P1 | Service status and outages | Platform Admin | COM-05
Shows which services are working, tells the people affected and records what was done during an outage.
REP-09 Must P1 | Daily file for accounting | Loan Operations, Platform Admin | PAY-11
Pay-outs, repayments, interest and fees sent to the accounting system once a day, with totals that must agree.
REP-10 Should P3 | Partner report | Platform Admin | PRD-06
What each partner referred, what was approved and paid out and the fee due, without the borrowers' private figures.
