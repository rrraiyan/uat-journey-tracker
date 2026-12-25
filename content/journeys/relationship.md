# J-RO Relationship Officer
role: Relationship Officer
tab: RO Relationship Officer
title: Relationship officer journey: from a first conversation to a customer who comes back
summary: A new borrower met on a visit (J-RO-1), an application filled in together (J-RO-2), an application that is stuck (J-RO-3), running loans (J-RO-4) and a complaint (J-RO-5).
description: The person the borrower knows by name. Finds businesses, visits them, helps with the application and stays in touch after the money is paid. Never decides on a loan and never sees more than the work needs.

## Storylines
1 | Brings in a business from a first visit
who: Officer who looks after 120 businesses around one branch.
starts: A new lead arrives from the website or a neighbour's tip.
ends: The visit is on file, the owner has sent the application and, once it is approved, knows what to sign and when the money comes.
example: Lucia Ferran visits Bram Okafor's barber shop after his supplier mentions him.
2 | Fills in an application with the owner
who: Officer at the branch desk with an owner who doesn't want to use a computer.
starts: The owner sits down at the desk.
ends: The owner has confirmed the application, nothing was sent without that, and the offer has been explained and signed.
example: Lucia Ferran and Bram Okafor finish his application for 6,000 in 25 minutes.
3 | Gets a stuck application moving
who: Officer whose customer has gone quiet or whose case has been sent back.
starts: The home page marks an application as stuck.
ends: The missing item has arrived, the application has been closed, or the owner knows why it was declined.
example: Emeka Strand finds out that Quayside Cycles' missing statements are at the owner's old bank.
4 | Looks after running loans
who: Officer whose customers have loans of 50,000 or more.
starts: A yearly review is due, or a loan shows signs of trouble.
ends: The visit and the fresh figures are on file, and any problem has reached the right team.
example: Emeka Strand reviews Corrigan Joinery and hears that its largest customer is leaving.
5 | Handles a complaint fairly
who: Officer who is told that something went wrong.
starts: A customer complains at the desk, by phone or in writing.
ends: The customer has an answer from someone who wasn't involved.
example: Dorota Marlow complains about a reminder that came while her payments were paused. Emeka Strand records it, and the branch manager answers.

## Before testing
Platform Admin | Creates two officers in one branch and one in another, with 20 test businesses shared among them. | 1.01, 2.01-2.04, 3.01-3.04
Borrower | Has a phone that receives codes, one unfinished application and one waiting for a document. | 5.01-5.06, 6.01-6.05
Credit Analyst | Sends one case back with two open points. | 6.03
Collections | Has one loan of the same officer that is four days late. | 8.03

## 1 Sign in
1.01 Must P1 * ACC-01 ACC-03
I want to sign in and see only my own customers.
> I sign in with my work account. My home page lists my businesses, applications and visits. I can find a business of another officer by name, but I see only who looks after it until I'm given a reason and access.
1.02 Must P1 * ACC-02
Problem: my tablet is stolen from the car.
> I report it by phone, and the tablet is blocked within a minute. Nothing about customers can be read on it, because it is stored in encrypted form and needs my check to open. I can carry on with another device the same day.

## 2 Plan the day
2.01 Must P1 * APP-05 APR-10
I want to know what needs me today.
> The list has at most ten items in order of what will be late first: an answer I owe, a paper that arrived, a visit. Each says why it is there. I can put one off with a reason and a date, and it comes back.
2.02 Should P1 1,4 APP-11
I want to plan my visits in a sensible order.
> I choose who to see, and the map suggests an order with travel times and opening hours. I can drag visits around. The owner gets a text with the time and my photo, and can ask for another time.
2.03 Must P1 1,2,3,4 COM-07 APP-01
I want to read up on a business before I walk in.
> One page has the owners, past loans, last conversations and open questions, short enough to read in a minute. It marks topics to treat with care, such as a complaint, and leaves out the credit score.
2.04 Should P1 1,3,4 ACC-04
Problem: I'm ill, and three visits are booked for today.
> My manager can move my visits to a colleague or cancel them in one step. Every owner gets a message with a new time or name. My colleague sees what the visit was for but none of my private notes.

## 3 Find businesses
3.01 Should P1 1 APP-11
I want to pick up new leads fairly.
> A lead from the website goes to the officer for that street and trade, and is offered to someone else if nobody takes it within one working day. I see where it came from and what the owner was told so far.
3.02 Must P1 1 APP-07 CHK-05
I want to check that a lead isn't already a customer.
> Before I add a business, the system looks for the same number, owner, phone or address. It shows a possible match even if the name is spelled differently. I can't create a second record without saying why it is another business.
3.03 Must P1 1 CHK-04
Problem: someone gave me a phone number and the owner never asked to be contacted.
> I must say how I got the number. Without the owner's agreement I may make one call to introduce myself, and the page tells me what to say. If the owner says no, the number is blocked for everyone here.
3.04 Must P1 1 APP-03 PRD-02
I want to say honestly whether a loan makes sense.
> I go through the same six questions as on the website with the owner and see the same answer. If it is unlikely, I get a page of other help I can print. My results show how the loans turned out, never the number of applications on its own.

