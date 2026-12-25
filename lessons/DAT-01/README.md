# DAT-01 · Relational models and business objects

[Home](../../README.md) / [Data and SQL](../../topics/DAT.md) / Lesson 1 of 8

**25 minutes** · Beginner · No prerequisites

**Goal.** Sketch a small database that keeps separate customers’ tickets distinct and tells you who should act next.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use paper and a pen. An optional Python check runs offline.

## Key idea

Imagine a hotel key marked 203. Two hotels can each have a room 203. The hotel name plus room number identifies the room, while each stay has its own check-in record. A new guest changes who is in the room without creating another room.

Before drawing tables, complete the sentence “One row means one …” for every list you keep. This makes it easier to tell which changes deserve their own rows.

In a table, each **column** answers one question and each **row** supplies the answers for one item. For a room you might ask which hotel it belongs to and how many beds it has. For a stay you need different answers, including when the guest arrived and left. Keeping those facts separate lets you list rooms that have never been booked and count visits without counting the same room twice.

## Scenario

The support lead asks, “Who should call back about ticket 42?” Ask which customer called. Alder and Birch both number their own tickets, so each has a ticket 42. And when a shift ends, a ticket can change hands.

Your job is to show the current owner while keeping the history of each handoff.

## Worked example

**Draw the model · 5 minutes.**

A **business object** is something the team works with, like a ticket. A relational model organizes facts about these objects in linked tables. Imagine three spreadsheet tabs.

```mermaid
erDiagram
    ACCOUNT ||--o{ TICKET : opens
    TICKET ||--o{ ASSIGNMENT : records
```

Read the symbols at the ends of each line. Two bars mean exactly one. A circle followed by a fork means zero or more. An account can have zero or many tickets. Each ticket belongs to one account. A ticket can have zero or many assignment events. Each event belongs to one ticket.

| Table | One row represents | Primary key |
| --- | --- | --- |
| Accounts | One customer | Account |
| Tickets | One support request | Account + ticket number |
| Assignments | One change of owner | Account + ticket number + step |

A **primary key** identifies one row. A key with several parts is called a **composite key**. A **foreign key** connects a row to an existing row in another table. Each assignment must match both parts of an existing ticket key.

Use the fictional account names as stable IDs here. Real customers can rename their businesses, so ask for permanent IDs. Assume the help desk numbers each ticket's handoffs in order.

Trace one example before the exercise. Cedar opens request 8. Add one ticket for Cedar 8. Nina accepts it at step 1, then Kai takes over at step 2. You still have one ticket. You have two assignment rows and Kai is the current owner because step 2 comes last.

Why leave the owner out of Tickets? If someone updated the assignment history but forgot the owner column, two screens could give different answers. Deriving the owner from the latest step gives the team one rule to check. A system that also stores the current owner for faster lookup must keep those two records in sync.

## Field case

### Let several people follow a ticket without giving it several owners

A dispatcher wants technicians to receive updates. Alder ticket 42 belongs to Mei. Jo and Rui follow it. Jo also follows Alder 43. A follower receives notifications but cannot accept a callback on behalf of the owner.

One column called `follower` would force a choice between Jo and Rui. Copying the entire ticket once per follower makes two copies of the owner and creates two places to update on transfer.

Use a **link table**. One row says one person follows one ticket. This relationship is **many-to-many** because each side can connect to several records on the other.

| Account | Ticket | Person ID |
| --- | --- | --- |
| Alder | 42 | P7 (Jo) |
| Alder | 42 | P9 (Rui) |
| Alder | 43 | P7 (Jo) |

Use the three ID fields together as the key. A second request for P7 to follow Alder 42 cannot create a duplicate. Check both the ticket and the account’s list of authorized people before adding a link. Transferring 42 to Inez still requires just one new assignment event.

**Changed rule.** Jo stops following 42. Then an auditor asks who was subscribed at yesterday’s handoff. Can you delete Jo’s row?

<details>
<summary>Choose what history to retain</summary>

Deleting it loses evidence. Keep subscription start and end times. Give each new subscription period its own identity and prevent overlapping periods for the same person and ticket. Jo’s link to 43 stays active.

</details>

## Practice

### 1. Quick check

A new account joins the support desk but has never called. Which of the three tables must gain a row today?

