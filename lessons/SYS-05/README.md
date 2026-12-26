# SYS-05 · Replication, partitioning and availability

[Home](../../README.md) / [Systems design](../../topics/SYS.md) / Lesson 5 of 8

**50 minutes** · Advanced · Python 3.10+ · Builds on [SYS-02](../SYS-02/README.md), [DAT-03](../DAT-03/README.md)

**Goal.** Locate an overloaded database partition and explain which updates could be missing after switching to a replica.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Say what it means for a request to be stored durably, and what a service has promised when it replies “saved”. [SYS-02](../SYS-02/README.md#key-idea) teaches this.
- Explain what a commit does, and why other connections see only finished work. [DAT-03](../DAT-03/README.md#how-it-works) teaches this.
- Compare a rate with a capacity, such as 130 arrivals per second against 100 served per second. [SYS-01](../SYS-01/README.md#worked-example) gives the practice.
- Read a short Python program that uses a dictionary and a function. [ENG-02](../ENG-02/README.md) covers the Python you need.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Partition (storage).** One of the groups that a large set of records is divided into, so that each group can be stored and served on its own. New in this lesson.
- **Shard.** A partition that lives on its own database server. New in this lesson.
- **Partition key.** The value in each record that decides which partition it belongs to, such as the customer or the order number. New in this lesson.
- **Replica.** A second copy of the same records, kept on another server. New in this lesson.
- **Writer.** The one server that accepts changes for a set of records. Many products call it the primary. New in this lesson.
- **Replication lag.** How far a replica is behind its writer, counted in changes or in seconds. New in this lesson.
- **Failover.** Switching service from a writer that has stopped to one of its replicas, which becomes the new writer. New in this lesson.
- **Commit (database).** The step that makes a transaction’s changes permanent and visible to everyone. Taught in [DAT-03](../DAT-03/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. A service replies “saved” and crashes one second later. In SYS-02, what had to be true before it sent that reply?</summary>

The request had to be stored durably, which in practice means committed to the database, so that it survives the crash. A value held only in the program’s memory is gone. This lesson asks the same question about a second server: was the change stored there too before the reply went out? If this felt unfamiliar, reread the [key idea in SYS-02](../SYS-02/README.md#key-idea) and step 1 of [DAT-03](../DAT-03/README.md#how-it-works).

</details>

<details>
<summary>2. A counter serves 100 people a minute and 130 arrive every minute. How many are waiting after three minutes?</summary>

90. Each minute 30 more people arrive than leave, and 30 × 3 = 90. The line keeps growing for as long as arrivals stay above 100. If you divided or multiplied the two rates, revisit the [worked example in SYS-01](../SYS-01/README.md#worked-example).

</details>

**Pick your path.** New to this subject: read in order. Know what a shard and a replica are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Partitioning divides records between storage locations. Replication makes additional copies. These solve different problems. One spreads work across locations, while the other gives you another place to read or recover data.

Imagine two service counters divided by surname. When most visitors have names starting with A, the second counter can sit idle. Printing a second copy of the first counter’s register helps recover it if damaged. It does nothing by itself to redistribute visitors.

A **partition key** chooses which group of records a request will reach. Grouping by customer makes it cheap to list one customer’s orders. A single very busy customer can then saturate one partition. Distributing by order ID spreads that load but a customer-wide report may need to query multiple partitions and combine the results. Draw the most frequent read and the largest write burst before choosing a key.

Put the two tools side by side.

| | Partitioning | Replication |
| --- | --- | --- |
| What it does | Splits the records into groups and gives each group its own place | Keeps the same records in more than one place |
| Problem it solves | One server cannot hold or process everything | One server can fail, or cannot answer every read |
| What it does not do | Protect a group whose server is lost | Reduce the writing work. Every copy has to apply every change |
| New problem it brings | One group can be far busier than the others | A copy can be behind the original |
| Question to ask | Which group does this request land in? | How far behind is the copy I am reading? |

The third word in the title is **availability**: the share of time in which the service can do what its users need. Customers often ask for replicas “so that we never go down”. A replica raises availability only if you can switch to it safely. The switch has a price, which is any change that the old writer confirmed and the copy had not yet received.

A customer cares because both tools fail quietly. A dashboard can show spare capacity while one partition is drowning. A replica can look healthy while it is missing the order someone was just told was saved.

## Scenario

Three customers share an order database. A promotion doubles Alder’s writes. Overall traffic stays below the published capacity, but Birch sees timeouts. How can both statements be true?

The operations lead puts it this way: “The dashboard says 170 changes per second against a capacity of 200. That is 85%. Birch should not be timing out. And if a writer dies tonight I want to switch to its replica, so tell me what I would lose.” You succeed when you can point to the overloaded writer with numbers, and name the changes that a switch could lose.

A **shard** stores part of the data. A **replica** stores another copy of one part. Routing multiple customers to the same shard ties their performance together. A writer handles changes. An asynchronous replica receives copies later, which can help with reads but introduces a delay called replication lag. If a writer fails, switching service to a replacement is called failover.

### How it works

Steps 1 to 3 are about partitioning. Steps 4 to 6 are about replication. Step 7 joins them.

#### Step 1. Draw who lives where

Start with a placement drawing. It shows which customers send changes to which writer, and where each writer’s copy goes.

```mermaid
flowchart TD
    A[Alder and Birch] --> X[Writer X]
    B[Cedar] --> Y[Writer Y]
    X -->|Asynchronous copy| R[Replica X]
    Y -->|Asynchronous copy| S[Replica Y]
```

Assume each writer can handle 100 changes per second. Alder sends 50, Birch 30 and Cedar 40. Writer X starts at 80. When Alder doubles, X receives 130 while Y still receives 40. Unused capacity on Y cannot automatically accept writes belonging to X.

The diagram has two separate columns. Alder and Birch send changes to writer X, which copies to replica X. Cedar sends changes to writer Y, which copies to replica Y. No arrow joins the columns.

#### Step 2. Add up the load for each writer

A capacity figure belongs to one writer, so add up the load for each writer separately.

| Customer | Writer | Normal day | During the promotion |
| --- | --- | ---: | ---: |
| Alder | X | 50 | 100 |
| Birch | X | 30 | 30 |
| Cedar | Y | 40 | 40 |
| Total for X | | 80 | 130 |
| Total for Y | | 40 | 40 |
| Total for both | | 120 | 170 |

The total for both writers is 170, under the combined capacity of 200. The total for X is 130, which is 30 more than X can apply. That is how the dashboard and Birch can both be right.

Y cannot help because Alder’s orders are not stored there. It is the second counter from the key idea, idle because the visitors' surnames send them elsewhere.

#### Step 3. Choose what decides the group

The partition key is the rule behind the drawing. Here the key is the customer, so all of a customer’s orders sit together. The other common choice is the order ID.

| | Key is the customer | Key is the order ID |
| --- | --- | --- |
| List one customer’s orders | One shard answers | Every shard must be asked and the answers combined |
| One very busy customer | All of its load lands on one shard | Its load is spread across the shards |
| A change that touches two of a customer’s orders | One shard, one transaction | Possibly two shards, which a single transaction cannot cover |
| What goes wrong first | A hot partition | Slow reports across all shards |

A **hot partition** is one that receives far more work than the rest. Writer X is one during the promotion.

Systems that spread by order ID usually **hash** the key. A hash function turns any value into an evenly scattered number. Divide that number by the count of shards and the remainder picks the shard. Similar keys end up far apart, which is what spreads the load.

Most business systems partition by customer, because nearly every request names one customer. That choice needs a plan for the largest customer, such as a shard of its own.

#### Step 4. How a replica gets its data

A writer keeps an ordered list of every change it commits. This is its **change log**. Each entry has a number called its **position**, and positions only go up. A replica asks for the entries it does not yet have, stores them, and then applies them in the same order to its own copy of the records.

```mermaid
sequenceDiagram
    participant C as Customer
    participant W as Writer X
    participant R as Replica X
    C->>W: Save order 12 as version 8
    W-->>C: Saved at position 811
    C->>R: Read order 12
    R-->>C: Version 7
    W->>R: Send change 811
    R->>R: Apply change 811
    C->>R: Read order 12 again
    R-->>C: Version 8
```

The diagram shows one save and two reads. The customer saves version 8 of an order, and writer X confirms it at position 811. The customer then reads the same order from replica X and gets version 7, because change 811 has not arrived. Next the writer sends change 811 and the replica applies it. The second read from the replica returns version 8.

The distance between the writer’s latest position and the position the replica has applied is the **replication lag**. Receiving a change and applying it are two steps. A replica can have stored change 811 safely and still answer reads from position 810. The field case turns on that gap.

#### Step 5. Decide when the writer may say “saved”

SYS-02 asked what exactly had succeeded when a receipt was sent. With a replica there are three possible answers.

| The writer replies “saved” | Usual name | If the writer is lost just after replying | Cost |
| --- | --- | --- | --- |
| As soon as its own copy is durable | Asynchronous replication | The change may exist nowhere else, so it can be lost | Fastest reply |
| After a replica has stored the change | Synchronous replication | The replica holds the change, though it may not have applied it yet | Every save waits for the network. If the replica is down, saves wait too |
| After a replica has applied the change | Synchronous replication, waiting for apply | The replica holds the change and can show it to readers | Slowest reply |

Asynchronous replication is the common default because it is fast and because a broken replica cannot stop the writer. The first row is the price.

#### Step 6. Fail over, and count what the switch can lose

When a writer stops, someone or something promotes its replica. The replica finishes applying whatever it has stored and then starts accepting changes.

```mermaid
stateDiagram-v2
    [*] --> Serving
    Serving --> WriterLost: Writer X stops
    WriterLost --> Promoted: Replica becomes writer
    Promoted --> Reconciled: Missing changes repaired
    Reconciled --> Serving: New replica caught up
```

The diagram shows four states. The system serves normally until writer X stops. The replica is promoted and becomes the writer. Then the team finds and repairs any changes the replica never received. Service is back to normal only when a new replica has caught up, because until then there is no copy to fail over to.

Now name the changes at risk. Suppose writer X confirmed changes up to position 811, and the replica had received up to 809 when X stopped. Changes 810 and 811 are missing from the new writer. Two customers hold a “saved” reply for something the system no longer has. With synchronous replication that list is empty, because X could not have confirmed 810 before the replica stored it.

One more rule matters as much. The old writer must be prevented from accepting changes if it comes back. Two servers that both believe they are the writer will each accept changes the other never sees. Stopping the old one is called **fencing**.

#### Step 7. Move a customer without stranding its rows

The fix for a hot partition is often to move a customer to a quieter shard. The routing table says where a customer’s requests go. The rows themselves sit on a disk. Changing the table alone would send new requests to a shard that holds none of that customer’s history.

So a move has three parts. Copy the customer’s rows to the new shard. Compare the two shards until they agree, including the changes that arrived during the copy. Then switch the routing and make sure only the new writer accepts that customer’s changes.

## Worked example

Before you read the trace, predict two things. During the promotion, which writer falls behind, and by how much each second? If a customer saves an order and reads it at once from a replica, which version can they see?

At the peak, writer X receives 100 changes per second from Alder and 30 from Birch. Writer Y receives 40 from Cedar. The combined rate is 170 out of 200, yet X receives 30 more changes per second than it can process. Birch shares that wait even though its own traffic stayed steady.

Follow X through one minute. The extra 30 changes do not vanish. They wait.

| After | Changes waiting at X | Wait for a change that arrives now |
| ---: | ---: | ---: |
| 1 second | 30 | 0.3 seconds |
| 10 seconds | 300 | 3 seconds |
| 60 seconds | 1,800 | 18 seconds |

The last column divides the waiting changes by the 100 that X applies each second. Alder’s changes and Birch’s changes stand in the same line, so a Birch order that arrives after one minute waits 18 seconds. If Birch’s software gives up after 5 seconds, Birch sees timeouts from about the tenth second onward. Birch did nothing differently.

Now follow a single order. The writer has saved version 8 while its replica still holds version 7. A customer reading the replica sees the previous version. The gap of one tells you how many versions behind the copy is. You would need timestamps to measure the delay in seconds.

That gap has two consequences. A reader can be shown an old answer. And if writer X stopped at that moment, the replica would be promoted without version 8. The second practice exercise asks you to trace that failure yourself.

Copy the example into `placement.py` and run `python3 placement.py`. The routing table stays fixed while traffic changes. `route` is the placement drawing as a dictionary, `load` adds up each writer’s rate, and the last lines compare a writer’s version with its replica’s. Three pieces may be new.

| Code | What it means |
| --- | --- |
| `for name, rate in [("Alder", alder), ...]` | Take the pairs one at a time and give the two parts names |
| `totals[route[name]] += rate` | Look up the customer’s writer in `route`, then add `rate` to that writer’s total |
| `peak.values()` | The two totals without their names, so `sum` and `max` can use them |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SYS-05`.

<!-- run-example -->
```python
route = {"Alder": "X", "Birch": "X", "Cedar": "Y"}

def load(alder):
    totals = {"X": 0, "Y": 0}
    for name, rate in [("Alder", alder), ("Birch", 30), ("Cedar", 40)]:
        totals[route[name]] += rate
    return totals

assert load(50) == {"X": 80, "Y": 40}
peak = load(100)
assert sum(peak.values()) < 200 and max(peak.values()) > 100
primary, replica = 8, 7
assert replica < primary
print("writes/s", peak["X"], peak["Y"])
print("version gap", primary - replica)
```
```text
writes/s 130 40
version gap 1
```

</details>

The second assertion is the scenario in one line: the sum is under 200 while the busiest writer is over 100.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Comparing total load with total capacity | One shard is overloaded while the dashboard shows 85% | Chart load and waiting work for each shard |
| Adding a replica to fix a write overload | Nothing improves. All changes still go to one writer, and the replica has to apply every one of them as well | Move a customer, or split the busy partition |
| Reading your own change from an asynchronous replica | The customer sees the old state and saves again | Read from the writer after a save, or wait until the replica has applied your position |
| Promoting a replica without checking its position | Confirmed changes disappear and nobody knows which | Compare positions first, and list the missing changes for repair |
| Leaving the old writer able to accept changes | Two writers each take changes the other never sees | Fence the old writer before the new one opens |

## Field case

### A reservation vanishes after the confirmation screen

A travel desk writes seat reservations to a primary database. A nearby replica serves the booking history. A **replication position** identifies how far through the ordered change log a server has progressed. Receiving a change and applying it to the readable state are distinct steps.

| Time | Primary committed through | Replica received through | Replica applied through |
| --- | --- | --- | --- |
| 09:10:00 | 810 | 810 | 810 |
| 09:10:01 | 811, seat 14B | 811 | 810 |
| 09:10:03 | 811 | 811 | 811 |

At 09:10:01 a fresh query on the replica can still report no booking. A customer may click Reserve again. A **read-your-writes** guarantee means that after a successful save the same customer can see that change on their next read.

A simple implementation routes the confirmation lookup to the primary. A more selective one carries a position from the write and reads from a replica only after it has replayed that position on the same history. Set a short wait limit and fall back to the primary if necessary.

**Policy review.** The database now waits for a standby to store each log record durably. Does that alone fix the screen?

<details>
<summary>Separate durability from visibility</summary>

No. Stored log entries can still be waiting for replay. Waiting for application on a designated synchronous standby can make a fresh read there work, at the cost of slower writes. An unrelated asynchronous replica could still lag. Test the actual routing path.

</details>

## Practice

### 1. Basic · How fast the waiting work grows

Alder and Birch together send 130 changes per second to a writer that can handle 100. How quickly does unfinished work grow?

<details>
<summary>Check your reasoning</summary>

If the writer accepts every request, unfinished work grows by 30 changes per second. Free capacity at writer Y cannot process those changes under the current routing rules.

</details>

### 2. Intermediate · Move a customer and rehearse a failure

Test a new assignment and a failure. Allow ten minutes.

1. After the existing checks in `placement.py`, move Birch to Y with `route["Birch"] = "Y"`. Predict each writer’s rate and print `load(100)`.
2. Subtract each new load from its capacity. Identify which writer has the smallest safety margin.
3. Sketch the sequence when X accepts version 8, its copy holds version 7 and X stops. Describe what a customer could read if the copy becomes the writer.

<details>
<summary>Check the proposal</summary>

X receives 100 and Y receives 70. X has no spare capacity. If 100 concerns you, plan additional headroom. Changing a routing map alone would strand rows in production. Copy, reconcile and coordinate cutover first. Promoting version 7 can lose a previously acknowledged change. Prevent competing writers and reconcile recent orders before reopening writes.

A safe move also needs an ownership handoff. Keep the old routing until copied rows and recent changes reconcile, then ensure only the designated writer accepts new updates.

</details>

### 3. Advanced · Route reads by position and rehearse a failover

Allow 60 to 75 minutes. Use only the Python standard library. Nothing here needs a real database. You simulate the servers with small classes.

The operations lead from the scenario wants numbers before changing anything. Build four parts and print a result for each.

1. **Compare two partition keys.** Use the peak rates of 100, 30 and 40 changes per second and two shards that can each apply 100. Place one second of orders with the customer as the key, then again with a hash of the customer and order number as the key. Use `zlib.crc32` for the hash, because Python’s built-in `hash` of a string changes between runs. For each key print the load on each shard, how far each is over capacity, and how many shards a report on all of Alder’s orders must read.
2. **Model a writer and a replica.** `Primary.commit(key, value)` appends to a log and returns the position. `Replica.receive` stores log entries up to a position. `Replica.apply` replays stored entries into readable rows. Write `read(key, primary, replica, after)` so that it uses the replica only when the replica has applied the caller’s last position, and otherwise reads the writer. Show four reads of a new order: with no position, with the position before anything is copied, after the entry is stored, and after it is applied.
3. **Rehearse the failover in three modes.** Commit ten orders, then stop the writer and promote the replica. In asynchronous mode the reply goes out at once and the replica is three entries behind in storing and five behind in applying. In the first synchronous mode the reply waits until the replica has stored the entry, and applying still runs five entries behind. In the second it waits until the entry is stored and applied. Use invented costs of 2 ms for the local commit, 5 ms to ship an entry and 3 ms to replay it. For each mode print the reply time, the position a reader could see just before promotion, the position after promotion, and the confirmed orders that were lost.
4. **Fence the old writer.** Give each promotion a number, called an **epoch**, that goes up by one. Show that a change from the old writer, which still carries epoch 1, is refused once the epoch is 2.

These pieces of Python help. The solution also uses small classes, which keep some data and the functions that work on it together.

| Code | What it means |
| --- | --- |
| `class Primary:` | Define a kind of object. `Primary()` makes one, with its own data |
| `def __init__(self):` | The steps that run when an object is made. `self` is the object, so `self.log` is that object’s own log |
| `crc32(text.encode()) % 2` | Turn the text into bytes, then into a number. `% 2` is the remainder after dividing by 2, so it is 0 or 1 |
| `{c: set() for c in RATES}` | Build a dictionary with an empty set for each customer. A **set** keeps each value once, so its length counts the different shards |
| `log[:upto]` | The items of a list from the start up to, and not including, position `upto` |
| `rows.get(key)` | The value stored under `key`, or `None` when there is none |

Hand in the program, its output and three sentences: which key you would choose for this customer and why, which replication mode you would propose for orders, and what you would tell the customers whose orders were lost in asynchronous mode.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12.

```python
from zlib import crc32

# Part 1. Placement. Which key spreads the peak, and what does a customer report cost?
RATES = {"Alder": 100, "Birch": 30, "Cedar": 40}       # changes per second at the peak
SHARDS, CAPACITY = ["X", "Y"], 100


def by_customer(customer, order):
    return {"Alder": "X", "Birch": "X", "Cedar": "Y"}[customer]


def by_order(customer, order):
    return SHARDS[crc32(f"{customer}-{order}".encode()) % len(SHARDS)]


for name, route in [("by customer", by_customer), ("by order", by_order)]:
    load = {shard: 0 for shard in SHARDS}
    touched = {customer: set() for customer in RATES}
    for customer, rate in RATES.items():
        for order in range(rate):                       # one second of orders
            shard = route(customer, order)
            load[shard] += 1
            touched[customer].add(shard)
    over = {shard: max(0, n - CAPACITY) for shard, n in load.items()}
    print(f"{name}: load {load}, over capacity {over}, "
          f"shards an Alder report reads {len(touched['Alder'])}")


# Parts 2 and 3. Positions, a read that follows a write, and a failover.
class Primary:
    def __init__(self):
        self.log, self.rows = [], {}

    def commit(self, key, value):
        self.log.append((key, value))
        self.rows[key] = value
        return len(self.log)                            # the position of this change


class Replica:
    def __init__(self):
        self.received, self.applied, self.rows = [], 0, {}

    def receive(self, primary, upto):                   # store log records, not yet readable
        self.received = primary.log[:upto]

    def apply(self, upto):                              # replay stored records into rows
        upto = min(upto, len(self.received))
        for key, value in self.received[self.applied:upto]:
            self.rows[key] = value
        self.applied = upto


def read(key, primary, replica, after=0):
    """Use the replica only if it has applied the caller's last write."""
    if replica.applied >= after:
        return replica.rows.get(key), "replica"
    return primary.rows.get(key), "primary"


primary, replica = Primary(), Replica()
position = primary.commit("order-1", "paid")
print("plain read:", read("order-1", primary, replica))
print("read after own write:", read("order-1", primary, replica, after=position))
replica.receive(primary, position)
print("stored, not applied:", read("order-1", primary, replica, after=position))
replica.apply(position)
print("applied:", read("order-1", primary, replica, after=position))

LOCAL, SHIP, REPLAY = 2, 5, 3                           # milliseconds, invented
for mode, wait in [("async", LOCAL), ("stored on replica", LOCAL + SHIP),
                   ("applied on replica", LOCAL + SHIP + REPLAY)]:
    primary, replica, acked = Primary(), Replica(), []
    for n in range(1, 11):                              # ten orders, then the primary stops
        position = primary.commit(f"order-{n}", "paid")
        if mode == "async":
            acked.append(position)                      # reply at once, copy later
            replica.receive(primary, max(0, position - 3))
            replica.apply(max(0, position - 5))
        else:
            replica.receive(primary, position)          # reply only after the copy is stored
            replica.apply(position if mode == "applied on replica" else position - 5)
            acked.append(position)
    visible = replica.applied                           # what a read sees before replay
    replica.apply(len(replica.received))                # promotion replays everything stored
    lost = [p for p in acked if p > replica.applied]
    print(f"{mode}: reply after {wait} ms, visible before replay {visible}, "
          f"promoted at {replica.applied}, acknowledged and lost {lost}")

# Part 4. Fencing. The old primary comes back and still believes it is the writer.
current_epoch, old_primary_epoch = 2, 1                 # promotion raised the epoch to 2
for label, epoch in [("old primary", old_primary_epoch), ("new primary", current_epoch)]:
    print(f"write from {label} with epoch {epoch}:",
          "accepted" if epoch == current_epoch else "refused")
```

```text
by customer: load {'X': 130, 'Y': 40}, over capacity {'X': 30, 'Y': 0}, shards an Alder report reads 1
by order: load {'X': 84, 'Y': 86}, over capacity {'X': 0, 'Y': 0}, shards an Alder report reads 2
plain read: (None, 'replica')
read after own write: ('paid', 'primary')
stored, not applied: ('paid', 'primary')
applied: ('paid', 'replica')
async: reply after 2 ms, visible before replay 5, promoted at 7, acknowledged and lost [8, 9, 10]
stored on replica: reply after 7 ms, visible before replay 5, promoted at 10, acknowledged and lost []
applied on replica: reply after 10 ms, visible before replay 10, promoted at 10, acknowledged and lost []
write from old primary with epoch 1: refused
write from new primary with epoch 2: accepted
```

A correct result has these features.

- **The two keys.** The customer key overloads X by 30 and keeps a report on one shard. The hashed key overloads nothing and makes a report read both. Your two hashed figures may differ if you build the hashed string differently. They should be close to each other and add up to 170.
- **The four reads.** A read that carries no position is sent to the replica and finds nothing, which is the vanished reservation from the field case. A read that carries the position goes to the writer until the replica has applied that position. Check the third line: the entry is stored on the replica and the read still goes to the writer.
- **The failover.** In asynchronous mode orders 8, 9 and 10 are lost although each customer was told “saved”. Both synchronous modes lose nothing confirmed and reply more slowly. If your asynchronous list is empty, your replica is receiving every entry instead of staying three behind.
- **Stored is not visible.** In the “stored on replica” mode a reader could see only position 5 just before promotion, although all ten entries were safe. That is the policy review from the field case.

For the three sentences, a reviewer would accept either key with a stated cost. You can keep the customer key and give Alder its own shard, or hash by order and pay for it in every report. For orders, storing each change on a replica before replying is the usual proposal, because a lost order costs more than 5 ms. For the lost orders, say which orders are affected, that the customers hold a confirmation the system cannot honour, and who will contact them.

A reviewer would also ask what the simulation hides. Real entries travel over a network that can delay or drop them, and a real replica that is down makes synchronous saves wait. Say how long you would let a save wait before telling the customer it failed.

</details>

## Quiz

1. A dashboard shows 170 writes per second against 200 total capacity. Why might clients queue?
   - A. The total must include all reads
   - B. One writer may exceed its own limit
   - C. The peak rate must equal the average

2. The primary has committed position 42. A standby has stored position 42 but applied only through 41. Which route guarantees the new order is visible now, assuming a fresh transaction and no subsequent writes?
   - A. Read from the primary
   - B. Read from the standby because it stored 42
   - C. Choose either server at random

3. What is risky about promoting a lagging replica?
   - A. Every account automatically moves to it
   - B. Customers can lose sight of acknowledged changes
   - C. The replica will necessarily recover every recent change

<details>
<summary>Answers and explanations</summary>

1. **B** — The placement of writes determines each writer’s load.
2. **A** — Durable storage of the change log and visibility in a query occur at different stages. The primary already exposes the committed change.
3. **B** — An update confirmed by the old writer may never have reached the promoted copy.

</details>

## Interview

In two minutes, score one point each for locating the overloaded shard, explaining read lag, describing failover risk and proposing a verification step.

A good prompt to practise with is “We are at 85% of capacity and one customer is timing out. Should we add a replica?” Repeat until you can score four without notes.

## Handoff

Ask operations to chart writes and replication lag per shard during the promotion. Route order confirmations to an up-to-date source.

A good handoff gives an outcome, a limitation, a next action and an owner. Here is one for the operations lead.

> “Birch’s timeouts come from writer X, which receives 130 changes per second during Alder’s promotion and can apply 100. The spare capacity on the dashboard belongs to writer Y, which does not hold their orders. A failover tonight could lose the last changes that X confirmed, and we do not know how many, because nobody charts the replica’s position. I will add load and replication lag per shard to the dashboard this week. Your database lead decides whether order confirmations should wait for the replica, and whether Birch or Alder moves.”

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

**One writer with a few replicas goes a long way.** Many production systems never partition. They run one writer with replicas for reads and failover, and move to shards only when one machine can no longer apply the changes. Partitioning is the more expensive step, because it limits which queries and transactions stay simple.

**The tools teams use.** These were checked on 25 December 2026.

| Tool | What it does | Newest release when checked |
| --- | --- | --- |
| [PostgreSQL](https://www.postgresql.org/docs/19/high-availability.html) | A database with replication built in. A standby can also answer read-only queries | Version 19 |
| [Patroni](https://github.com/patroni/patroni/blob/v5.0.0/README.rst) | Runs PostgreSQL servers as a group with automatic failover. It keeps the record of who is the writer in a separate store such as etcd, Consul, ZooKeeper or Kubernetes | 5.0.0, which supports PostgreSQL 9.3 to 19 |
| [Citus](https://github.com/citusdata/citus/blob/v15.0.0/README.md) | A PostgreSQL extension that shards tables across several PostgreSQL servers | 15.0.0 |
| [Vitess](https://github.com/vitessio/vitess/blob/v24.0.6/README.md) | A sharding layer built around MySQL that can split and merge shards | 24.0.6 |

**PostgreSQL shows each step of this lesson.** The names below come from its version 19 manual.

| Idea | In PostgreSQL |
| --- | --- |
| When to say “saved” (step 5) | The `synchronous_commit` setting. With a synchronous standby configured, `on` waits until the standby has stored the commit durably, and `remote_apply` waits until it has also applied it. The manual warns of much larger commit delays with `remote_apply`. With no synchronous standby named, replication is asynchronous whatever the setting says |
| Read your own write (field case) | The application takes a log position from the writer after its commit and runs `WAIT FOR LSN` with it on the standby. The command succeeds once the standby has applied that position |
| Measure the lag (step 4) | The `pg_stat_replication` view lists, for each standby, the last position written, flushed and replayed, and a `replay_lag` time |
| Fence the old writer (step 6) | Left to you. The manual says PostgreSQL does not provide the software to notice a failed primary and notify the standby, and that you need a way to tell a restarted old primary that it is no longer the primary. Tools such as Patroni fill that gap |

**Managed services hide the shards and keep the hot partition.** The Amazon DynamoDB guide tells you to design for uniform activity across all partition keys, and says each partition is designed to deliver at most 3,000 read units and 1,000 write units per second. The DynamoDB engineering paper describes early years in which applications had requests rejected although the table’s total provisioned throughput was sufficient, and names hot partitions as one of the two most common problems. That is this lesson’s scenario inside a cloud service.

**Two terms customers use.** A recovery point objective is how much recent data the customer accepts losing. A recovery time objective is how long they accept being down. Asynchronous replication puts the first above zero. [OPS-07](../OPS-07/README.md) works with both.

**Team habits that prevent surprises.**

- Chart load, waiting work and replication lag for each shard, and alert on the worst one.
- Track the largest customer’s share of its shard.
- Rehearse failover on a schedule, with a written procedure. The PostgreSQL manual says regular switching also tests that failover will work when you need it.

**Where this lesson’s version breaks.** Real systems hold thousands of customers, so they route by hash or by key range, and adding a shard means moving data while the system runs. Designs with more than one writer for the same records need rules for conflicting changes, which this lesson leaves out.

### A real case

On 21 October 2018, GitHub replaced failing network equipment. The work cut the link between its US East Coast network hub and its main East Coast data center for 43 seconds. GitHub’s [post-incident analysis](https://github.blog/2018-10-30-oct21-post-incident-analysis/) describes what followed. [INT-04](../INT-04/README.md#go-deeper) uses the same incident to study the webhooks that were paused and dropped. Here the subject is the failover and the conflicting writes.

GitHub stored its metadata in MySQL clusters, each with one primary for writes and many replicas for reads. A tool called Orchestrator handled failover, and during the cut it promoted replicas in a West Coast data center. When the link returned, the applications began writing there.

The East Coast primaries held a brief period of writes that had never been copied west. Each side now held changes the other lacked, so the company could not safely switch back. It chose to protect data over speed, kept the West Coast primaries and restored the East Coast servers from backups. GitHub accepted a longer recovery as the price.

One of the busiest clusters had 954 writes that were never copied west. Engineers had to work out which could be reconciled automatically and which needed contact with users. GitHub reported that no user data was lost in the end. The writes were still in the logs of the old primaries.

Lag appeared a second time. After the primaries moved back east, dozens of read replicas were hours behind, and users saw inconsistent data until they caught up. Among its planned fixes, GitHub listed a change to Orchestrator’s configuration that stops it promoting a primary across regions.

Take two things from it. The writes at risk were the ones in step 6: accepted by the old writer and never received by the promoted copy. And the tool did what it was configured to do, so treat failover settings as a design decision and review them before an incident.

### Project task

Build a two-shard booking store with replicas, then break it on purpose. Allow 90 to 120 minutes. You need Python and its built-in `sqlite3` module.

A fictional company, Thornbury Box Office, sells seats for three small theatres called the Lyric, the Odeon and the Globe. Its manager tells you, “On Friday at noon the Lyric goes on sale and the Odeon freezes with it, while the Globe carries on. And last month a customer was charged for a seat we have no record of.”

1. **Build the basic version.** Create two SQLite files to act as shards. Each has a `bookings` table that allows a seat once per theatre and a `changes` table with a position that counts up. Keep a routing dictionary from theatre to shard. Write `book(theatre, seat)` so that it saves the booking and its change entry in one transaction and returns the position. Feed it one second of peak traffic of 100, 30 and 40 bookings for the three theatres and print the load on each shard.
   **Check.** With the Lyric and the Odeon on the same shard, the output shows 130 on one shard and 40 on the other, and names the one over a limit of 100. A test books the same seat twice and shows that the refused booking leaves no change entry behind.
2. **Extend it.** Add a replica file for each shard and a `ship(shard, upto)` function that copies change entries up to a position and applies them. Write `read(booking, after)` that uses the replica only when it has applied the caller’s position.
   **Check.** A test books a seat and reads it three ways. With no position the replica returns nothing. With the position the answer comes from the writer. After `ship` it comes from the replica.
3. **Harden it.** Run a failover drill: make 50 bookings, ship only the first 44, then treat the writer as lost and promote the replica. Print the confirmed bookings that are missing. Repeat with `ship` called inside `book` before it returns. Then move the Odeon to the other shard: copy its rows, compare a count and a checksum on both sides, switch the route and only then delete the old rows. Record the copied rows and the deletions in each shard’s `changes` table too, with a column that says which kind of change it is. Otherwise the replicas never hear about the move.
   **Check.** The first drill lists exactly bookings 45 to 50, and the second lists none. After the move, a test finds every Odeon booking once, on the new shard only, and a booking made after the switch lands there too. After `ship`, both replicas agree with their writers. Your notes contain one sentence of the form “if this writer fails now, we lose at most N confirmed bookings”.

Keep the drill. Working out how far behind a copy is, and how long it takes to catch up, is the arithmetic of the portfolio project [CAP-03](../CAP-03/README.md).

### Keep learning

- [Replication and sharding](https://github.com/donnemartin/system-design-primer/blob/master/README.md#sharding) in the System Design Primer. Read the sections on replication, federation and sharding for a compact list of what each one costs. Suits a Basic reader.
- [High Availability, Load Balancing, and Replication](https://www.postgresql.org/docs/19/high-availability.html) in the PostgreSQL manual. Read the parts on synchronous replication, read-your-writes consistency and failover. It is the official account of everything in steps 4 to 6. Suits an Intermediate reader.
- [Best practices for partition keys](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html) in the Amazon DynamoDB guide. A short official page on choosing a key that spreads load. Suits an Intermediate reader.
- [Consistency models](https://jepsen.io/consistency) from Jepsen. A map of what a system may promise about reads after writes, with plain explanations of each promise. Suits an Advanced reader.
- [Distributed systems lecture notes](https://www.cl.cam.ac.uk/teaching/2122/ConcDisSys/dist-sys-notes.pdf) by Martin Kleppmann, from a University of Cambridge course. A free 91-page text. Read the chapter on replication. Suits an Advanced reader.
- [Patroni documentation](https://patroni.github.io/latest/). A tool to try. Its “Running and Configuring” section starts a small cluster from two example files. Stop the writer and watch the other server take over. Suits an Advanced reader.

## Sources

- [System Design Primer on sharding](https://github.com/donnemartin/system-design-primer/blob/master/README.md#sharding) describes placement across databases.
- [PostgreSQL high availability](https://github.com/postgres/postgres/blob/master/doc/src/sgml/high-availability.sgml) explains standby reads and asynchronous replication trade-offs.
- [PostgreSQL synchronous_commit settings](https://github.com/postgres/postgres/blob/master/doc/src/sgml/config.sgml) distinguish durable receipt from remote_apply on configured synchronous standbys.
- [GitHub, October 21 post-incident analysis](https://github.blog/2018-10-30-oct21-post-incident-analysis/), published 30 October 2018, gives the 43 seconds, the promotion across regions, the 954 writes and the delayed read replicas.
- [PostgreSQL 19, Log-Shipping Standby Servers](https://www.postgresql.org/docs/19/warm-standby.html) documents synchronous replication and the read-your-writes recipe with `WAIT FOR LSN`. [Failover](https://www.postgresql.org/docs/19/warm-standby-failover.html) covers informing the old primary and regular switching. [Write Ahead Log settings](https://www.postgresql.org/docs/19/runtime-config-wal.html) defines `synchronous_commit`. [The cumulative statistics system](https://www.postgresql.org/docs/19/monitoring-stats.html) defines `pg_stat_replication` and `replay_lag`.
- [PostgreSQL versioning policy](https://www.postgresql.org/support/versioning/) lists version 19 as current, opened 25 December 2026.
- The release pages for [Patroni](https://github.com/patroni/patroni/releases/tag/v5.0.0), [Citus](https://github.com/citusdata/citus/releases/tag/v15.0.0) and [Vitess](https://github.com/vitessio/vitess/releases/tag/v24.0.6) gave the versions. The linked READMEs in the table describe each tool.
- [Amazon DynamoDB, best practices for partition keys](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html) gives the per-partition limits and the advice on uniform activity.
- [Amazon DynamoDB: A Scalable, Predictably Performant, and Fully Managed NoSQL Database Service](https://www.usenix.org/conference/atc22/presentation/elhemali), USENIX ATC 2022, describes hot partitions and rejected requests under sufficient total throughput.

---

[← Caching and consistency](../SYS-04/README.md) · [Systems design](../../topics/SYS.md) · [Backpressure and graceful degradation →](../SYS-06/README.md)
