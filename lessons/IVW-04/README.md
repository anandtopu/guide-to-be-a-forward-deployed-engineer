# IVW-04 · System design at a whiteboard

[Home](../../README.md) / [Interview practice](../../topics/IVW.md) / Lesson 4 of 9

**70 minutes** · Advanced · Builds on [SYS-02](../SYS-02/README.md), [SEC-03](../SEC-03/README.md), [OPS-05](../OPS-05/README.md)

**Goal.** Connect a capacity estimate to a drawing that shows exactly when a customer can trust a receipt.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This lesson is an interview drill for a system design round. You draw a service, put numbers on it and defend it while someone breaks parts of it. You learn the idea first, then run a 40-minute drill, then score yourself. Every name and number here is fictional, apart from the public pages linked under [Go deeper](#go-deeper) and [Sources](#sources).

**Timed attempt.** Keep every solution closed until your timer stops. The drill runs from the [worked example](#worked-example) through exercise 2 in [Practice](#practice) to the [interview](#interview). The [field case](#field-case), exercise 1 and the [quiz](#quiz) are outside the timer, so leave them until afterward. You need paper and a pen. The reference code uses Python 3.10 or later and no network.

**You should be able to**

- Explain why a service can reply "saved" before the slow work is done, and what an outbox is for. [SYS-02](../SYS-02/README.md#key-idea) teaches both.
- Say why a valid sign-in does not prove that a person may read one particular record. [SEC-03](../SEC-03/README.md#key-idea) teaches this.
- Separate time spent waiting in a queue from time spent working, using one shared reference. [OPS-05](../OPS-05/README.md#key-idea) teaches this.
- Turn a count per day or per minute into a rate per second. [SYS-01](../SYS-01/README.md#worked-example) has worked estimates if you want practice.
- Optional. Read a short Python function, to check your numbers afterward. [ENG-02](../ENG-02/README.md) explains the basics, and tables here explain the rest. The drill itself needs only paper.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Durable.** Stored so that it survives a crash or a restart. Taught in [SYS-02](../SYS-02/README.md).
- **Transactional outbox.** A database table of messages the application still owes to another system, written together with the business change. Taught in [SYS-02](../SYS-02/README.md).
- **Replica.** A second copy of the same records, kept on another server. Taught in [SYS-05](../SYS-05/README.md).
- **Failover.** Switching service from a writer that has stopped to one of its copies. Taught in [SYS-05](../SYS-05/README.md).
- **Idempotency key.** A reference sent with every attempt of one operation, so the receiver can tell that the attempts belong together. Taught in [INT-03](../INT-03/README.md).
- **Tenant.** One customer organization inside a product that many customers share. Taught in [SEC-03](../SEC-03/README.md).
- **Headroom.** The capacity left over after new work has been served. It is the only capacity that can shrink a queue. New in this lesson.

**Ready check**

Answer all three before you read on.

<details>
<summary>1. A service writes a ticket and an outbox row in one transaction, then crashes before it sends the message. What is lost?</summary>

Nothing is lost. Both rows were committed, so a relay can find the unsent outbox row after the restart and send it. If you expected a lost message, reread the key idea in [SYS-02](../SYS-02/README.md#key-idea).

</details>

<details>
<summary>2. A signed-in user asks for ticket 51. Which two facts does the service need, and where does each come from?</summary>

The account comes from the verified session. The ticket number comes from the request. The service looks up the pair, so a number that belongs to another account finds nothing. If you would have trusted an account name typed into the request, reread [SEC-03](../SEC-03/README.md#key-idea).

</details>

<details>
<summary>3. A job enters a queue at second 5, a worker picks it up at second 45 and finishes at second 47. Which number tells you to add workers?</summary>

The 40 seconds of waiting. The work itself took 2 seconds, so faster code would barely help. If the split was unclear, reread [OPS-05](../OPS-05/README.md#key-idea).

</details>

**Pick your path.** New to design interviews: read in order. Comfortable with queues and replicas: start the timer at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

An **acknowledgment** is a promise. If you tell a customer "saved" while their ticket exists only in one worker’s memory, a restart can break that promise. Draw where a ticket must survive before you send the receipt. Work out processing speed separately.

On a whiteboard, label each arrow with what can fail and what remains afterward. A request interrupted before storage may need a retry. A reply interrupted after storage may leave the caller uncertain about a completed write. Ask the caller to keep the same request identifier in both cases. Have the service look it up within the verified customer account and return the saved receipt on a matching retry. Then ask which failure the receipt must survive, from a single process restart to loss of an entire region.

Think of posting a registered letter. The clerk stamps your slip once the letter is in the locked bag. The stamp says the post office has it. It does not say the letter has arrived. How many vans are on the road decides when it arrives, and no number of vans makes a stamp honest if the letter was left on the counter.

So a design has two separate questions, and a good whiteboard answers both.

| Question | Decided by | What a wrong answer costs |
| --- | --- | --- |
| **Promise.** What is true when the customer sees the receipt? | Where the ticket is stored before you reply | Lost tickets that nobody knows about |
| **Pace.** How long until the work is done? | Arrivals per second against capacity per second | A queue that grows, and customers who wait |

Extra workers fix pace. They never fix the promise. Extra copies fix the promise. They usually make the reply a little slower.

**Why a customer cares.** A clerk who sees a receipt stops writing the problem down. If that ticket then vanishes, the first person to notice is the customer who never got help.

**Why an interviewer cares.** Anyone can draw boxes. A drawing with a number on the queue and a line that says "receipt sent here, and not before" shows that you know what the boxes are for.

## Scenario

A help desk serves 6,000 customer accounts in two regions. At peak, each account creates four tickets per minute. The sponsor requires no cross-account reads and no silent loss of acknowledged tickets. Take 40 minutes to draw and defend the design.

The sponsor says it like this: "Last spring a server restarted and 80 tickets disappeared. Our customers had confirmation numbers for all of them. I can live with slow. I can’t live with that again." You succeed when a stranger could look at your drawing, point to the moment the receipt is sent and say which failures it survives.

The drill has six timed parts.

| Minutes | Where | What you do |
| --- | --- | --- |
| 0-6 | [Worked example](#worked-example) | Ask about bursts, delay, where data may live and which failures matter. Mark the account boundaries |
| 6-14 | Worked example | Turn peak arrivals into a rate and compare it with capacity |
| 14-25 | Worked example | Trace one write, one retry and one read |
| 25-33 | Worked example | Break one worker region and work out the backlog |
| 33-38 | [Exercise 2](#2-intermediate--redraw-the-receipt-boundary) | Break a storage replica and redraw the receipt line |
| 38-40 | [Interview](#interview) | Answer the sponsor’s shortcut |

### How it works

This section uses a smaller service than the drill, so the drill’s answers stay hidden. Picture a parking permit office with 600 accounts. At peak each account sends one request per minute.

#### Step 1. Draw the path and the line where the promise starts

```mermaid
flowchart TD
    A[Verified session] --> B[Regional API]
    B --> C[Replicated ticket and outbox]
    C --> D[Relay]
    D --> E[Fair worker queue]
    E --> F[Account-scoped status]
    C --> G[Durable receipt]
```


The diagram runs from top to bottom. A verified session reaches the API in the customer’s region. The API stores the ticket and an outbox row, and the storage layer copies both to a second place. From there two paths leave. One goes back to the customer as the durable receipt. The other goes through a relay and a queue to the workers, who update a status that only the right account can read.

A ticket and its pending delivery record commit together. A **relay**, a small program that reads unsent outbox rows, publishes the pending work. Consumers deduplicate by tenant and event ID, because a relay that crashes after sending will send again. Return a durable receipt only after the required replica confirms persistence. The receipt confirms intake. Completion is a later status.

#### Step 2. Do the arithmetic for pace

Work in requests per second, because that is how capacity is measured.

1. Arrivals: 600 accounts times 1 request per minute is 600 per minute. Divide by 60 to get 10 per second.
2. Capacity: one worker pool finishes 15 per second.
3. **Headroom**: 15 minus 10 leaves 5 per second.

Now stop the pool for 20 seconds. Requests keep arriving, so 20 times 10 gives 200 waiting. When the pool returns it still has 10 new requests to serve each second. Only the headroom of 5 works on old requests, so the queue takes 200 divided by 5, which is 40 seconds, to clear.

| Seconds since the pool stopped | Waiting | What is happening |
| ---: | ---: | --- |
| 0 | 0 | The pool stops |
| 10 | 100 | 10 arrive each second and none finish |
| 20 | 200 | The pool returns |
| 40 | 100 | 15 finish and 10 arrive each second |
| 60 | 0 | The queue is clear |

```mermaid
xychart-beta
    title "Requests waiting after a 20 second stop"
    x-axis "Seconds since the pool stopped" [0, 10, 20, 30, 40, 50, 60]
    y-axis "Requests waiting" 0 --> 250
    line [0, 100, 200, 150, 100, 50, 0]
```

The line climbs steeply to 200 in 20 seconds, then falls half as fast and reaches zero at second 60. A 20-second stop produced a minute of delay. Say this aloud in an interview: recovery takes longer than the outage whenever headroom is smaller than arrivals.

#### Step 3. Ask what survives at each arrow

Walk along one write and stop it at three places. Each stop leaves the world in a different state.

```mermaid
sequenceDiagram
    participant C as Clerk
    participant A as API
    participant S as Writer store
    participant R as Remote copy
    C->>A: Create ticket with key K
    A->>S: Save ticket and outbox row
    S->>R: Copy both rows
    R-->>S: Stored durably
    S-->>A: Both copies are safe
    A-->>C: Receipt for key K
```

The clerk sends a create request with a key. The API saves the ticket and the outbox row in the writer store. The store copies both rows to the remote copy, which confirms that it holds them durably. Only then does the API send the receipt.

| Where it breaks | What exists | What the clerk knows | Safe next step |
| --- | --- | --- | --- |
| Before the writer saves | Nothing | No reply came | Send again with key K. The service creates the ticket |
| After the writer saves, before the copy confirms | One copy | No reply came | Send again with key K. The service finds the ticket, waits for the copy and replies |
| After both copies are safe, before the reply lands | Two copies | No reply came | Send again with key K. The service returns the saved receipt |

The clerk cannot tell the three rows apart. That is the point of the key. One instruction, "send it again with the same key", is right in every row.

#### Step 4. Choose which failure the receipt survives

"Durable" always means durable against something. Name the something.

| Reply is sent after | Survives a process restart | Survives losing the server’s disk | Survives losing the region | Price |
| --- | --- | --- | --- | --- |
| The ticket is in memory | No | No | No | Nothing. This is the bug in the scenario |
| The local disk write | Yes | No | No | A few milliseconds |
| A copy in another building nearby | Yes | Yes | Not promised | One short network trip |
| A copy in another region | Yes | Yes | Yes | One long network trip on every write, and intake stops if the copy is unreachable |

The last cell is the trade the sponsor has to accept. A strict promise means refusing new tickets at some moments.

> [!TIP]
> Draw a thick line across your diagram at the point where the receipt leaves. Everything stored before that line backs the promise. Everything after it is a plan.

#### Step 5. Carry the account through every box

A shared database, a queue and a **cache**, which is a saved copy of an earlier result, are three chances to mix two customers. Write the account on the arrow at each one.

| Box | What carries the account | What goes wrong without it |
| --- | --- | --- |
| Receipt lookup | Key is account plus request key | Two customers who both use key `1001` see each other’s receipt |
| Queue message | Account set by the server and checked again by the worker | A worker updates another customer’s ticket |
| Cached status | Cache key starts with the account | A warm copy is served to the wrong reader |
| Trace and logs | An opaque reference with no customer text | Ticket contents leak into a log that many people read |

## Worked example

This is the drill. Start your 40-minute timer now. Draw on paper and talk while you draw. If you have a partner, they play the sponsor and answer only what you ask.

1. **Minutes 0-6.** Ask about bursts, queue delay, data residency (which countries or regions may hold the data) and recovery targets (how much may be lost, and how soon service must return). Assume both regions may hold the data. Mark each account boundary.
2. **Minutes 6-14.** Convert peak arrivals to requests per second. There is one worker pool in each region, and each pool processes 300 per second. Allow per-tenant quotas, a limit on how much each account may use, to protect small accounts.
3. **Minutes 14-25.** Trace one write, retry and read. Verify tenant membership before each action and scope database keys, messages and caches. Follow one trace ID through outbox age and processing latency.
4. **Minutes 25-33.** One worker region fails for two minutes. Assume the separate replicated intake tier stays healthy. Model a 30-second processing pause, then one pool for 90 seconds.

Before you finish minute 33, write three numbers on the drawing: arrivals per second, tickets waiting when the failed region returns, and seconds until the queue is clear.

Then go straight to [exercise 2](#2-intermediate--redraw-the-receipt-boundary) for minutes 33-38 and to the [interview](#interview) for minutes 38-40.

**Stop reading here until your timer has stopped.** Everything below in this section is for review.

<details>
<summary>After the timer · A sample answer for minutes 0-33, with commentary</summary>

This is one good performance. Your drawing will differ. Compare the moves and the order they come in.

| Minute | What the candidate says or draws | Why this move earns credit |
| --- | --- | --- |
| 0 | "You said no silent loss. Do you mean a server restart, or losing a whole region?" | The answer decides the storage design. Asking first stops the candidate from defending the wrong one. |
| 1 | "May both regions hold every customer’s data?" The sponsor says yes. Writes "residency OK, confirm with legal" in a corner. | Two regions invite a rule about where data may live. The note keeps the assumption visible and gives it an owner. |
| 3 | "Is four per minute an average over the peak, or can one account send a thousand at once?" The sponsor says imports happen. | Averages hide bursts. The answer justifies the fair queue drawn later. |
| 4 | "How late can processing be before it hurts?" The sponsor says five minutes. | The candidate now has a target to compare the backlog with. |
| 6 | Writes 6,000 x 4 = 24,000 per minute, then / 60 = **400 per second**. | Units are on the board, so an error can be spotted by anyone. |
| 8 | "Two pools give 600. That is 200 of headroom. With one pool I have 300 against 400, so I fall behind by 100 every second." | Computes the failure case before being asked. The gap of 100 returns in minute 27. |
| 10 | "I would not size for the average minute. If the peak doubles, both pools together are short by 200 a second." | Shows where the design stops working, in the same units. |
| 14 | Draws session, API, writer store, remote copy. Rules a thick line after the remote copy. "The receipt leaves here." | The promise is a place on the drawing. An interviewer can now attack it, which is what the round is for. |
| 17 | "The reply is lost. The clerk sends the same key. I look up account plus key and return the first receipt. Same key with different content is refused." | Handles the uncertain write and the misuse of a key in three sentences. |
| 20 | "The read takes the account from the session and never from the URL. The cache key and the queue message carry it too." | Traces the sponsor’s second requirement through each shared box. |
| 22 | "One trace reference goes on the outbox row and the message. I chart the age of the oldest outbox row and, separately, the time a worker spends." | Two ages point to two different faults: a stuck relay, or slow workers. |
| 25 | "Which part fails? If it is only the workers, intake continues and I owe people work. If storage fails, that is a different conversation." | Separates pace from promise at the exact moment most candidates merge them. |
| 27 | 30 s x 400 = 12,000. Then 90 s x 100 = 9,000. Total **21,000**. | Splits the outage into its two phases. Each line can be checked by hand. |
| 30 | "Both pools return. The headroom is 200, so 21,000 / 200 = **105 seconds**." | Uses headroom, and avoids dividing by the full 600. |
| 32 | "The unluckiest ticket waits about 53 seconds. That is inside five minutes, and nobody lost a receipt." | Closes the loop with the target from minute 4 and answers in the sponsor’s terms. |

**Where the 53 seconds comes from.** Assume tickets are served in arrival order. One that arrives 67.5 seconds after the failure has 27,000 tickets in front of it, counting from the start. The surviving pool begins at second 30 and needs 90 seconds to serve 27,000, so that ticket is reached at second 120. It waited 52.5 seconds. Tickets before and after it wait less. You are not expected to find this in a live round. Saying "I would estimate the worst wait next" is enough.

</details>

<details>
<summary>After the timer · A weak answer, and what is missing</summary>

The candidate begins drawing at once.

> "I’d put a load balancer in front, then microservices on Kubernetes that scale automatically. Tickets go into a message queue so we never lose anything, and we cache reads for speed. For high availability we replicate the database to the second region. If a region goes down, the other one takes over. For security, everything is behind a login. It should handle millions of users."

Every noun is reasonable. Here is what the interviewer writes down.

| What was said | What is missing | What it costs |
| --- | --- | --- |
| No questions at all | Bursts, delay target, residency, which failures matter | The design cannot be right or wrong, because nothing defines right |
| "Scale automatically" | Arrivals per second and capacity per pool | Nobody can say whether one region can carry the load. It cannot |
| "Into a queue so we never lose anything" | When the reply is sent, and what the queue has stored by then | This is the sponsor’s incident again if the reply goes out first |
| "Replicate the database" | Whether the reply waits for the copy | If it does not, the newest receipts can vanish in a failover |
| "The other one takes over" | How the old writer is stopped, and what happens to the backlog | Two writers, or a queue that grows by 100 a second unnoticed |
| "Behind a login" | The account on keys, messages and cache entries | A signed-in customer can still reach another customer’s ticket |
| "Millions of users" | Any link to 6,000 accounts and four tickets a minute | The candidate answered a different question |

</details>

<details>
<summary>After the timer · Compare with the reference solution and expected output</summary>

The program checks the three numbers on your drawing. From the repository root, run `python3 tools/example.py IVW-04`.

| Code | What it means |
| --- | --- |
| `6000 * 4 // 60` | Multiply, then divide and keep the whole number |
| `def backlog(waiting, seconds, pools):` | A named calculation that takes three values |
| `max(0, x)` | The larger of 0 and `x`, so the queue never goes below empty |
| `assert condition` | Stop with an error unless the condition is true |
| `12_000` | The number 12000. Python ignores the underscore |

<!-- run-example -->
```python
RATE = 6000 * 4 // 60   # tickets per second at peak
POOL = 300              # tickets per second that one worker pool finishes


def backlog(waiting, seconds, pools):
    """Tickets still waiting after some seconds with a steady number of pools."""
    return max(0, waiting + seconds * (RATE - pools * POOL))


assert backlog(0, 120, 2) == 0          # both pools healthy: nothing builds up
paused = backlog(0, 30, 0)              # 30 seconds with no processing
pending = backlog(paused, 90, 1)        # 90 seconds with one pool
assert paused == 12_000 and pending == 21_000
print("per second", RATE, "queued", pending)

drain = 2 * POOL - RATE                 # slots left for old work once both pools are back
assert backlog(pending, 104, 2) > 0
assert backlog(pending, 105, 2) == 0
print("seconds to recover", pending // drain)
```

```text
per second 400 queued 21000
seconds to recover 105
```

`backlog` adds arrivals, subtracts what the pools finish and never goes below zero. The last two assertions show that one ticket or more is still waiting after 104 seconds and none after 105.

</details>

### Common mistakes

Read this table after your attempt.

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Dividing the backlog by full capacity | You promise 35 seconds, and recovery takes 105. New tickets keep arriving. | Divide by headroom, which is capacity minus arrivals. |
| Sending the receipt when the request is queued in memory | A restart loses tickets whose customers hold confirmation numbers. | Send it after the required durable writes confirm. |
| Treating the outage as one phase | You use 120 seconds at one rate and get 12,000 or 48,000 waiting. | Split it: 30 seconds with no pool, then 90 seconds with one. |
| Looking up a retry by request key alone | Two accounts that picked the same key share a receipt. | Look up account plus key, with the account taken from the session. |
| Naming products before promises | The interviewer asks why, and there is no requirement to point to. | State the requirement, then the property you need, then a product if asked. |

## Field case

### A receipt arrives before the status page catches up

During the whiteboard exercise the interviewer draws a second database beside the first. “Let customers read status from this copy. Why waste capacity on the writer?”

A replica can hold a durable copy of a change before its query engine makes that change visible. Ask which event the receipt guarantees. For this design both regions must store the change durably before the service replies. Applying the change to the readable copy can happen later.

| Elapsed time | Observed event |
| --- | --- |
| 40 ms | Writer commits ticket 51 for account Pine locally |
| 95 ms | Required remote log confirms durable storage |
| 100 ms | Pine receives its receipt |
| 120 ms | Remote status lookup cannot yet find ticket 51 |
| 300 ms | Remote query engine applies the change |

An immediate “ticket missing” can cause the clerk to submit a second request. For a short period after creation, send authorized status reads to the writer. This costs extra traffic but gives Pine a consistent view. Carry the verified account into every lookup, including fallback reads.

**The writer becomes unreachable at 110 ms.** A client asks again at 120 ms. Draft the response and show what prevents a duplicate.

<details>
<summary>Defend a temporary unknown state</summary>

If the service can verify the receipt and the caller’s rights, show “Accepted. Status is catching up.” Otherwise report temporary unavailability without disclosing a ticket. Preserve the account-scoped request key on retries. Reconcile the replicated log before promoting another writer.

</details>

## Practice

### 1. Basic · Calculate recovery headroom

Both worker pools are available again. Each can process 300 tickets per second and 400 new tickets arrive per second. How long to clear 21,000 waiting tickets?

<details>
<summary>Check your answer</summary>

600 slots per second minus 400 new arrivals leaves 200 for old work. Divide 21,000 by 200 to get 105 seconds, assuming constant rates.

If you answered 35 seconds, you divided by 600 and forgot that new tickets need slots too. If you answered 210, you used 100, which is the rate at which one pool falls behind.

</details>

### 2. Intermediate · Redraw the receipt boundary

**Minutes 33-38.** Now the outage includes a required storage replica. Mark the acknowledgment boundary. Explain whether the original backlog calculation still applies.

1. Draw the line again. Write what the service replies on each side of it.
2. Say what a clerk’s screen shows, in one sentence a clerk would understand.
3. Say which part of the 21,000 survives, and what you would count instead.

You pass if your design never sends a receipt that depends on the missing replica.

<details>
<summary>Check your work</summary>

Without the required durability confirmation, pause acknowledgments and tell clients to retry using stable keys. Fence the old writer before promotion. Validate replica state and reestablish the agreed redundancy. The 21,000 estimate assumes uninterrupted intake. Count client retries separately when admission stops.

**A sample answer for these five minutes, with commentary.**

| What the candidate says or does | Why this move earns credit |
| --- | --- |
| "The line does not move. The condition behind it is no longer met, so I stop sending receipts." | Holds the promise under pressure. Moving the line quietly is the easy wrong answer. |
| "The clerk sees: not saved yet, we are trying again. Keep this page open." | Tells the user the true state and what to do, with no jargon. |
| "The client retries with the same key, waits longer each time and adds some randomness." | Stops thousands of screens from retrying in the same second when service returns. |
| "Before I promote a copy, I fence the old writer, so it cannot accept changes if it wakes up." | Names the step that prevents two writers. [SYS-05](../SYS-05/README.md) teaches it. |
| "21,000 assumed that every ticket was admitted. Now few or none are, so the queue is smaller and the retries sit on the clients. I would chart refused requests and distinct keys." | Sees that the number rested on an assumption that has just failed, and replaces the measure. |
| "You could choose to accept with one copy during an outage. That is your decision, and the receipt would have to say so." | Offers the alternative honestly and hands the business risk to its owner. |

**A common mistake.** Letting the service store the ticket in one place and send the usual receipt "until the replica is back". The customer now holds a receipt with a weaker promise than the one before it, and no way to know.

</details>

### 3. Advanced · Protect small accounts from one large import

Allow 45 to 60 minutes. This exercise adds a constraint the drill only mentioned. An average of 400 tickets per second can hide one account that sends a flood.

It is peak time and both pools are healthy, so capacity is 600 per second. The usual 400 tickets per second come from 400 different accounts, one ticket each. At second 0 an account called Rowan imports 18,000 old tickets in one go.

Compare three policies.

| Policy | Rule |
| --- | --- |
| First in, first out | One line. Whoever arrived first is served first |
| Fair | Accounts take turns. An account with one ticket is served in its first turn. Rowan gets whatever slots are left |
| Fair with a cap | Fair, and Rowan may submit at most 50 tickets per second |

1. **Predict on paper.** For each policy, work out when Rowan’s import finishes and the longest wait for any other account.
2. **Simulate.** Write a program that runs in one-second ticks and measures both numbers, plus the second at which nothing is left waiting.
3. **Recommend.** Write three sentences to the sponsor: your policy, who pays for it, and the measurement that would tell you it has stopped working.

These pieces of Python help.

| Code | What it means |
| --- | --- |
| `waiting.append([owner, second, tickets])` | Add one batch to the end of a list. The batch is itself a list of three items |
| `batch[2] -= served` | Items count from 0, so this takes `served` away from the third item, the tickets left |
| `while left or waiting:` | Repeat while tickets are left or the list is not empty. Zero and an empty list count as false |
| `sorted(waiting, key=is_rowan)` | Sort by what the function `is_rowan` returns for each batch. False sorts before true, and ties keep their old order |
| `[b for b in waiting if b[2]]` | A new list with only the batches that still have tickets |
| `def simulate(policy, quota=IMPORT):` | `quota` takes the value `IMPORT` unless the caller gives another |
| `f"{name:<12} {finished:>10}"` | Text with values filled in. `<12` pads to 12 characters on the right, and `>10` pads to 10 on the left |

<details>
<summary>Compare with a worked solution</summary>

**What a correct result looks like.** Under first in, first out, the import finishes in 30 seconds and other accounts wait up to 30 seconds. Under the fair policy the import takes 90 seconds and nobody else waits. Both reach an empty queue at second 90. With the cap, the import takes 360 seconds and nobody else waits.

**The paper version.** Headroom is 200 per second whatever the order, so 18,000 extra tickets always need 18,000 / 200 = 90 seconds. First in, first out gives Rowan all 600 slots at the start: 18,000 / 600 = 30 seconds. The cap gives 18,000 / 50 = 360 seconds.

This solution was run as shown. Every other account has one ticket waiting at most, so taking turns serves all of them before Rowan’s second ticket. The program uses that shortcut and serves the other accounts first.

```python
NORMAL, CAPACITY, IMPORT = 400, 600, 18_000  # tickets per second, slots per second, Rowan's import


def is_rowan(batch):
    return batch[0] == "rowan"


def simulate(policy, quota=IMPORT):
    """Run one-second ticks. Return when Rowan finishes, when nothing waits and the worst normal wait."""
    waiting = []                    # [owner, second it arrived, tickets left], oldest first
    outside, left = IMPORT, IMPORT  # Rowan's tickets not yet admitted, and not yet processed
    second, worst, finished = 0, 0, 0
    while left or waiting:
        admitted = min(quota, outside)
        outside -= admitted
        if admitted:
            waiting.append(["rowan", second, admitted])
        waiting.append(["normal", second, NORMAL])
        slots = CAPACITY
        # First in, first out keeps arrival order. Fair order offers slots to the other accounts first.
        order = waiting if policy == "fifo" else sorted(waiting, key=is_rowan)
        for batch in order:
            served = min(slots, batch[2])
            slots -= served
            batch[2] -= served
            if served and is_rowan(batch):
                left -= served
                finished = second + 1
            elif served:
                worst = max(worst, second - batch[1])
        waiting = [batch for batch in waiting if batch[2]]
        second += 1
    return finished, second, worst


print("policy        import done  nothing waiting  worst normal wait")
results = {}
for name, policy, quota in (("fifo", "fifo", IMPORT), ("fair", "fair", IMPORT), ("fair, cap 50", "fair", 50)):
    finished, empty, worst = simulate(policy, quota)
    results[name] = (finished, empty, worst)
    print(f"{name:<12} {finished:>10} s {empty:>14} s {worst:>16} s")

assert IMPORT // (CAPACITY - NORMAL) == 90
assert results["fifo"] == (30, 90, 30)
assert results["fair"] == (90, 90, 0)
assert results["fair, cap 50"] == (360, 360, 0)
```

```text
policy        import done  nothing waiting  worst normal wait
fifo                 30 s             90 s               30 s
fair                 90 s             90 s                0 s
fair, cap 50        360 s            360 s                0 s
```

**What a reviewer looks for.** The first two rows end at the same second. Changing the order creates no capacity. It only decides who waits. The third row shows the price of a fixed cap: the workers could have taken 200 of Rowan’s tickets a second and were given 50.

**A sample recommendation.** "Serve accounts in turn, so one import cannot delay the other customers. Rowan pays with 60 extra seconds, and its receipts are as safe as anyone’s. Alert when the oldest waiting ticket outside the largest account is more than 30 seconds old, because that means total capacity is short and fairness can no longer hide it."

**Limits to say aloud.** Fair order needs a queue that knows the account. If ordinary traffic alone passes 600 per second, no order helps, and you need admission limits or more workers.

</details>

## Quiz

1. 6,000 accounts each send four tickets per minute. What is the average rate during that peak minute?
   - A. 24,000 per second
   - B. 1,500 per second
   - C. 400 per second

2. After 30 seconds with no processing, a pool serves 300 per second for another 90 seconds. Arrivals stay at 400 per second. How many tickets are waiting if the queue started empty?
   - A. 9,000
   - B. 12,000
   - C. 21,000

3. A required replica is offline. When can intake promise the agreed durability?
   - A. After the required durable writes succeed
   - B. After a local commit while the required copy is still pending
   - C. After queuing a replication request without waiting for its result

<details>
<summary>Answers and explanations</summary>

1. **C** — Multiply by four and divide by 60 to convert a minute to seconds.
2. **C** — The pause adds 400 × 30 = 12,000. The remaining 90 seconds add (400 − 300) × 90 = 9,000.
3. **A** — Wait or return a retryable failure if the storage policy cannot be met. A processing queue alone cannot establish that promise.

</details>

## Interview

**Minutes 38-40.** The sponsor proposes immediate asynchronous replication, which means replying as soon as the local copy is stored and copying to the other region afterward. Score one point for each item.

- Name the acknowledged-loss risk.
- Defend tenant isolation on retries.
- Explain the 200-per-second net drain.
- Define an alert on oldest queued age.

Speak for two minutes, then stop the timer and open the answers.

<details>
<summary>After the timer · A sample closing, with commentary</summary>

> "Replying before the copy lands would make every save faster, and I understand why that is attractive. The price is a short window in which a customer holds a receipt for a ticket that exists in one region only. If we lose that region in the window, the ticket is gone and the receipt is not. That is last spring’s incident again. If you want the speed, I would ask you to sign off on how many seconds of tickets you accept losing, and I would change the words on the receipt.
>
> Whichever you choose, a retry works the same way. We take the account from the session and look up account plus key, so a retry returns that customer’s own receipt and can never return somebody else’s.
>
> On pace, a two-minute worker failure leaves 21,000 tickets waiting. Two pools finish 600 a second and 400 of that goes to new tickets. The 200 left over clears the queue in 105 seconds.
>
> I would page someone when the oldest waiting ticket is older than two minutes. Our modelled failure peaks under one minute, and your limit is five, so two minutes means something worse is happening and there is still time to act."

| Point | Where it appears | Why it earns the point |
| --- | --- | --- |
| Name the acknowledged-loss risk | "The ticket is gone and the receipt is not." | States the loss from the customer’s side and links it to the incident the sponsor described. |
| Defend tenant isolation on retries | "Look up account plus key." | Names the mechanism and says where the account comes from. |
| Explain the 200-per-second net drain | "400 of that goes to new tickets." | Shows the subtraction. The number alone could be memorized. |
| Define an alert on oldest queued age | "Older than two minutes." | Gives a threshold and explains it from both sides. |

The answer also offers the sponsor a real choice. Refusing the proposal flatly would score the same points and lose the customer.

</details>

<details>
<summary>After the timer · A weak closing, and what is missing</summary>

> "Asynchronous replication is industry standard and the lag is only milliseconds, so the risk is basically zero. We’d have monitoring in place, and if the queue gets long we can add more workers. Retries are handled by the client."

| What was said | What is missing |
| --- | --- |
| "Basically zero" | What happens to receipts sent in those milliseconds when a region is lost. The sponsor’s rule was no silent loss, which allows none. |
| "Monitoring in place" | A signal, a threshold and a person who acts. |
| "Add more workers" | How long recovery takes with the workers you have. |
| "Handled by the client" | What the server does with a repeated key, and how it keeps two accounts apart. |

</details>

<details>
<summary>After the timer · Self-scoring guide for the whole drill</summary>

Give yourself 0, 1 or 2 for each row. Use your drawing and, if you recorded it, your narration.

| Behavior | 0 points | 1 point | 2 points |
| --- | --- | --- | --- |
| Questions first | Drew at once | Asked about some of these: bursts, delay target, residency, failures to survive | Asked about all four before drawing |
| Capacity | No rate per second | 400 per second, with one comparison or none | 400 against 600 and against 300, with units |
| Receipt boundary | No moment marked | Marked, with the failure it survives left vague | Marked on the drawing, with the failure named |
| Account scope | "Behind a login" | Scoped some boxes, such as the database only | Scoped keys, messages and cache from the session, and kept customer text out of traces |
| Failure arithmetic | No number, or neither is right | 21,000 or 105, not both | Both, by two phases and headroom |
| Changed constraint | Kept sending receipts | Stopped receipts, kept the 21,000 | Stopped receipts, kept stable keys and dropped the old estimate |

**Read your total out of 12.**

- **10 to 12.** Do the Advanced exercise, then repeat the drill with a different service and a partner who chooses what fails.
- **7 to 9.** Repeat it tomorrow with 9,000 accounts. Before you draw, decide whether two pools are enough.
- **6 or fewer.** Reread [How it works](#how-it-works), redo the permit office on paper from memory, then run the drill again.

Write down your lowest row. Make it the first thing you do next time.

</details>

## Handoff

The incident lead should publish intake and processing status separately. Test failover and reconcile accepted request IDs before reopening writes.

Here is that handoff as a note you could send.

> "During a worker outage, tickets are still accepted and safe, and processing is late. During a storage outage we refuse new tickets and say so. We do not yet know how long a real switch between regions takes, because the 21,000 and the 105 seconds are estimates at steady rates. Please have the incident lead run one practice failover this month and compare the list of accepted request IDs with the stored tickets before reopening writes."

| Part | Where it appears |
| --- | --- |
| Outcome | Accepted tickets are safe, and the two outages look different to customers |
| Limitation | The numbers are estimates and failover is untested |
| Next action | A practice failover with a comparison of request IDs |
| Owner | The incident lead |

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**The receipt line is a setting you can look up.** Real databases let you choose what must happen before they report success. In PostgreSQL the setting is `synchronous_commit`.

| Setting, with a synchronous standby configured | What the writer waits for | Which part of the field case it matches |
| --- | --- | --- |
| `local` | Its own disk only | A receipt sent at 40 ms, which a lost region can break |
| `on`, the default | The standby has also stored the change durably | The receipt at 100 ms |
| `remote_apply` | The standby has also applied it, so reads there can see it | A receipt held back until 300 ms |

If no synchronous standby is named, the manual says that `on` protects only the local copy. A customer who tells you "we have replication" has not yet told you which row they are in. Ask to see the setting.

**Queues have two moods.** An article in the Amazon Builders' Library describes queue systems as having two modes. With no backlog, everything is quick. Once arrivals pass capacity, delay grows and the system can take a long time to climb out. The article recommends measuring the age of messages, and says fairness matters when many customers share a queue, so that one customer’s load does not hurt another.

**Managed queues now offer fairness.** Status checked on 25 December 2026.

| Amazon SQS feature | What the documentation says |
| --- | --- |
| Fair queues | Reduce the effect of a noisy tenant on the time other tenants' messages spend in a shared queue. You label each message with a group |
| `ApproximateAgeOfOldestMessage` | A metric for the age of the oldest unprocessed message |
| `ApproximateAgeOfOldestMessageInQuietGroups` | The same age, leaving out the noisy groups |

The last metric is the alert from the Advanced exercise, ready made. A queue label is there for fairness. It does not check permission. The OWASP multi-tenant guidance says a shared queue is not a tenant boundary by itself, and that the consumer should set up the tenant context again and authorize the work.

**What changes on a real project.**

| In this drill | On a real project |
| --- | --- |
| Steady rates | Rates that change by the minute. Measure before you size |
| Pools stop and return cleanly | Workers slow down, and slow workers cause retries that add load |
| One required copy, reachable or not | A copy that is reachable and very slow. You need a time limit and a rule for what happens at it |
| Residency assumed | The customer’s legal or compliance team decides where data may live, in writing |

**Team habits that prevent surprises.**

- Keep the estimate beside the diagram, with its date. Rework it when an account ten times the usual size signs up.
- Rehearse the outage you drew. Stop a worker pool on purpose in a test environment and time the recovery.
- Publish intake and processing as two lines on the status page.

### A real case

Interview questions are usually private. Amazon is one employer that publishes preparation advice, including for the system design part of its Software Development Engineer III interviews. This is a snapshot of that [interview preparation page](https://atoz.amazon/en-us/jobs/hiring-process/interview-prep/software-development-engineer-iii) as opened on 25 December 2026. The page shows no publication date. The role is a senior software one and is not a forward deployed role.

The page tells candidates to expect at least one system design question. It lists six objectives: practicality, accuracy, efficiency, reliability, optimization and scalability. Its advice begins with questions. Treat the interviewer as a customer, clear up vague requirements and write down your assumptions. Most of the advice sits in sections you have to expand. It suggests splitting the system into five to seven large blocks, then going into detail on one part, such as a data model or an API contract. It asks you to think about growth of two and ten times. It wants operations covered as well: business and technical metrics, bottlenecks, failure points, redundancy and logs you can debug from. When several designs would work, it says to compare them, choose one and justify it. It also says to tell the interviewer if you are pulled into a topic you do not know and to propose one you do.

Set that beside this drill. The first six minutes are the questions. The diagram under [How it works](#how-it-works) has seven boxes. The worker outage and the replica outage are failure points, and oldest queued age is an operational metric. The sponsor’s shortcut asks you to compare two designs and defend one. What the page does not say is how design answers are scored, and this lesson’s scoring guide is our own. Even one employer varies the format. For the design part of the earlier phone screening, the same page says there is no whiteboard exercise, and candidates rate possible actions in made-up situations. Other employers will differ again, so ask your recruiter what yours will involve.

### Project task

Build the receipt line you drew, then try to break it. Allow 60 to 90 minutes. You need only Python and its built-in SQLite.

A fictional equipment rental firm, Wrenfold Hire, takes fault reports from 900 customer sites. At peak each site sends two reports a minute, and the firm’s workers finish 50 a second. Two database files stand in for two regions.

1. **Build the basic version.** Write `accept(account, key, subject)`. It saves a report and an outbox row to file A in one transaction, then the same two rows to file B, and only then returns a receipt. The outbox row also records when it was written and whether it has been sent. Give both tables a primary key on account and key. Add an option that raises an error at one of three points: before the first save, between the two saves, and after both but before the return.
   **Check.** For each of the three points, one failed call followed by one retry gives a receipt and leaves exactly one copy of that report in each file. Two accounts that use the same key get different receipts. The same key with a different subject returns a conflict and changes nothing.
2. **Extend it.** Add a switch that makes file B unavailable. While it is off, `accept` must refuse and must not return a receipt. Send five new reports during the outage, switch B on and retry all five with the same keys.
   **Check.** Five refusals, then five receipts. Every receipt ever returned has a report in both files, and a script proves it by comparing the lists. File A may hold reports with no receipt during the outage. Explain in a comment why that is safe.
3. **Harden it.** Add a relay that sends unsent outbox rows, but only rows whose copy is also in file B. Add a worker that handles each account and key once. Stop the relay between sending a row and marking it as sent, then restart it. Print the age of the oldest row the relay may send, and a warning when it passes a limit such as 30 seconds. Pass the current time in as a number, so that you can test ages without waiting. Finish with a one-page design: the drawing with the receipt line, the arithmetic for a 40-second worker stop at peak, and what a customer sees in each outage.
   **Check.** After the restart the worker has handled every report exactly once, although at least one message was sent twice. A row 20 seconds old prints its age with no warning, the same row at 40 seconds prints the warning, and after the relay catches up there is no age to print. A report that was refused and never retried raises no warning. The page says 30 arrive each second, 1,200 are waiting after the stop and 60 seconds clear them. A friend can point to the receipt line and name one failure it survives and one it does not.

The age needs care. If you measure every unsent row in file A, one client that gave up during the outage keeps the warning on forever, and people learn to ignore it. Count those rows separately.

The one-page design is the kind of evidence you need for [CAP-03](../CAP-03/README.md), and the drill itself is practice for the [mock interview](../../PLAN.md#mock-interview).

### Keep learning

- [Avoiding insurmountable queue backlogs](https://builder.aws.com/content/3EuRcgkTP1MI0c7zM8W6HL3WIqA/avoiding-insurmountable-queue-backlogs), Amazon Builders' Library, 2019. Read the parts on the two modes and on many tenants sharing a queue. The best next step after this drill. Suits an Intermediate or Advanced reader.
- [Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/), Amazon Builders' Library. How a request identifier works in a large API, including the same identifier with different content. Suits an Intermediate reader.
- [PostgreSQL, `synchronous_commit`](https://www.postgresql.org/docs/current/runtime-config-wal.html#GUC-SYNCHRONOUS-COMMIT). One long paragraph and a table that define each receipt line exactly. Suits an Advanced reader.
- [The System Design Primer](https://github.com/donnemartin/system-design-primer). A free collection of topics and practice designs. Amazon’s preparation page links to its index. Pick one design a week and add your own outage. Suits a Basic or Intermediate reader.
- [Amazon SQS fair queues](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-fair-queues.html). Short, with pictures of a noisy tenant that match the Advanced exercise. Suits an Intermediate reader.

## Sources

- [OWASP multi-tenant guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md#tenant-aware-asynchronous-work) follows verified tenant context across components, and says a shared queue is not a tenant boundary by itself.
- [PostgreSQL high availability](https://github.com/postgres/postgres/blob/REL_18_7/doc/src/sgml/high-availability.sgml#L49-L61) describes failover and the data-loss window with asynchronous replication.
- [PostgreSQL, Write Ahead Log settings](https://www.postgresql.org/docs/current/runtime-config-wal.html#GUC-SYNCHRONOUS-COMMIT) defines `local`, `on` and `remote_apply`, and says what they mean when no synchronous standby is named.
- [Amazon, interview preparation for Software Development Engineer III](https://atoz.amazon/en-us/jobs/hiring-process/interview-prep/software-development-engineer-iii) gives the advice summarized under A real case. Opened 25 December 2026. The page shows no date.
- [Amazon Builders' Library, Avoiding insurmountable queue backlogs](https://builder.aws.com/content/3EuRcgkTP1MI0c7zM8W6HL3WIqA/avoiding-insurmountable-queue-backlogs), 5 December 2019, describes the two modes of a queue, message age and fairness.
- [Amazon SQS fair queues](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-fair-queues.html) and [CloudWatch metrics for Amazon SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-available-cloudwatch-metrics.html) support the feature table. Opened 25 December 2026.

---

[← Learning and debugging live](../IVW-03/README.md) · [Interview practice](../../topics/IVW.md) · [Applied AI design →](../IVW-05/README.md)