<details>
<summary>Check your answer</summary>

Only Accounts. An account can exist with zero tickets. Adding an invented ticket or owner would make the callback list misleading.

</details>

### 2. Model a shift change

**Build the callback list · 15 minutes.** Draw the three tables. Add an owner column to Assignments. Start with accounts Alder and Birch.

1. Open Alder 42, Birch 42 and Alder 43. Add one ticket row for each.
2. Assign Alder 42 to Mei and Birch 42 to Sam. Each ticket starts its own assignment history at step 1.
3. Transfer Alder 42 to Inez. Add step 2 and keep step 1.
4. For each ticket, circle the owner at the highest step. If there are no events, write “unassigned.” Predict what happens if Jo takes Birch 43 or claims step 2 on Alder 42.

<details>
<summary>Check your work</summary>

You should have two account rows, three ticket rows and three assignment rows.

| Account | Ticket | Step | Owner |
| --- | --- | --- | --- |
| Alder | 42 | 1 | Mei |
| Birch | 42 | 1 | Sam |
| Alder | 42 | 2 | Inez |

Inez handles Alder 42. Sam handles Birch 42. Alder 43 still needs an owner. Birch 43 does not exist, so its assignment fails the foreign key check. Alder 42 already has a step 2, so assigning Jo at that step would break the primary key rule. A new transfer would use step 3.

**Optional code check.** With Python 3.10+ and its built-in SQLite module, run these commands from the repository root. [The demo](tickets.py) uses a fresh in-memory database. [Four tests](test_tickets.py) check the history and invalid actions.

```sh
python3 -B lessons/DAT-01/tickets.py
python3 -B -m unittest discover -s lessons/DAT-01 -v
```

Find `ORDER BY step DESC LIMIT 1` in the demo. It sorts handoffs by step from highest to lowest and takes the first row. Expect this list followed by four passing tests and `OK`.

```text
Alder #42 -> Inez
Alder #43 -> unassigned
Birch #42 -> Sam
```

</details>

## Quiz

1. Why use account and ticket number together?
   - A. To distinguish equal numbers issued by different accounts
   - B. To make every ticket number globally unique
   - C. To force a ticket to have at least one owner

2. Two technicians follow one ticket. A third person takes over its callback. Which records should change?
   - A. Replace both follower links with the new owner
   - B. Add a second ticket for the new owner
   - C. Add one assignment event and leave both follower links in place

3. An assignment references Birch 43, but only Alder 43 exists. What prevents the mistake?
   - A. Uniqueness of the step number alone
   - B. Alphabetical sorting of account names
   - C. A foreign key referencing both ticket fields

<details>
<summary>Answers and explanations</summary>

1. **A** — Neither account nor number alone identifies a ticket across this service.
2. **C** — Following updates and owning a callback are separate relationships. A transfer changes only the assignment history.
3. **C** — The assignment needs an exact match on the account and number together.

</details>

## Interview

**Take 5 minutes.** “Why did the callback list change after a shift handoff, even though the number of tickets stayed the same?” Award one point for each idea you can explain aloud.

- The account and number together identify a ticket.
- A transfer adds an event and preserves the earlier owner.
- The highest step picks one owner per ticket. A ticket without events stays visible.

**Customer handoff.** Tell the lead who calls whom and flag the open decision. “Inez will call Alder about 42, and Sam will call Birch about 42. Alder 43 has no owner yet. Who handles unassigned tickets at shift change?”

## Sources

- [PostgreSQL’s link table example](https://github.com/postgres/postgres/blob/master/doc/src/sgml/ddl.sgml#L1193-L1224) shows a row that references both sides of a many-to-many relationship.
- [PostgreSQL's primary and foreign key examples](https://github.com/postgres/postgres/blob/master/doc/src/sgml/ddl.sgml#L1003-L1166) show how several columns can identify a row together and how another table can reference them.
- [SQLite's composite foreign key tests](https://github.com/sqlite/sqlite/blob/master/test/e_fkey.test#L1132-L1225) use an artist and album name together to link songs to albums. Try matching those fields to account and ticket number.

---

[Data and SQL](../../topics/DAT.md) · [SQL joins, aggregation and nulls →](../DAT-02/README.md)

**Two-hour path** · [Continue to Retry a support ticket import safely →](../INT-03/README.md)
