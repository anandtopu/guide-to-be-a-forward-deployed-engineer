# SYS-07 · Tenancy models and noisy neighbors

[Home](../../README.md) / [Systems design](../../topics/SYS.md) / Lesson 7 of 8

**50 minutes** · Advanced · Python 3.10+ · Builds on [SYS-05](../SYS-05/README.md), [SYS-06](../SYS-06/README.md)

**Goal.** Choose a shared, pooled or dedicated tenancy model and enforce a fair share so one account cannot starve another.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Draw which customers share a server, and add up the load on each shared server instead of on the whole system. [SYS-05](../SYS-05/README.md#how-it-works) teaches this.
- Work out how long a backlog takes to clear, and explain why reserving capacity protects urgent work. [SYS-06](../SYS-06/README.md#key-idea) teaches the first and its [field case](../SYS-06/README.md#field-case) the second.
- Explain why two accounts can each have a ticket 42, and what tells them apart. [DAT-01](../DAT-01/README.md#key-idea) teaches this.
- Read a short Python program that uses a loop and a dictionary. [ENG-02](../ENG-02/README.md) covers the Python you need.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Tenant.** One customer organization inside a product that many customers share. In this lesson, each clinic group is a tenant. Taught in [SEC-03](../SEC-03/README.md).
- **Noisy neighbor.** A tenant whose load slows the other tenants down. New in this lesson.
- **Tenancy model.** The decision about which parts of a system tenants share and which parts each tenant has to itself. New in this lesson.
- **Blast radius.** The set of tenants that one problem can reach. New in this lesson.
- **Fair queuing.** A rule that gives each tenant with work waiting an equal turn, and gives unused turns to whoever is waiting. New in this lesson.
- **Quota.** A fixed amount that one tenant may use in a period, such as 100 requests a minute. New in this lesson.
- **Worker-second.** One worker kept busy for one second. Ten workers supply ten worker-seconds every second. New in this lesson.
- **Shard.** A part of the data that lives on its own server. Taught in [SYS-05](../SYS-05/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. A queue holds 600 images and the workers finish 10 a second. Nothing else arrives. How long until the last image is done?</summary>

60 seconds, because 600 ÷ 10 = 60. An image that joins the back of that line waits the full minute. This is the drain time from the [key idea in SYS-06](../SYS-06/README.md#key-idea). The scenario in this lesson starts from exactly that minute.

</details>

<details>
<summary>2. Alder and Birch send their changes to the same writer. Alder doubles its traffic and the writer falls behind. Birch’s traffic has not changed. Does Birch wait longer?</summary>

Yes. Both customers' changes stand in the same line, so Birch waits behind Alder’s extra work. Spare capacity on another writer does not help, because that writer does not serve them. If this surprises you, reread the [worked example in SYS-05](../SYS-05/README.md#worked-example). A noisy neighbor is the same effect seen from Birch’s side.

</details>

**Pick your path.** New to this subject: read in order. Know what a tenant and a noisy neighbor are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A laundromat has ten machines. One customer arrives with sixty bags and fills every machine for the morning. The next customer has a single bag and waits behind all sixty. The machines are working perfectly. The sharing rule is the problem.

A **tenant** is one customer organization on a system that serves several. A **noisy neighbor** is a tenant whose load slows the others down. You can move tenants apart, which costs money, or keep them together and control how they take turns.

Those two choices are really three levers, and most designs use more than one.

| Lever | In the laundromat | In software | What it costs |
| --- | --- | --- | --- |
| Separate the tenants | Open a second laundromat for the big customer | Give a tenant, or a group of tenants, its own workers | Money. Idle machines in one place cannot be lent to the other |
| Make them take turns | One bag each in rotation while anyone else is waiting | Fair queuing | The heavy user finishes slightly later |
| Cap each one | Nobody may hold more than five machines | A quota | Machines can sit idle while someone still has bags to wash |

The first lever is the **tenancy model**. The second and third are sharing rules. A customer who has just had a slow morning usually asks for the first lever. Your job is to find out whether a sharing rule would keep the promise for a fraction of the price.

A customer cares in two ways. Sharing is why the service is affordable, because quiet tenants lend their idle capacity to busy ones. Sharing is also why one tenant’s bad day can become everyone’s. The design decides how far a bad day can spread.

## Scenario

A software firm processes X-rays for four veterinary clinic groups. On Monday at 09:00 Oak uploads 600 old images from its archive. One second later Fern uploads five images for a dog already on the operating table. Fern’s vet waits a full minute. Every dashboard shows healthy workers.

Fern’s manager asks for “our own servers”. The firm needs to know what that buys, what it costs and whether a cheaper fix keeps the promise of results within ten seconds.

You succeed when you can put a monthly price beside each option, say how many clinics Oak can slow down under each, and show with numbers that Fern’s five images meet the ten-second promise.

### How it works

Vendors use these names differently, so define them by what is shared. In this lesson:

- **Shared** means every tenant uses the same workers.
- **Pooled** means tenants are split into groups, and each group has its own workers.
- **Dedicated** means one tenant has workers nobody else can use.

```mermaid
flowchart LR
    O[Oak archive] --> S[Shared workers]
    O --> P[Pool 1 workers]
    O --> D[Oak only workers]
    S --> A[Fern, Moss and Reed wait]
    P --> B[Fern waits]
    D --> C[Nobody else waits]
```

The diagram follows Oak’s archive through each model. Shared workers make all three other clinics wait. If Oak and Fern form pool 1, only Fern waits. With dedicated workers, nobody else does. The set of tenants one problem can reach is called the **blast radius**.

The choice can differ by layer. Workers can be shared while each tenant keeps a separate database.

The seven steps below turn that picture into a decision.

#### Step 1. Say what is shared

“Shared” and “dedicated” mean nothing until you name the part. List the layers of the system and mark each one.

| Layer | Shared by all tenants today? | What a noisy neighbor does here |
| --- | --- | --- |
| Upload service | Yes | Fills the connections, so others cannot upload |
| Queue of waiting images | Yes | Puts 600 images ahead of everyone else’s |
| Workers | Yes | Occupies every worker |
| Database | Yes | Becomes the hot partition from SYS-05 |
| Stored images | Separate folder per clinic | Nothing, because space is not shared |

A table like this is the first thing to ask for. It often shows that the complaint is about one layer. Here it is the queue and the workers.

#### Step 2. Measure the blast radius

For each model, count the tenants that one flooding tenant can slow.

| Model | Who shares workers with Oak | Clinics Oak can slow |
| --- | --- | ---: |
| Shared | Fern, Moss and Reed | 3 |
| Pooled, two clinics per pool | Fern | 1 |
| Dedicated | Nobody | 0 |

Pooling does not remove the problem. It makes it smaller, and it decides who the unlucky neighbor is. Quiz question 1 asks you to do this count for a different layout.

#### Step 3. Understand why separation costs money

Separation costs more for two reasons, and it helps to keep them apart.

The first is lost lending. Clinics are busy at different times. On shared workers, a quiet clinic’s idle workers serve a busy clinic. Once each clinic has its own workers, each one needs enough for its own busiest hour, and those workers sit idle the rest of the day.

The second is repeated overhead. Every separate copy of the system needs its own database, its own monitoring and its own upgrades. The worked example puts figures on both.

#### Step 4. Choose a sharing rule

If tenants stay together, something must decide whose image a free worker takes next.

| Rule | How it chooses | When one tenant floods | When the others are quiet |
| --- | --- | --- | --- |
| First come, first served | The image that arrived earliest | Everyone waits behind the flood | The busy tenant uses everything |
| Fixed cap | Each tenant gets at most a set share | Others are protected | Workers sit idle while the busy tenant waits |
| Fair queuing | The tenants with work waiting take turns | Others get their turn at once | The busy tenant uses everything |

First come, first served sounds fair because it is fair to requests. It is unfair to tenants, because the tenant with the most requests gets the most service. Fair queuing protects the others, as a cap does, and keeps every worker busy, as first come does. The worked example traces it.

Turns do not have to be equal. A tenant that pays for a larger plan can be given two turns for every one of the others. That is called a weight.

#### Step 5. Count the scarce thing

A rule is only as fair as what it counts. Taking turns by image works when every image costs the same. When one request takes 30 seconds and another takes a tenth of a second, equal turns by request hand almost all the capacity to the tenant with the slow requests.

So count what is actually running out. Here that is worker time, measured in worker-seconds. The field case shows a tenant that stays inside its request limit and still asks for twice what the whole system can supply.

#### Step 6. Keep the data apart as well

Fairness is about capacity. Tenancy has a second half, which is keeping each tenant’s data visible only to that tenant. On shared infrastructure that separation is your code’s job.

Every stored record, cache entry and queued job carries the tenant it belongs to, and every read filters on it. The tenant comes from the verified login on the server, never from a value the user’s device sends. [SYS-04](../SYS-04/README.md#how-it-works) showed what happens when a cache key leaves the tenant out. [SEC-03](../SEC-03/README.md) teaches the access rules in full.

> [!WARNING]
> Dedicated workers do not give dedicated data. A customer who asks for “our own servers” because of a privacy worry may need a separate database, and a customer with a speed complaint may need neither. Ask which worry it is before you price anything.

#### Step 7. Know when dedicated is the right answer

A sharing rule fixes most noisy neighbor complaints. Separate infrastructure is still the right choice in some cases.

- A contract or regulation requires it. The customer’s legal or compliance team decides what the wording covers.
- One tenant is so large that it would fill a pool by itself.
- A tenant needs settings, versions or maintenance times that differ from everyone else’s.
- The tenant is willing to pay the difference you calculated in step 3.

```mermaid
flowchart TD
    A[Customer asks for its own servers] --> B{Does a contract or law require separation?}
    B -->|Yes| C[Separate the layer it names]
    B -->|No| D{Does a fair share with a cap keep the promise?}
    D -->|Yes| E[Keep sharing and prove it with a test]
    D -->|No| F[Price a pool or dedicated workers]
```

The diagram is the order in which to ask. First check whether a contract or a law requires separation. If it does, separate the layer it names. If it does not, check whether a fair share with a cap keeps the promise. If so, keep sharing and prove it with a test. Only if it does not should you price a pool or dedicated workers.

## Worked example

Before you read the trace, predict two things. How much more does dedicated cost each month than shared? If the workers take one image from each clinic in turn, how many seconds later does Oak’s archive finish?

**First, price the models.** These figures are fictional. A worker costs $100 a month. Each separate deployment adds $300 for its database and monitoring. A clinic needs four workers at its peak and one when quiet. At most two clinics peak together, and the pools pair a morning clinic with an evening one.

| Model | Workers | Deployments | Monthly cost | Clinics Oak can slow |
| --- | ---: | ---: | ---: | ---: |
| Shared | 4 + 4 + 1 + 1 = 10 | 1 | $1,300 | 3 |
| Pooled | 2 × (4 + 1) = 10 | 2 | $1,600 | 1 |
| Dedicated | 4 × 4 = 16 | 4 | $2,800 | 0 |

Dedicated costs $1,500 more than shared. Three extra deployments account for $900. The other $600 pays for six workers, because quiet clinics can no longer lend theirs to busy ones.

Check one row yourself. Shared needs 10 workers, which is $1,000, and one deployment, which is $300, giving $1,300. The two parts of the $1,500 difference are the two reasons from step 3: repeated overhead and lost lending.

Fern asked only for its own servers, so price that too. Fern needs four workers. The other three clinics still share, with at most two at their peak, so they need 4 + 4 + 1 = 9. That is 13 workers and two deployments, or $1,300 + $600 = $1,900 a month. It costs $600 more than sharing, and Oak can still slow Moss and Reed.

**Then try a better sharing rule.** Keep the shared model and assume its workers finish ten X-rays per second in total.

1. With one first-come line, Oak’s 600 images take 60 seconds. Fern arrived at second 1 and finishes at second 61. It waited 60 seconds for five images.
2. Now give each clinic its own line and take one image from each line in turn. During Fern’s first second, the ten slots split five and five. Fern finishes at second 2.
3. Look at Oak. It finishes at second 61 instead of 60. When Fern’s line is empty, Oak uses all ten slots again.

This rule is called **fair queuing**. Each clinic gets an equal turn while others are waiting. A fixed cap would hold Oak to its limit even when workers are idle.

Here is the turn-taking run second by second. A slot is one image finished. Times are counted from Oak’s upload, so “finishes at second 2” means two seconds after 09:00.

| During second | Slots for Oak | Slots for Fern | Oak images left | Fern images left |
| ---: | ---: | ---: | ---: | ---: |
| 1st | 10 | Not arrived | 590 | |
| 2nd | 5 | 5 | 585 | 0 |
| 3rd | 10 | | 575 | |
| 60th | 10 | | 5 | |
| 61st | 5 | | 0 | |

Fern’s five images are done by the end of the 2nd second, one second after they arrived. Oak gave up five slots once, so it needs part of a 61st second. The price of protecting Fern was one second on a one-minute job.

```mermaid
sequenceDiagram
    participant O as Oak line
    participant W as Workers
    participant F as Fern line
    W->>O: Take one image
    W->>F: Take one image
    W->>O: Take one image
    W->>F: Take the last image
    Note over F: Line is empty
    W->>O: Take every slot
```

The workers alternate until Fern’s line is empty, then give every slot to Oak.

The Python example runs both rules. `lines` holds one waiting line per clinic, stored as the number of images left. Each second the workers take ten images. With `fair` switched on, a clinic that has just been served goes to the back of the rotation. With it off, the same clinic stays at the front until its line is empty.

A Python dictionary remembers the order in which its keys were added. The example uses that order as the rotation.

| Code | What it means |
| --- | --- |
| `clinic, jobs = arrivals[second]` | Split the pair stored under this second into two names |
| `next(iter(lines))` | The first key in the dictionary, which is the clinic at the front |
| `lines.pop(clinic) - 1` | Remove the clinic, take the number it had, and subtract the image just finished |
| `lines[clinic] = left` | Add the clinic again. A key that was removed and added goes to the end |
| `{clinic: left, **lines}` | A new dictionary with this clinic first and every other clinic after it |
| `break` | Leave the loop early, here because no images are waiting |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SYS-07`.

<!-- run-example -->
```python
SLOTS = 10                                 # X-rays finished per second
arrivals = {0: ("Oak", 600), 1: ("Fern", 5)}

def run(fair):
    lines, finished, second = {}, {}, 0    # one waiting line per clinic
    while lines or second <= max(arrivals):
        if second in arrivals:
            clinic, jobs = arrivals[second]
            lines[clinic] = jobs
        for _ in range(SLOTS):
            if not lines:
                break
            clinic = next(iter(lines))     # clinic at the front
            left = lines.pop(clinic) - 1
            if not left:
                finished[clinic] = second + 1
            elif fair:
                lines[clinic] = left       # rejoin at the back
            else:
                lines = {clinic: left, **lines}
        second += 1
    return finished

first_come, take_turns = run(fair=False), run(fair=True)
assert first_come["Fern"] - 1 > 10         # the ten-second promise breaks
assert take_turns["Fern"] - 1 <= 10
assert take_turns["Oak"] - first_come["Oak"] == 1
print("first come", first_come)
print("take turns", take_turns)
```

```text
first come {'Oak': 60, 'Fern': 61}
take turns {'Fern': 2, 'Oak': 61}
```

</details>

The three assertions are the customer’s question in code. First come breaks the ten-second promise, taking turns keeps it, and Oak pays exactly one second.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Buying dedicated servers to fix a sharing rule | The bill more than doubles and the cause is still there for every other tenant | Fix the rule first, then price separation for the tenants who still need it |
| Giving every tenant the same request limit | A tenant with slow requests stays inside its limit and uses all the capacity | Limit the scarce thing, such as worker time |
| Using a fixed cap where turns would do | Workers sit idle while a tenant waits behind its own cap | Let a tenant borrow what nobody else is using |
| Charting the average wait across tenants | One starving tenant disappears into a healthy average | Chart the wait for each tenant and alert on the worst |
| Taking the tenant from the request | A user who changes one value reads another tenant’s records | Take the tenant from the verified login on the server |

## Field case

### Twenty requests use more capacity than a hundred

A company hosts property records for three county offices. Five workers give it 300 worker-seconds each minute. Every office may send 100 requests per minute, which looks fair. These figures are simulated.

| Office | Requests in one minute | Work per request | Total work |
| --- | ---: | ---: | ---: |
| North | 20 exports | 30 s | 600 worker-seconds |
| South | 100 lookups | 0.1 s | 10 worker-seconds |
| East | 100 lookups | 0.1 s | 10 worker-seconds |

North stays far below its request limit and still asks for two minutes of the whole system. South’s lookups time out. Counting requests hides the cost of each one.

Budget the scarce thing instead. Give each office 100 worker-seconds per minute. North can then run three exports a minute, using 90 worker-seconds, and its 20 exports finish in the seventh minute. Let it borrow time the others leave idle to finish sooner. Also cap how many exports run at once. With borrowed time, five could start together and hold every worker for 30 seconds.

**A new contract term.** East’s agreement says its records must sit in a database no other customer uses. The sales lead proposes a complete dedicated copy of the system. What would you ask before agreeing?

<details>
<summary>Decide layer by layer</summary>

Ask what the term covers. East’s compliance team decides whether shared workers are acceptable, and whether the rule reaches backups, caches, logs and queues. If only the database must be separate, give East its own database and keep the workers shared. The time budget is still needed, because East’s lookups would still run beside North’s exports. To check the result, run North’s 20 exports in a test and confirm that East’s lookups meet their time limit.

</details>

## Practice

### 1. Basic · A smaller archive

Oak uploads 200 images at second 0 and Fern uploads five at second 1. The workers still finish ten per second in first-come order. When does Fern finish, and does it meet the ten-second promise?

<details>
<summary>Check your reasoning</summary>

Oak’s images take 20 seconds. Fern’s five finish by second 21, so Fern waited 20 seconds and the promise fails. A smaller archive shortens the wait without fixing the rule.

</details>

### 2. Intermediate · Add a third clinic

Allow seven minutes.

1. In a scratch copy, add `2: ("Moss", 5)` to `arrivals`. Predict when Moss finishes under each rule, then run it.
2. Suppose you replace turn-taking with a fixed cap of five slots per second for each clinic. Work out by hand when Oak would finish its 600 images.
3. Write one sentence telling Oak which rule you chose and what it costs them. Pass if it includes a number.

<details>
<summary>Check your work</summary>

First come, Moss finishes at second 61 along with Fern. Taking turns, it finishes at second 3, and Oak still finishes at 61. A fixed cap makes Oak wait until second 120 while half the workers sit idle for most of that time.

“Your archive upload may finish about a second later, and urgent images from any clinic no longer wait behind it.” If Moss is missing from your output, check that its arrival second is 2 and does not replace Fern’s entry.

</details>

### 3. Advanced · Budget worker time and cap long jobs

Allow 60 to 75 minutes. Use only the Python standard library and a clock that moves in ticks of a tenth of a second.

The property records company from the field case asks you to prove a sharing rule before it changes production. It has five workers. North submits 20 exports at tick 0, and each export holds one worker for 30 seconds. South and East each send 100 lookups during the first minute, one every 0.6 seconds, with East’s offset by 0.3 seconds. A lookup takes a tenth of a second. A lookup that waits more than 2 seconds for a worker has timed out. A job that has started is never interrupted.

Simulate four rules and print one row for each. That makes five rows, because rule 3 runs twice. Charge an office for the whole length of a job when the job starts. When two offices are level, take them in the order North, South, East.

1. **First come.** One line, in order of arrival.
2. **Fair time.** When a worker is free, it takes the next job of the office that has been given the least worker time so far.
3. **Fair time with a cap.** As rule 2, and no office may occupy more than a set number of workers at once. Run it with a cap of 3 and a cap of 4.
4. **Fixed budget.** Each office may start at most 100 worker-seconds of work in each minute. Unused budget is not lent to anyone.

For each rule report the worst lookup wait, the number of lookups that waited more than 2 seconds, and the time at which North’s last export finishes.

These pieces of Python help. [SYS-06](../SYS-06/README.md#practice) explains `deque`, `popleft`, `setdefault` and `pop` with a default in its Advanced exercise.

| Code | What it means |
| --- | --- |
| `min(ready, key=lambda o: used[o])` | The office in `ready` that has used the least worker time. A `lambda` is a small function written on one line |
| `{o: 0 for o in lines}` | Build a dictionary with a zero for each office |
| `sum(1 for _, who in busy if who == o)` | Count the running jobs that belong to office `o` |
| `next(o for o in order if o in ready)` | The first office in arrival order that has a job it may start |
| `any(lines.values())` | True while at least one line still holds a job |
| `[job for job in busy if job[0] > tick]` | Keep only the jobs that have not finished yet |

Hand in the program, its output and three sentences: which rule you recommend, what you would tell North, with a number, and what you would put on an alarm.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12.

```python
from collections import deque

TICK = 0.1                        # seconds per tick
WORKERS, EXPORT, LOOKUP = 5, 300, 1          # job lengths in ticks: 30 s and 0.1 s
TIMEOUT = 20                      # a lookup must start within 2 s
BUDGET = 1000                     # 100 worker-seconds per office per minute, in ticks


def arrivals():
    """tick -> list of (office, length). North's exports all arrive first."""
    due = {0: [("North", EXPORT)] * 20}
    for n in range(100):                      # one lookup every 0.6 s for a minute
        due.setdefault(n * 6, []).append(("South", LOOKUP))
        due.setdefault(n * 6 + 3, []).append(("East", LOOKUP))
    return due


def run(policy, cap=WORKERS):
    due, lines = arrivals(), {"North": deque(), "South": deque(), "East": deque()}
    order = deque()                           # arrival order, for first come
    busy = []                                 # (finish tick, office) for each running job
    used = {office: 0 for office in lines}    # worker ticks charged so far
    spent = {office: 0 for office in lines}   # worker ticks charged in this minute
    worst = slow = north_done = 0
    tick = 0
    while tick < 6000 and (due or any(lines.values()) or busy):
        if tick % 600 == 0:
            spent = {office: 0 for office in lines}
        for office, length in due.pop(tick, []):
            lines[office].append((tick, length))
            order.append(office)
        busy = [job for job in busy if job[0] > tick]
        while len(busy) < WORKERS:
            running = {o: sum(1 for _, who in busy if who == o) for o in lines}
            ready = [o for o in lines if lines[o] and running[o] < cap]
            if policy == "fixed budget":
                ready = [o for o in ready if spent[o] + lines[o][0][1] <= BUDGET]
            if not ready:
                break
            if policy == "first come":
                office = next(o for o in order if o in ready)
                order.remove(office)
            else:                             # the office that has used least goes next
                office = min(ready, key=lambda o: used[o])
            arrived, length = lines[office].popleft()
            used[office] += length
            spent[office] += length
            busy.append((tick + length, office))
            if length == LOOKUP:
                worst = max(worst, tick - arrived)
                slow += tick - arrived > TIMEOUT
            if office == "North" and not lines["North"]:
                north_done = tick + length
        tick += 1
    return worst * TICK, slow, north_done * TICK


print("policy            | worst lookup wait | lookups over 2 s | exports done at")
for label, policy, cap in [("first come", "first come", 5), ("fair time", "fair", 5),
                           ("fair time, cap 3", "fair", 3), ("fair time, cap 4", "fair", 4),
                           ("fixed budget", "fixed budget", 5)]:
    worst, slow, done = run(policy, cap)
    print(f"{label:17} | {worst:15.1f} s | {slow:16} | {done:.0f} s")
```

```text
policy            | worst lookup wait | lookups over 2 s | exports done at
first come        |           120.0 s |              200 | 120 s
fair time         |            29.7 s |              191 | 124 s
fair time, cap 3  |             0.0 s |                0 | 210 s
fair time, cap 4  |             0.0 s |                0 | 150 s
fixed budget      |             0.0 s |                0 | 390 s
```

A correct result has these features.

- **First come.** All 20 exports arrived first, so they run five at a time for 120 seconds. Every one of the 200 lookups waits more than 2 seconds, and the worst waits the full 120.
- **Fair time alone is not enough.** The worst lookup still waits 29.7 seconds and 191 time out. At tick 0 almost no lookups have arrived, so the rule correctly hands the free workers to North. Each export then holds its worker for 30 seconds, and a job that has started is not interrupted. Choosing fairly helps only when a worker comes free. If your figure here is near zero, your exports are being interrupted.
- **The cap fixes it.** With at most 3 workers per office, no lookup waits and the exports finish at 210 seconds. With a cap of 4 the lookups are still served at once, by the one remaining worker, and the exports finish at 150 seconds.
- **The fixed budget protects and wastes.** No lookup waits, and North finishes at 390 seconds, in the seventh minute, as the field case predicted. Workers sat idle for most of that time.

For the three sentences, a reviewer would accept fair time with a cap of 4 and a reason. North is told that its 20 exports finish in about two and a half minutes instead of two, and that lookups from the other offices no longer time out. The alarm goes on the worst lookup wait for each office, with the number of exports running beside it.

A reviewer would also press on the cap of 4. One worker supplies 60 worker-seconds a minute and the 200 lookups need 20, so there is room today. Say what happens if lookups triple, and what you would do when a second office starts exporting. Real systems also do not know a job’s length before running it, so they charge an estimate first and correct it afterwards.

</details>

## Quiz

1. Eight tenants are split into four pools of two. One tenant floods its pool’s workers. How many other tenants can it slow down?
   - A. One
   - B. Three
   - C. Seven

2. Two tenants have the same limit of 60 requests per minute. One sends reports that take 20 seconds each. The other sends lookups that take a tenth of a second. Which limit protects the lookups best?
   - A. A lower request limit applied equally to both tenants
   - B. A higher request limit for the tenant sending lookups
   - C. A limit on the worker time each tenant can use

3. A busy tenant and a quiet tenant share workers under fair queuing. The quiet tenant has nothing waiting. What should the busy tenant receive?
   - A. Half of the slots, with the rest kept free
   - B. All of the slots until the quiet tenant sends work
   - C. The slots it was given when the day started

<details>
<summary>Answers and explanations</summary>

1. **A** — The pool holds two tenants, so only its one other member shares the flooded workers.
2. **C** — Reports and lookups differ 200 times in cost. Counting requests treats them as equal, while worker time measures what is scarce.
3. **B** — Fair queuing divides capacity among tenants with work waiting. Holding slots empty describes a fixed cap.

</details>

## Interview

In three minutes, answer a customer who wants dedicated servers after one slow morning. Then add that they will pay at most 20% more. Score one point each for naming what is shared today, pricing the alternatives, proposing a fair share with a test, and saying which requirement would still justify dedicated infrastructure.

## Handoff

Give support a chart of wait time per clinic, since an average across clinics hides the one that is starving. The operations lead owns the ten-second alert. The account manager tells Fern that ten images per second is an assumption and gives a date for a test with its own images.

A good handoff gives an outcome, a limitation, a next action and an owner. Here is one for Fern’s manager.

> “On Monday your five images waited a minute because they stood behind another clinic’s archive of 600 on shared workers. We have changed the rule so that clinics take turns, and in our test your images finished within one second while the archive finished one second later. Your own servers would add about $600 a month and are not needed to keep the ten-second promise. That figure assumes ten images a second, which we have not yet measured with your images. The account manager will send you a test date this week, and the operations lead owns the alert on your wait time.”

## Go deeper

Optional. About 15 minutes to read. The project task adds 75 to 100 minutes.

### In the field

**The same idea has three sets of names.** Cloud providers publish guidance on tenancy, and each uses its own words. The mapping below was checked on 25 December 2026.

| Idea | This lesson | Azure Architecture Center | AWS SaaS Lens |
| --- | --- | --- | --- |
| Everything shared | Shared | Fully multitenant deployment | Pool model |
| Tenants mapped to one of several deployments | Pooled | Vertically partitioned deployment | No separate name |
| One tenant has its own | Dedicated | Automated single-tenant deployment | Silo model |
| Some layers shared, others per tenant | The choice differs by layer | Horizontally partitioned deployment | Bridge model |

Notice the trap. In the AWS vocabulary, “pool” means that tenants share the same resources, which this lesson calls shared. When a customer or a colleague says pooled, siloed or dedicated, ask which layer they mean and who else is on it.

**The tools already contain these rules.**

| Tool | What it gives you | Which idea it is |
| --- | --- | --- |
| [Kubernetes ResourceQuota](https://kubernetes.io/docs/concepts/policy/resource-quotas/) | Limits the total resources that one namespace may consume | A fixed cap per tenant |
| [Kubernetes API Priority and Fairness](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/cluster-administration/flow-control.md#seats-occupied-by-a-request), stable since v1.29 | Fair queuing between request sources, and a count of “seats” in which an expensive list request takes more than one | Fair queuing that counts cost, as in the field case |
| [PostgreSQL row security](https://www.postgresql.org/docs/19/ddl-rowsecurity.html) | Policies that decide which rows each user may read or change. With row security on and no policy, nothing is visible | Data separation from step 6, enforced by the database |

**Fairness needs limits and turns together.** Amazon’s article on fairness in multi-tenant systems describes quotas enforced for each tenant, so that an unplanned surge from one is rejected while the others keep predictable performance. Azure’s guidance on noisy neighbors recommends the same thing and adds that a tenant can be offered reserved capacity or a more isolated tier. The Advanced exercise shows why turns need a cap beside them.

**Team habits that prevent surprises.**

- Put the tenant on every log line, every metric and every queued job, so that “who is using the capacity right now?” has an answer.
- Chart wait and usage for each tenant, and alert on the worst one.
- Before a large customer joins, run a load test in which one tenant floods and measure what the others see.
- Write the plan each tenant bought into the configuration: its weight, its cap and its tier.

**Where this lesson’s version breaks.** The simulation knows how long each job takes before it starts. Real systems guess and correct. Per-tenant lines are cheap for four clinics and costly for a hundred thousand tenants, so large systems hash tenants into a smaller number of queues. Fairness at the workers does nothing if every tenant then waits for the same database, which is the hot partition from [SYS-05](../SYS-05/README.md). And one tenant can contain many users who also need fair turns among themselves.

### A real case

Amazon Route 53 hosts the DNS records of customer domains. The engineer Colm MacCárthaigh described one of its core designs in the Amazon Builders' Library article [Workload isolation using shuffle-sharding](https://builder.aws.com/content/3F06NpJ8YeoIGP8VHTw4n81pFn8/workload-isolation-using-shuffle-sharding), published in December 2019.

The problem was a noisy neighbor of the worst kind. The article says DNS providers face attacks that flood a targeted domain with requests every day. If all customers share all servers, a flood aimed at one domain can take the service down for everyone.

The article builds the answer in steps. Take eight workers. With no separation, the blast radius of a flood is every customer. Split the workers into four shards of two, and the flood reaches the quarter of customers on the same shard. This is the pooled model.

Shuffle sharding then gives each customer its own combination of two workers. Eight workers allow 28 different pairs. If the pair serving one customer is overwhelmed, any other customer loses at most one of its two workers and carries on with the other, as long as its clients try again elsewhere. The article puts the scope of impact at one twenty-eighth of customers, seven times better than plain shards with the same eight workers.

Route 53 applies this at scale. The article says capacity is arranged into 2,048 virtual name servers and every customer domain is assigned four of them. That allows about 730 billion combinations, enough to give each domain a unique set and to ensure that no two domains share more than two servers.

Take three things from it. The blast radius is a number you can design, and it does not require a server per tenant. The saving comes from overlapping tenants cleverly instead of separating them completely. And the design depends on clients that retry against another worker, which is safe only when retries are kept under control. [SYS-08](../SYS-08/README.md) covers that.

### Project task

Build a small multi-tenant job runner, let one tenant flood it, then contain the damage. Allow 75 to 100 minutes. You need Python and its built-in `sqlite3` module. A simulated clock is fine.

A fictional bureau, Quillon Payroll, produces payslips for six small firms on six shared workers. Its director tells you, “On the last Friday of the month one firm sends its whole payroll at nine, and the other five call us to ask why theirs are stuck. One of them has asked for a private system.”

1. **Build the basic version.** Simulate six workers that each finish one payslip in 0.2 seconds. One firm submits 600 payslips at second 0. The other five submit 5 each at second 1. Serve them first come, first served, and print the worst wait for each firm.
   **Check.** The five small firms wait about 19 seconds, because the large payroll needs 20 seconds on six workers. Your output names the firm with the worst wait.
2. **Extend it.** Give each firm its own line and serve the firm that has used the least worker time. Then add a second kind of job, a year-end report that holds a worker for 20 seconds, and let the large firm submit six of them at second 0, ahead of its payslips. Add a cap on how many workers one firm may hold.
   **Check.** With turns, the small firms' payslips finish within a second or two of arriving. With six reports and no cap, they wait about 19 seconds again. A cap brings that down, and your output shows the wait for each cap from 5 to 2. The largest cap that keeps the small firms under two seconds is 3, because 25 payslips need at least three free workers.
3. **Harden it.** Assign each firm two of the six workers so that no two firms have the same pair, and let a firm’s jobs run only on its pair. Mark one firm’s jobs as faulty so that they stall both of its workers, and count how many other firms still have a working worker. Compare with three fixed pools of two firms each. Then store payslips in SQLite with a `firm` column, write `payslips_for(session, request)` that takes the firm from the session. If the request names a different firm, refuse it.
   **Check.** With distinct pairs, every other firm still has at least one worker. With fixed pools, the faulty firm’s partner has none. A test sends a forged request that names another firm and gets a refusal and none of that firm’s rows. A normal request still returns the caller’s own payslips. Your notes contain one sentence of the form “one faulty firm can stop N of the other five”, once for each layout: 0 with distinct pairs and 1 with fixed pools.

Keep the forged-request test. Proving that one account’s request cannot reach another account’s data is part of the portfolio project [CAP-02](../CAP-02/README.md).

### Keep learning

- [Silo, pool and bridge models](https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/silo-pool-and-bridge-models.html) in the AWS SaaS Lens. One page that defines the three words you will hear most. Suits a Basic reader.
- [Tenancy models for a multitenant solution](https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/considerations/tenancy-models) in the Azure Architecture Center. Read the benefits and risks listed under each deployment model. Suits a Basic or Intermediate reader.
- [Fairness in multi-tenant systems](https://builder.aws.com/content/3Eupj3d2bo4fEvlzYbICMZNhQ3B/fairness-in-multi-tenant-systems) by David Yanacek in the Amazon Builders' Library. Read it for how quotas are chosen, shown to customers and changed safely. Suits an Intermediate reader.
- [Multi-tenancy](https://kubernetes.io/docs/concepts/security/multi-tenancy/) in the Kubernetes documentation. It separates sharing between teams from sharing between customers and lists the isolation tools for each. Suits an Intermediate reader.
- [Row security policies](https://www.postgresql.org/docs/19/ddl-rowsecurity.html) in the PostgreSQL manual. A feature to try on a local database, with worked SQL examples. Suits an Intermediate reader.
- [API Priority and Fairness](https://kubernetes.io/docs/concepts/cluster-administration/flow-control/) in the Kubernetes documentation. A production design that combines priority levels, fair queuing, shuffle sharding and cost counted in seats. Suits an Advanced reader.

## Sources

- [Azure Architecture Center on tenancy models](https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/considerations/tenancy-models) describes the range from fully isolated to fully shared, the low cost efficiency of single-tenant deployments, and mixing shared and separate components.
- [Azure on the noisy neighbor problem](https://learn.microsoft.com/en-us/azure/architecture/antipatterns/noisy-neighbor/noisy-neighbor) recommends quotas and throttling that stop one tenant from reducing the capacity available to others.
- [Kubernetes API priority and fairness](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/cluster-administration/flow-control.md#seats-occupied-by-a-request) uses fair queuing to stop one flow starving another, and counts an expensive list request as more than one unit. The clinic and county figures are teaching assumptions.
- [Amazon Builders' Library, Workload isolation using shuffle-sharding](https://builder.aws.com/content/3F06NpJ8YeoIGP8VHTw4n81pFn8/workload-isolation-using-shuffle-sharding), 5 December 2019, gives the eight-worker example, the 28 pairs, the 2,048 virtual name servers and the 730 billion combinations.
- [AWS SaaS Lens, Silo, pool and bridge models](https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/silo-pool-and-bridge-models.html) defines the three AWS terms.
- [Amazon Builders' Library, Fairness in multi-tenant systems](https://builder.aws.com/content/3Eupj3d2bo4fEvlzYbICMZNhQ3B/fairness-in-multi-tenant-systems), 13 November 2020, supports per-tenant quotas and rejecting the unplanned part of a surge.
- [Kubernetes resource quotas](https://kubernetes.io/docs/concepts/policy/resource-quotas/) and [Kubernetes multi-tenancy](https://kubernetes.io/docs/concepts/security/multi-tenancy/) describe limits per namespace and the two kinds of cluster sharing.
- [PostgreSQL 19, Row Security Policies](https://www.postgresql.org/docs/19/ddl-rowsecurity.html) documents per-user row policies and the default-deny behaviour.

---

[← Backpressure and graceful degradation](../SYS-06/README.md) · [Systems design](../../topics/SYS.md) · [Retry storms and overload recovery →](../SYS-08/README.md)
