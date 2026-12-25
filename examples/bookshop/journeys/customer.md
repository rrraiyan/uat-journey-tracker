# J-CU Customer
role: Customer
tab: CU Customer
title: Customer journey: from looking for a book to a paid order
summary: Buying one book (J-CU-1).
description: Someone who wants a book.

## Storylines
1 | Buys one book
who: A first-time customer.
starts: The customer opens the shop.
ends: The order is paid and confirmed by email.
example: Mina Holt buys a cookbook.

## Before testing
Shop team | Adds three books to the test shop. | 1.01

## 1 Find a book
1.01 Must P1 * SHP-01
I want to find a book by its title.
> Matching books appear while I type, with the price of each. If nothing matches, the page says so and suggests the closest titles.

## 2 Pay
2.01 Must P1 * SHP-02
I want to pay by card.
> I see the total, including delivery, before I pay. After paying I get a confirmation by email within a minute, and a second click never charges me twice.