## 4 Visit the business
4.01 Must P1 1,4 APP-10
I want to write my visit report while I'm there.
> I fill in short sections on my tablet: what I saw, what the owner said, stock, equipment, staff. What I saw and what I was told are kept apart. Time and place are added by the tablet, and I can explain if they look wrong.
4.02 Must P1 1,4 APP-10 DOC-03
I want to take photos that count as proof.
> Photos are taken in the app with time and place and can't be swapped later. They aren't stored in my own gallery. A reminder tells me to ask before photographing people, and faces of passers-by are blurred.
4.03 Must P1 1 CHK-06 APP-10
Problem: something about the visit feels wrong.
> I can mark a concern that only the analyst and compliance can read, never the owner. I choose from examples or write my own. I'm told that it was received, and I'm not asked to investigate or to confront anyone.
4.04 Must P1 1,4 APR-06
Problem: the owner turns out to be my cousin.
> I declare it on the visit page. The business moves to another officer the same day, and my report is kept but marked. I can't open the application any more, and only my manager and compliance can read the declaration.
4.05 Should P1 4 CRD-07 AGR-04
I want to check that the security is still there.
> The list shows each machine we hold as security, with its number and the last photo. I tick what I saw and photograph it. If something is missing or damaged, Loan Operations is told before I leave the site.

## 5 Fill in an application together
5.01 Must P1 1,2 ACC-10 CHK-04
I want the owner's permission before I open their application.
> The owner gets a code with my name and what I may do. Without it I can't open anything. The permission ends after two hours or when we finish, and a banner on my screen shows that I'm acting for someone else.
5.08 Must P1 2 CHK-01
I want to check at the desk who the owner is.
> I compare the document with the person and scan it, and the system tells me whether the document looks genuine. If something doesn't match, I can't wave it through: it goes to the analyst. My name and the time are kept with the result.
5.02 Must P1 1,2 APP-04 DOC-02
I want to fill in the form in the order of the conversation.
> I can jump between sections, and open points are collected at the side. The form tells me in simple words how to ask each question. Required papers appear as soon as the purpose is clear, so I can say what to bring.
5.03 Must P1 1,2 PRD-04
I want to explain the cost so that it is understood.
> The calculator opens in a large view for the owner, with the instalment, the total and what one late payment costs. I tick that I explained it, and the owner confirms the same on their own phone, not on mine.
5.04 Must P1 1,2 COM-04
Problem: the owner and I don't share a language.
> I can switch the owner's pages and letters to their language and book an interpreter by phone. The system won't let a child or another customer be named as the interpreter. The language is kept for later messages.
5.05 Must P1 1,2 ACC-10 APP-04
I want to hand the finished form to the owner to confirm.
> Send is replaced by "Hand over to the owner". They read and confirm it themselves on their phone or on paper. Until then it is a draft with my name on it, and I can't confirm it for them, even with their phone in my hand.
5.06 Must P1 1,2 DOC-01 DOC-03
I want to scan the papers at the desk.
> The scanner puts each paper in the right place and tells me if a page is missing or unreadable while the owner is still there. The originals go back at once. A copy is never left on the desk computer.
5.07 Should P1 1 APP-06
I want to help the co-owners finish their part.
> I see who has been invited and who is done, but not their answers. I can send the invitation again or help one of them at the desk with their own permission. One owner's permission never opens another's data.

## 6 Follow the application
6.01 Must P1 1,2,3 APP-05 COM-01
I want to know where my applications are.
> A board shows each application by stage, with the days it has been there and who has to act. I see that a decision was made, but not a colleague's private notes. The owner's page and mine never show different dates.
6.02 Must P1 1,3 COM-02 COM-03
I want to answer the analyst's questions quickly.
> The question is on my list with the part of the case it belongs to. I can answer, or pass it to the owner in friendlier words that I can edit first. The clock shows whether we or the owner are taking the time.
6.03 Must P1 3 DOC-02 COM-07
I want to find out why an application is stuck.
> The page names the one thing that is holding it up and since when. It lists every message and call so far, so I don't ask again. I can agree a new date with the owner, and reminders stop until then.
6.04 Must P1 3 APP-09
Problem: the owner doesn't answer any more.
> After three tries on three different days in two different ways, I can close the application. The owner gets a last message saying how to reopen it within 30 days. It is reported as gone quiet and not as declined.
6.05 Must P1 1,3 ACC-03 APR-10
Problem: my manager asks me to push the analyst for a yes.
> I can ask when a case will be done, but there is no way to message the approver about it or change its order. Every question about a case is visible on the case. The help page says who I can speak to if I'm put under pressure.
6.06 Must P1 3 COM-05 APR-03
I want to explain a decline properly.
> I see the same reason that the owner got, with notes on how to talk about it. I can't see or hint at watchlist checks. I can offer the review and a talk in three months, and what I said is noted on the file.

