# DAT-01 · Relational models and business objects

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md) · [Next exercise](../INT-03/README.md)

**Beginner · 25 minutes · No prerequisites.** Use paper and a pen. An optional Python check runs offline.

## Scenario

The support lead asks, “Who should call back about ticket 42?” Ask which customer called. Alder and Birch both number their own tickets, so each has a ticket 42. And when a shift ends, a ticket can change hands.

Your job is to show the current owner while keeping the history of each handoff.

## Draw the model · 5 minutes

A **business object** is something the team works with, like a ticket. A relational model organizes facts about these objects in linked tables. Imagine three spreadsheet tabs.

```mermaid
erDiagram
    ACCOUNT ||--o{ TICKET : opens
    TICKET ||--o{ ASSIGNMENT : records
```

An account can have zero or many tickets. Each ticket belongs to one account. A ticket can have zero or many assignment events. Each event belongs to one ticket.

| Table | One row represents | Primary key |
| --- | --- | --- |
| Accounts | One customer | Account |
| Tickets | One support request | Account + ticket number |
| Assignments | One change of owner | Account + ticket number + step |

A **primary key** identifies one row. A key with several parts is called a **composite key**. A **foreign key** connects a row to an existing row in another table. Each assignment must match both parts of an existing ticket key.

Use the fictional account names as stable IDs here. Real customers can rename their businesses, so ask for permanent IDs. Assume the help desk numbers each ticket's handoffs in order.

## Practice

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

</details>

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

## Interview

**Take 5 minutes.** “Why did the callback list change after a shift handoff, even though the number of tickets stayed the same?” Award one point for each idea you can explain aloud.

- The account and number together identify a ticket.
- A transfer adds an event and preserves the earlier owner.
- The highest step picks one owner per ticket. A ticket without events stays visible.

**Customer handoff.** Tell the lead who calls whom and flag the open decision. “Inez will call Alder about 42, and Sam will call Birch about 42. Alder 43 has no owner yet. Who handles unassigned tickets at shift change?”

## Sources

- [PostgreSQL's primary and foreign key examples](https://github.com/postgres/postgres/blob/master/doc/src/sgml/ddl.sgml#L1003-L1166) show how several columns can identify a row together and how another table can reference them.
- [SQLite's composite foreign key tests](https://github.com/sqlite/sqlite/blob/master/test/e_fkey.test#L1132-L1225) use an artist and album name together to link songs to albums. Try matching those fields to account and ticket number.
