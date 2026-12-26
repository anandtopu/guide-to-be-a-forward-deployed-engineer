# SYS-08 · Retry storms and overload recovery

[Home](../../README.md) / [Systems design](../../topics/SYS.md) / Lesson 8 of 8

**55 minutes** · Advanced · Python 3.10+ · Builds on [SYS-06](../SYS-06/README.md), [INT-02](../INT-02/README.md)

**Goal.** Calculate how retries multiply through layers, then show why a retry budget lets an overloaded service recover.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

The arithmetic needs only multiplication and subtraction, so you can follow on paper. To run the simulations you need Python 3.10 or later and nothing else. Names, companies and numbers are fictional, apart from the public case and links under [Go deeper](#go-deeper).

**You should be able to**

- Work out how fast a queue grows or shrinks from what arrives and what gets finished. See [How it works in SYS-06](../SYS-06/README.md#how-it-works).
- Explain why a job sets a limit on its own retries. See [How it works in INT-02](../INT-02/README.md#how-it-works).
- Read a Python loop that uses lists and dictionaries. [ENG-02](../ENG-02/README.md) covers what you need.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Retry storm.** Extra traffic created by callers who repeat failed requests. New in this lesson.
- **Overload trigger.** The event that starts an overload, such as a short pause in a database. New in this lesson.
- **Sustaining effect.** A loop that keeps an overload going after its trigger has gone. New in this lesson.
- **Goodput.** Work finished in time to help someone. A busy server can have none. New in this lesson.
- **Metastable failure.** An outage that continues by itself after its cause has been repaired. New in this lesson.
- **Retry budget.** A limit you set in advance on how much retrying may happen. Taught in [INT-02](../INT-02/README.md).
- **Load shedding.** Refusing or postponing some new work on purpose, so that the rest still finishes on time. Taught in [SYS-06](../SYS-06/README.md).
- **Timeout.** The longest time a caller will wait for an answer. Taught in [ENG-07](../ENG-07/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. A service finishes 100 requests per second. It has 600 waiting and receives 80 new ones per second. How long until nothing is waiting?</summary>

30 seconds. The queue shrinks by 100 − 80 = 20 per second, and 600 / 20 = 30. If you divided 600 by 100, you forgot that new work keeps arriving. Reread [How it works in SYS-06](../SYS-06/README.md#how-it-works). This lesson asks what happens when the arrivals grow because the queue is long.

</details>

<details>
<summary>2. A provider answers "too many requests" and your job tries again at once, without limit. Who is harmed?</summary>

Both sides. The provider gets more load while it is already struggling, and your job may stay blocked for longer. INT-02 gave one job a budget for its retries. Here thousands of callers retry together. If that was new, reread the [key idea in INT-02](../INT-02/README.md#key-idea).

</details>

**Pick your path.** New to overload: read in order. Know why retries need limits: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A pharmacy phone line goes dead for ten minutes. When it returns, everyone who failed to get through calls again, and some call three times. The line stays busy for hours. The repeat calls now cause the outage.

A **retry storm** is extra traffic created by callers repeating failed requests. The event that starts an overload is its **trigger**. A loop that keeps the overload going after the trigger has gone is a **sustaining effect**. To end that kind of outage you have to break the loop as well as fix the trigger.

Put the two side by side for the pharmacy.

| | Trigger | Sustaining effect |
| --- | --- | --- |
| At the pharmacy | The dead line | Repeat calls that keep the line busy |
| How long it lasts | Ten minutes | Until something breaks the loop |
| What ends it | The phone company repairs the line | Fewer repeat calls, or calls that end sooner |

An outage that continues after its cause has been repaired is called a **metastable failure**. The name comes from physics. Think of a ball resting in a dip on a hillside. A small push does nothing. A bigger push sends it over the edge, and removing your hand does not bring it back.

Customers find this kind of outage hard to believe. The status page says the database was repaired at 10:01, and at 10:20 nothing works. You help by saying what is keeping the service down now, and what you are doing about that.

## Scenario

A school district takes lunch orders through a mobile app. The app calls an ordering API, which calls a menu service, which reads a database. At 10:00 the database pauses for ten seconds during a planned failover. By 10:01 the database is healthy, yet almost no orders succeed. The kitchen needs its counts by 10:30.

The on-call engineer wants to add servers. First find out what the existing servers are busy doing.

Rosalind runs the kitchens. She says, "I was told it was fixed twenty minutes ago. Do I cook for 400 or for 4,000?" You succeed when orders are answered in time again, the service stays that way without anyone watching, and Rosalind has a count she can trust.

### How it works

#### Step 1. Count the attempts

**Retries multiply.** Suppose the app, the API and the menu service each make up to three attempts. If the database fails every call, one tap can produce 3 × 3 × 3 = 27 database attempts. Let one layer own the retries and the same tap produces three.

| Layers that retry | Attempts at the database for one tap |
| --- | ---: |
| App only | 3 |
| App and API | 3 × 3 = 9 |
| App, API and menu service | 3 × 3 × 3 = 27 |

An attempt includes the first try. "Three attempts" means one try and two retries.

#### Step 2. See which work is wasted

**Slow answers become useless.** The app stops waiting after a **timeout**. The server does not know that, so it still processes the old request. Work that finishes in time to help someone is called **goodput**. A server can be fully busy with a goodput of zero.

```mermaid
sequenceDiagram
    participant P as App
    participant Q as Queue
    participant S as Server
    P->>Q: Order, first attempt
    P->>P: Give up after 3 ticks
    P->>Q: Same order, second attempt
    Q->>S: First attempt, now too old
    S-->>P: Answer nobody waits for
    Q->>S: Second attempt, also too old
```

The diagram shows one order. The app sends it, gives up after three ticks and sends the same order again. The server takes the first attempt from the queue when it is already too old, and its answer reaches nobody. The second attempt has been aging behind it, so it will be too late as well.

Notice what the server may have done in that useless time. It may have saved the order. The app shows an error, and the parent orders again.

#### Step 3. Follow the loop

```mermaid
stateDiagram-v2
    [*] --> Healthy
    Healthy --> Overloaded: Trigger
    Overloaded --> Overloaded: Timeouts cause retries
    Overloaded --> Draining: Retries limited or work dropped
    Draining --> Healthy: Queue is short again
```

A trigger moves the service from Healthy to Overloaded. Overloaded has an arrow back to itself. That is the sustaining effect. Limiting retries or dropping stale work leads out to Draining, and a short queue leads back to Healthy.

Now put numbers on it. The service can process 100 requests per tick, where a tick is one step of the simulated clock. Eighty new orders arrive in each.

| Situation | Requests per tick | Compared with 100 |
| --- | ---: | --- |
| Every order works the first time | 80 | 20 to spare |
| Every order fails and is sent three times | 80 × 3 = 240 | 140 too many |

Both rows describe the same service with the same customers. Once it is in the second row, the queue grows, answers come later, and every order keeps failing. Nothing inside the loop ends it.

#### Step 4. Find the load at which it can escape by itself

If every order is sent three times, how many new orders can the service carry? 100 / 3 is about 33 per tick. This is its **hidden capacity**. Below it, the service climbs out of any stop, because even full retries fit. Between 33 and 100 it looks healthy and depends on luck. At 80 the lunch service was exposed every morning, and nobody had noticed.

#### Step 5. Choose what each control is for

Two controls act on retries, and they do different jobs.

- A **retry budget** limits how many retries may be sent, such as one for every ten new requests. It reduces total load.
- **Jitter** adds a random delay to each retry. If 900 phones all retry five seconds after a failure, 900 requests arrive in one second. Spread at random over 30 seconds, about 30 arrive each second. It flattens a spike and leaves the total unchanged.

A third control works on the server. It can **drop stale work**, which means discarding a request whose caller has already given up, before spending effort on it.

#### Step 6. Count a budget in tokens

A budget is often kept as a number of **tokens**. New orders add tokens. Each retry costs one. No token, no retry. In this lesson ten new orders earn one token, so 80 orders earn 8 per tick, and at most 80 tokens can be saved up.

Suppose all 80 tokens are saved up and every order starts to fail, so 80 callers want to retry in each tick.

| Tick | Tokens before retries | Retries wanted | Retries sent | Tokens left |
| --- | ---: | ---: | ---: | ---: |
| First | 80 | 80 | 80 | 0 |
| Second | 8 | 80 | 8 | 0 |
| Third | 8 | 80 | 8 | 0 |

A few scattered failures always find a token. In a real outage the retries fall to 8 per tick, and the total is 88. The orders that get no token fail at once, with a clear message.

#### Step 7. Make repeats harmless, and measure the right thing

A repeated order also needs the same order key each time, so a retry cannot create a second lunch. Step 2 showed why. The first attempt may have been saved although the app saw an error.

Then put two lines on one chart: requests received, and orders answered in time. When the first is high and the second is near zero, you are looking at a storm.

## Worked example

This is a simulation of one service, with invented rates. Time moves in ticks. Eighty new orders arrive per tick and the service can process 100, oldest first. A caller gives up after three ticks and may try three times in total. The trigger is a full stop from tick 20 through tick 29.

Before you read on, predict two things. Without any control, how many orders are answered in time at tick 60? With a budget, does the service recover the moment the stop ends?

1. **Before the trigger**, 80 orders arrive, 80 are answered and nothing waits.
2. **After the trigger without a budget**, every order times out and is sent three times. That makes 80 × 3 = 240 requests per tick against a capacity of 100. The queue grows, so each answer arrives too late, which causes the next retry. At tick 199 no order has succeeded since the stop, and 25,480 requests are waiting.
3. **With jitter alone**, goodput also stays at zero, because the total load is still far above capacity.
4. **With a budget**, retries are limited to one per ten new orders. Unused allowance can build up to 80. At a steady rate the service receives 80 + 8 = 88 requests per tick and processes 100. The queue shrinks by 12 per tick. From tick 91 onward, every tick answers at least 80 orders in time.

Here is the queue at the end of every tenth tick.

| Tick | 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 | 100 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Waiting, no control | 0 | 80 | 1,820 | 3,220 | 4,620 | 6,020 | 7,420 | 8,820 | 10,220 | 11,620 |
| Waiting, budget and jitter | 0 | 80 | 916 | 796 | 676 | 556 | 436 | 316 | 196 | 41 |

```mermaid
xychart-beta
    title "Requests waiting at the end of the tick"
    x-axis "Tick" [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
    y-axis "Waiting" 0 --> 12000
    line "No control" [0, 80, 1820, 3220, 4620, 6020, 7420, 8820, 10220, 11620]
    line "Budget and jitter" [0, 80, 916, 796, 676, 556, 436, 316, 196, 41]
```

The chart draws both rows of the table. The upper line has no control. It climbs by 140 per tick from tick 30, although the stop is over. The lower line has the budget and jitter. It peaks near 900 and sinks slowly toward zero.

Recovery takes about 60 ticks after the stop ends. About 900 requests are waiting by then, and the queue shrinks by only 12 per tick. Requests are taken oldest first, so in that time the service processes about 5,900 requests that nobody is waiting for. The second practice exercise removes that delay.

These results depend on the rates. Six different random seeds all recovered at tick 91. Capacity matters more. Lower it from 100 to 90 and even the budgeted run is still down at tick 199, since 88 requests per tick leave almost nothing spare to clear the queue. A stop of only two ticks recovers without any budget.

These pieces of Python are worth knowing before you open the program.

- `deque` is a list that is quick to change at both ends. `popleft()` takes the oldest item.
- `retry.setdefault(when, []).append(...)` adds to the list stored under `when`, and creates an empty list there first if needed.
- `sent.pop(t - 3, [])` removes and returns the list stored under that tick, or an empty list when there is none.
- `rng.randrange(6) if jitter else 0` is a random whole number from 0 to 5 with jitter, and 0 without it.
- `again[:tokens]` is the first `tokens` items of the list. The retries after them are never sent.
- `[1] * 80 + again` makes a list of 80 ones, for first attempts, followed by the attempt numbers of the retries.
- `order["ok"]` is `True` or `False`. Adding it to a number counts `True` as 1.
- Each order is one dictionary that sits in both `sent` and `queue`. When the server marks it `ok`, the caller’s side sees the mark three ticks later.
- `min(good[91:])` is the lowest goodput from tick 91 to the end.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SYS-08`.

<!-- run-example -->
```python
from collections import deque
from random import Random

def run(budget, jitter):
    rng, tokens, queue, good = Random(7), 0, deque(), []
    sent, retry = {}, {}                       # both keyed by tick
    for t in range(200):
        for order in sent.pop(t - 3, []):      # caller gives up after 3 ticks
            if not order["ok"] and order["tries"] < 3:
                when = t + (rng.randrange(6) if jitter else 0)
                retry.setdefault(when, []).append(order["tries"] + 1)
        again = retry.pop(t, [])
        if budget:
            tokens = min(80, tokens + 8)       # one retry per 10 new orders
            again = again[:tokens]
            tokens -= len(again)
        sent[t] = [{"at": t, "tries": n, "ok": False} for n in [1] * 80 + again]
        queue.extend(sent[t])
        good.append(0)
        for _ in range(0 if 20 <= t < 30 else 100):
            if queue:
                order = queue.popleft()        # oldest first
                order["ok"] = t - order["at"] < 3
                good[t] += order["ok"]
    return good, len(queue)

print("budget jitter | answered at tick 19, 60, 199 | waiting")
for budget, jitter in [(False, False), (False, True), (True, True)]:
    good, waiting = run(budget, jitter)
    print(budget, jitter, "|", good[19], good[60], good[199], "|", waiting)
    assert good[19] == 80                      # healthy before the trigger
    if budget:
        assert good[90] < 80 and min(good[91:]) >= 80 and waiting == 0
    else:
        assert sum(good[30:]) == 0             # trigger gone, still down
```

```text
budget jitter | answered at tick 19, 60, 199 | waiting
False False | 80 0 0 | 25480
False True | 80 0 0 | 24870
True True | 80 0 80 | 0
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Waiting, because the trigger is fixed | The loop keeps the service down | Break the loop by limiting retries or dropping stale work |
| Letting every layer retry | Attempts multiply, 27 for one tap here | Choose one layer, and let the others pass the failure on |
| Trusting jitter to cut the load | The spike is flatter and the total is the same | Add a budget |
| Watching how busy the servers are | A storm looks like healthy, heavy use | Watch orders answered in time beside requests received |
| Letting all traffic back at once | The overload returns | Raise the limit in steps, and check goodput before each step |

## Field case

### Restarting the gateway brings the overload back

A water utility has 12,000 meters that hold a connection to one gateway. The gateway can accept 200 logins per second. A meter waits ten seconds for its login, then starts again. These figures are fictional.

After a restart, all 12,000 meters connect in the same second. In ten seconds the gateway accepts at most 2,000. The other 10,000 give up and send a new login. The gateway is still holding their old ones, so it spends its next seconds on meters that have stopped waiting. An operator sees no progress and restarts it again, which disconnects the 2,000 that succeeded.

Give the meters a random delay over 120 seconds. That averages 12,000 / 120 = 100 logins per second, half of what the gateway can accept. The gateway should also discard any login older than ten seconds before doing work on it. If the meters cannot be updated today, limit admission at the network edge and raise the limit in steps.

**A priority appears.** Among the 12,000 are 300 pressure sensors that must reconnect within ten seconds of a restart. Can the random delay still work?

<details>
<summary>Give the urgent group its own window</summary>

Yes, with two windows. Spread the 300 sensors over five seconds, which is 60 logins per second. Spread the other 11,700 over 120 seconds, which is about 98 per second. Together they average about 158 against a limit of 200. Random delays bunch up, so reserve some logins for sensors at the gateway as well. Check it with a planned restart, and measure when the last sensor reconnects.

</details>

## Practice

### 1. Basic · Count the attempts behind one click

A web page makes up to four attempts. The service behind it makes up to two attempts for each one it receives. The database fails every time. How many database attempts can one click cause? What if only the web page retries?

<details>
<summary>Check your reasoning</summary>

4 × 2 = 8. If only the page retries, there are four. Attempts include the first try, so “three retries” means four attempts. Ask which one a configuration setting counts.

</details>

### 2. Intermediate · Drop work nobody is waiting for

Allow 8 minutes. Work in the `demo.py` you saved from the worked example.

1. In a scratch copy, find `good.append(0)`. Below it, at the same indentation, add `while queue and t - queue[0]["at"] >= 3: queue.popleft()`.
2. Predict what happens at tick 30 with no budget. Then replace everything from `if budget:` to the end of the file with one line, `assert min(good[30:]) >= 80 and waiting == 0`. Keep it inside the loop, below `assert good[19] == 80`. Run the program. The new line checks all three runs.
3. The model discards stale requests at no cost. Explain why you would keep the retry budget in a real service.

<details>
<summary>Check your work</summary>

All three runs now answer at least 80 orders per tick from tick 30, and nothing is left waiting at the end. The server spends its slots on callers who are still listening, so retries stop being created.

Real services pay something to receive, inspect and reject a request. With 240 arrivals per tick, that cost alone could use up the capacity. The budget keeps the traffic from arriving. If your output is unchanged, check that the new line runs before the loop that takes orders.

</details>

### 3. Advanced · Recover when the app cannot be changed

Allow 60 to 75 minutes. Use plain Python. This task combines the lesson with the queue limits from [SYS-06](../SYS-06/README.md#how-it-works).

The district cannot update the app for a week. Every phone will keep sending each order up to three times, with no budget and no jitter. You control only the server. Refusing a request is cheaper than processing one, and it still costs something. The API owner asks, "Which setting do I turn on tonight, and how sure are you?"

1. Write a simulation with the same rates: 80 new orders per tick, capacity 100, a stop from tick 20 through 29, callers who give up after three ticks. Run it for 400 ticks. Old phones treat a refusal like silence, so they still retry three ticks later. Within a tick, let the new orders arrive before the retries.
2. Add a `cost` for each request that is refused or thrown away, as a share of the work of processing one. A cost of 0.3 means that ten refusals use up three requests' worth of capacity.
3. Add three controls that can be switched on: drop requests whose caller has given up, refuse arrivals when the queue has reached a limit, and serve the newest request first.
4. Print the tick at which each control recovers, for costs of 0, 0.1, 0.3 and 0.5. Recovered means that every later tick answers at least the new orders. Try queue limits of 300 and 100.
5. With a cost of 0.3, find the highest number of new orders per tick at which the service recovers without help. Do it for no control and for dropping late requests together with a limit of 100.
6. Now shuffle the arrivals inside each tick, then put the retries first. Check whether your recommendation still holds.

These pieces of Python help, beside the ones above.

| Code | What it means |
| --- | --- |
| `queue.append(x)`, `queue.popleft()` and `queue.pop()` | Add at the back, take the oldest from the front, take the newest from the back |
| `def run(new=80, limit=None, cost=0.3):` | A function whose inputs have ready-made values. `run(cost=0.1)` changes one and keeps the rest |
| `run(cost=cost, **options)` | Hand over every named value in the dictionary `options` as well |
| `continue` | Skip the rest of this round of the loop and start the next |
| `min(good[t:]) >= new` | True when every tick from `t` to the end answers at least `new` orders |
| `f"{tick:>7}"` | Text with the value pushed to the right in seven columns |

Hand in the program, the table and a recommendation in three sentences that says when it would fail.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. It has no randomness. If your new orders arrive before the retries, your numbers should be close to these.

```python
from collections import deque

CAPACITY, PATIENCE, TRIES = 100, 3, 3


def run(new=80, drop_late=False, limit=None, newest_first=False, cost=0.3):
    """Old clients send each order up to three times. Return orders answered in time per tick."""
    queue, sent, good = deque(), {}, []
    for t in range(400):
        again = [tries + 1 for _, tries, ok in sent.pop(t - PATIENCE, [])
                 if not ok and tries < TRIES]
        work = 0 if 20 <= t < 30 else CAPACITY       # the trigger is a ten-tick stop
        sent[t] = [[t, tries, False] for tries in [1] * new + again]
        for request in sent[t]:
            if limit is not None and len(queue) >= limit:
                work -= cost                         # refusing is cheap, and still work
            else:
                queue.append(request)
        good.append(0)
        while queue and work >= 1:
            request = queue.pop() if newest_first else queue.popleft()
            late = t - request[0] >= PATIENCE
            if late and drop_late:
                work -= cost
                continue
            work -= 1
            if not late:
                request[2] = True
                good[t] += 1
    return good


def recovered(good, new=80):
    """First tick after the stop from which every tick answers at least the new orders."""
    for t in range(30, len(good)):
        if min(good[t:]) >= new:
            return t
    return "never"


CONTROLS = {
    "no control": {}, "drop late": {"drop_late": True},
    "limit 300": {"limit": 300}, "limit 100": {"limit": 100},
    "drop late, limit 100": {"drop_late": True, "limit": 100},
    "newest first": {"newest_first": True},
}
print("recovered at tick, by cost of refusing one request")
print(f"{'':22}{'0.0':>7}{'0.1':>7}{'0.3':>7}{'0.5':>7}")
for name, options in CONTROLS.items():
    ticks = [recovered(run(cost=cost, **options)) for cost in (0.0, 0.1, 0.3, 0.5)]
    print(f"{name:22}" + "".join(f"{tick:>7}" for tick in ticks))

for name, options in [("no control", {}), ("drop late, limit 100", CONTROLS["drop late, limit 100"])]:
    safe = [new for new in range(1, 101) if recovered(run(new=new, **options), new) != "never"]
    print(f"{name}: recovers by itself at up to {max(safe)} new orders per tick")
    assert safe == list(range(1, max(safe) + 1))
```

```text
recovered at tick, by cost of refusing one request
                          0.0    0.1    0.3    0.5
no control              never  never  never  never
drop late                  30     32     51  never
limit 300                  33     41  never  never
limit 100                  31     32     41  never
drop late, limit 100       31     31     37  never
newest first               30     30     30     30
no control: recovers by itself at up to 32 new orders per tick
drop late, limit 100: recovers by itself at up to 99 new orders per tick
```

Read the table from left to right.

- **When refusing is free, every control works.** That is the comfortable result, and no real server behaves like it.
- **The queue limit from SYS-06 has no margin.** Three ticks of patience times 100 per tick gives 300. At a cost of 0.3, refusals eat part of the capacity, so 300 waiting requests take longer than three ticks and every answer is late. A limit of 100 leaves room.
- **At a cost of 0.5 the refusals fill the server.** 240 arrivals would cost 120, more than the whole capacity. The traffic has to be stopped earlier, at the network edge, or never sent.
- **Newest first always recovers here.** It answers people who are still waiting and never looks at old work. In exchange, old requests stay in the queue until someone trims it, and the callers who have waited longest are served last.
- **The safe load triples.** Without control the service escapes by itself up to 32 new orders per tick, close to the hidden capacity of 100 / 3. At 33 it escapes too, but 400 ticks are not enough to see it, because 33 × 3 = 99 leaves one spare request per tick. With both controls it manages 99.
- **The order of arrival matters.** Real arrivals are mixed. Shuffled inside each tick, both controls together still recover at a cost of 0.3, at about tick 50 instead of 37. With the retries first, they recover at a cost of 0.1 and never at 0.2 or above, because the repeats take the room in the queue and new orders are refused.

A sound recommendation: "Tonight, drop orders older than three ticks and cap the queue at 100. In our model this recovers by itself when refusing costs up to about a third of processing and arrivals are mixed. We will measure that cost tomorrow. If it is nearer a half, or if the repeats crowd out new orders, we need a limit at the network edge."

If your version recovers with no control at all, check that a late answer does not count as success, and that callers retry after it.

A reviewer would ask about orders that were processed late. The kitchen may hold orders that the app reported as failed, so order keys must be in place before any of this is switched on.

</details>

## Quiz

1. An app, an API and a storage service each make up to two attempts. The disk behind them fails every call. What is the largest number of disk attempts from one user action?
   - A. 4
   - B. 6
   - C. 8

2. A service handles 500 requests per second. After a short fault it receives 400 new requests and 350 retries per second, and it stays overloaded. The team adds jitter to the retries and changes nothing else. What is the likely result?
   - A. The service recovers, since the retries no longer arrive together
   - B. The service stays overloaded, since the average load is still 750
   - C. The service recovers, since jitter cancels some of the retries

3. The fault that started an outage was repaired ten minutes ago. Servers are fully busy and almost every caller times out. What should the team do first?
   - A. Limit retries and drop requests whose callers have given up
   - B. Raise the number of attempts so that more callers get through
   - C. Lengthen the queue so that fewer requests are refused

<details>
<summary>Answers and explanations</summary>

1. **C** — Attempts multiply through the three layers, giving 2 × 2 × 2 = 8. Adding them gives six, which is too low.
2. **B** — Jitter spreads requests over time. The total of 750 per second still exceeds 500.
3. **A** — The repeated and stale work is sustaining the overload. More attempts add load, and a longer queue makes answers later.

</details>

## Interview

In three minutes, explain why a service can stay down after its database recovers. Halfway through, add that the client app cannot be updated for a week. Score one point each for separating the trigger from the sustaining effect, multiplying attempts correctly, choosing a server-side control for the week, and naming the measurement that proves recovery.

## Handoff

Tell the district that orders placed during the outage may need to be sent again, and give the kitchen a confirmed count. The API owner sets one retrying layer and a budget. On-call watches orders answered in time beside total requests, since a busy server can still have a goodput of zero.

A note to Rosalind could say: "Ordering works again. We hold confirmed orders for 2,310 lunches, each counted once. Some families saw an error between 10:00 and 10:12, so please keep ordering open until 10:40."

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

**The idea has a name and a research trail.** Nathan Bronson and colleagues described metastable failures in a [short paper in 2021](https://sigops.org/s/conferences/hotos/2021/papers/hotos21-s11-bronson.pdf). They argue that the sustaining loop deserves to be called the root cause more than the trigger does, because many different triggers lead into the same loop. A [follow-up study in 2022](https://www.usenix.org/conference/osdi22/presentation/huang-lexiang) examined public incident reports and found 22 such failures at 11 organizations.

**Each layer has a job in a real service.**

| Where | Control | Example |
| --- | --- | --- |
| Caller | Retry in one layer only, with a budget and jitter | Google’s guidance keeps a client’s retries below 10% of its requests |
| Reply | Say whether a retry makes sense | An answer that means "overloaded, do not retry" |
| Server | Drop expired work, limit the queue | Requests carry a deadline, and the server checks it first |
| Operator | Admit a small share of traffic, then raise it | A switch at the network edge, tested before you need it |

**You rarely write the budget yourself.** These tools have one built in, and it may be off by default.

- [gRPC](https://grpc.io/docs/guides/retry/) can throttle retries. Each failure takes a token and each success returns part of one. Retries pause while the count is at or below half.
- [Envoy](https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/circuit_breaking), a proxy that many companies place between services, offers a retry budget, which its [settings reference](https://www.envoyproxy.io/docs/envoy/latest/api-v3/config/cluster/v3/circuit_breaker.proto) defines as a percentage of the requests that are active or waiting.
- [AWS SDKs](https://docs.aws.amazon.com/sdkref/latest/guide/feature-retry-behavior.html) keep a retry quota that successful calls refill.

**Waiting longer between retries helps less than people hope.** Marc Brooker, an engineer at AWS, [explains why](https://brooker.co.za/blog/2022/08/11/backoff.html). Backoff postpones work. That helps in a short spike. If new callers keep arriving, the postponed work comes back on top of theirs. In the long run only sending less helps.

**Other loops have the same shape.** Retries are the common case. A cache that is empty after a restart sends every read to the database. The database slows down, reads time out, and the cache never fills. The real case below shows that one.

**Where this lesson’s version breaks.** The model gives one shared budget to all callers. Real phones each keep their own, and a phone that places one order a day has nothing saved up. A budget in each app limits little, so put one in the API that calls the menu service, where thousands of requests pass through one program. And a budget turns some failures that a retry would have fixed into errors. Agree on that price with the customer beforehand.

### A real case

On the morning of 22 February 2022 many people could not connect to Slack. The company published [a detailed account](https://slack.engineering/slacks-incident-on-2-22-22/).

The trigger was routine. Slack was upgrading a software agent across its servers in steps, and the cache servers run it too. Each restart took a cache server out of service briefly, and an automatic system replaced it with an empty one. This happened as traffic reached its peak for the day.

With fewer answers in the cache, more reads went to the database. One frequent query, about group messages, had to ask every part of the database. The database became overloaded and queries timed out. The cache could be refilled only by successful queries, so it could not recover. Slack’s engineers stopped the upgrade, and that did not help. The loop no longer needed its trigger.

Slack’s apps already waited longer after each failure and added jitter. The retries still added load.

The engineers limited how many clients could start up. Their first increase of that limit was too large and the load climbed again, so they continued in smaller steps. They also changed the expensive query to fetch only what was missing from the cache, and to read from database copies. Later they moved it to a table organized so that it no longer had to ask every part.

Take three things from it. Removing the trigger may change nothing. Good client behavior is not enough by itself. And the way back is a series of small steps, each checked before the next.

### Project task

Build a service that has a retry storm on your own computer, then make it recover. It takes 90 to 120 minutes and needs only Python’s `asyncio`, which [ENG-07](../ENG-07/README.md) introduces. The scenario is fictional.

Penrose Planetarium sells timed tickets. When a popular show opens, the ticket service sometimes pauses for two seconds and then stays down until someone restarts it. The box office manager says, "Restarting works, but by then the queue outside is out of the door."

This program runs on the real clock, so plan for a computer that is late.

- **Count from the clock.** A sleep always lasts a little longer than you ask. On one Windows PC, a loop with `asyncio.sleep(1 / 60)` sent about 32 orders per second. Each time a loop wakes, work out how many orders or batches should have happened by now, as in `due = int(elapsed * 60)`, and catch up to that number.
- **Do not catch up on the planned pause.** The batches missed in those two seconds are lost, as in a real stop.
- **Know when a run does not count.** Print the longest gap between two wake-ups of the service outside the planned pause. If it is 0.2 seconds or more, your computer added a pause of its own, and that alone can start a storm. Ignore that run and start again.

| Code | What it means |
| --- | --- |
| `asyncio.create_task(order(n))` | Start `order(n)` now, beside everything else. Give each order a task, and keep the tasks in a set so that Python does not discard them |
| `answer = asyncio.get_running_loop().create_future()` | An empty box for one answer, called a future. Put it in the queue with the request |
| `answer.set_result(True)` | The service fills the box. Check `if not answer.done()` first, because a caller that gave up has closed it |
| `await asyncio.wait_for(answer, 0.3)` | Wait for the box at most 0.3 seconds. After that it raises `asyncio.TimeoutError` |
| `time.perf_counter()` | A stopwatch reading in seconds. Subtract the reading from the start to get `elapsed` |
| `answered = Counter()` and `answered[int(elapsed)] += 1` | Count events for each second. Load it with `from collections import Counter` |

1. **Reproduce the storm.** Write one program with a service task and a caller task. The service takes 5 requests from a queue every 50 milliseconds, which is 100 per second. Sixty new orders arrive per second. A caller gives up after 0.3 seconds, sends again at once and makes three attempts in all. Pause the service for 2 seconds at second 3, and run for 17 seconds in all. Print, for every second, the new orders, the retries and the orders answered in time.
   *Acceptance check:* in seconds 1 and 2, the orders answered are within 10 of the new orders sent. From the end of the pause to the end of the run, none are answered. With a pause of 0.15 seconds, every second from second 5 onward is within 10 again.
2. **Extend it with safe retries.** Add a budget of one retry per ten new orders with at most 20 saved up, and a random delay of up to half a second before each retry. Give each order a key and record it once, however often it is processed.
   *Acceptance check:* from the seventh second after the pause to the end of the run, the orders answered each second are at most 10 below the new orders sent. The number of repeated requests processed is above zero, and no order is recorded twice.
3. **Harden the server.** Switch the budget off, as if old apps were still in use. Discard expired requests before processing them. Then write an alert that fires when, for three seconds in a row, requests received are at least 1.3 times normal and orders answered in time are below half of normal.
   *Acceptance check:* without the budget, the orders answered are at most 10 below the new orders sent in every second from the third after the pause. The alert fires in the run from step 1 and stays silent for the pause of 0.15 seconds. Run each version three times. All three must pass, leaving out runs that do not count.

This prepares you for [CAP-03](../CAP-03/README.md), where a live service must stay honest while its parts fail.

### Keep learning

- [Addressing cascading failures](https://sre.google/sre-book/addressing-cascading-failures/), a free chapter of Google’s SRE book. Start with the section on retries. Suits an Intermediate reader.
- [Timeouts, retries and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) from the Amazon Builders' Library. Practical advice from teams that run large services. Suits an Intermediate reader.
- [Fixing retries with token buckets and circuit breakers](https://brooker.co.za/blog/2022/02/28/retries.html) by Marc Brooker. Compares strategies with small simulations like the one here. Suits an Advanced reader.
- [Avoiding insurmountable queue backlogs](https://builder.aws.com/content/3EuRcgkTP1MI0c7zM8W6HL3WIqA/avoiding-insurmountable-queue-backlogs), also from the Builders' Library. What to do with old work after an outage. Suits an Advanced reader.
- [Metastable Failures in Distributed Systems](https://sigops.org/s/conferences/hotos/2021/papers/hotos21-s11-bronson.pdf). A readable research paper with several worked loops. Suits an Advanced reader.

## Sources

- [Metastable Failures in Distributed Systems](https://sigops.org/s/conferences/hotos/2021/papers/hotos21-s11-bronson.pdf) by Bronson and others (HotOS 2021) defines the trigger, the sustaining effect, hidden capacity and an overload that remains after the trigger is removed. [Metastable Failures in the Wild](https://www.usenix.org/conference/osdi22/presentation/huang-lexiang) (OSDI 2022) is the source for the 22 failures.
- [Google SRE on cascading failures](https://sre.google/sre-book/addressing-cascading-failures/) works through attempts multiplying across layers and recommends randomized backoff and a retry budget. It also describes letting traffic back in small steps.
- [Google SRE on handling overload](https://sre.google/sre-book/handling-overload/) describes a per-client budget that keeps retries below 10% of requests, and an error that tells callers not to retry.
- [gRPC retry design](https://github.com/grpc/proposal/blob/master/A6-client-retries.md#throttling-retry-attempts-and-hedged-rpcs) shows a client that pauses retries when failures outpace successes. The lunch and meter figures are simulated.
- [Envoy circuit breaking](https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/circuit_breaking), its [settings reference](https://www.envoyproxy.io/docs/envoy/latest/api-v3/config/cluster/v3/circuit_breaker.proto) and [AWS SDK retry behavior](https://docs.aws.amazon.com/sdkref/latest/guide/feature-retry-behavior.html) document their retry budgets. [What is backoff for?](https://brooker.co.za/blog/2022/08/11/backoff.html) explains the limits of backoff.
- [Slack’s Incident on 2-22-22](https://slack.engineering/slacks-incident-on-2-22-22/) is the source for the real case.

---

[← Tenancy models and noisy neighbors](../SYS-07/README.md) · [Systems design](../../topics/SYS.md) · [Choose another topic →](../../README.md#learn-by-topic)
