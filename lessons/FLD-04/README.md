# FLD-04 · Runbooks and technical handoff

[Home](../../README.md) / [Customer delivery](../../topics/FLD.md) / Lesson 4 of 8

**40 minutes** · Intermediate · Field exercise · Python 3.10+ for the example · Builds on [OPS-06](../OPS-06/README.md), [FLD-01](../FLD-01/README.md)

**Goal.** Write recovery instructions another operator can follow without asking the author for help.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is a field exercise in writing instructions and watching someone else follow them. You will write a one-page procedure, hand it to a partner and stay quiet while they use it. You need a text editor and, ideally, a partner for ten minutes. The Python example stands in for the system being repaired, and you can follow the numbers without running it.

Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Explain why a service that answers every request can still be failing its users, as in [OPS-06](../OPS-06/README.md#scenario).
- Watch someone attempt a task without helping, and record whether they finished unaided, as in [FLD-01](../FLD-01/README.md#worked-example).
- Recognize that a web service replying “200 OK” means the request succeeded. [MDN’s page on 200 OK](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/200) explains it in a few lines.
- Optional. Run one command in a terminal for the Python check. [ENG-01](../ENG-01/README.md) teaches that.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Runbook.** A written procedure for one task. Each step gives an action, the result to expect and what to do if the result is different. New in this lesson.
- **Fixture.** A known input with an agreed result, kept for testing. It does not change from day to day. New in this lesson.
- **Fallback.** The earlier, working way of doing something that you return to when a change goes wrong. New in this lesson.
- **Drill.** A practice run of a runbook when nothing is broken, done by someone other than its author. New in this lesson.
- **Feature flag.** A switch that turns a feature on or off for some users or sites without installing new software. Taught in [OPS-04](../OPS-04/README.md).
- **Unaided.** Finished without a hint or an explanation from you. Taught in [FLD-01](../FLD-01/README.md).
- **Escalate.** To ask a named person to take over or decide something, with a deadline. Taught in [FLD-03](../FLD-03/README.md).
- **Health check.** An automatic test of whether a service is running and replying. It does not test whether the replies are correct.

**Ready check**

Answer both in your head before you open them.

<details>
<summary>1. A status page is green and the service replies to every request. Does that prove the replies are correct?</summary>

No. In [OPS-06](../OPS-06/README.md#scenario) a dispatcher sees a green status page while trucks follow old routes. A reply can arrive on time and still carry an outdated or wrong value.

</details>

<details>
<summary>2. Your partner asks “which button?” and you point at it. They then finish the task. How do you record the attempt?</summary>

As assisted. Your hint changed the trial, so it cannot show that the instructions work alone. If that is unfamiliar, revisit [FLD-01](../FLD-01/README.md#key-idea).

</details>

**Pick your path.** New to operations documents: read in order. Have written or followed a runbook before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A **runbook** gives someone an action, the result to expect and a choice if the result is wrong. Include how to return to the last working state.

Compare “Check the printer” with “Print one test label. If the barcode is blank, switch to the backup printer and scan the replacement label before sending an order.” The second instruction gives the operator a way to know when to stop.

A good recipe works the same way. “Bake until done” only helps a cook who already knows what done looks like. “Bake for 25 minutes at 180 degrees. A skewer pushed into the middle comes out clean. If it comes out wet, bake for 5 more minutes and test again” lets a first-time baker succeed, and tells them what to do when the first test fails. The person who wrote the recipe is not in the kitchen. The person who wrote the runbook will not be in the store.

Every step in a runbook has three parts.

| Part | Question it answers | Weak version | Strong version |
| --- | --- | --- | --- |
| Action | What exactly do I do? | “Check the estimator.” | “Run the three-item test order.” |
| Expected result | What should I see if all is well? | “Make sure it looks right.” | “The estimate is 15 minutes.” |
| If not | What do I do when I see something else? | “Fix any problems.” | “Stop. Change nothing. Contact the shift lead.” |

Start a recovery procedure with the information a new operator lacks. Which site is affected? Who may change the setting? What is the last known working value? How can the operator test without affecting a customer?

A **fixture** is a known input with an agreed result. Choose an input you can run on both systems. Write down the expected result for each version. Reusing an input whose price, address or stock level changes every hour makes it hard to tell whether the service or the test has changed.

**Why a customer cares.** You will leave. The pilot ends, or you are asleep, or you are on a plane when something breaks at opening time. If the only instructions are in your head, the customer’s staff can either wait for you or guess. A runbook that a stranger can follow turns your knowledge into something the customer owns.

> [!NOTE]
> A runbook is tested by a person, the way code is tested by running it. Until someone else has followed it without your help, you have a draft.

## Scenario

A store manager needs to disable a broken pickup estimator before opening. The only engineer who knows its settings is unavailable. Write a **runbook**, a procedure another person can follow under pressure. A running process can still give the wrong answer.

The **pickup estimator** tells a customer how many minutes it will be until their order is ready to collect. The current version is called Classic. A new one, version two, is being tried at one store. Each store has its own switch, a feature flag, that chooses which version its customers see.

Four people are involved.

| Person | What they need | What they do not have |
| --- | --- | --- |
| Store manager | To open on time with correct pickup promises | Any knowledge of how the estimator is built |
| Shift lead | To know whether to keep the trial running | Time to read a long document |
| The engineer who built it | To be able to sleep | A way to be reached this morning |
| You | A procedure that works without either of you in the room | A second chance if the first version is unclear |

The constraint is pressure. The person following your page is busy, a little anxious and has never seen the admin screen. Success is that they restore correct pickup times, prove it with a test and write down what they did, all without phoning anyone.

### How it works

A runbook page has two halves. The top says when to use it and what you need. The bottom is the steps.

| Section of the page | What it tells the operator |
| --- | --- |
| Purpose and when to use it | Whether this is the right page for the problem in front of them |
| Who may run it and what access they need | Whether they can start, or must fetch someone |
| Where the switch is and its allowed values | The exact screen and setting |
| Fixture | The test input and the expected result for each version |
| Steps | Action, expected result and what to do otherwise |
| Record | What to write down, and where |
| Owner and last drill | Who keeps the page correct, and when someone last proved it works |

The steps follow one shape, whatever the system. You check that the fallback works before you change anything. You make the change at one site. You test with the fixture. If the test fails, you go back and test again.

```mermaid
flowchart TD
    A[Record current version] --> B[Enable new estimator on one store]
    B --> C{Known order returns 12 minutes?}
    C -->|Yes| D[Record result]
    C -->|No| E[Disable and verify old estimate]
```

The diagram starts by recording the current version. You then enable the new estimator at one store and ask one question: does the known order return 12 minutes? If yes, you record the result. If no, you disable the new version and verify that the old estimate is back.

Notice the last box. It says “disable and verify”. Turning the switch off is an action. Seeing the old, correct number again is the evidence that the action worked.

## Worked example

You will read a finished runbook page, follow two runs with real numbers and see why the last check matters.

### Step 1. Read the page

The agreed fixture is a three-item order. Classic estimates five minutes per item. Version two should use four. So the same order returns 3 × 5 = 15 minutes on Classic and 3 × 4 = 12 minutes on version two.

Here is the page.

| RB-07 | Switch one store between Classic and version two of the pickup estimator |
| --- | --- |
| Use it when | A store is joining the version two trial, or version two is showing wrong pickup times. If version two is already on and wrong, start at step 3. |
| Who may run it | The store manager or shift lead on duty. No engineer is needed. |
| Access needed | A manager sign-in to the store admin screen. |
| The switch | Store admin, then Pickup settings, then Estimator version. The values are Classic and Version two. It applies to this store only. |
| Fixture | Test order T-3. Three items, marked as a test so nothing is prepared. Classic returns 15 minutes. Version two returns 12. |
| Record | The time, your name, each result you saw and the version you left on. Write it on the checklist in the manager’s folder. |
| Owner | The store lead. The last drill date and the name of the person who ran it are on the checklist. |

| Step | Do this | Expect | If you see something else |
| ---: | --- | --- | --- |
| 1 | With the switch on Classic, run test order T-3. | 15 minutes | Stop. Change nothing. Contact the shift lead. |
| 2 | Set Estimator version to Version two. Run T-3 again. Write down the version and the minutes. If you see 12, you have finished. Leave the store on Version two. | 12 minutes | Go to step 3. |
| 3 | Set Estimator version to Classic. Run T-3 again. If you see 15, the store is back on Classic. Record it and tell the shift lead. | 15 minutes | Stop. Do not enable any other store. Escalate to the incident lead with both results. |

The page answers the four questions from the key idea. It names the site the switch applies to. It names who may change the setting. It gives the last known working value, 15. It gives a way to test without affecting a customer, the marked test order.

### Step 2. Follow a good setting

Version two has been set up correctly with four minutes per item. Trace the page.

| Step | Action | Observed | Matches? | What happens next |
| ---: | --- | ---: | --- | --- |
| 1 | T-3 on Classic | 15 | Yes | Continue |
| 2 | Switch to Version two, T-3 again | 12 | Yes | Stop here. Record the result. |

The store stays on version two. The operator has two numbers on the checklist and never needed step 3.

### Step 3. Try a bad setting

Now suppose someone typed 40 minutes per item into version two by mistake. Before you read the table, predict what the operator sees at step 2.

| Step | Action | Observed | Matches? | What happens next |
| ---: | --- | ---: | --- | --- |
| 1 | T-3 on Classic | 15 | Yes | Continue |
| 2 | Switch to Version two, T-3 again | 120 | No | Go to step 3 |
| 3 | Switch to Classic, T-3 again | 15 | Yes | Record. The store is back on Classic. |

A mistaken value of 40 minutes per item makes the estimate jump to 3 × 40 = 120 minutes. The operator disables version two and verifies that the same order returns to 15 minutes. That final check establishes that the fallback worked.

The store manager in the scenario joins at the last row. Version two is already on and wrong, so the page sends them straight to step 3: switch to Classic, run T-3 and expect 15.

```mermaid
sequenceDiagram
    participant O as Operator
    participant E as Estimator
    participant L as Shift lead
    O->>E: Test order on Classic
    E-->>O: 15 minutes
    O->>E: Switch to version two and test again
    E-->>O: 120 minutes
    O->>E: Switch to Classic and test again
    E-->>O: 15 minutes
    O->>L: Version two disabled and fallback verified
```

The diagram shows the operator, the estimator and the shift lead. The operator runs the test order on Classic and gets 15 minutes. They switch to version two, test again and get 120 minutes. They switch back to Classic, test again and get 15 minutes. Only then do they tell the shift lead that version two is disabled and the fallback is verified.

Think about what a health check would have reported during this run. The estimator was running the whole time. It replied to every request. A monitor that asks “are you there?” would have stayed green while customers were told to come back in two hours. Only the fixture, with its agreed answer, caught the fault.

<details>
<summary>View the Python example and expected output</summary>

You do not need this code to finish the lesson. It is a toy version of the estimator and of the three steps on the page. `estimate` returns the minutes for the three-item order: five per item on Classic, or the configured rate when version two is enabled. `deploy` follows the runbook and returns three values: what version two returned, whether it was kept, and the final estimate. From the repository root, run `python3 tools/example.py FLD-04`.

If you would like to read the code, [ENG-02](../ENG-02/README.md) explains functions, tuples and `assert`. These pieces are new.

| Code | What it means |
| --- | --- |
| `per_item if enabled else 5` | One value or the other. It is `per_item` when `enabled` is true |
| `keep = observed == 12` | Compare first, then store the answer, `True` or `False`, under the name `keep` |
| `estimate(keep, rate)` | Run the estimate once more with version two on or off, as `keep` says |

<!-- run-example -->
```python
def estimate(enabled, per_item):
    """Minutes for the three-item test order."""
    return 3 * (per_item if enabled else 5)   # Classic always uses 5 per item


def deploy(rate):
    assert estimate(False, rate) == 15        # step 1: Classic must return 15
    observed = estimate(True, rate)           # step 2: enable version two and test
    keep = observed == 12                     # keep it only if the fixture matches
    return observed, keep, estimate(keep, rate)  # step 3: final check after any fallback


assert deploy(4) == (12, True, 12)            # good setting: version two stays on
assert deploy(0) == (0, False, 15)            # bad setting: fall back to 15
print("New estimate, enabled, final estimate", deploy(40))
```

```text
New estimate, enabled, final estimate (120, False, 15)
```

</details>

The printed line is the bad run from step 3: version two returned 120, it was not kept, and the final estimate is 15. The first assertion is the good run from step 2.

### Step 4. Rewrite weak lines

Most runbook lines start out weak. Rewriting them is the main skill.

| Weak line | What the operator cannot tell | Stronger line |
| --- | --- | --- |
| “Check the estimator is working.” | What to do, and what working looks like | “Run test order T-3. Expect 15 minutes.” |
| “Roll back if needed.” | How, and when it is needed | “If the result is not 12, set Estimator version to Classic. Run T-3 again. Expect 15.” |
| “Contact engineering if there are problems.” | Who, how, and with what information | “Call the shift lead on the duty phone. Give the store, the version and both test results.” |
| “Turn off the flag.” | Where the flag is and what it is called | “Store admin, then Pickup settings, then Estimator version. Choose Classic.” |

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| A step with no expected result | The operator finishes the action and cannot tell whether to go on. | Write the value they should see, such as 15 minutes. |
| Treating “the service replied” or “the flag is off” as recovery | The page is closed while customers still see 120 minutes. | End with the fixture and the result a customer would get. |
| Using live data as the test | The expected answer changes, and nobody knows whether the service or the input moved. | Keep one fixed test input with a written result for each version. |
| Testing the runbook yourself | You skip the steps you know by heart and never find the gaps. | Have someone else run it unaided. Add the first thing they had to ask. |
| Leaving the page unchanged when the system changes | The drill passes on paper and fails on the night. | Run a new drill whenever the switch, the fixture or the fallback changes. |

## Field case

### The fallback works in the console but the kiosk still says 120

The shift lead disables version two at the test store. A direct check of the classic service returns 15 minutes for the three-item order. The kiosk still displays 120. A newly opened browser at the same store shows 15.

This is a useful split in the evidence. A direct check tests the calculator. A customer also depends on which version the kiosk selected and whether it shows an older result. The observations narrow the fault without proving that caching caused it.

Add a verification step to the runbook.

1. Record the store, device, order size, time and displayed result. Preserve the original observation before refreshing.
2. On the affected kiosk, start a new estimate for the same three-item order without dispatching it. Expect 15. Compare the displayed version with the setting for that store.
3. If it still shows 120, keep the kiosk out of customer use and direct staff to the verified counter process. Escalate the conflicting results to the application owner.

Closing the incident after the direct check would leave the wrong promise on the sales floor. A blanket restart might also interrupt working stores.

**A second store reports 120 after a fresh request.** Which line in your handoff changes first?

<details>
<summary>Widen the investigation</summary>

Update the affected locations and stop further rollout. Verify each store’s effective setting and the shared service path. Ask the incident lead to coordinate a wider fallback. Keep the customer-facing test as the recovery condition at each affected location.

</details>

## Practice

### 1. Basic · Write one missing branch

The old estimator gives 18 minutes for three items before your test. Should you enable version two? Write the next line in the runbook.

<details>
<summary>Check your answer</summary>

Stop the rollout and contact the shift lead. Check the fixture and current configuration. If you cannot reproduce the known result of 15, you cannot verify the fallback.

</details>

### 2. Intermediate · Watch another operator recover

1. Ask a partner to copy the example. Start with the rate of 40, then change it to 4, then to 0.
2. Without coaching, have them record the observed estimate, active version and final estimate each time.
3. Time recovery and add the first instruction they had to ask about. If alone, close the guide and try using just your checklist.

<details>
<summary>Check your work</summary>

The good rate leaves version two enabled. Zero and 120 both trigger fallback to 15. A “service healthy” response would miss both faults. If your partner struggles to find the switch, add its exact location and expected value. For a real system add access requirements, a named owner, environment, approved rollback command and a tested contact route. The function models one check only.

</details>

### 3. Advanced · Turn the page into a script for two stores

The trial is growing from one store to two, A and B. The shift lead wants the runbook followed the same way every time and wants a written record of each check. Write a script that walks through RB-07 store by store, with these rules.

- Check Classic at a store before changing anything there. If that check fails, stop and enable nothing.
- Enable version two and run the fixture. If it returns 12, move on to the next store.
- If it does not return 12, switch back to Classic and run the fixture again. If that returns 15, stop. Do not go on to another store.
- If the fallback check also fails, stop and say that the incident lead must be called.
- Record every check as a line with the store, the step, the expected value and the observed value.

Test your script against four situations: both stores set up correctly, store B set to 40 minutes per item, Classic at store A returning 18, and store B set to 40 with a switch that will not go back to Classic.

Hand in the script, its output for the four situations and one sentence on what the script still cannot verify.

<details>
<summary>Compare with a worked solution</summary>

A correct solution produces four different endings.

| Situation | Checks logged | Final decision | Versions left on |
| --- | ---: | --- | --- |
| Both good | 4 | Done at every store | A on version two, B on version two |
| B has a bad setting | 5 | Stop at B, fallback verified | A on version two, B on Classic |
| Classic is wrong at A | 1 | Stop at A, nothing enabled | A on Classic, B on Classic |
| Switch is stuck at B | 5 | Escalate at B | A on version two, B still on version two |

**What the script cannot verify.** It checks the estimator’s answer. It does not look at a kiosk, so the stale screen in the [field case](#field-case) would pass. A real version needs a step that a person performs at the customer’s screen and types in.

**How to check yourself.** If your second situation ends with both stores on Classic, you rolled back store A, which had passed. If your third situation logs more than one check, you changed a setting before proving that the fallback works. If your fourth situation prints anything that reads as success, look at the last logged line: it expected 15 and observed 120.

This version models each store as a small object and replaces the operator’s eyes with a function call. It was run as shown.

Reading it is optional. These pieces go beyond the worked example in [ENG-02](../ENG-02/README.md).

| Code | What it means |
| --- | --- |
| `class Store:` | A **class** is a pattern for objects that keep their own data. `Store("A")` makes one |
| `def __init__(self, name, classic_rate=5, ...):` | Runs when a store is made. `self` is that store, and `self.name` is a value it keeps. Inputs with `=` may be left out |
| `store.switch("v2")` | Run the `switch` function that belongs to the store |
| `def check(...)` inside `run` | A helper function that only `run` uses. It can add lines to the `log` list above it |
| `continue` | Skip the rest of the loop and go to the next store |
| `log, decision = run(stores)` | Give the two returned values a name each |
| `f"{store.name} \| {step}"` | An **f-string**. Python replaces each part in braces with its value |
| `", ".join(... for s in stores)` | Build one piece of text for each store and join them with commas |

```python
FIXTURE_ITEMS = 3            # the agreed three-item test order
EXPECT = {"classic": 15, "v2": 12}


class Store:
    """A toy store. `stuck` models a switch that does not take effect."""

    def __init__(self, name, classic_rate=5, v2_rate=4, stuck=False):
        self.name, self.classic_rate, self.v2_rate = name, classic_rate, v2_rate
        self.stuck, self.version = stuck, "classic"

    def switch(self, version):
        if not (self.stuck and version == "classic"):
            self.version = version

    def estimate(self):
        rate = self.v2_rate if self.version == "v2" else self.classic_rate
        return FIXTURE_ITEMS * rate


def run(stores):
    """Follow the runbook store by store. Return the log and the final decision."""
    log = []

    def check(store, step, want):
        got = store.estimate()
        log.append(f"{store.name} | {step} | expected {want} | observed {got}")
        return got == want

    for store in stores:
        if not check(store, "1 verify classic", EXPECT["classic"]):
            return log, f"STOP at {store.name}: classic check failed, nothing enabled. Contact the shift lead."
        store.switch("v2")
        if check(store, "2 verify version two", EXPECT["v2"]):
            continue                      # this store passed, go on to the next one
        store.switch("classic")
        if check(store, "3 verify fallback", EXPECT["classic"]):
            return log, f"STOP at {store.name}: version two disabled and fallback verified. No further stores."
        return log, f"ESCALATE at {store.name}: fallback check failed. Keep kiosks out of use and call the incident lead."
    return log, "DONE: version two enabled and verified at every store."


CASES = {
    "both good": [Store("A"), Store("B")],
    "B has a bad setting": [Store("A"), Store("B", v2_rate=40)],
    "classic is wrong at A": [Store("A", classic_rate=6), Store("B")],
    "switch is stuck at B": [Store("A"), Store("B", v2_rate=40, stuck=True)],
}
for title, stores in CASES.items():
    log, decision = run(stores)
    print(f"-- {title}")
    for line in log:
        print("  ", line)
    print("  ", decision)
    print("   final versions:", ", ".join(f"{s.name}={s.version}" for s in stores))
```

```text
-- both good
   A | 1 verify classic | expected 15 | observed 15
   A | 2 verify version two | expected 12 | observed 12
   B | 1 verify classic | expected 15 | observed 15
   B | 2 verify version two | expected 12 | observed 12
   DONE: version two enabled and verified at every store.
   final versions: A=v2, B=v2
-- B has a bad setting
   A | 1 verify classic | expected 15 | observed 15
   A | 2 verify version two | expected 12 | observed 12
   B | 1 verify classic | expected 15 | observed 15
   B | 2 verify version two | expected 12 | observed 120
   B | 3 verify fallback | expected 15 | observed 15
   STOP at B: version two disabled and fallback verified. No further stores.
   final versions: A=v2, B=classic
-- classic is wrong at A
   A | 1 verify classic | expected 15 | observed 18
   STOP at A: classic check failed, nothing enabled. Contact the shift lead.
   final versions: A=classic, B=classic
-- switch is stuck at B
   A | 1 verify classic | expected 15 | observed 15
   A | 2 verify version two | expected 12 | observed 12
   B | 1 verify classic | expected 15 | observed 15
   B | 2 verify version two | expected 12 | observed 120
   B | 3 verify fallback | expected 15 | observed 120
   ESCALATE at B: fallback check failed. Keep kiosks out of use and call the incident lead.
   final versions: A=v2, B=v2
```

A reviewer would look for three things: the Classic check comes before any change, a failed store stops the rollout to later stores, and no path reports success after a failed fallback check.

</details>

## Quiz

1. The new estimator returns HTTP 200 and a result of 120 minutes. The agreed result is 12. What should happen?
   - A. Disable the change and verify the previous estimate
   - B. Keep the new version because the service is reachable
   - C. Wait for a server error

2. What is the best evidence a new operator can recover the service?
   - A. The author restored service during a recorded walkthrough
   - B. A peer restored the expected estimate using only the runbook
   - C. A peer located every control during a review of the checklist

3. The fallback also fails its known-order check. What should you do?
   - A. Report success because the flag was disabled
   - B. Stop expansion, record both results and escalate
   - C. Enable version two everywhere for comparison

<details>
<summary>Answers and explanations</summary>

1. **A** — The customer-visible result is wrong even though the service answered.
2. **B** — Unaided recovery tests both the procedure and its missing assumptions.
3. **B** — Disabling a flag is an action. A correct customer result is the recovery check.

</details>

## Interview

**Give a 90-second answer, then score it.** “The procedure is written down. Why might it still fail on the night?”

Give yourself one point for each observable behavior.

- You verify that the operator has the access the procedure needs.
- You describe watching someone else attempt it without your help.
- You test the fallback and judge it by the real output a customer would see.

Repeat until you can score three without reading.

## Handoff

When the runbook has survived a drill, hand it to the person who will own it. A good handoff gives an outcome, a limitation, a next action and an owner. Write yours, then compare.

> “RB-07 lets a manager switch one store between Classic and version two and prove which one customers are getting. This morning the shift lead used it without help, and recovered from a bad setting in four minutes. It checks the estimator’s answer for the test order. It does not yet check what a kiosk displays. The completed checklist is in the manager’s folder. You own the page from today. Please run another drill whenever the switch, the test order or the fallback changes, and write the date on the checklist.”

| Part | Where it appears in the note |
| --- | --- |
| Outcome | A manager can switch versions and prove the result, shown by an unaided recovery. |
| Limitation | The page does not yet check what a kiosk displays. |
| Next action | A new drill whenever the switch, the fixture or the fallback changes. |
| Owner | The store lead owns the page and the completed checklist. |

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 120 minutes.

### In the field

The lesson had one switch, one store and one page. A real project keeps the three-part step and adds storage, ownership and automation.

| | In this lesson | On a real project |
| --- | --- | --- |
| Where it lives | One page | A folder of pages in version control or a wiki, one page per task |
| Who owns it | The store lead | A named owner for each page, with the date it was last proved |
| How it is tested | A partner follows it once | Scheduled drills, and a re-test after every change to the system |
| The switch | One setting on an admin screen | Feature flags, deployment tools and commands that need the right access |

**What a runbook should contain.** The AWS Well-Architected Framework defines a runbook as a documented procedure that produces the same outcome every time, no matter who runs it. It asks each runbook to state the desired outcome, the tools and permissions needed, and the error handling and escalation path. It says to name an owner, to keep runbooks in a central, version-controlled place, and to validate a draft by giving it to a team member who did not write it, who performs the procedure using only the written steps. That last instruction is quiz question 2. AWS renumbered its practices on 16 November 2026. This one is now OPS05-BP01. Older pages that call it OPS07-BP03 are kept for historical reference only.

**Runbooks and playbooks.** Teams often keep two kinds of page. In the AWS wording, a playbook guides an investigation when the outcome is not yet known, and a runbook carries out a known procedure to reach a known outcome. When a playbook finds the cause, it points to the runbook that fixes it. Ask a customer which word they use for which document before you add to their collection.

**Why the effort pays.** Google’s Site Reliability Engineering book says that thinking through and writing down the best response in advance gives roughly a threefold improvement in the time to repair, compared with improvising.

**Real ones are public.** GitLab publishes the runbooks its own engineers use to operate GitLab.com, in an open repository under an MIT license.

**Automating without a leap.** Dan Slimmon’s do-nothing script is a small first step. The script performs no action. It prints each step, waits for a person to do it and moves on. People stop losing their place, and each step sits in its own function, ready to be replaced with real code later. Step 3 of the project task below asks you to write one. The Advanced exercise goes a step further and lets the script make the checks itself. Beyond that, Rundeck is an open-source runbook automation service that gives specific users access to approved scripts and tools, and AWS Systems Manager Automation turns documented procedures into automations that run against a workload.

A runbook page has a life of its own.

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Drilled: Someone else ran it unaided
    Drilled --> Published: Owner named
    Published --> Stale: Switch or fixture changed
    Stale --> Draft: Page updated
    Published --> Published: Scheduled drill passed
```

A page starts as a Draft. It becomes Drilled when someone other than the author has run it unaided, and Published when an owner is named. A published page becomes Stale as soon as the switch or the fixture changes. A stale page goes back to Draft when it is updated, and must be drilled again. A published page that passes a scheduled drill stays in use with a new drill date.

The simple version in this lesson breaks in four places.

- **Access expires.** A manager’s sign-in that worked during the drill may have lapsed by the night it is needed. Put an access check at the top of the page and in every drill.
- **The switch is one layer of several.** As the [field case](#field-case) showed, verify at the place the customer looks.
- **Some steps destroy things.** Deleting data or restarting a shared service needs a pause and a second person. Write the name of the machine or site into the step and have the operator confirm it before acting.
- **Pressure changes reading.** At opening time nobody reads paragraphs. Keep one action per step and put the expected value where the eye lands.

> [!WARNING]
> Never drill a runbook for the first time during a real fault. The first run always finds a missing step, and you want to find it on a quiet afternoon.

### A real case

On 31 January 2017 the secondary database at the code hosting company GitLab had fallen too far behind the primary to catch up, and an engineer set out to rebuild it. Intending to clear the data directory on the secondary, the engineer ran the command on the primary. They stopped it within seconds, and about 300 GB of production data was already gone. The team turned to its backups and found that the fallbacks they believed in did not work. The regular database dumps had been failing because the backup job used the wrong version of the database tool, and the storage bucket was empty. The emails that should have warned about those failures had been rejected and never arrived. Disk snapshots were switched on for other servers and not for the database servers. What saved the service was a snapshot that one engineer had made by hand about six hours earlier. Snapshots of that kind existed to copy data to a test environment, not for recovery. Restoring from it took around 18 hours, and the changes made in those six hours were lost. GitLab’s best estimate was roughly 5,000 projects, 5,000 comments and 700 new user accounts. GitLab’s [postmortem](https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/) is direct about the cause: nobody owned the backup procedure, so nobody was responsible for testing it. Its follow-up actions included an owner for data durability, automated testing of backup recovery, improved replication runbooks and a command prompt that shows more clearly which server and environment you are on.

Take three things from it. A fallback that has never been run to completion is a hope. The proof is the restored result, in the same way that 15 minutes was the proof in this lesson. A procedure with no owner is tested by nobody. And a step that destroys data needs a check of where you are before you act, which is what step 1 of RB-07 does for a much smaller risk.

### Project task

Write, drill and harden a runbook for a small service of your own. Allow 60 to 120 minutes. You need Python, a text editor and, for step 2, another person or a break of an hour.

A fictional bakery chain, Oatfield Bakery, has a “ready time” calculator for cake orders. The Classic version allows 20 minutes per tier of cake. Version two should allow 15. Each shop has its own setting. You may invent every other detail.

1. **Build the basic version.** Write `calculator.py`, which reads `settings.json` to find the version for a shop and returns the minutes for an order. Choose a fixture and work out the expected result for each version. Write `RUNBOOK.md` with the header fields from RB-07 and a step table for turning version two on at one shop and falling back.
   **Check.** Running the fixture gives the value written on your page for each version. Every step has an expected result and an instruction for anything else.
2. **Extend it.** Plant a bad setting. Give the runbook to another person, or return to it yourself after an hour with this lesson closed, and recover using only the page. Time it. Add the first thing that had to be asked. Then write `kiosk.py`, which shows the customer the last answer it saved to a file, and add a step that checks what the kiosk shows.
   **Check.** The recovery succeeded without a question to the author. The page now contains a step performed at the kiosk. You have a recovery time written down.
3. **Harden it.** Turn the page into a do-nothing script that prints each step, asks for the observed value, chooses the branch and appends a line to `runbook.log`. Add a test mode that feeds it a list of observed values. Plant a fallback that fails. Add an owner, a last-drilled date and a list of the changes that require a new drill.
   **Check.** Every log line has a time, a step, the expected value, the observed value and the decision. The planted failure ends with an instruction to escalate and never with a success message.

Keep the page, the script and the log. They are a small version of the field operator’s runbook in the third portfolio project, [CAP-03](../CAP-03/README.md).

### Keep learning

- [OPS05-BP01 Develop and test runbooks to perform procedures](https://docs.aws.amazon.com/wellarchitected/latest/framework/ops05-bp01.html) in the AWS Well-Architected Framework. A short definition, a list of what goes wrong without runbooks, a template to copy and the step of validating with a peer. Suits a Basic reader.
- [Do-nothing scripting: the key to gradual automation](https://blog.danslimmon.com/2019/07/15/do-nothing-scripting-the-key-to-gradual-automation/) by Dan Slimmon. A short post with a complete example. Read it before the Advanced exercise or step 3 of the project. Suits an Intermediate reader.
- [Feature Toggles](https://martinfowler.com/articles/feature-toggles.html) by Pete Hodgson. Read the part on ops toggles to understand the switch your runbook is flipping and why some switches are kept for years. Suits an Intermediate reader.
- [Introduction](https://sre.google/sre-book/introduction/), chapter 1 of Google’s Site Reliability Engineering book, free to read online. Read the section on emergency response for the case that prepared procedures shorten repairs. Suits an Intermediate reader.
- [GitLab runbooks](https://gitlab.com/gitlab-com/runbooks). A large public collection written for engineers on call. Pick one page and mark each step’s action, expected result and fallback. Suits an Advanced reader.

## Sources

- [Play 10](https://github.com/usds/playbook/blob/gh-pages/_plays/10.md) links repeatable deployments to functional testing.
- [Play 3](https://github.com/usds/playbook/blob/gh-pages/_plays/03.md#checklist) asks whether users can finish unaided and understand their current step.
- [AWS Well-Architected Framework, OPS05-BP01 Develop and test runbooks to perform procedures](https://docs.aws.amazon.com/wellarchitected/latest/framework/ops05-bp01.html) gives the definition, the required contents, the template, the advice to have someone who did not write a runbook validate it, the difference between a runbook and a playbook, and the note on Systems Manager Automation. The framework was last updated on 16 November 2026.
- [AWS Well-Architected Framework, OPS05-BP02 Develop and test playbooks to respond to incidents](https://docs.aws.amazon.com/wellarchitected/latest/framework/ops05-bp02.html) defines a playbook as a guide for investigating an incident from symptoms to root cause, which points to a runbook when a known cause has a fix.
- [AWS Well-Architected Framework, release notes](https://docs.aws.amazon.com/wellarchitected/latest/framework/release-notes.html) record the update of 16 November 2026 that merged the six pillar papers into one document. The earlier runbook page, [OPS07-BP03 in the Operational Excellence Pillar paper](https://docs.aws.amazon.com/wellarchitected/latest/operational-excellence-pillar/ops_ready_to_support_use_runbooks.html), now carries a notice that the paper is for historical reference only and will be deprecated.
- [Google, Site Reliability Engineering, chapter 1](https://sre.google/sre-book/introduction/) gives the roughly threefold improvement in time to repair from prepared playbooks.
- [GitLab, Postmortem of database outage of January 31](https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/), 10 February 2017, reports the deletion, the failed backups, the 18-hour restore, the data lost and the follow-up actions.
- [GitLab runbooks repository](https://gitlab.com/gitlab-com/runbooks) is public under an MIT license.
- [Dan Slimmon, Do-nothing scripting](https://blog.danslimmon.com/2019/07/15/do-nothing-scripting-the-key-to-gradual-automation/), 15 July 2019, defines the pattern and its benefits.
- [Rundeck](https://github.com/rundeck/rundeck) describes itself as an open-source runbook automation service, under an Apache 2.0 license.
- [Pete Hodgson, Feature Toggles](https://martinfowler.com/articles/feature-toggles.html), 9 October 2017, describes ops toggles and kill switches.

All outside pages were opened on 25 December 2026.

---

[← Escalation and expectation management](../FLD-03/README.md) · [Customer delivery](../../topics/FLD.md) · [Product feedback and reusable patterns →](../FLD-05/README.md)
