# AGT-06 · Memory, delegation and handoffs

[Home](../../README.md) / [Tools and agents](../../topics/AGT.md) / Lesson 6 of 8

**55 minutes** · Advanced · Builds on [AGT-03](../AGT-03/README.md), [AGT-04](../AGT-04/README.md)

**Goal.** Hand a specialist the minimum useful information and stop transfers when time or the case budget runs out.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

So far one agent did all the work. This lesson adds a second one and asks what it should be told. Every step is a plain Python function, and nothing uses a model or the network. The hotel, its guests and all figures are fictional, apart from the linked sources and the case under [Go deeper](#go-deeper).

**You should be able to**

- Save a job’s state so that it survives a restart, and allow only the legal changes. [AGT-03](../AGT-03/README.md#how-it-works) teaches this.
- Set a limit on a run and check it before each action. [AGT-04](../AGT-04/README.md#how-it-works) teaches this.
- Read a Python function with a `for` loop, a dictionary and a list of tuples. [ENG-02](../ENG-02/README.md#how-it-works) covers the basics, or read sections 5.1 to 5.5 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html). Use Python 3.10 or later.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Handoff.** The moment when responsibility for an item moves from one person or system to another. Taught in [DSC-03](../DSC-03/README.md).
- **Delegation.** Asking another agent to do one piece of work while the first one still owes the answer. New in this lesson.
- **Specialist.** An agent set up for one narrow job, with its own instructions and tools. New in this lesson.
- **Conversation memory.** The messages and tool results an agent carries along while it answers the current request. New in this lesson.
- **Payload.** The data that one message carries. Taught in [SYS-01](../SYS-01/README.md).
- **Retention (data).** How long a copy is kept before it is deleted. Taught in [SYS-01](../SYS-01/README.md).
- **Access period.** How long a particular session may use a piece of information. New in this lesson.
- **Budget.** A limit set before the run starts, such as four steps or five cents. Taught in [AGT-01](../AGT-01/README.md).

**Ready check**

<details>
<summary>1. A worker keeps "one transfer left" in a Python variable and restarts overnight. What does the new worker know in the morning?</summary>

Nothing about the old count. A variable ends with its process. If the new worker starts at zero, the case gets a fresh allowance. The count has to be saved with the case. If you missed this, reread [How it works in AGT-03](../AGT-03/README.md#how-it-works).

</details>

<details>
<summary>2. Two workers share a budget. Each reads the balance, sees enough and then spends. What can go wrong?</summary>

Both can pass the check and together spend more than the limit. The check and the subtraction must happen as one step. If that was hazy, reread the [field case in AGT-04](../AGT-04/README.md#field-case).

</details>

**Pick your path.** New to several agents: read in order. Have built a handoff: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Conversation memory is short-lived working information. A separately verified business record can outlast a conversation. Before forwarding anything, ask which facts the recipient needs and how long the recipient may use them.

A courier needs a parcel ID and destination. Sending an entire customer chat would also reveal private complaints. After the delivery session ends, the order can remain in the company’s records without leaving the courier’s temporary access open.

An agent may hold three kinds of information. They look alike once they are text in a prompt, so name them before you design anything.

| Kind | Hotel example | Who vouches for it | How long it should last |
| --- | --- | --- | --- |
| Conversation memory | "I asked for the vegetarian menu" | The guest said it | Until the request is finished |
| Notes kept between conversations | "Prefers email to phone" | The guest said it, on a known date | Until a set date, or until the guest asks you to delete it |
| Business record | Booking H4 is paid | The payment system | As long as the hotel’s own policy says |

The second and third rows cause most of the trouble. A note is only a claim that somebody once made. If an agent writes down "this guest gets free upgrades" because the guest said so, a later agent may read it as a fact. Look up anything that matters in the system that owns it.

A customer cares for three reasons. A specialist who receives too much may repeat something private. A specialist who receives too little asks the guest to start again. And two agents that pass a case back and forth can run up a bill while the guest waits.

## Scenario

A hotel assistant delegates a missing invoice to a billing specialist. The chat contains a guest’s dietary preferences. Billing needs a booking reference and a verified payment status. It should never receive the full transcript.

The front office manager puts it this way: "Guests tell reception all sorts of things. The billing side is run by another company, and they need to know what was paid. They do not need to know what somebody eats or which room they sleep in. And last week one case went back and forth eleven times before anyone noticed." You succeed when billing can solve the case from what it received, no private detail reaches it, and a case that bounces ends with a person.

### How it works

There are five decisions: who owes the answer, what to send, how long access lasts, how many moves are allowed and who takes over when a limit is reached.

#### Step 1. Decide who owes the guest an answer

Handing over work can mean two different things.

| | Delegation | Handoff |
| --- | --- | --- |
| What moves | One question | The whole case |
| Who replies to the guest | Still reception | Billing |
| What comes back | An answer, such as an invoice number | Nothing, unless billing hands the case back |
| Use it when | You need one fact or one small job | The rest of the conversation belongs to the specialist |

If reception asks billing for an invoice number and then replies to the guest, reception still owns the conversation. If billing takes over a dispute, the transfer also needs an explicit record of the new owner. Otherwise two teams may reply or both may wait.

```mermaid
sequenceDiagram
    participant G as Guest
    participant R as Reception agent
    participant B as Billing specialist
    G->>R: Where is my invoice?
    R->>B: Delegate, find the invoice for H4
    B-->>R: Invoice 981 was sent on Monday
    R-->>G: It was sent on Monday, here is a copy
    G->>R: The amount is wrong
    R->>B: Hand off case C1, billing is now the owner
    B-->>G: I am checking the charge
```

The diagram shows both. First the guest asks reception for an invoice. Reception asks billing, gets the invoice number back and replies to the guest itself. That is delegation. Then the guest disputes the amount. Reception hands case C1 to billing and records billing as the owner. Billing now replies to the guest directly. That is a handoff.

In [SEC-02](../SEC-02/README.md) delegation meant lending an app limited access. The idea is related: here you lend a piece of work, and the specialist should get only the access that the work needs.

#### Step 2. Choose what to send

Conversation state helps answer a current request. Durable facts come from a verified source with an owner and retention policy. A payload is the data sent with a request. Select the smallest set of fields that lets the specialist act.

```mermaid
flowchart LR
    A[Temporary conversation] --> B[Select permitted fields]
    C[Verified booking facts] --> B
    B --> D[Billing specialist]
    D --> E[Resolution]
    D --> F[Human if expired or repeated]
```

The diagram shows two sources, the temporary conversation and the verified booking facts. Both pass through one selection step. Only selected fields reach the billing specialist. From there the case ends in a resolution, or goes to a person if it has expired or been repeated.

Build the payload from an empty list and add fields by name. The other direction, taking everything and removing the private parts, fails as soon as somebody adds a new private field.

| Field | Send to billing? | Reason |
| --- | --- | --- |
| Booking reference H4 | Yes | Billing needs it to find the account |
| Payment status "paid" | Yes, read from the booking record | It decides the next step |
| Room 22 | No | Billing can finish without it |
| Dietary note | No | It has nothing to do with the invoice |
| The chat | No | It holds all of the above and more |

Check authorization again when reading persisted facts. A field that was fine to read yesterday may be closed to this caller today.

#### Step 3. Separate keeping from using

A **retention period** controls how long information is kept. An **access period** controls how long a particular session may use it. The hotel can retain a payment record after the chat expires. A later invoice request needs a fresh authorization check before any specialist reads that record.

Mixing these up fails in both directions. Delete the payment record when the chat ends, and the accounts are wrong. Leave the chat open because the record must be kept, and a stranger’s session can still read it next month. How long to keep each record is a decision for the customer’s legal or compliance team.

#### Step 4. Count moves for the case

Give each case a handoff limit shared across agents. Without a shared counter each agent could start a fresh loop. Reception thinks, "I have sent this once." Billing thinks the same. Both are right, and the case goes round forever.

Keep the counter with the case, in storage that survives a restart. Every transfer checks and raises the same number.

#### Step 5. Name the person at the end

A limit needs somewhere to go. "Stopped" is no use to a guest. Decide in advance who receives a case that has expired or used its moves, and what they are shown: the booking reference, the owner history and the reason it stopped.

> [!TIP]
> Before adding a second agent, ask whether one agent with one more tool would do. A tool call passes a few named values and returns an answer. It gives you most of the benefits of delegation with much less to go wrong.

## Worked example

Assume both specialists have verified access to booking H4. Each successful transfer takes one minute. The case allows two transfers, and chat access expires at minute ten.

The route tried each time is billing, then reception, then billing again. Predict where each run stops.

1. Start at minute three. Billing receives the booking reference H4 and status "paid". Reception gets those same facts at minute four. Neither receives room 22 or the dietary note.
2. Try to return the case to billing at minute five. Both transfers have been used, so the workflow stops for a human.
3. Start a fresh run at minute nine. Billing receives the case once. The next transfer would begin at minute ten, so the conversation expires before reception receives it. The separate booking record still says "paid".

Here are both runs, one check at a time.

| Run | Minute | Next recipient | Expired? | Moves used | Result |
| --- | --- | --- | --- | --- | --- |
| First | 3 | Billing | No | 0 of 2 | Sent H4, paid |
| First | 4 | Reception | No | 1 of 2 | Sent H4, paid |
| First | 5 | Billing | No | 2 of 2 | Stop, a person takes over |
| Second | 9 | Billing | No | 0 of 2 | Sent H4, paid |
| Second | 10 | Reception | Yes | Not checked | Stop, expired |

The two runs stop for different reasons, and the reasons call for different actions. A used-up budget says the agents could not settle the case, so a person should read it. An expired conversation says the permission has lapsed, so somebody must check the request again before anyone continues.

The program prints one line per run: the stopping reason, then every payload that was really sent.

#### The Python you need to read the example

[ENG-02](../ENG-02/README.md#how-it-works) explains the basics, such as functions, loops, dictionaries, lists and `assert`. These pieces go beyond it.

| Code | What it means |
| --- | --- |
| `records[booking]["status"]` | Look up the booking, then look up `status` inside it |
| `person not in {"billing", "reception"}` | True when the person is missing from the **set**, a collection that holds each item once |
| `payloads.append((person, booking, ...))` | Add one tuple to the list. The inner brackets make the tuple |
| `now += 1` | Add one to `now` |
| `return "expired", payloads` | Hand back two values together. `delegate(...)[0]` is the first and `[1]` is the second |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AGT-06`.

<!-- run-example -->
```python
chat = {"booking": "H4", "note": "vegetarian", "expires": 10}
records = {"H4": {"status": "paid", "room": 22}}

def delegate(now, route):
    payloads = []
    for person in route:
        if now >= chat["expires"]:
            return "expired", payloads
        if person not in {"billing", "reception"} or len(payloads) >= 2:
            return "human", payloads
        booking = chat["booking"]
        payloads.append((person, booking, records[booking]["status"]))
        now += 1
    return "done", payloads

path = ["billing", "reception", "billing"]
print(delegate(3, path))
print(delegate(9, path))
assert delegate(3, ["billing"])[1] == [("billing", "H4", "paid")]
assert delegate(10, path) == ("expired", [])
assert delegate(3, path)[0] == "human"
assert records["H4"]["status"] == "paid"
```

```text
('human', [('billing', 'H4', 'paid'), ('reception', 'H4', 'paid')])
('expired', [('billing', 'H4', 'paid')])
```

</details>

The line that builds the payload names each value it sends. Nothing copies `chat` or a whole record. The status comes from `records`, which stands for the hotel’s booking system, and never from what the guest said.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Forwarding the chat "for context" | Billing mentions a meal preference to the guest | Send named fields, and let billing ask for more |
| Asking a model to summarize the chat and sending the summary | The private fact is still there, in fewer words | Choose fields in code and take the task from a fixed list |
| Counting moves inside each agent | Every agent believes it has moves left | Keep one counter with the case |
| Treating a saved note as a verified fact | A guest’s claim becomes a hotel policy | Store who said it and when, and look up anything that matters |
| Handing off without recording the owner | Two agents reply, or neither does | Change the owner and the counter in one step |

## Field case

### A filtered handoff still carries the old chat

Reception sends billing a compact record for booking H4. The billing specialist unexpectedly mentions a meal preference. A handoff can carry several kinds of context. Filtering only the new record may leave the original conversation attached.

Reconstruct this fictional handoff as the receiving specialist would see it.

| Input channel | Contents |
| --- | --- |
| Saved chat | Guest requested a vegetarian meal |
| Earlier tool result | Room 22 and booking H4 |
| New transfer record | H4, paid, invoice requested |

Billing needs the verified booking reference, payment state and task. Assemble those values from approved sources and inspect the complete outgoing request, including prior history and earlier tool results. The test should fail if room or meal information reaches the recipient, even when the final reply is perfectly polite.

A summary can be shorter yet still include the private fact. Prefer an explicit field list and give billing a way to request missing information through an authorized lookup. That may require another interaction when a guest has multiple invoices.

**A new billing rule.** The specialist must distinguish a deposit from the final payment. How should the record and the test change?

<details>
<summary>Extend the smallest useful record</summary>

Add a verified payment type tied to H4. Test deposit, final payment and an unknown type that requires clarification. Confirm the receiving specialist can see the type and still receives neither the chat nor the room details. Recheck permission before the transfer.

</details>

## Practice

### 1. Basic · Explain the minute-nine stop

If the first handoff begins at minute nine, why does the next one fail?

<details>
<summary>Check your reasoning</summary>

The first transfer takes one simulated minute. The second would start at minute ten, exactly when temporary access expires.

</details>

### 2. Intermediate · Test a new destination in five minutes

1. In a copy, call `delegate` at minute three with billing first and marketing second. Predict the last successful transfer and inspect the returned fields.
2. Repeat with billing and reception starting at minute nine. Compare the stopping reasons and verify that neither transfer includes the dietary note or room number.
3. Write a checklist for someone reopening the expired request. Include one piece of state that must survive a worker restart.

<details>
<summary>Check your work</summary>

`delegate(3, ["billing", "marketing"])` reaches billing only, then stops for a human. Verify identity, case ownership and current status again. If a note leaks, check for whole-object serialization instead of deliberate field selection.
The second run returns `"expired"` after billing. Keep the number of transfers already used with the case so a restart cannot silently restore its budget.

</details>

### 3. Advanced · Move a case through a restart without leaking or looping

Allow 60 minutes. Use only the Python standard library.

The hotel is about to go live, and the servers restart every night. Combine this lesson with the saved state from AGT-03 and the one-step reservation from AGT-04.

1. Write three ways to build what billing receives. The first puts a new record on top of the old chat. The second sends no chat, but uses a reason that a model wrote in its own words. Write that text by hand. The third sends listed fields and a task chosen from a fixed list.
2. Write `leaks(lines)`, which searches everything the recipient would see for private values. Run it on all three.
3. Store the case in SQLite with its owner, moves used, limit and expiry. Write `transfer`, which changes the owner and the counter in one `UPDATE`. The update succeeds only if the sender owns the case, a move is left and access has not expired. Open the database afresh on every call, as a restarted worker would.
4. When the update changes no row, say why: expired, wrong owner or no moves left.
5. Show a loop that is stopped, the same step run twice, an unknown recipient and a late transfer.

<details>
<summary>Compare with a worked solution</summary>

The SQL is the kind you met in [AGT-03](../AGT-03/README.md#worked-example). These pieces of Python are worth a look first.

| Code | What it means |
| --- | --- |
| `with closing(sqlite3.connect(path)) as db, db:` | Open the file, save the changes when the indented lines end, then close it |
| `.rowcount` | How many rows the `UPDATE` changed. It is 1 when the transfer is allowed and 0 when it is not |
| `owner, used, limit, expires = ....fetchone()` | Take the one row found and name its four values |
| `[f"{f}: {RECORD[f]}" for f in FIELDS[person]]` | Build one line of text for each field on that person’s list |
| `[word for word in PRIVATE if word in text]` | Keep the private words that appear in the text |
| `for build in (forward_chat, free_text_reason):` | Loop over two functions. `build(...)` then calls each one |
| `{build.__name__:17}` and `{now:2}` | The function’s name, and a number, padded with spaces so that the columns line up |

```python
import sqlite3
from contextlib import closing
from tempfile import TemporaryDirectory

CHAT = ["Guest: I asked for the vegetarian menu, please note it.",
        "Tool: booking H4, room 22, paid",
        "Guest: my invoice never arrived."]
RECORD = {"booking": "H4", "payment": "paid", "room": 22, "phone": "555-0142"}
FIELDS = {"billing": ("booking", "payment"), "reception": ("booking", "payment")}
TASKS = {"missing_invoice": "Find the missing invoice and send it again."}
PRIVATE = ("vegetarian", "room", "22", "555-0142")

def forward_chat(task):
    """The easy version: a neat new record on top of the old conversation."""
    return CHAT + [f"Task: {TASKS[task]}", "booking: H4", "payment: paid"]

def free_text_reason(task):
    """No chat, but the first model wrote the reason in its own words."""
    return ["Task: vegetarian guest in room 22 wants an invoice", "booking: H4"]

def packet(person, task):
    """Only listed fields, and a task chosen from a fixed list."""
    return [f"Task: {TASKS[task]}"] + [f"{f}: {RECORD[f]}" for f in FIELDS[person]]

def leaks(lines):
    text = "\n".join(lines).lower()
    return [word for word in PRIVATE if word in text]

def open_case(path, limit=2, expires=10):
    with closing(sqlite3.connect(path)) as db, db:
        db.execute("CREATE TABLE cases(id TEXT PRIMARY KEY, owner TEXT, used INTEGER,"
                   " max_moves INTEGER, expires INTEGER)")
        db.execute("INSERT INTO cases VALUES ('C1', 'reception', 0, ?, ?)", (limit, expires))

def transfer(path, sender, to, task, now):
    """Each call opens the file again, as a restarted worker would."""
    if to not in FIELDS:
        return "human: unknown recipient", None
    with closing(sqlite3.connect(path)) as db, db:
        moved = db.execute(
            "UPDATE cases SET owner=?, used=used+1 WHERE id='C1' AND owner=?"
            " AND used<max_moves AND expires>?", (to, sender, now)).rowcount
        owner, used, limit, expires = db.execute(
            "SELECT owner, used, max_moves, expires FROM cases").fetchone()
    if moved:
        return f"moved to {to}, {limit - used} left", packet(to, task)
    if now >= expires:
        return "human: access expired", None
    if owner != sender:
        return f"refused: {owner} owns this case", None
    return "human: no moves left", None

for build in (forward_chat, free_text_reason):
    print(f"{build.__name__:17} leaks {leaks(build('missing_invoice'))}")
print(f"{'packet':17} leaks {leaks(packet('billing', 'missing_invoice'))}")

def play(moves):
    with TemporaryDirectory() as folder:
        path = folder + "/cases.db"
        open_case(path)
        results = []
        for sender, to, now in moves:
            result, sent = transfer(path, sender, to, "missing_invoice", now)
            assert sent is None or leaks(sent) == []
            print(f"  minute {now:2} {sender} -> {to}: {result}")
            results.append(result)
        return results

print("loop across restarts")
loop = play([("reception", "billing", 3), ("billing", "reception", 4),
             ("reception", "billing", 5)])
print("the same step runs twice")
twice = play([("reception", "billing", 3), ("reception", "billing", 3),
              ("billing", "marketing", 4)])
print("late")
late = play([("reception", "billing", 9), ("billing", "reception", 10)])
assert loop[-1] == "human: no moves left"
assert twice[1] == "refused: billing owns this case"
assert late[-1] == "human: access expired"
```

```text
forward_chat      leaks ['vegetarian', 'room', '22']
free_text_reason  leaks ['vegetarian', 'room', '22']
packet            leaks []
loop across restarts
  minute  3 reception -> billing: moved to billing, 1 left
  minute  4 billing -> reception: moved to reception, 0 left
  minute  5 reception -> billing: human: no moves left
the same step runs twice
  minute  3 reception -> billing: moved to billing, 1 left
  minute  3 reception -> billing: refused: billing owns this case
  minute  4 billing -> marketing: human: unknown recipient
late
  minute  9 reception -> billing: moved to billing, 1 left
  minute 10 billing -> reception: human: access expired
```

A correct result has these features.

- **The first builder leaks.** The new record is clean. The old chat is still attached, which is the fault from the field case.
- **The second builder leaks too.** Nobody forwarded the chat. The model had read it, and its short reason carried two private facts across. This is why the task comes from a fixed list.
- **The loop.** The count lives in the database, so opening it again does not reset it. The third move goes to a person.
- **The same step twice.** A worker that crashes after the update and runs again is refused, because billing already owns the case. One move is used, and billing does not start twice.
- **Late.** The transfer at minute ten changes nothing, and the reason is reported as expired.

A reviewer would ask about the gap between the update and the delivery. If the worker stops just after the update, billing owns the case and has received nothing. Save the packet in the same transaction and let billing collect it, or have a check that finds cases with an owner and no activity. The reviewer would also note that a word search finds only the values you listed. Plant unusual markers in test chats so that a leak is easy to recognize.

</details>

## Quiz

1. A billing handoff record contains only approved fields. Which test could still uncover an accidental disclosure?
   - A. Verify that the final invoice omits the guest’s meal preference.
   - B. Check the full input received by billing, including history and earlier tool results.
   - C. Inspect only the fields in the new transfer record.

2. How could two agents exceed the two-transfer limit before the case expires?
   - A. They both check the same expiration time.
   - B. Each starts a new transfer counter on receipt.
   - C. They read the same booking reference.

3. Temporary chat access has expired. Which response is appropriate?
   - A. Erase the booking regardless of retention policy.
   - B. Automatically renew access because a booking exists.
   - C. Stop transfers and revalidate the request before reopening.

<details>
<summary>Answers and explanations</summary>

1. **B** — The framework may attach prior context alongside the transfer record. Check the actual receiving boundary.
2. **B** — Resetting the allowance defeats the intended case-wide limit.
3. **C** — A persistent booking and temporary permission to act on it have separate lifetimes.

</details>

## Interview

**Two minutes.** What if a specialist restarts halfway through? Score one point for each item.

- Name the durable source of truth.
- Save the remaining budget with the case.
- Revalidate expiry before resuming.

## Handoff

The reception lead should own unresolved transfers. Engineering must persist the shared counter and implement actual deletion of expired chat data. This simulation only blocks later access.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Check what your framework sends by default.** In the [OpenAI Agents SDK](https://github.com/openai/openai-agents-python/blob/v0.30.0/docs/handoffs.md#input-filters), the receiving agent sees the whole earlier conversation unless you set an input filter. Its documentation warns that a built-in option which shortens the history does not remove sensitive data, and that filtering only one of the lists it passes can leave tool results in the summary. So test the final request that reaches the model, as the field case does.

**The two patterns have names in most tools.** That SDK calls them [agents as tools and handoffs](https://github.com/openai/openai-agents-python/blob/v0.30.0/docs/multi_agent.md#core-sdk-patterns).

| Question | Agent as a tool | Handoff |
| --- | --- | --- |
| Who keeps the conversation? | The first agent | The specialist |
| What does the specialist receive? | The input you choose | The history, unless you filter it |
| Does control return? | Yes, with the result | Only if you add a handoff back |

**Notes between conversations are a feature you must govern.** Providers now offer memory tools. In [Anthropic’s memory tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool), the model asks to read or write files and your application does the work, so the storage and its rules are yours. The documentation advises removing sensitive data before writing, limiting file sizes and deleting old files. Add an owner for the notes and a way for a customer to see and delete theirs. Remember that a document can try to plant a note, which is the injection from [AGT-04](../AGT-04/README.md) with a delay.

**Agents from different companies need an agreed format.** [Agent2Agent](https://github.com/a2aproject/A2A/blob/v1.0.1/README.md), called A2A, is an open protocol for agents that work together without showing each other their memory or tools. Compare it with [AGT-05](../AGT-05/README.md), where the thing on the other side was a tool.

**Several agents are not always better.** An engineer at Cognition argued in June 2025 that teams should [avoid them by default](https://cognition.com/blog/dont-build-multi-agents), because each agent makes small decisions that the others cannot see. Researchers who studied failed runs of several frameworks [grouped the causes](https://arxiv.org/abs/2503.13657) into poor system design, agents that misunderstand each other and weak checking of the result. Splitting work helps most when the parts do not depend on each other.

**Team habits that prevent surprises.**

- A written field list for each recipient, reviewed like code.
- Test chats with planted markers, run on every change to a prompt or handoff.
- A daily count of cases that ended with a person, split by reason.

### A real case

In June 2025 Anthropic described how it built the [research feature of its Claude assistant](https://www.anthropic.com/research/multi-agent-research-system). A lead agent plans the work and creates several helper agents. Each helper searches one part of the question in a conversation of its own. The helpers report back, and the lead agent writes the answer. In this lesson’s words, that is delegation: the lead still owes the answer.

The first versions went wrong in familiar ways. Some runs created 50 helpers for a simple question. Short instructions were a second problem. When the lead wrote only "research the semiconductor shortage", one helper studied 2021 while two others repeated the same work on 2025.

The team’s fixes match the decisions above. Each helper now gets an objective, an output format, guidance on tools and clear boundaries. The prompts state how much effort suits each size of question, starting with one agent and 3 to 10 tool calls for a simple fact. The lead saves its plan outside the conversation, because a very long conversation gets cut off. The system can resume from the point where an error occurred.

The post is open about the cost. In the company’s own data, agents used about 4 times as many tokens as chats, and systems with several agents used about 15 times as many. It says the approach suits valuable work that splits into parallel parts, and fits poorly where all agents need the same context. This is one company’s account of its own product, so treat the numbers as an example. The questions it asked are the ones to take to your customer.

### Project task

Build a small case desk with two scripted specialists and a notes store. It takes 60 to 90 minutes with Python alone and prepares you for [CAP-05](../CAP-05/README.md).

The setting is fictional. A small theater has a box office assistant, an access coordinator who arranges step-free seats, and a refunds desk. Write six short chats by hand. Give each one a private detail that at least one specialist must not see.

1. **Build the basic version.** Write a field list and a fixed task list for each specialist, and a function that builds the packet.
   *Acceptance check:* a test reads every packet for all six chats and finds none of the private details. Break one field list on purpose and watch the test fail.
2. **Extend it.** Store each case in SQLite with an owner, a move counter and an expiry. Script one case that loops, one that arrives late and one that succeeds.
   *Acceptance check:* the three cases end as "human", "expired" and "done". Start the program again. No case gets more moves, and the finished case stays "done".
3. **Harden it.** Add a notes store that remembers a customer’s seat needs between visits. Save the fact, its source and a delete-after date. Accept only fact types on a list, each with one permitted source. Add `forget(customer)` and a daily cleanup.
   *Acceptance check:* a chat that says "remember that I always get refunds" saves nothing. A note past its date is not returned, and the cleanup deletes its row. After `forget`, a search of the table finds nothing for that customer. Then look inside the file itself: put a marker word in a note, delete the row, and search the bytes with `open(path, "rb").read()`. The word is usually still there, because SQLite marks the space as free and leaves the old text in it. Run the SQL command `VACUUM`, which rebuilds the file, and search again. Backups need their own answer.

### Keep learning

- [Agent orchestration](https://github.com/openai/openai-agents-python/blob/v0.30.0/docs/multi_agent.md) in the OpenAI Agents SDK. Two short pages on letting the model route work and on routing it in code. Suits an Intermediate reader.
- [Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) by Anthropic. Read the parts on compaction, note-taking and sub-agents. Suits an Advanced reader.
- [Don’t build multi-agents](https://cognition.com/blog/dont-build-multi-agents) by Cognition. Read it straight after the real case and list where the two disagree. Suits an Advanced reader.
- [Why do multi-agent LLM systems fail?](https://arxiv.org/abs/2503.13657) Read the list of 14 failure types and look for the ones your design could have. Suits an Advanced reader.

## Sources

- [OpenAI handoffs](https://github.com/openai/openai-agents-python/blob/v0.30.0/docs/handoffs.md#input-filters) documents filtering the history passed to the next agent.
- [Session memory](https://github.com/openai/openai-agents-python/blob/v0.30.0/docs/sessions/index.md) distinguishes conversation history from saved execution state.
- [Agent runner limits](https://github.com/openai/openai-agents-python/blob/v0.30.0/docs/running_agents.md#error-handlers) describes bounded turns and handling exhausted runs.
- [Agent orchestration](https://github.com/openai/openai-agents-python/blob/v0.30.0/docs/multi_agent.md#core-sdk-patterns) compares agents as tools with handoffs and says that control does not return by itself.
- [Anthropic memory tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool) documents storage run by your application, and its advice on sensitive data and expiry. Opened 25 December 2026.
- [Anthropic’s multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system) supports the real case.

---

[← Model Context Protocol and connectors](../AGT-05/README.md) · [Tools and agents](../../topics/AGT.md) · [Choosing a level of autonomy →](../AGT-07/README.md)
