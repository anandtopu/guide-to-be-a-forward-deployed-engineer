# AGT-01 · Workflows and model decisions

[Home](../../README.md) / [Tools and agents](../../topics/AGT.md) / Lesson 1 of 8

**55 minutes** · Intermediate · Builds on [AIM-04](../AIM-04/README.md), [SYS-02](../SYS-02/README.md)

**Goal.** Decide where a model can help route requests and when to send the decision to a person.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is the first lesson about AI agents. It assumes you have never built one. Nothing here calls a real model or the network. Every model reply was written by hand, so you can see exactly why each result appears. The companies, messages and numbers are fictional, apart from the linked sources and the case under [Go deeper](#go-deeper).

**You should be able to**

- Ask a model for a reply in a fixed format, and check that reply before you use it. [AIM-04](../AIM-04/README.md#worked-example) teaches this.
- Follow a diagram of services that pass work to each other, and say what happens to waiting work when one of them stops. [SYS-02](../SYS-02/README.md#how-it-works) teaches this.
- Read a short Python program with functions, dictionaries and a `for` loop. Sections 4.1 to 4.8 of the [Python tutorial](https://docs.python.org/3/tutorial/controlflow.html) are enough. Use Python 3.10 or later.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Workflow.** The route a request takes through people and systems, from the moment it arrives to the moment it is finished. Taught in [DSC-03](../DSC-03/README.md).
- **Agent.** A program that calls a model again and again in a loop. In each round the model picks the next action and the program decides whether to carry it out. New in this lesson.
- **Tool.** A function that the application can run when a model asks for it, such as looking up an order. New in this lesson.
- **Step.** One round of the loop: one model reply, plus whatever the program does because of it. New in this lesson.
- **Stop condition.** A rule that ends the loop. New in this lesson.
- **Budget.** A limit set before the run starts, such as four steps, ten seconds or five cents. New in this lesson.
- **Threshold.** The cutoff that turns a model’s score into a decision. Taught in [AIM-01](../AIM-01/README.md).

**Ready check**

<details>
<summary>1. A model returns valid JSON that names the queue "refunds". Your application has only two queues, billing and network. What should the application do?</summary>

Reject the value and send the message to a person. Valid JSON says the reply can be read. It does not say the value is allowed. If that was unfamiliar, reread the [worked example in AIM-04](../AIM-04/README.md#worked-example).

</details>

<details>
<summary>2. A web service hands a job to a background worker, and the worker is switched off for ten minutes. What must be true for the job to survive?</summary>

The job must be stored somewhere durable, such as a database table or a queue, before the service replies. A job held only in memory can be lost. If you missed this, reread [How it works in SYS-02](../SYS-02/README.md#how-it-works).

</details>

**Pick your path.** New to agents: read in order. Have called a model from code: start at [How it works](#how-it-works). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A workflow is a sequence of decisions and actions. Some steps follow clear rules. Others depend on interpreting language. Give the model one narrow choice and specify what happens if its suggestion is uncertain or outside the allowed choices.

On an application form, a country code can select a regional office directly. A free-text description of a damaged item may need interpretation. Even a convincing suggestion of "warranty claim" gives the system no authority to issue a replacement.

So the first design question is always the same: **who picks the next step?** There are three answers, and each one hands the model more control than the one before.

| Design | Who picks the next step | Example | What you can promise the customer |
| --- | --- | --- | --- |
| Fixed rule | Your code, from exact values | The form says billing, so it goes to billing | The same input always takes the same path |
| Model step inside a fixed path | Your code, after one suggestion from a model | The model suggests a queue and your code checks it | Every path is known. The suggestion can be wrong |
| Agent | The model, round after round, inside limits your code sets | The model asks for a lookup, reads the result, then asks for another | The limits always hold. The path varies |

Picture a hotel front desk. A key card opens one door, and nobody has to think. That is a fixed rule. A receptionist who reads a guest’s note and chooses which department gets it is a model step. A concierge who is told "sort out this guest’s trip" makes a call, listens to the answer and decides who to call next. That is an agent. The hotel would give the concierge a spending limit and a rule about when to ask the manager. It would not give a key card one.

A customer cares because control and flexibility pull in opposite directions. More freedom lets the system handle requests nobody planned for. It also makes each run slower, more expensive and harder to explain afterward. Pick the least freedom that solves the problem.

## Scenario

A broadband provider receives requests for billing and network support. Some customers select a category. Others describe a problem in their own words. Managers want faster assignment without silent misrouting.

The support manager puts it this way: "A third of our messages arrive with no category, and two people spend their mornings sorting them. I want that time back. What I cannot accept is a message that lands in the wrong team and sits there while everybody thinks it is handled." You succeed when routine messages reach the right team without a person, doubtful ones reach a person, and you can show how many mistakes were made on the way.

### How it works

You will climb the three designs in order: a rule, a model step, then an agent. After that you will choose between them.

#### Step 1. Use a rule wherever the answer is already known

A fixed workflow encodes every branch in advance. If the customer picked "billing" on the form, the route is known. Asking a model would add cost, delay and a new way to be wrong. A valid choice on the form always wins.

#### Step 2. Add one narrow model choice for the rest

A model-directed step can interpret varied language. Keep choices narrow so a model can suggest a queue without changing account details or issuing credits. The model returns two values. One is a queue name. The other is a **confidence score** between 0 and 1, which says how strongly the suggestion is meant. Here a person wrote both by hand.

```mermaid
flowchart TD
    A[Request] --> B{Known form category?}
    B -->|Yes| C[Assign by rule]
    B -->|No| D[Fixed path to staff]
    B -->|Alternative for missing category| E[Model suggests queue]
    E --> F{Allowed and sufficient evidence?}
    F -->|Yes| C
    F -->|No| D
```

The diagram starts with a request. If the form category is known, the request is assigned by rule. If it is missing, there are two designs to compare. The fixed path sends every uncategorized request to staff. The alternative asks the model for a queue, then checks that the queue is allowed and the evidence is sufficient. In this lesson, sufficient evidence means a score at or above a cutoff. A suggestion that passes is assigned. One that fails goes to staff.

The path to staff is the **fallback**, the safe route used when a step cannot give a good answer. Decide it first. A design without a fallback has nowhere to put an uncertain message.

For a proposed route, test the destination and the score independently. A high score cannot make an unsupported queue valid. A valid queue can still be a poor guess.

This lesson uses an invented cutoff of 0.85. A score of 0.85 does not mean the model is right 85% of the time. Before using it as a cutoff, have people check real outcomes at different score levels. When the scores do match the observed accuracy, they are called **calibrated**.

Separate the decision about **when to ask** from the decision about **when to act**. The form category settles when to ask. The allowed list and the cutoff settle when to act.

#### Step 3. See what an agent adds

Routing needs one decision. Some requests need several, and each depends on the last answer. A customer calls and says "My internet is down again." To answer, someone must find the customer’s area, then check that area for an outage. Nobody can check the outage before the area is known.

An **agent** handles this with a loop. Your program sends the model a goal and a list of **tools** it may ask for. The model replies in one of two ways. It asks for a tool, or it gives a final answer. If it asks for a tool, your program checks the request, runs the function, adds the result to the conversation and calls the model again.

Hold on to one fact, because the next three lessons depend on it. **The model never runs anything.** It writes a request. Your program reads that request and decides whether to run it.

Here is one complete run, traced by hand. The goal is "Is a known outage behind this call? The phone number ends 4417." The two tools are `find_area` and `outage_status`. The budget is four steps. Each model reply was written by hand.

| Step | What the model can see | Model reply | What the program does |
| --- | --- | --- | --- |
| 1 | The goal and the two tools | Asks for `find_area` with 4417 | Checks the request, runs it, gets `North` |
| 2 | All of that, plus `North` | Asks for `outage_status` with North | Checks the request, runs it, gets `outage, repair 18:00` |
| 3 | All of that, plus the outage | Final answer: known outage in North, repair expected 18:00 | Sees no tool request, so it stops |

The run used three steps, three model calls and two tool calls. Look at the second column. It grows every time. The model keeps nothing between calls, so the program sends the whole history again. Long runs therefore cost more per step than short ones.

Now zoom in on step 2 and the reply that follows it, to see who speaks to whom during one tool call.

```mermaid
sequenceDiagram
    participant P as Your program
    participant M as Model
    participant T as Outage service
    P->>M: Goal, tool list and result North
    M-->>P: Please run outage_status for North
    P->>P: Check tool name and value
    P->>T: Look up North
    T-->>P: Outage, repair 18:00
    P->>M: Everything so far plus this result
    M-->>P: Final answer
```

The diagram has three participants: your program, the model and the outage service. Your program sends the goal, the tool list and the earlier result to the model. The model asks for `outage_status` with the value North. Your program checks the tool name and the value, then calls the outage service itself. The service replies to your program. Your program sends everything so far to the model, and the model gives its final answer, which is step 3 in the table. There is no arrow between the model and the outage service.

#### Step 4. Decide how the loop ends

A final answer is the happy ending. You also need an ending for bad days. Suppose the outage service replies "service busy" every time, and the model keeps asking.

| Step | Model reply | Result |
| --- | --- | --- |
| 1 | `find_area` with 4417 | `North` |
| 2 | `outage_status` with North | `service busy` |
| 3 | `outage_status` with North | `service busy` |
| 4 | `outage_status` with North | `service busy` |
| End | None. The budget of four steps is used | Your program stops the run and sends the call to staff |

Without a budget this loop would never end. A **stop condition** is any rule that ends the loop. Most agents need several at once.

| Stop condition | Protects against | Who enforces it |
| --- | --- | --- |
| The model gives a final answer | Nothing. This is the normal ending | The model decides, your program notices |
| Step budget used | A loop that repeats itself | Your program |
| Time or money budget used | A slow or expensive run | Your program |
| The request needs a person | An action the model may not take alone | Your program |

The last three must live in your code. A sentence in the prompt such as "stop after four tries" is a request, and a model can ignore it. [AGT-04](../AGT-04/README.md) builds time and money budgets.

#### Step 5. Choose the least freedom that works

Every extra step is one more chance to go wrong. Suppose each step is right 95% of the time and the steps fail independently. Both assumptions are invented to show the shape. The chance that the whole run is right is 0.95 multiplied by itself once per step.

| Steps in the run | Chance that every step is right |
| --- | --- |
| 1 | 95% |
| 3 | 86% |
| 5 | 77% |
| 10 | 60% |

```mermaid
xychart-beta
    title "Chance that a whole run is right at 95 percent per step"
    x-axis "Steps in the run" [1, 3, 5, 10]
    y-axis "Percent" 0 --> 100
    bar [95, 86, 77, 60]
```

The chart shows the same four numbers as bars, falling from 95% for one step to 60% for ten. Real agents can notice and repair some mistakes, so this is a warning about length and no forecast.

Use these questions in order. Stop at the first yes.

1. Can exact values decide the route? Use a rule.
2. Can you draw every path on one page, with one step that needs language understanding? Use a model step inside a fixed path.
3. Does each action depend on what the last one returned, in ways you cannot list ahead of time? Consider an agent, with budgets and a fallback.

Assigning a queue stops at question 2. Checking an outage looks like question 3, but the order is always the same: area, then outage. You could write those two lookups as fixed code. The agent earns its place only when the next lookup really varies from case to case.

When reviewing the pilot, count both the requests routed automatically and the mistakes among those requests. A system that sends nearly everything to staff can look accurate while saving very little work.

## Worked example

Use a cutoff of 0.85 for model suggestions. The model may suggest only billing or network. Four requests arrive. Before you read the table, predict where each one goes under the assisted path.

| Request | Form category | Model suggestion | Score |
| --- | --- | --- | --- |
| Message mentions a modem | billing | Not asked | None |
| "My modem keeps rebooting" | None | network | 0.93 |
| "My plan stopped working" | None | billing | 0.51 |
| Other request | None | refund | 0.99 |

1. **The billing form.** The category is `billing`, which is on the allowed list. The rule assigns it and the model is never asked. The modem in the message changes nothing.
2. **The rebooting modem.** There is no category. The suggestion `network` is allowed. The score 0.93 is at least 0.85. Both tests pass, so it goes to network.
3. **The plan that stopped working.** The suggestion `billing` is allowed. The score 0.51 is below 0.85. One test fails, so it goes to staff.
4. **The other request.** The score 0.99 is very high. The suggestion `refund` is not on the allowed list. One test fails, so it goes to staff.

Compare the two paths for each request.

| Request | Fixed path | Assisted path and reason |
| --- | --- | --- |
| Billing selected, message mentions a modem | Billing | Billing because the customer chose it |
| "My modem keeps rebooting" | Staff | Network because 0.93 clears the cutoff |
| "My plan stopped working" | Staff | Staff because 0.51 falls below the cutoff |
| Other request | Staff | Staff because "refund" is outside the allowed choices even at 0.99 |

Only the second request changes queues. That is one message saved from manual sorting out of four, with no wrong assignment.

The program below runs these four requests. It uses simulated model choices, and short keys stand for the messages. Each of the first four output lines shows the fixed result, then the assisted result. After that it runs the two agent loops from Steps 3 and 4. The function `scripted_model` plays the part of the model. It looks at the history and returns a reply that a person wrote in advance.

#### The Python you need to read the example

[ENG-02](../ENG-02/README.md#how-it-works) explains the basics, such as functions, loops, dictionaries, lists and `assert`. These pieces go beyond it.

| Code | What it means |
| --- | --- |
| `allowed = {"billing", "network"}` | A **set**, a collection that holds each item once. `x in allowed` asks whether an item is there |
| `proposals.get(message, ("unknown", 0))` | Look up the message, or use the pair in brackets when it is missing |
| `name if test else "staff"` | Gives `name` when the test is true, and `"staff"` when it is not |
| `0.85 <= score <= 1` | True when the score lies between the two limits |
| `history[-1]` | The last item of the list |
| `tools[name](value)` | Look up a function in the dictionary, then call it |
| `f"answer at step {step}"` | An **f-string**. Python replaces the part in braces with its value |
| `lambda phone: "North"` | A small function with no name. It takes a phone number and always returns `North` |
| `dict(working, outage_status=...)` | A copy of `working` with one entry replaced |
| `good.startswith("answer")` | True when the text begins with that word |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AGT-01`.

<!-- run-example -->
```python
allowed = {"billing", "network"}
proposals = {"modem": ("network", 0.93),
             "plan": ("billing", 0.51),
             "other": ("refund", 0.99)}

def route(category, message, assisted):
    if category in allowed:
        return category
    if not assisted:
        return "staff"
    name, score = proposals.get(message, ("unknown", 0))
    return name if name in allowed and 0.85 <= score <= 1 else "staff"

for category, message in [("billing", "modem"), (None, "modem"),
                          (None, "plan"), (None, "other")]:
    print(route(category, message, False), route(category, message, True))
assert route("billing", "modem", True) == "billing"
assert route(None, "plan", True) == "staff"
assert route(None, "other", True) == "staff"

def scripted_model(history):
    """Stands in for a model. A person wrote every reply below by hand."""
    if not history:
        return "find_area", "4417"
    last_tool, last_result = history[-1]
    if last_tool == "find_area":
        return "outage_status", last_result
    if last_result == "service busy":
        return "outage_status", "North"
    return "answer", "Known outage in North, repair expected 18:00"

def run_agent(tools, max_steps):
    history = []                                  # what the model can see
    for step in range(1, max_steps + 1):
        name, value = scripted_model(history)     # one model reply
        if name == "answer":
            return f"answer at step {step}: {value}"
        result = tools[name](value) if name in tools else "no such tool"
        print(f"  step {step}: {name}({value}) -> {result}")
        history.append((name, result))
    return f"stopped after {max_steps} steps: send to staff"

working = {"find_area": lambda phone: "North",
           "outage_status": lambda area: "outage, repair 18:00"}
broken = dict(working, outage_status=lambda area: "service busy")
good = run_agent(working, max_steps=4)
print(good)
bad = run_agent(broken, max_steps=4)
print(bad)
assert good.startswith("answer at step 3")
assert bad.startswith("stopped after 4 steps")
```

```text
billing billing
staff network
staff staff
staff staff
  step 1: find_area(4417) -> North
  step 2: outage_status(North) -> outage, repair 18:00
answer at step 3: Known outage in North, repair expected 18:00
  step 1: find_area(4417) -> North
  step 2: outage_status(North) -> service busy
  step 3: outage_status(North) -> service busy
  step 4: outage_status(North) -> service busy
stopped after 4 steps: send to staff
```

</details>

Three lines carry the design. `range(1, max_steps + 1)` is the step budget, and the model cannot change it. `if name in tools` is the allowed list, so a request for an unknown tool runs nothing. The last `return` is the fallback. The healthy run needs three steps, so a budget of two would have stopped it before it could answer.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Building an agent for a path you can already draw | Each run costs more and takes a different route, and nobody can explain a bad one | Write the known path as code and keep the model for the one step that needs language |
| Treating a score of 0.85 as "right 85% of the time" | The team trusts a number that nobody has compared with real outcomes | Label a sample by hand and measure errors at several score levels |
| Checking the score and skipping the allowed list | "Refund" at 0.99 is accepted and lands in a queue that does not exist | Test the destination and the score separately |
| Putting the step limit in the prompt | The loop repeats a failing lookup until someone notices the bill | Count steps in your own code and stop there |
| Reporting only accuracy on routed messages | A router that sends 99% to staff looks perfect | Report how many were routed, how many were wrong and how much staff time was saved |

## Field case

### A high routing score hides a second request

A broadband customer writes “My router is down and I was charged twice.” The model proposes network with a score of 0.96. The network team fixes the outage. Billing never sees the duplicate charge.

The **unit of work** matters. One message can contain two requests, yet a single-choice router can express only one destination. Inspect this synthetic review of ten messages.

| Message type | Messages | Requests | Requests correctly assigned |
| --- | --- | --- | --- |
| Billing only | 4 | 4 | 4 |
| Network only | 4 | 4 | 4 |
| Both | 2 | 4 | 2 |

Every message reached a relevant team. Only 10 of 12 requests reached the right owner. Raising the cutoff might send uncertain messages to staff, but a confident single label still has no place to put the second request.

Add a structured option called `multiple`. Ask a coordinator to review those cases and own the customer reply. Review some apparently simple cases too, or you will never learn how often the model misses a second request.

**Different staffing.** Only one coordinator review is available. Both mixed messages are recognized. If the other goes only to network, what is the best request coverage?

<details>
<summary>Account for every request</summary>

The eight simple requests, two from the reviewed message and one from the other give 11/12. Keep the unassigned billing request visible as pending. Reaching both teams requires another owner or a tested way to create linked tasks.

</details>

## Practice

### 1. Basic · Predict the route and the stop

Answer both parts without running code.

1. The first message in the worked example mentions a modem but the form says billing. Which queue gets it?
2. The healthy agent run from Step 3 gets a budget of two steps. What is the last thing it does, and what does the customer’s call get?

<details>
<summary>Check your reasoning</summary>

1. Billing. Both paths honor the selected category. This test makes the precedence rule explicit so a surprising result can be discussed with support.
2. Step 2 runs `outage_status` and gets the outage. The budget is now used, so the model is never called a third time and no answer is written. The call goes to staff. The information was found and then wasted, which is why you look at records of real runs before you set a budget, and pass the history to the person who takes over.

</details>

### 2. Intermediate · Test the missing-model path in five minutes

1. Draw the fixed and assisted routes for an uncategorized message with no classifier result. Then draw them again for a customer who selected “network”.
2. Add calls to `route` with a new message key, `"missing"`, to a scratch copy. Try each category choice with `assisted` set to both true and false.
3. Check where the four requests end up. Name a metric that could look better while harming customers and pair it with a safety check.

<details>
<summary>Check your work</summary>

`assert route(None, "missing", True) == "staff"` exercises the absent result. Catch timeouts at the same boundary in production. Fewer manual reviews can hide more misroutes. Track both using human-checked destinations.
Both uncategorized requests go to staff. Both explicitly categorized requests go to network. A fallback handles missing proposals without losing the customer’s original selection.

</details>

### 3. Advanced · Choose a cutoff from evidence, then try to break your choice

Allow 45 to 60 minutes. Use only the Python standard library.

The provider ran the router in the background for two weeks. The model made suggestions and nobody acted on them. A person then wrote down which queues each ticket really needed. Operations gives you two costs. A ticket sorted by staff takes 3 minutes. A misrouted ticket takes 15 minutes, because the wrong team reads it and sends it back. A ticket that needed both queues and reached only one counts as misrouted.

Copy this fictional data into a new file. Each row holds the proposed queue, the score and the queues the ticket really needed. In Python, `.97` means 0.97 and `{B, N}` is a set that holds both queues.

```python
B, N = "billing", "network"
WEEK_1 = [(N, .97, {N}), (B, .95, {B}), (N, .96, {B, N}), (B, .93, {B}),
          (N, .91, {N}), (N, .90, {N}), (B, .88, {B}), (N, .86, {B}),
          (B, .84, {B}), (N, .81, {N}), (B, .78, {N}), (N, .74, {N}),
          (B, .69, {B}), (N, .63, {B}), (B, .55, {N}), ("refund", .99, {B})]
WEEK_2 = [(N, .98, {N}), (B, .96, {B}), (N, .94, {N}), (B, .92, {N}),
          (N, .95, {B, N}), (N, .91, {N}), (B, .87, {B}), (N, .83, {N}),
          (B, .79, {B}), (N, .72, {B}), (B, .66, {B}), (N, .58, {N})]
```

1. For cutoffs 0.95, 0.90, 0.85, 0.70 and 0.50, print how many week 1 tickets are routed automatically, how many of those are wrong and the total staff minutes.
2. Repeat with the `multiple` option from the field case. Assume the model spots every mixed ticket and that a person handles each one at the normal 3 minutes.
3. Compare every result with sending all tickets to staff. Choose a cutoff.
4. Test that one cutoff on week 2, once. Write a three-sentence recommendation to the support manager.

<details>
<summary>Compare with a worked solution</summary>

The solution uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `auto = wrong = 0` | Set two counters to 0 in one line |
| `auto += 1` | Add 1 to the counter |
| `wrong += needed != {queue}` | Add 1 when the two sets differ and 0 when they match. Python counts true as 1 and false as 0 |
| `len(needed) > 1` | True when the ticket needed more than one queue |
| `f"{cutoff:.2f}"` and `{auto:2}` | Show the value with two decimals, and pad a number to two characters so the columns line up |
| `score(WEEK_1, c, True)[2]` | The third item of the result, which is the staff minutes |
| `min(options, key=lambda c: ...)` | The option with the smallest value of the expression after the colon. `lambda c:` is a small function with no name |

```python
B, N = "billing", "network"
# (proposed queue, score, queues the ticket really needed)
WEEK_1 = [(N, .97, {N}), (B, .95, {B}), (N, .96, {B, N}), (B, .93, {B}),
          (N, .91, {N}), (N, .90, {N}), (B, .88, {B}), (N, .86, {B}),
          (B, .84, {B}), (N, .81, {N}), (B, .78, {N}), (N, .74, {N}),
          (B, .69, {B}), (N, .63, {B}), (B, .55, {N}), ("refund", .99, {B})]
WEEK_2 = [(N, .98, {N}), (B, .96, {B}), (N, .94, {N}), (B, .92, {N}),
          (N, .95, {B, N}), (N, .91, {N}), (B, .87, {B}), (N, .83, {N}),
          (B, .79, {B}), (N, .72, {B}), (B, .66, {B}), (N, .58, {N})]
REVIEW, MISROUTE = 3, 15                 # minutes of staff time per ticket

def score(tickets, cutoff, multiple):
    auto = wrong = 0
    for queue, confidence, needed in tickets:
        if multiple and len(needed) > 1:
            queue = "multiple"           # assumes every mixed ticket is spotted
        if queue in (B, N) and confidence >= cutoff:
            auto += 1
            wrong += needed != {queue}   # a missed second request counts too
    staff = len(tickets) - auto
    return auto, wrong, staff * REVIEW + wrong * MISROUTE

for multiple in (False, True):
    print("with multiple" if multiple else "one queue only")
    for cutoff in (.95, .90, .85, .70, .50):
        auto, wrong, minutes = score(WEEK_1, cutoff, multiple)
        print(f"  cutoff {cutoff:.2f}: auto {auto:2} wrong {wrong} minutes {minutes}")
print("everything to staff:", len(WEEK_1) * REVIEW, "minutes")

best = min((.95, .90, .85, .70, .50), key=lambda c: score(WEEK_1, c, True)[2])
print(f"chosen {best:.2f}; week 2 gives", score(WEEK_2, best, True),
      "against", len(WEEK_2) * REVIEW, "for staff alone")
assert best == .90 and score(WEEK_1, best, True) == (5, 0, 33)
```

```text
one queue only
  cutoff 0.95: auto  3 wrong 1 minutes 54
  cutoff 0.90: auto  6 wrong 1 minutes 45
  cutoff 0.85: auto  8 wrong 2 minutes 54
  cutoff 0.70: auto 12 wrong 3 minutes 57
  cutoff 0.50: auto 15 wrong 5 minutes 78
with multiple
  cutoff 0.95: auto  2 wrong 0 minutes 42
  cutoff 0.90: auto  5 wrong 0 minutes 33
  cutoff 0.85: auto  7 wrong 1 minutes 42
  cutoff 0.70: auto 11 wrong 2 minutes 45
  cutoff 0.50: auto 14 wrong 4 minutes 66
everything to staff: 48 minutes
chosen 0.90; week 2 gives (5, 1, 36) against 36 for staff alone
```

Read the result in this order.

- **One queue only.** Staff alone need 48 minutes. Only the 0.90 cutoff beats that, by 3 minutes. Every other cutoff is worse than doing nothing. The mixed ticket at 0.96 is wrong at every cutoff on the list, and it alone costs 15 minutes.
- **With `multiple`.** The best cutoff is 0.90 at 33 minutes. Five tickets are routed with no mistake and eleven go to staff, so 11 × 3 = 33. At 0.85 two more tickets are routed and one of them is wrong, so the total rises to 42.
- **Week 2.** The same cutoff routes five tickets and gets one wrong. That gives 7 × 3 + 15 = 36 minutes, exactly what staff need alone. The saving from week 1 has vanished.

A good recommendation says so. For example: "The router saved 15 of 48 minutes in week 1 and nothing in week 2. One expensive mistake decides the result at this volume. Keep it in the background for another month and check the assumption that every mixed ticket is spotted." A reviewer would look for three things: you picked the cutoff on one week and tested it on another, you compared with doing nothing, and you stated the assumption behind `multiple`.

</details>

## Quiz

1. Where is language interpretation most helpful?
   - A. An explicit billing selection
   - B. A free-text report with no selected category
   - C. Checking whether a queue name is allowed

2. A customer reports an outage and a duplicate charge. The router sends the entire message only to network. What would reveal the missed work?
   - A. The fraction of messages assigned at least once
   - B. The share of individual requests reaching the right team
   - C. The average score of messages sent to network

3. How could a team decide whether to trust a proposed 0.85 cutoff?
   - A. Count how often the model returns any answer.
   - B. Assume that every score of 0.85 is accurate 85% of the time.
   - C. Compare actual routing errors with human labels across score ranges.

<details>
<summary>Answers and explanations</summary>

1. **B** — A model can interpret varied wording. Exact selections and membership checks already have defined rules.
2. **B** — One assignment can satisfy the message-level metric while leaving the billing request without an owner.
3. **C** — Scores need calibration on representative cases before they can guide consequential actions.

</details>

## Interview

**Two minutes.** The customer wants automated credits next. What decisions should change? Score one point for each item.

- Explain the value of free-text classification.
- Preserve deterministic validation.
- Separate queue selection from payment approval.

## Handoff

Ask the queue manager to compare routing accuracy and staff workload in shadow mode, where suggestions are recorded and nobody acts on them. The queue manager owns the labeled sample. You own the comparison. No billing writes are authorized by this experiment.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**The words vary, so ask what a team means.** Some people call any product with a model in it an agent. Anthropic’s guide [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) draws the line this lesson uses. In a workflow, models and tools follow code paths written in advance. In an agent, the model directs its own process and tool use. The guide advises starting with the simplest solution and adding complexity only when it improves the result. It was published in December 2024, and a note at the top says much of the tooling it describes has changed since. Use it for the definitions and check the tools elsewhere.

**Fixed paths come in a few common shapes.** You will meet these names in design reviews.

| Shape | What happens | Broadband example |
| --- | --- | --- |
| Routing | One step picks a path | This lesson’s queue choice |
| Chaining | Each step uses the previous output, with checks between | Extract the fault, then draft a reply |
| Parallel work | Independent steps run at once and are combined | One check for tone and one for account data |
| Agent loop | The model picks each step until a stop condition | Diagnose an unusual fault across several systems |

**The loop is the same everywhere, with different names.** Anthropic’s [tool use documentation](https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works) describes a `while` loop that continues as long as the reply’s stop reason says a tool was requested. Your code handles every other stop reason too, including a reply that was cut off. The [OpenAI Agents SDK](https://github.com/openai/openai-agents-python/blob/v0.30.0/docs/running_agents.md#the-agent-loop) calls a step a turn, and raises an error when a run would exceed `max_turns`. When you meet a new framework, find three things first: where the loop is, what stops it and what the default limit is.

**Some tools run on the provider’s side.** Anthropic’s page also describes tools, such as web search, that Anthropic runs on its own servers. The model still only asks. The difference is that your program does not carry out the request, so it cannot check each one first. Find out which kind you are using before you promise a customer that your code checks everything.

**Team habits that prevent surprises.**

- Keep a trace of every run: each request, each result and the reason it stopped. Without one you cannot explain a bad answer.
- Run a new router in shadow mode before it acts. [EVA-01](../EVA-01/README.md) shows how to score one.
- Review a sample of the confident cases as well as the doubtful ones. The field case shows why.
- Record the model version with every decision. A new version can shift the scores and quietly move your cutoff.

**Where this lesson’s version breaks.** Real messages do not arrive as short keys. A real model can return text that is not in the agreed format, so the checks from AIM-04 come first. Scores that a model writes about itself deserve extra suspicion until you have tested them.

### A real case

In 2024 four researchers asked whether software repair really needs an agent. Their paper, [Agentless](https://arxiv.org/abs/2407.01489), describes a fixed process with three phases. First find the place in the code to change. Then write candidate fixes. Then test the candidates and choose one. A model does the language work inside each phase, and it never decides what happens next.

They tested it on SWE-bench Lite, a public set of 300 real software problems. The fixed process solved 96 of them, which is 32%, at an average cost of $0.70 per problem. In their October 2024 revision they report that this was the best result among the open-source agents they compared. Several closed-source tools scored higher. The authors also list what made agents hard to work with. A run could reach 30 or 40 turns, which made it very hard to understand and debug. A wrong step could also spoil the decisions after it.

Take two things from this. The simple design was worth building first, because it gave everyone a baseline to beat. And the comparison means something because every system faced the same 300 problems. It is not perfect. The authors took the other tools' scores from published results, and the tools used different models. The scores belong to the models of 2024, so do not quote them as today’s ranking. Quote the method: build the fixed path, measure it, then ask whether an agent beats it by enough to pay for itself.

### Project task

Build the same assistant three ways and let the numbers choose. It takes 60 to 90 minutes with Python alone. The habit prepares you for [CAP-05](../CAP-05/README.md), where you build a complete agent with approvals.

The setting is fictional. A public library gets messages about renewals, room bookings and broken equipment. Write 20 messages yourself and label each with the correct desk. Make at least three of them need two desks and three of them unclear. Let three more ask the same kind of question, such as "Is my room still booked?"

Use these invented costs. A person needs 3 minutes to sort a message by hand and 3 minutes to look up a booking. A message sent to the wrong desk costs 15 minutes. A message that needs two desks and reaches only one counts as wrong.

1. **Build the basic version.** Write a rule that routes by exact form category and by a few exact keywords. Send everything else to staff.
   *Acceptance check:* a table shows, for all 20 messages, the chosen desk, the correct desk and whether a person was needed. The counts add up to 20.
2. **Extend it.** Add a model step. Write each suggestion and score by hand in a dictionary, including two confident wrong ones. Check the allowed list and a cutoff. Then add an agent loop for the booking questions. Each one needs two lookups: the member’s number, then the booking.
   *Acceptance check:* the agent prints one line per step, including the step that gives the answer. It answers a booking question at step 3. In a separate test, a request for a tool that does not exist runs nothing.
3. **Harden it.** Make one lookup always reply "service busy". Give the loop a budget of four steps. Save every agent run to a file, `runs.json`, as a list of steps with a stop reason.
   *Acceptance check:* open `runs.json` after the program ends. The broken run shows four steps, the reason it stopped and that the message went to staff. Then make two small tables of staff minutes, mistakes and model calls. The first compares the rule with the model step on sorting all 20 messages. The second covers only the booking questions, and compares a person, the same two lookups written as fixed code, and the agent. The agent does not sort messages, so it has no place in the first table. You can say in two sentences which design you would ship for each kind of message.

### Keep learning

- [What is an agent?](https://huggingface.co/learn/agents-course/unit1/what-are-agents) from the free Hugging Face agents course. It includes a table of increasing levels of agency, from a simple processor to an agent that starts other agents. Suits a Basic or Intermediate reader.
- [The thought, action and observation cycle](https://huggingface.co/learn/agents-course/unit1/agent-steps-and-structure) from the same course. It walks through one weather request step by step, like the trace in this lesson. Suits a Basic or Intermediate reader.
- [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) by Anthropic. Read the parts on when to use agents and on routing. Suits an Intermediate reader.
- [How tool use works](https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works) in Anthropic’s documentation. Read "The agentic loop" to see the loop as a provider defines it, and "When to use tools" for the cases that do not need one. Suits an Intermediate reader.
- [ReAct](https://arxiv.org/abs/2210.03629) by Yao and others. This 2022 paper describes a model that alternates short reasoning with actions and reads each result before it goes on. Suits an Advanced reader.

## Sources

- [Anthropic workflow examples](https://github.com/anthropics/anthropic-cookbook/blob/main/patterns/agents/basic_workflows.ipynb) illustrate routing, sequential extraction and parallel work.
- [OpenAI Agents guide](https://github.com/openai/openai-agents-python/blob/v0.30.0/docs/agents.md#output-types) describes model instructions, structured results and tools.
- [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) defines workflows and agents, names the common patterns and recommends the simplest design that works. Opened 25 December 2026.
- [How tool use works](https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works) states that the model only emits requests and that the application drives the loop. Opened 25 December 2026.
- [OpenAI Agents SDK, the agent loop](https://github.com/openai/openai-agents-python/blob/v0.30.0/docs/running_agents.md#the-agent-loop) documents turns and the `max_turns` limit.
- [Agentless](https://arxiv.org/abs/2407.01489), version 2, reports the three-phase process, the 96 fixes, the 32% result and the $0.70 cost.

---

[Tools and agents](../../topics/AGT.md) · [Function calling and validation →](../AGT-02/README.md)
