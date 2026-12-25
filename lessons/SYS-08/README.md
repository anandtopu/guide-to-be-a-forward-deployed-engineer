# SYS-08 · Retry storms and overload recovery

[Home](../../README.md) / [Systems design](../../topics/SYS.md) / Lesson 8 of 8

**30 minutes** · Intermediate · Python 3.10+ · Builds on [SYS-06](../SYS-06/README.md), [INT-02](../INT-02/README.md)

**Goal.** Calculate how retries multiply through layers, then show why a retry budget lets an overloaded service recover.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A pharmacy phone line goes dead for ten minutes. When it returns, everyone who failed to get through calls again, and some call three times. The line stays busy for hours. The repeat calls now cause the outage.

A **retry storm** is extra traffic created by callers repeating failed requests. The event that starts an overload is its **trigger**. A loop that keeps the overload going after the trigger has gone is a **sustaining effect**. To end that kind of outage you have to break the loop as well as fix the trigger.

## Scenario

A school district takes lunch orders through a mobile app. The app calls an ordering API, which calls a menu service, which reads a database. At 10:00 the database pauses for ten seconds during a planned failover. By 10:01 the database is healthy, yet almost no orders succeed. The kitchen needs its counts by 10:30.

The on-call engineer wants to add servers. First find out what the existing servers are busy doing.

### How it works

**Retries multiply.** Suppose the app, the API and the menu service each make up to three attempts. If the database fails every call, one tap can produce 3 × 3 × 3 = 27 database attempts. Let one layer own the retries and the same tap produces three.

**Slow answers become useless.** The app stops waiting after a **timeout**. The server does not know that, so it still processes the old request. Work that finishes in time to help someone is called **goodput**. A server can be fully busy with a goodput of zero.

```mermaid
stateDiagram-v2
    [*] --> Healthy
    Healthy --> Overloaded: Trigger
    Overloaded --> Overloaded: Timeouts cause retries
    Overloaded --> Draining: Retries limited or work dropped
    Draining --> Healthy: Queue is short again
```

Overloaded has an arrow back to itself. That is the sustaining effect. Limiting retries or dropping stale work leads out.

Two controls act on retries, and they do different jobs.

- A **retry budget** limits how many retries may be sent, such as one for every ten new requests. It reduces total load.
- **Jitter** adds a random delay to each retry. If 900 phones all retry five seconds after a failure, 900 requests arrive in one second. Spread at random over 30 seconds, about 30 arrive each second. It flattens a spike and leaves the total unchanged.

A repeated order also needs the same order key each time, so a retry cannot create a second lunch.

## Worked example

This is a simulation of one service, with invented rates. Time moves in ticks. Eighty new orders arrive per tick and the service can process 100, oldest first. A caller gives up after three ticks and may try three times in total. The trigger is a full stop from tick 20 through tick 29.

1. **Before the trigger**, 80 orders arrive, 80 are answered and nothing waits.
2. **After the trigger without a budget**, every order times out and is sent three times. That makes 80 × 3 = 240 requests per tick against a capacity of 100. The queue grows, so each answer arrives too late, which causes the next retry. At tick 199 no order has succeeded since the stop, and 25,480 requests are waiting.
3. **With jitter alone**, goodput also stays at zero, because the total load is still far above capacity.
4. **With a budget**, retries are limited to one per ten new orders. Unused allowance can build up to 80. At a steady rate the service receives 80 + 8 = 88 requests per tick and processes 100. The queue shrinks by 12 per tick. From tick 91 onward, every tick answers at least 80 orders in time.

Recovery takes about 60 ticks after the stop ends, because the service works through about 1,000 stale requests first. The second practice exercise removes that delay.

These results depend on the rates. Six different random seeds all recovered at tick 91. Capacity matters more. Lower it from 100 to 90 and even the budgeted run is still down at tick 199, since 88 requests per tick leave almost nothing spare to clear the queue. A stop of only two ticks recovers without any budget.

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

### 1. Quick check

A web page makes up to four attempts. The service behind it makes up to two attempts for each one it receives. The database fails every time. How many database attempts can one click cause? What if only the web page retries?

<details>
<summary>Check your reasoning</summary>

4 × 2 = 8. If only the page retries, there are four. Attempts include the first try, so “three retries” means four attempts. Ask which one a configuration setting counts.

</details>

### 2. Drop work nobody is waiting for in eight minutes

1. In a scratch copy, find `good.append(0)`. Below it, at the same indentation, add `while queue and t - queue[0]["at"] >= 3: queue.popleft()`.
2. Predict what happens at tick 30 with no budget. Remove the `else` line and its assertion, change the assertion for the budget case to `min(good[30:]) >= 80`, and run it.
3. The model discards stale requests at no cost. Explain why you would keep the retry budget in a real service.

<details>
<summary>Check your work</summary>

All three runs now answer at least 80 orders per tick from tick 30, and nothing is left waiting at the end. The server spends its slots on callers who are still listening, so retries stop being created.

Real services pay something to receive, inspect and reject a request. With 240 arrivals per tick, that cost alone could use up the capacity. The budget keeps the traffic from arriving. If your output is unchanged, check that the new line runs before the loop that takes orders.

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

**Handoff.** Tell the district that orders placed during the outage may need to be sent again, and give the kitchen a confirmed count. The API owner sets one retrying layer and a budget. On-call watches orders answered in time beside total requests, since a busy server can still have a goodput of zero.

## Sources

- [Metastable Failures in Distributed Systems](https://sigops.org/s/conferences/hotos/2021/papers/hotos21-s11-bronson.pdf) by Bronson and others (HotOS 2021) defines the trigger, the sustaining effect and an overload that remains after the trigger is removed.
- [Google SRE on cascading failures](https://sre.google/sre-book/addressing-cascading-failures/) works through attempts multiplying across layers and recommends randomized backoff and a retry budget.
- [Google SRE on handling overload](https://sre.google/sre-book/handling-overload/) describes a per-client budget that keeps retries below 10% of requests.
- [gRPC retry design](https://github.com/grpc/proposal/blob/master/A6-client-retries.md#throttling-retry-attempts-and-hedged-rpcs) shows a client that pauses retries when failures outpace successes. The lunch and meter figures are simulated.

---

[← Tenancy models and noisy neighbors](../SYS-07/README.md) · [Systems design](../../topics/SYS.md) · [Choose another topic →](../../README.md#learn-by-topic)