## 7 Offer and pay-out
7.01 Must P1 1,2 AGR-01 COM-07
I want to go through the offer with the owner.
> I open the owner's offer in the same view as theirs. I can explain but not change it, and I can't accept it for them. A list of five points to cover makes sure I mention late payment, early repayment and the cooling-off period.
7.02 Must P1 1,2 APR-04 PAY-01
I want to help the owner meet the conditions.
> I see each condition, its date and what would prove it. I can upload proof that the owner gives me, marked as coming through me. I can't mark a condition as met myself, and I'm told when someone has checked it.
7.04 Must P1 2 AGR-02
I want an owner to be able to sign on paper.
> I print the agreement from the system, so nothing in it can be changed by hand. The owner signs in front of me and a second colleague, and I scan it before they leave. Loan Operations compares the scan with the original before any money is sent.
7.03 Should P1 1,2 PAY-02 COM-01
I want to know when my customer's money has been sent.
> I'm told on the same day as the owner, with the amount and any stage still to come. If the pay-out is held, I see the reason in words I can pass on. I never see the full account number.

## 8 Look after running loans
8.01 Must P1 4 COL-03 PAY-04
I want to see how my customers' loans are doing.
> My list shows each loan with the amount left, the last payment and one sign: fine, watch or late. Tapping the sign explains it. I can sort by what has changed since last week.
8.02 Should P2 4 CRD-09
I want to do the yearly review with little effort for the owner.
> The review is ready 30 days ahead with what we already know. The owner is asked only for new figures. I add my visit, the analyst sets the grade, and the owner hears the result, including when nothing changes.
8.03 Must P1 4 COL-04 COL-07
Problem: my customer is late, and I know why.
> I see that Collections is in touch and who it is, so we don't both call. I can add what I know. If I note an illness or a flood, the case is offered to the hardship team, and the reminders pause.
8.04 Could X 4 CRD-11
I want to be warned early when a business is in trouble.
> A note says what has changed, for example that sales fell three months in a row, and shows the figures behind it. It is marked as an automatic warning. I decide whether to call, and can say that the warning was wrong.
8.05 Should P1 4 APP-08
I want to suggest another loan only when it helps.
> The page says whether the owner agreed to offers. It hides the suggestion when the business is late, in hardship or already near the limit. If I make an offer, I note what the money would be for.
8.06 Must P1 4 PAY-03
Problem: a message says that my customer has a new bank account.
> I can't change account details myself. I start a check, the customer is called on the number we already had, and the change waits 24 hours. The page reminds me that such messages are often fraud and shows an example.

## 9 Complaints
9.01 Must P1 5 COM-06
I want to record a complaint in the customer's own words.
> I write down what was said, when and what the customer wants. They get the text and a number the same day and can correct it. I can't turn it into a "question", and it counts even if we solve it on the spot.
9.02 Must P1 5 COM-06 ACC-03
Problem: the complaint is about me.
> It goes to my manager without passing through me. I'm asked for my view and can see what I'm said to have done. I can't change the customer's record while it is open, and someone else looks after them if they wish.
9.03 Must P1 5 COM-06 COM-05
I want the customer to get an answer on time.
> The page shows the days left out of 15. The answer is written by someone who wasn't involved, says what was found and what we do about it, and names the independent body. If we need longer, the customer is told before the deadline.
9.04 Should P1 5 COM-06
I want us to learn from complaints.
> Each closed complaint gets one cause from a short list. Once a month my branch sees the most common causes and what was changed, without names. If the same cause appears five times, someone is given the job of fixing it.

9.05 Must P1 5 COM-06 COM-04
Problem: an angry customer is standing in front of me.
> The page has three sentences that help and tells me when to call a colleague. I can take the complaint by voice and write it up later. The customer can also complain on paper or in their own language, and it counts the same.
9.06 Should P1 5 COM-06 PAY-13
I want to put a small thing right on the spot.
> I can offer to return a fee of up to 25 with a reason, and Loan Operations carries it out. The customer still gets a number and a letter. Accepting the money doesn't end their right to an answer.
9.07 Should P1 5 COM-06 COM-03
I want to ask later whether the matter is really settled.
> Two weeks after the answer I get a reminder to call. I note whether the customer is satisfied. If the customer isn't, the case goes to someone new without starting from the beginning, and the independent body is named again.

## 10 At any time
10.01 Must P1 * COM-07 COM-03
I want to note a conversation in half a minute.
> I choose the business, the way we spoke and write or dictate one or two sentences. If I agreed something, I add a date and it goes on my list. The customer can ask to see these notes, and the page reminds me of that.
10.02 Must P1 * REP-08
Problem: the system is slow, and an owner is sitting in front of me.
> A line at the top says whether there is a known problem and when it should be over. What I type is kept on the device and sent later. I have a one-page paper form that can be entered the same day.
10.03 Should P1 1,4 REP-02
I want to see how my work is going, measured fairly.
> I see visits, applications, days to an answer and how many loans are paid on time after a year. The number of loans sold isn't shown on its own. I can compare with the branch average but not with named colleagues.
