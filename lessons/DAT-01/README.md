# DAT-01 · Relational models and business objects

[Home](../../README.md) / [Data and SQL](../../topics/DAT.md) / Lesson 1 of 9

**45 minutes** · Basic · Paper and a pen · No prerequisites

**Goal.** Sketch a small database that keeps separate customers’ tickets distinct and tells you who should act next.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is the first lesson about data. You need no database experience and no code. You will draw three small tables on paper.

Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Read a spreadsheet or a printed table: find a line, a heading and the cell where they meet. If spreadsheets are new to you, steps 1 and 2 of [How to use Google Sheets](https://support.google.com/docs/answer/6000292) are enough.
- Put whole numbers in order and pick the largest.
- Optional. Run one command in a terminal to try the Python check. [ENG-01](../ENG-01/README.md) teaches that. You need Python 3.10 or later, free from [python.org](https://www.python.org/downloads/).

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Business object.** A thing the customer’s team works with every day, such as an account, a support ticket or an invoice. New in this lesson.
- **Table.** A list in a database where every entry has the same headings, like one tab of a spreadsheet. New in this lesson.
- **Row.** One entry in a table. It stands for one thing, such as one ticket. New in this lesson.
- **Column.** One heading in a table. It answers one question about every row. New in this lesson.
- **Primary key.** The column, or group of columns, whose value picks out exactly one row. No two rows may share it. New in this lesson.
- **Foreign key.** A column, or group of columns, that must match the primary key of a row in another table. One row points at another this way. New in this lesson.
- **Relationship.** A link between two tables. It says how many rows on one side can belong to one row on the other. New in this lesson.
- **Link table.** A table in which each row joins one row of one table to one row of another. It is used when both sides can have many partners. New in this lesson.

**Ready check**

Answer both in your head before you open them.

<details>
<summary>1. A sheet has the headings Name, City and Phone. Below them are lines for Ana, Ben and Chi. How many columns does the sheet have, and how many people?</summary>

Three columns and three people. The line of headings names the columns and is not a person. If that was unclear, type those four lines into any spreadsheet and look at them.

</details>

<details>
<summary>2. A ticket was passed from person to person three times. The handoffs are numbered 1, 2 and 3. Which handoff is the most recent?</summary>

Number 3. The number goes up at each handoff, so the highest is the latest. This lesson uses that rule to find who owns a ticket now.

</details>

**Pick your path.** New to databases: read in order. Have drawn tables with keys before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

You have probably kept a list in a spreadsheet, with a heading over each column and one line for each thing on the list. A database **table** has the same shape. Each **row** is one thing, and each **column** answers one question about it. A **database** is a set of tables kept by a program that checks every change against rules you choose.

The skill in this lesson is deciding what one row stands for. Before you draw any table, complete the sentence “One row means one …” for every list you keep. When you can finish it with one plain noun, you know what may be added, what must never appear twice and what a row points to.

Imagine a hotel key marked 203. Two hotels can each have a room 203, so the number alone does not tell you which door it opens. The hotel name plus the room number does. Now think about the guests. Each visit is a stay, and each stay has its own check-in record. A new guest changes who is in the room. A new guest does not create another room.

Three lists come out of that picture.

| List | One row means one … | What picks out a single row |
| --- | --- | --- |
| Hotels | hotel | The hotel name |
| Rooms | room | Hotel name + room number |
| Stays | visit by a guest | Hotel name + room number + check-in date |

For a room you might ask which hotel it belongs to and how many beds it has. For a stay you need different answers, including when the guest arrived and when they left. Keeping those facts in separate lists lets you list rooms that have never been booked. It also lets you count visits without counting the same room twice.

The value that picks out a single row is called a **key**. The link between two lists is a **relationship**. One hotel has many rooms, and one room has many stays.

So far a spreadsheet could hold all of this. The difference is who checks the rules.

| | Spreadsheet tab | Database table |
| --- | --- | --- |
| What goes in a cell | Anything you type | Only what the column allows |
| Two lines for the same thing | Accepted | Refused when they share a key |
| A line that names a customer who is not on the customer tab | Accepted | Refused when you declare the link |
| Who checks the rules | The person typing, when they remember | The database, on every change |

A customer cares because the mistakes are expensive and quiet. A support team that keeps tickets in a loose sheet will one day phone the wrong customer, or fail to say who was handling a complaint last Tuesday. The tables you draw decide which of those mistakes can still happen.

## Scenario

A support desk handles requests for two customers, Alder and Birch. The support lead asks you, “Who should call back about ticket 42?” You cannot answer yet. Alder and Birch both number their own tickets, so each has a ticket 42. You have to ask which customer called.

There is a second problem. When a shift ends, a ticket can change hands. The lead wants to know who owns each ticket now, and an auditor may later ask who owned it before. Your job is to show the current owner while keeping the history of each handoff.

Here is the sheet the team uses today.

| Ticket | Customer | Problem | Owner |
| --- | --- | --- | --- |
| 42 | Alder | Printer offline | Inez |
| 42 | Birch | Invoice missing | Sam |
| 43 | Aldr | Password reset | |

Three things are wrong with it.

1. **“Ticket 42” matches two lines.** The number alone does not identify a ticket.
2. **History is gone.** The Owner cell for Alder’s ticket 42 said Mei this morning. At the shift change someone typed Inez over it. The sheet no longer knows that Mei ever had the ticket.
3. **A typing slip created a customer.** Line three says Aldr. The sheet accepted it. A count of tickets per customer now shows three customers.

You succeed when a sketch of three tables answers the lead’s question for every ticket, keeps every handoff and makes all three faults impossible.

### How it works

A **relational model** is a design that keeps facts in tables and links the tables through keys. The name comes from “relation”, an old mathematical word for a table. You build the model in five steps.

#### Step 1. Name the business objects

A **business object** is something the team works with, like a ticket. Listen to how the support lead talks. Three nouns keep coming up: the customer **account**, the **ticket**, and the moment a ticket gets a new owner. Call that moment an **assignment**.

Now finish the sentence for each one. In Accounts, one row means one customer. In Tickets, one row means one support request. In Assignments, one row means one change of owner.

The third is the one people miss. An owner looks like a detail of a ticket, so it is tempting to make it a column of Tickets. But the lead needs the history, and a ticket can have many owners over time. Anything that can happen many times to one thing deserves its own table.

#### Step 2. Give every table a primary key

A **primary key** identifies one row. The database refuses a second row with the same key.

| Table | One row represents | Primary key | Why |
| --- | --- | --- | --- |
| Accounts | One customer | Account | Each customer appears once |
| Tickets | One support request | Account + ticket number | Alder 42 and Birch 42 are different tickets, so the number alone fails |
| Assignments | One change of owner | Account + ticket number + step | A ticket can change hands many times. Number its handoffs 1, 2, 3 and call that number the **step** |

A key with several parts, like the last two, is called a **composite key**.

This lesson uses the fictional account names as stable IDs. Real customers can rename their businesses, so ask for permanent IDs. Assume the help desk numbers each ticket’s handoffs in order.

#### Step 3. Connect the tables with foreign keys

A **foreign key** connects a row to an existing row in another table. You declare two of them.

- The account written on a ticket must match a row in Accounts.
- The account and ticket number written on an assignment must match a row in Tickets. Both parts must match the same ticket.

Each foreign key creates a relationship. Both of these are **one-to-many**: one row on the first side can have many rows on the second.

```mermaid
erDiagram
    ACCOUNT ||--o{ TICKET : opens
    ACCOUNT {
        text account
    }
    TICKET ||--o{ ASSIGNMENT : records
    TICKET {
        text account
        int number
    }
    ASSIGNMENT {
        text account
        int number
        int step
        text owner
    }
```

The diagram shows three boxes in a row, one for each table, with its columns listed inside. Account has one column. Ticket has the account and a number. Assignment has the account, the ticket number, a step and an owner. The word before each column says what it holds: `text` for words and `int` for whole numbers. Every column except the owner is part of its table’s primary key.

Read the symbols at the ends of each line. Two bars mean exactly one. A circle followed by a fork means zero or more. An account can have zero or many tickets. Each ticket belongs to one account. A ticket can have zero or many assignment events. Each event belongs to one ticket.

#### Step 4. Record a change as a new row

A handoff never edits an old row. It adds a new assignment row with the next step number. The earlier rows stay as they were, so the history is always complete.

To find who owns a ticket now, look at that ticket’s assignment rows and take the one with the highest step. If a ticket has no assignment rows, nobody owns it yet. Show it as “unassigned” so it stays visible.

Why leave the owner out of Tickets? If someone updated the assignment history but forgot the owner column, two screens could give different answers. Deriving the owner from the latest step gives the team one rule to check. A system that also stores the current owner for faster lookup must keep those two records in sync.

#### Step 5. Let the database refuse bad rows

The keys you declared are rules, and the database checks them on every change. Follow one new assignment row through the checks.

```mermaid
flowchart TD
    N[New assignment row] --> T{Does the ticket exist}
    T -->|No| F[Rejected by the foreign key]
    T -->|Yes| S{Is this step already used}
    S -->|Yes| P[Rejected by the primary key]
    S -->|No| K[Row is stored]
```

The diagram shows two questions asked in order. First, does a ticket with this account and number exist? If it does not, the foreign key rejects the row. Second, does this ticket already have a row with this step? If it does, the primary key rejects the row. Only a row that passes both checks is stored.

Go back to the three faults in the sheet.

| Fault in the sheet | Rule that removes it |
| --- | --- |
| “Ticket 42” matches two lines | The composite key. Alder 42 and Birch 42 are two different keys |
| Typing Inez over Mei lost the history | Handoffs are rows in Assignments. Nobody types over an owner |
| “Aldr” was accepted as a customer | The foreign key from Tickets to Accounts. There is no Aldr row to match |

> [!NOTE]
> Database people call a rule like these a constraint. You will meet the word again in [DAT-03](../DAT-03/README.md). For now, “a rule the database checks” is all it means.

## Worked example

**Draw the model · 5 minutes.**

A new customer, Cedar, opens request 8. Nina accepts it. Later Kai takes over. Before you read the steps, predict two things. How many rows does each table hold at the end? Who should call Cedar back?

1. **Cedar becomes a customer.** Add one row to Accounts. No other table changes.
2. **Cedar opens request 8.** Add one row to Tickets with the key Cedar + 8. The foreign key finds Cedar in Accounts, so the row is stored. The ticket has no assignment rows yet, so its owner reads “unassigned”.
3. **Nina accepts it.** Add an assignment row: Cedar, 8, step 1, Nina.
4. **Kai takes over.** Add another assignment row: Cedar, 8, step 2, Kai. Leave the step 1 row alone.
5. **Read the owner.** Cedar 8 has two assignment rows. The highest step is 2, and its owner is Kai because step 2 comes last. Kai calls Cedar back.

Accounts now holds one row, Cedar. Tickets holds one row, Cedar 8. Assignments holds two.

| Account | Ticket | Step | Owner |
| --- | --- | --- | --- |
| Cedar | 8 | 1 | Nina |
| Cedar | 8 | 2 | Kai |

If you predicted two tickets, look at step 4 again. A handoff adds a row to Assignments and leaves Tickets alone.

6. **Try three bad changes.** Each one is refused, and the tables stay as they are.

| Attempt | What the database checks | Result |
| --- | --- | --- |
| Assign Cedar 9 to Nina | Is there a ticket Cedar 9? No | The foreign key rejects it |
| Give Cedar 8 a second step 2, owned by Nina | Does Cedar 8 already have step 2? Yes | The primary key rejects it |
| Open a second ticket Cedar 8 | Does Cedar 8 already exist? Yes | The primary key rejects it |

A likely slip is to fix the second attempt by typing Nina over Kai in the step 2 row. That brings back the fault from the sheet. If Nina takes the ticket from Kai, she gets step 3.

### Run it on your computer

This part is optional. It shows that the rules above are real and that a database will enforce them for you.

Python comes with a small database engine called **SQLite**. It is part of Python’s standard library, so there is nothing to download and no server to start. The database can live in a single file, or in memory until the program ends.

1. Check Python. In a terminal, run `python3 --version`. On Windows the command may be `python --version` or `py --version`. You need 3.10 or later.
2. Make an empty folder. Save the code below in it as `cedar.py`.
3. Run `python3 cedar.py` and compare what you see with the expected output.

The statements inside the quotes are **SQL**, the language databases understand. [DAT-02](../DAT-02/README.md) teaches you to write it. For now, read it like a form.

| In the program | What it does |
| --- | --- |
| `sqlite3.connect(":memory:")` | Opens an empty database that exists only while the program runs. Give it a file name such as `"desk.db"` and the tables are saved in that file |
| `db.execute("...")` | Sends one SQL statement to the database. `executescript` sends several |
| `PRAGMA foreign_keys = ON` | Switches on the foreign key check. SQLite leaves it off unless you ask, on every connection |
| `CREATE TABLE` | Draws a table. Each line inside names a column and what it holds: `TEXT` for words, `INTEGER` for whole numbers. `NOT NULL` means it may not be left empty |
| `PRIMARY KEY (account, number)` | Makes those columns, taken together, the primary key |
| `REFERENCES accounts(account)` | Declares a foreign key: this value must exist in that column of `accounts` |
| `INSERT INTO ... VALUES` | Adds a row |
| `SELECT ... FROM ... WHERE` | Asks a question. `WHERE` keeps only the matching rows, and `COUNT(*)` counts rows |
| `ORDER BY step DESC LIMIT 1` | Sorts from the highest step to the lowest and keeps the first row. That is step 5 of the paper version |
| `.fetchone()` | Hands one result row to Python. `[0]` takes its first value |
| `try` and `except sqlite3.IntegrityError` | Tries a bad change and prints the reason when the database refuses it |
| `assert` | Stops the program if a check is false |

<details>
<summary>View the Python example and expected output</summary>

```python
import sqlite3

db = sqlite3.connect(":memory:")        # a new, empty database held in memory
db.execute("PRAGMA foreign_keys = ON")  # SQLite checks foreign keys only when asked
db.executescript("""
CREATE TABLE accounts (account TEXT NOT NULL PRIMARY KEY);
CREATE TABLE tickets (
    account TEXT NOT NULL REFERENCES accounts(account),
    number  INTEGER NOT NULL,
    PRIMARY KEY (account, number)
);
CREATE TABLE assignments (
    account TEXT NOT NULL,
    number  INTEGER NOT NULL,
    step    INTEGER NOT NULL,
    owner   TEXT NOT NULL,
    PRIMARY KEY (account, number, step),
    FOREIGN KEY (account, number) REFERENCES tickets(account, number)
);
""")

db.execute("INSERT INTO accounts VALUES ('Cedar')")
db.execute("INSERT INTO tickets VALUES ('Cedar', 8)")
db.execute("INSERT INTO assignments VALUES ('Cedar', 8, 1, 'Nina')")
db.execute("INSERT INTO assignments VALUES ('Cedar', 8, 2, 'Kai')")

def rows(table):
    return db.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]

print("accounts", rows("accounts"), "| tickets", rows("tickets"),
      "| assignments", rows("assignments"))

latest = db.execute("""
    SELECT owner FROM assignments
    WHERE account = 'Cedar' AND number = 8
    ORDER BY step DESC LIMIT 1
""").fetchone()
print("Cedar #8 ->", latest[0])
assert latest[0] == "Kai"

bad = [("a ticket that does not exist", "INSERT INTO assignments VALUES ('Cedar', 9, 1, 'Nina')"),
       ("a step used twice", "INSERT INTO assignments VALUES ('Cedar', 8, 2, 'Nina')"),
       ("a second Cedar #8", "INSERT INTO tickets VALUES ('Cedar', 8)")]
for label, statement in bad:
    try:
        db.execute(statement)
    except sqlite3.IntegrityError as error:
        print("rejected", label, "->", error)
    else:
        raise AssertionError("the database accepted " + label)
assert rows("tickets") == 1 and rows("assignments") == 2
db.close()
```

```text
accounts 1 | tickets 1 | assignments 2
Cedar #8 -> Kai
rejected a ticket that does not exist -> FOREIGN KEY constraint failed
rejected a step used twice -> UNIQUE constraint failed: assignments.account, assignments.number, assignments.step
rejected a second Cedar #8 -> UNIQUE constraint failed: tickets.account, tickets.number
```

</details>

Match the output to the paper version. The first line counts the rows in the three tables. The second is the owner at the highest step. The last three are the three refused changes from step 6. SQLite reports a primary key clash with the word `UNIQUE`, followed by the columns that make up the key.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Using the ticket number alone as the key | Alder 42 and Birch 42 collide. The second is refused, or the callback goes to the wrong customer | Make the key the account plus the number |
| Keeping the owner in a column of Tickets and typing over it | The handoff history is lost. Nobody can say who had the ticket yesterday | Add one assignment row per handoff and read the highest step |
| Adding columns named owner 1, owner 2 and owner 3 | The fourth handoff has nowhere to go, and finding the current owner means checking three columns | One row per handoff in its own table |
| Using the customer’s display name as the permanent ID | A rename splits one customer’s tickets under two names | Ask for an ID that never changes and keep the name as an ordinary column |
| Leaving foreign key checks off in SQLite | A row that points at a missing ticket is stored without any error | Run `PRAGMA foreign_keys = ON` on every connection, and test that a bad row is refused |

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

### 1. Basic · Add a customer who has never called

A new account joins the support desk but has never called. Which of the three tables must gain a row today?

<details>
<summary>Check your answer</summary>

Only Accounts. An account can exist with zero tickets. Adding an invented ticket or owner would make the callback list misleading.

</details>

### 2. Intermediate · Model a shift change

**Build the callback list · 15 minutes.** Draw the three tables, with the owner column in Assignments. Start with accounts Alder and Birch.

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

Find `ORDER BY step DESC LIMIT 1` in the demo. It picks the latest handoff, as in the worked example. Expect this list followed by four passing tests and `OK`.

```text
Alder #42 -> Inez
Alder #43 -> unassigned
Birch #42 -> Sam
```

</details>

### 3. Advanced · Survive a rename and control who may follow

Allow 40 to 60 minutes. If you have not written SQL yet, do the task on paper: draw the tables, mark every key and name the rule that refuses each bad change. If you have, build it with Python and SQLite. `cedar.py` is your starting pattern, and `UPDATE accounts SET name = '...' WHERE account_id = '...'` changes one cell.

The support desk has two new requirements.

- **Renames.** Alder is about to rebrand as Alder Group. No ticket, handoff or follower may be lost or split when the name changes.
- **Authorized followers.** A person may follow a ticket only if the customer has authorized that person for its account. The database must enforce this. A check in the application is not enough, because a second program will write to the same tables next quarter.

Start from this data.

| What | Rows |
| --- | --- |
| Accounts | A1 is named Alder. A2 is named Birch |
| Tickets | A1 42, A2 42, A1 43 |
| Assignments | A1 42 step 1 Mei. A2 42 step 1 Sam |
| People | P7 is Jo. P9 is Rui |
| Authorized | Jo for A1 and A2. Rui for A1 only |
| Followers | Jo follows A1 42 and A1 43. Rui follows A1 42 |

Do these things.

1. Redesign Accounts so that a rename changes one cell in one row. Decide what the primary key is now, and what every other table stores to point at an account.
2. Add tables for people, for who is authorized on which account, and for who follows which ticket. Give each a primary key. Choose foreign keys so that a follower row is refused unless the ticket exists and the person is authorized for that ticket’s account.
3. Show that three bad changes are refused: Jo follows A1 42 a second time, Rui follows A2 42, and Jo follows A2 43.
4. Rename A1 to Alder Group and transfer A1 42 to Inez. Show that A1 still has two tickets, that Inez owns A1 42 and that Jo and Rui still follow it.

Hand in the table designs, the output and one sentence on what your design still does not protect.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. It uses three things you have not met yet. `UNIQUE` refuses a second row with the same value in that column. A `?` is a placeholder that Python fills from the values listed after the statement. `JOIN` looks up each person’s name in a second table, and [DAT-02](../DAT-02/README.md) explains it.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")
db.executescript("""
CREATE TABLE accounts (
    account_id TEXT NOT NULL PRIMARY KEY,   -- permanent, never changes
    name       TEXT NOT NULL UNIQUE         -- display name, free to change
);
CREATE TABLE tickets (
    account_id TEXT NOT NULL REFERENCES accounts(account_id),
    number     INTEGER NOT NULL,
    PRIMARY KEY (account_id, number)
);
CREATE TABLE assignments (
    account_id TEXT NOT NULL,
    number     INTEGER NOT NULL,
    step       INTEGER NOT NULL CHECK (step > 0),
    owner      TEXT NOT NULL,
    PRIMARY KEY (account_id, number, step),
    FOREIGN KEY (account_id, number) REFERENCES tickets(account_id, number)
);
CREATE TABLE people (
    person_id TEXT NOT NULL PRIMARY KEY,
    name      TEXT NOT NULL
);
CREATE TABLE authorized (              -- one row: one person may work on one account
    account_id TEXT NOT NULL REFERENCES accounts(account_id),
    person_id  TEXT NOT NULL REFERENCES people(person_id),
    PRIMARY KEY (account_id, person_id)
);
CREATE TABLE followers (               -- one row: one person follows one ticket
    account_id TEXT NOT NULL,
    number     INTEGER NOT NULL,
    person_id  TEXT NOT NULL,
    PRIMARY KEY (account_id, number, person_id),
    FOREIGN KEY (account_id, number) REFERENCES tickets(account_id, number),
    FOREIGN KEY (account_id, person_id) REFERENCES authorized(account_id, person_id)
);
INSERT INTO accounts VALUES ('A1', 'Alder'), ('A2', 'Birch');
INSERT INTO tickets VALUES ('A1', 42), ('A2', 42), ('A1', 43);
INSERT INTO assignments VALUES ('A1', 42, 1, 'Mei'), ('A2', 42, 1, 'Sam');
INSERT INTO people VALUES ('P7', 'Jo'), ('P9', 'Rui');
INSERT INTO authorized VALUES ('A1', 'P7'), ('A1', 'P9'), ('A2', 'P7');
INSERT INTO followers VALUES ('A1', 42, 'P7'), ('A1', 42, 'P9'), ('A1', 43, 'P7');
""")


def owner(account_id, number):
    row = db.execute("""SELECT owner FROM assignments WHERE account_id = ? AND number = ?
                        ORDER BY step DESC LIMIT 1""", (account_id, number)).fetchone()
    return row[0] if row else "unassigned"


def followers(account_id, number):
    return [name for (name,) in db.execute("""
        SELECT p.name FROM followers f JOIN people p ON p.person_id = f.person_id
        WHERE f.account_id = ? AND f.number = ? ORDER BY p.name""", (account_id, number))]


def attempt(label, statement):
    try:
        db.execute(statement)
    except sqlite3.IntegrityError as error:
        print(f"rejected {label}: {error}")
    else:
        raise AssertionError("accepted " + label)


print("Alder #42 owner", owner("A1", 42), "| followers", followers("A1", 42))
attempt("Jo following Alder #42 twice", "INSERT INTO followers VALUES ('A1', 42, 'P7')")
attempt("Rui following Birch #42", "INSERT INTO followers VALUES ('A2', 42, 'P9')")
attempt("Jo following Birch #43", "INSERT INTO followers VALUES ('A2', 43, 'P7')")

db.execute("UPDATE accounts SET name = 'Alder Group' WHERE account_id = 'A1'")
db.execute("INSERT INTO assignments VALUES ('A1', 42, 2, 'Inez')")
tickets = db.execute("SELECT COUNT(*) FROM tickets WHERE account_id = 'A1'").fetchone()[0]
name = db.execute("SELECT name FROM accounts WHERE account_id = 'A1'").fetchone()[0]
print(f"{name} still has {tickets} tickets")
print(f"{name} #42 owner", owner("A1", 42), "| followers", followers("A1", 42))
assert tickets == 2 and owner("A1", 42) == "Inez" and followers("A1", 42) == ["Jo", "Rui"]
db.close()
```

```text
Alder #42 owner Mei | followers ['Jo', 'Rui']
rejected Jo following Alder #42 twice: UNIQUE constraint failed: followers.account_id, followers.number, followers.person_id
rejected Rui following Birch #42: FOREIGN KEY constraint failed
rejected Jo following Birch #43: FOREIGN KEY constraint failed
Alder Group still has 2 tickets
Alder Group #42 owner Inez | followers ['Jo', 'Rui']
```

A correct result has these features.

- **The rename touches one row.** Accounts has a permanent `account_id` as its key, and the name is an ordinary column. Every other table stores the ID. After the rename, A1 still has two tickets and nothing else was edited.
- **Three refusals, for three different reasons.** The second follow by Jo breaks the primary key of the link table. Rui following A2 42 breaks the foreign key to Authorized, because there is no row for A2 and P9. Jo following A2 43 breaks the foreign key to Tickets, because A2 has no ticket 43.
- **The account appears once in a follower row and is used twice.** The same `account_id` column takes part in both foreign keys. That is what stops a person authorized for one customer from following another customer’s ticket. If you gave Followers two separate account columns, check that they cannot disagree.
- **A transfer leaves followers alone.** Inez becomes owner through one new assignment row. Jo and Rui still follow the ticket.

A reviewer would also ask what you left out. The owner is still free text, so nothing stops a handoff to a person who is not in People. Removing an authorization while the person still follows a ticket is refused by the foreign key, which may or may not be what the customer wants. Neither follows nor authorizations keep history yet, which the field case asked for.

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

## Handoff

Tell the lead who calls whom and flag the open decision. “Inez will call Alder about 42, and Sam will call Birch about 42. Alder 43 has no owner yet. Who handles unassigned tickets at shift change?”

Add the limit of what you have shown. The sketch covers three tickets and assumes the desk numbers each ticket’s handoffs in order. The support lead owns the decision about unassigned tickets. You own turning the sketch into real tables once that decision is made.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Many more tables, the same questions.** For every table in a real system, someone should be able to say what one row means, what its key is and which other rows it points to. Teams write this down in a short document often called a data dictionary. When you join a project, ask for it. If it does not exist, writing it is useful first-week work.

**Keys are usually generated.** This lesson used the account name and a handoff number because you can read them. Production tables mostly use keys with no meaning, so that nothing in the business can force a key to change.

| Kind of key | Example | Good for | Watch out for |
| --- | --- | --- | --- |
| Natural key | An account name, an email address | Reading and searching by hand | It changes when the business changes |
| Generated number | 1, 2, 3 and so on | Short keys that never change | Two systems both issue number 7, so merging them needs care |
| UUID | `019535d9-3df7-79fb-b466-fa907fa17f9e` | Keys created on any machine without asking the database | Long, and hard to read aloud on a support call |

SQLite fills an `INTEGER PRIMARY KEY` column with an unused whole number when you leave it out, as its [autoincrement page](https://www.sqlite.org/autoinc.html) explains. PostgreSQL offers identity columns for the same job, and its [UUID functions](https://www.postgresql.org/docs/current/functions-uuid.html) include `uuidv7()`, which produces IDs that sort by creation time. A generated key does not replace the business rule. Tickets may get a generated ID and still need a rule that says account plus ticket number is unique.

**Many customers in one database.** Most products you will deploy keep every customer’s rows in the same tables. The account, often called the tenant, then has to be part of the keys, exactly as in this lesson. Citus, an extension that spreads PostgreSQL across machines, tells teams in its [multi-tenant guide](https://docs.citusdata.com/en/stable/use_cases/multi_tenant.html#preparing-tables-and-ingesting-data) to make primary and foreign keys composite by including the tenant’s ID. [SEC-03](../SEC-03/README.md) builds on this to keep one customer from seeing another’s rows.

**Tools teams use.** In the [2025 Stack Overflow Developer Survey](https://survey.stackoverflow.co/2025/technology#1-databases), 55.6% of respondents said they had done extensive work with PostgreSQL in the past year, 40.5% with MySQL, 37.5% with SQLite and 30.1% with Microsoft SQL Server. All four are relational databases, and everything in this lesson applies to them. To look inside a database, people use [DB Browser for SQLite](https://sqlitebrowser.org/) for SQLite files and [DBeaver Community](https://dbeaver.io/), a free open-source client, for most other databases. For drawing, the Mermaid `erDiagram` used above lives in a text file beside the code, and [dbdiagram.io](https://dbdiagram.io/home) draws a diagram from a short text description.

**Team habits that prevent surprises.**

- Never reuse a key, even after the row it named is gone.
- Prefer adding a row that says something ended over deleting the row that said it began.
- Change tables through reviewed scripts, never by hand. [DAT-06](../DAT-06/README.md) and [DAT-09](../DAT-09/README.md) cover how.
- Write a test that proves a bad row is refused.

**Where this lesson’s version breaks.**

- Two people can try to add step 2 to the same ticket in the same second. The primary key refuses one of them, and that person’s program has to try again with step 3. [DAT-03](../DAT-03/README.md) covers changes that collide.
- A step number gives the order of handoffs and says nothing about when they happened. Real tables also store a time, and time brings time zones.
- Finding the latest owner for every ticket in a queue at once needs a technique from [DAT-04](../DAT-04/README.md). Doing it quickly on a large table needs an index, the subject of [DAT-05](../DAT-05/README.md).
- SQLite is forgiving in ways a production database is not. Its [list of quirks](https://www.sqlite.org/quirks.html) says that column types are advisory, so a number column will store a word. A design that passes on SQLite still needs a test on the database the customer runs.

### A real case

In October 2020, Public Health England said that 15,841 positive COVID-19 cases recorded between 25 September and 2 October had been left out of the daily figures. Its [statement](https://www.gov.uk/government/news/phe-statement-on-delayed-reporting-of-covid-19-cases) says that every person still received their own result. What arrived late was the handover of those cases to the contact tracing system.

The [BBC reported the cause](https://www.bbc.com/news/technology-54423988). Laboratories sent results as text files. An automatic process copied them into Excel templates saved in the old XLS format, which holds about 65,000 rows. Each test result took several rows, so one template held only about 1,400 cases. When a template was full, further cases were left off. The first repair was to split the data into smaller batches so that no template reached its limit.

Two ideas from this lesson show up. First, the capacity of the file depended on what one row meant. A person reading “65,000 rows” would not guess “1,400 cases” without knowing that one case used several rows. Second, the file accepted a wrong result without complaint, just as the sheet in the scenario accepted “Aldr”.

Take two habits from it. Know the unit of a row in every list you move, and write it down. Count what went in and what came out at every handoff between systems, and stop when the counts differ. [DAT-06](../DAT-06/README.md) turns that second habit into a routine.

### Project task

Model a tool library. It takes 60 to 90 minutes and needs paper, Python and the SQLite that ships with it. The scenario is fictional.

Harrow Lane Tool Library has two branches, North and South. Each branch numbers its own tools from 1, so both have a tool 7. Members borrow a tool, return it, and someone else borrows it. The manager asks, “Where is tool 7 right now, and who had it before?”

1. **Build the basic version.** On paper, name the business objects and write “one row means one …” for each. You should arrive at branches, tools, members and a table of movements, where one row means one tool going out or coming back. Give each table a primary key and mark the foreign keys. Then create the tables in SQLite from a Python file with foreign keys switched on. Use `cedar.py` from the worked example as your pattern. Load two branches, the tools North 7, South 7 and North 8, and two members. Record North 7 going out to the first member, coming back, then going out to the second member. Print where each tool is.
   *Acceptance check:* the program prints three lines. North 7 is out with the second member, and North 8 and South 7 are on the shelf. The movement history of North 7 has three rows, and South 7 has none.
2. **Extend it with a waiting list.** A member can wait for many tools, and a tool can have many members waiting. Add a link table for this and print the waiting list for a tool.
   *Acceptance check:* adding the same member to the same tool’s list twice raises `sqlite3.IntegrityError`. One member can wait for both North 7 and South 7. Returning a tool leaves its waiting list unchanged.
3. **Harden it.** Give branches a permanent ID so that North can be renamed without touching any other table. Add a rule that the kind of a movement is either `out` or `in`. A `CHECK` constraint does this: write `CHECK (kind IN ('out', 'in'))` after the column’s type. Write a test file with `unittest`, Python’s built-in test tool, using this lesson’s [test_tickets.py](test_tickets.py) as your pattern. It proves the database refuses a movement for a tool that does not exist, a repeated step, an unknown member and a kind such as `lost`. Save the database to a file, open a second connection through your own `connect()` helper, and prove that foreign keys are on for that connection too.
   *Acceptance check:* `python3 -m unittest` reports at least five passing tests. Deleting the `PRAGMA foreign_keys = ON` line from your helper makes at least one test fail. After the rename, the count of tools for the branch is unchanged.

This prepares you for [CAP-01](../CAP-01/README.md), where events from two accounts must stay separate and row counts must reconcile.

### Keep learning

- [The sqlite3 tutorial in the Python documentation](https://docs.python.org/3/library/sqlite3.html#tutorial). Create a database, a table and a few rows in about ten minutes. Read it before the project task. Suits a Basic reader.
- [CS50’s Introduction to Databases with SQL, Week 1: Relating](https://cs50.harvard.edu/sql/weeks/1/). A free Harvard lecture on one-to-many and many-to-many relationships, entity relationship diagrams, and primary and foreign keys. Suits a Basic reader who likes video.
- [DB Browser for SQLite](https://sqlitebrowser.org/). A free visual tool. Open the database file from the project task and see each table as a grid. Suits a Basic reader.
- [PostgreSQL documentation, section 5.5: Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK). The official account of primary keys and foreign keys, including keys made of several columns and what happens to pointing rows when a row is deleted. Suits an Intermediate reader.
- [SQLite Foreign Key Support](https://www.sqlite.org/foreignkeys.html#fk_enable). Section 2 explains why the check is off by default and how to switch it on. Suits an Intermediate reader doing the project task.

## Sources

- [PostgreSQL’s link table example](https://github.com/postgres/postgres/blob/8a2dc9a38fa17f09e75fcb58b39420579ae7b2f9/doc/src/sgml/ddl.sgml#L1193-L1224) shows a row that references both sides of a many-to-many relationship.
- [PostgreSQL’s primary and foreign key examples](https://github.com/postgres/postgres/blob/8a2dc9a38fa17f09e75fcb58b39420579ae7b2f9/doc/src/sgml/ddl.sgml#L1003-L1166) show how several columns can identify a row together and how another table can reference them.
- [SQLite’s composite foreign key tests](https://github.com/sqlite/sqlite/blob/b67e86f7304968052d2a0427dd48d70f23e5ddb8/test/e_fkey.test#L1132-L1225) use an artist and album name together to link songs to albums. Try matching those fields to account and ticket number.
- [The Python sqlite3 documentation](https://docs.python.org/3/library/sqlite3.html) states that SQLite needs no separate server process and that `":memory:"` creates a database held in memory.
- [SQLite Foreign Key Support](https://www.sqlite.org/foreignkeys.html#fk_enable) states that foreign key constraints are disabled by default and must be enabled for each connection. [Quirks, Caveats, and Gotchas In SQLite](https://www.sqlite.org/quirks.html) adds that column types are advisory.
- [SQLite Autoincrement](https://www.sqlite.org/autoinc.html) and [PostgreSQL UUID functions](https://www.postgresql.org/docs/current/functions-uuid.html) support the notes on generated keys.
- [Citus multi-tenant applications](https://docs.citusdata.com/en/stable/use_cases/multi_tenant.html#preparing-tables-and-ingesting-data) recommends composite primary and foreign keys that include the tenant’s ID.
- [2025 Stack Overflow Developer Survey, databases](https://survey.stackoverflow.co/2025/technology#1-databases) gives the usage figures for PostgreSQL, MySQL, SQLite and Microsoft SQL Server.
- [PHE statement on delayed reporting of COVID-19 cases](https://www.gov.uk/government/news/phe-statement-on-delayed-reporting-of-covid-19-cases) gives the 15,841 cases and the dates. The [BBC report of 5 October 2020](https://www.bbc.com/news/technology-54423988) describes the XLS templates and the row limit.

---

[Data and SQL](../../topics/DAT.md) · [SQL joins, aggregation and nulls →](../DAT-02/README.md)
