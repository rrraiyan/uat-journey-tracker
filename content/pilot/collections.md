# J-CO Collections

## Storylines
+1 | Visits a borrower at the shop
follows: 2
leaves: 3.06
key: COL-10, COL-11
who: Agent who visits borrowers who don't answer calls.
ends: The borrower and the agent have agreed on something, and the agent is safely back.
howto: Do the visit with two people playing the parts. Let the safety check-in run out once.
example: Mirela Stone visits Salome Dube's stall, and they agree that she pays 60 at the branch counter on Friday.

## Before testing
Pilot branch manager | Is on duty to receive the safety alarm, and has the counter open for a cash payment. | P01, P02, P03

## Steps
P01 Should P1 +1 COL-10 COL-06 after 3.04
I want to arrange a visit that the borrower agrees to.
> The borrower gets a text or a letter with my name and two times to choose from, and can say no. A visit to a home needs a senior agent's approval. No visit is possible before nine or after five.
P02 Must P1 +1 COL-10 after 3.05
Problem: I don't feel safe on a visit.
> I check in when I arrive and when I leave. If I don't check out after 30 minutes, my manager is alerted with my location. One press on the phone's side button does the same at once. I can leave without giving a reason.
P03 Must P1 +1 COL-10 COL-11 after 4.02
Problem: the borrower wants to give me cash.
> I can't accept it, and the app shows the borrower why in their language. It names the nearest counter and its hours. I can note the amount as a promise for today, and the counter sees that the borrower is coming.
