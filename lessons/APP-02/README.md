# APP-02 · Frontend state and accessible interaction

[Home](../../README.md) / [Customer applications](../../topics/APP.md) / Lesson 2 of 4

**45 minutes** · Intermediate · Builds on [APP-01](../APP-01/README.md)

**Goal.** Test whether a keyboard user can recover from an error, complete an assignment and receive confirmation.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

**You should be able to**

- Say what a backend may claim after a 201, a 404 and a dropped connection. [APP-01](../APP-01/README.md#scenario) teaches this.
- Read a few lines of HTML and pick out an element, an attribute and an `id`. The MDN page on [basic HTML syntax](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Basic_HTML_syntax) covers it in about twenty minutes.
- Run a Python file from a terminal, as in [ENG-01](../ENG-01/README.md), and open a file in a web browser.

You need Python 3.10 or later and any browser. The exercise simulates the service inside the page, so it needs no internet and no browser add-ons. The page contains ten lines of JavaScript, and this lesson explains each one you need.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Front end.** The part of an application that runs on the user’s device and that they see and operate. New in this lesson.
- **State (screen).** One of the distinct situations a screen can be in, such as loading or showing an error. The state decides what the user sees and what they can do next. New in this lesson.
- **Focus.** The one control on a page that will receive the next keystroke. Pressing Tab moves it to the next control. New in this lesson.
- **Screen reader.** Software that reads a page aloud, or sends it to a braille display, for someone who cannot see the screen. New in this lesson.
- **Live region.** A part of a page whose changes a screen reader announces without the user having to move there. New in this lesson.
- **Form validation.** Checking what a person typed against the rules before accepting it, and telling them how to fix what is wrong. New in this lesson.
- **Session.** The service’s record that a person has signed in. It ends when they sign out or after a set time. New in this lesson.
- **Stale.** Describes data that was correct when it was fetched and may have changed since. Taught in [SYS-04](../SYS-04/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. A kiosk asks a service for today’s tickets. In one case the answer is 200 with an empty list. In another the connection drops and no answer arrives. In which case do you know there are no tickets?</summary>

Only in the first. A successful answer with nothing in it is evidence that the list is empty. A dropped connection is evidence of nothing, and the list could hold any number of tickets. This lesson is built on that difference. If it was not clear, reread the [scenario in APP-01](../APP-01/README.md#scenario).

</details>

<details>
<summary>2. In the HTML line `<button type="button" hidden>Retry</button>`, which element is this, and what does the word hidden do?</summary>

It is a button element with the text Retry. `hidden` is an attribute. It tells the browser not to show the element, and the Tab key skips it. If attributes are new to you, read the MDN page on [basic HTML syntax](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Basic_HTML_syntax) first.

</details>

**Pick your path.** New to front-end work: read in order. Know what a state machine and a live region are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Think about searching a library catalog for a book. “No copies available” makes you choose another title. “Catalog unavailable” gives you a reason to try again in a minute. A blank page leaves you guessing which of the two happened.

An interface speaks to its user in three ways: the text it shows, the controls it offers and where the keyboard focus sits. **Focus** identifies the control that will receive the next keystroke. A good screen keeps all three in step with what the program actually knows.

The way to do that is to design the screen as a small set of **states**. A state is one distinct situation the screen can be in. Each state has its own message and its own allowed actions. A move from one state to another is a **transition**, and something specific causes it: an answer arrives, a request fails or the user presses a key.

The hard part is honesty about evidence. This table says what each piece of evidence lets the screen claim.

| What the page knows | State | What it may say |
| --- | --- | --- |
| A request is on its way and nothing has come back | Loading | “Loading queue”. It has no count yet |
| A successful answer with at least one item | Ready | The items |
| A successful answer with zero items | Empty | “Queue empty” |
| The request failed and nothing was on screen before | Error | “Queue unavailable”, with a way to retry |
| A refresh failed and an older list is still on screen | Stale | The old list, labeled with the time it was last updated |

Only a successful answer containing zero items establishes an empty list. When a refresh fails after an earlier success, keep the old results and say how old they are. Disable any action that needs current information until you have checked again.

Now think about who is using the screen. Many people never touch a mouse. Some cannot use one. Some cannot see the screen and use a **screen reader**, which reads the page aloud. Some are fast operators who keep their hands on the keyboard all day. All of them move with Tab, press Enter or Space to act, and need to know what changed. A sighted user notices new text at the top of the page. A screen reader user does not, unless the page puts that text in a **live region**, a part of the page whose changes are announced without moving focus.

A customer cares for two reasons. A dispatcher who reads a failed load as an empty queue leaves tickets waiting. And many customers must meet an accessibility standard by contract or by law. Which standard applies is for the customer’s legal or compliance team to decide. Your job is to make each state clear and reachable from the keyboard, and to show how you tested it.

Write the message and the keyboard user’s next move for every state before you style the page.

## Scenario

A dispatcher at a repair company works through a queue of tickets and uses only a keyboard. When the request for the queue fails, the screen goes blank. A blank screen looks exactly like an empty queue, so the dispatcher moves on while a ticket waits.

The support lead says: “She should always know whether there is work or whether we simply could not load it. She has to be able to try again, take ticket 42 and be told it worked, all without a mouse.” You succeed when the dispatcher can recover from the error, assign ticket 42 and hear the confirmation through a screen reader. Every name and number in this lesson is fictional, except in the linked real case and the sources.

### How it works

#### Step 1. Give every state a screen

Write each state as one row. This is the whole design of the lesson’s page.

| State | Message on screen | Button | What the dispatcher can do |
| --- | --- | --- | --- |
| Loading | Loading queue | none | Wait |
| Error | Queue unavailable | Retry | Press Retry |
| Ready | Ticket 42 needs an owner | Assign to me | Take the ticket |
| Empty | Ticket 42 assigned to you. Queue empty. | none | Nothing left to do |

Every row has a message. Every state the user can get stuck in has a button. If you cannot fill in a cell, you have found a gap in the design before writing any code.

#### Step 2. Draw the transitions

```mermaid
stateDiagram-v2
    [*] --> Loading
    Loading --> Error : request fails
    Loading --> Ready : one ticket arrives
    Loading --> Empty : zero tickets arrive
    Error --> Ready : Retry succeeds
    Ready --> Empty : Assign to me
    Empty --> [*]
```

The diagram shows the four states and what moves the screen between them. Loading can end three ways: the request fails, one ticket arrives or zero tickets arrive. From Error, a successful retry leads to Ready. From Ready, pressing Assign to me leads to Empty. There is no arrow from Error to Empty, because a failure says nothing about how much work exists. The page in this lesson takes one path through the diagram: Loading, Error, Ready, Empty.

When an answer or a failure arrives, the page chooses the next state with two questions.

```mermaid
flowchart TD
    A[An answer or a failure arrives] --> B{Did the request succeed}
    B -->|Yes| C{Are there any items}
    C -->|Yes| D[Ready and show the items]
    C -->|No| E[Empty and say so]
    B -->|No| F{Is an older list on screen}
    F -->|Yes| G[Stale and keep the list with its time]
    F -->|No| H[Error and offer Retry]
```

The diagram starts when an answer or a failure arrives. If the request succeeded, the page asks whether there are any items and goes to Ready or Empty. If it failed, the page asks whether an older list is still on screen. With an older list it goes to Stale and keeps the list with its time. Without one it goes to Error and offers Retry.

#### Step 3. Keep focus where the user is

Use a real HTML `<button>`. A native button can be reached with Tab and pressed with either Enter or Space, with no extra code. A `<div>` that only looks like a button has none of that.

When the dispatcher presses Retry, the page changes the button’s label to “Assign to me”. It is still the same button, so focus stays on it. She can press Space straight away. If the page had removed the Retry button and created a new one, no control would have focus. Her next press of Space would do nothing useful, and she would have to find the new button first.

In the final state the button is hidden, and focus has nowhere to stay. In the browser used to check this lesson, focus fell back to the page as a whole. That is acceptable when nothing is left to do. A production queue with more work should move focus to a sensible next target, such as the next ticket.

#### Step 4. Announce changes through a status region

The message sits in one paragraph marked `role="status"`. That marks it as a live region. A screen reader announces new text in it when it has finished what it was saying, without moving focus.

Two details make it work. The region must already be on the page when its text changes, because a screen reader watches regions it already knows about. So the paragraph is in the page from the start and only its text is replaced. And `aria-atomic="true"` asks the screen reader to read the whole message, not only the words that changed. The status role already asks for that. The page writes it out so that anyone reading the code can see it.

#### Step 5. Add the states a real screen needs

The four states above cover one ticket and one failure. A screen for a real customer needs a few more. Three of them use words you will meet on every project.

| State | When it happens | Message | Next move |
| --- | --- | --- | --- |
| Saving | The assignment was sent and no answer has come back | “Assigning ticket 42” | Wait. The button is disabled so a second press cannot send it twice |
| Stale | A refresh failed while a list was showing | “Showing the queue as of 09:40. Refresh failed” | Retry |
| Signed out | The **session** ended. A session is the service’s record that this person signed in | “You were signed out. Your note is still here” | Sign in again, with the typed text kept |
| Not allowed | The person’s **role** does not include this action. A role is a named set of things a person may do | “Only a dispatcher can assign tickets” | Nothing to press. The button is not offered |

[SEC-02](../SEC-02/README.md) teaches sign-in and [SEC-03](../SEC-03/README.md) teaches roles. The screen’s job is smaller: say which of these happened and keep what the user typed.

#### Step 6. Treat a rejected form as a state too

**Form validation** checks what a person typed against the rules. When it fails, the screen is in an Invalid state, and that state has the same duties as any other: a message, a next move and a sensible focus.

1. Keep everything the person typed.
2. Mark the field as invalid only after validation has run, with `aria-invalid="true"`.
3. Put the explanation next to the field and connect the two with `aria-describedby`, which names the `id` of the explanation. A screen reader then reads the explanation whenever the person returns to the field.
4. Move focus to the first invalid field, or to a summary of the problems that links to each field.
5. Remove the mark and the explanation as soon as the field is corrected.

The backend validates again, as APP-01 showed. The front end’s check is there to give a fast, clear answer.

## Worked example

Before you read the steps, predict two things. When the page shows “Queue unavailable”, which control has focus? After Retry is pressed, where is focus?

The program stores the design from step 1 as a table. Each state maps to its message, its button label and the state that a press leads to.

| State name in the code | Message | Button label | Press leads to |
| --- | --- | --- | --- |
| `loading` | Loading queue | none | nowhere |
| `error` | Queue unavailable | Retry | `ready` |
| `ready` | Ticket 42 needs an owner | Assign to me | `empty` |
| `empty` | Ticket 42 assigned to you. Queue empty. | none | nowhere |

1. **The page opens.** The status paragraph says “Loading queue”. The button is hidden, so Tab has nothing to land on. Focus is on the page itself.
2. **The load fails.** After 0.8 seconds the page stands in for a failed request and shows the `error` state. The message becomes “Queue unavailable” and the button appears with the label “Retry”. The dispatcher cannot tell from this whether anyone needs help, and the screen does not pretend otherwise. Focus has not moved.
3. **Tab, then Enter.** Tab moves focus to the Retry button. Enter presses it. The page shows the `ready` state: “Ticket 42 needs an owner”, and the same button now reads “Assign to me”. Focus is still on it.
4. **Space.** Space presses the button. The page shows the `empty` state: “Ticket 42 assigned to you. Queue empty.” The button is hidden.

The dispatcher sees “Loading queue” and then “Queue unavailable”. At this point the dispatcher has no way to tell whether anyone needs help.

| Keyboard action | What changes on screen |
| --- | --- |
| Tab to Retry, then press Enter | “Ticket 42 needs an owner” appears. The focused button now says “Assign to me”. |
| Press Space on that button | “Ticket 42 assigned to you. Queue empty.” appears and the button disappears. |

The final message confirms both who took the ticket and how much work remains.

```mermaid
sequenceDiagram
    participant D as Dispatcher
    participant P as Page
    participant R as Screen reader
    P->>R: Queue unavailable
    D->>P: Tab then Enter on Retry
    P->>R: Ticket 42 needs an owner
    D->>P: Space on Assign to me
    P->>R: Ticket 42 assigned to you. Queue empty.
```

The diagram shows three participants. Each time the page changes the text of its status region, the screen reader should announce it. Only a run with a real screen reader proves that it does. The dispatcher sends only two things to the page: Tab then Enter on Retry, and Space on Assign to me. She never has to go looking for the result.

The Python part of the example does two jobs. The function `advance(state)` returns the state a button press leads to, or the same state when there is no button. The four assertions check the transitions in the table: `loading` stays put, `error` goes to `ready`, `ready` goes to `empty` and `empty` stays put. Then the program writes the page. In the page’s script, `show(state)` copies the message into the status paragraph, hides the button when there is no label and sets what the next press does.

#### The code you need to read the example

[ENG-02](../ENG-02/README.md#how-it-works) explains the basics, such as functions, loops, dictionaries, lists and `assert`. These pieces go beyond it. The first four are Python. The rest are JavaScript, the language that runs inside the page.

| Code | What it means |
| --- | --- |
| `states[state][2] or state` | Look up the state, then its third item. When that item is `None`, `or` gives `state` in its place |
| `page.replace("DATA", json.dumps(states))` | Swap the word `DATA` in the page for the table, written as JSON. JavaScript can read that JSON as it stands, and `None` becomes `null` |
| `Path("queue.html").open("x", ...)` | Create the file and open it. `"x"` stops with an error if the file already exists |
| `with ... as out:` | Use the open file under the name `out`, and close it when the indented lines end |
| `const states = ...;` | Give a value a name that will not be reassigned |
| `document.querySelector("button")` | Find the first button on the page. `"#message"` finds the element whose `id` is `message` |
| `function show(state) { ... }` | Define a function. Braces mark its lines, where Python uses indentation |
| `const [message, label, next] = states[state];` | Take the three items of the list apart and name them |
| `action.hidden = !label;` | `!` means not. An empty label hides the button |
| `action.onclick = () => { ... };` | Store what a press should do. `() => { ... }` is a small function with no name |
| `setTimeout(() => show("error"), 800);` | Run the function once, after 800 milliseconds |

To try it, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. It creates a local page called `queue.html`.

<details>
<summary>View the Python example and expected output</summary>

For a quick self-test only, `python3 tools/example.py APP-02` runs in a temporary folder and discards the generated page. Save and run the block as described above to keep `queue.html` for practice.

<!-- run-example -->
```python
import json
from pathlib import Path

states = {
    "loading": ["Loading queue", "", None],
    "error": ["Queue unavailable", "Retry", "ready"],
    "ready": ["Ticket 42 needs an owner", "Assign to me", "empty"],
    "empty": ["Ticket 42 assigned to you. Queue empty.", "", None],
}

def advance(state):
    return states[state][2] or state

assert advance("loading") == "loading"
assert advance("error") == "ready"
assert advance("ready") == "empty" and advance("empty") == "empty"
page = """<!doctype html><html lang="en"><meta charset="utf-8">
<title>Dispatch</title><h1>Review queue</h1>
<p id="message" role="status" aria-atomic="true">Loading queue</p>
<button type="button" hidden></button>
<script>
const states = DATA;
const action = document.querySelector("button");
function show(state) {
  const [message, label, next] = states[state];
  document.querySelector("#message").textContent = message;
  action.hidden = !label;
  action.textContent = label;
  action.onclick = () => { if (next) show(next); };
}
setTimeout(() => show("error"), 800);
</script></html>""".replace("DATA", json.dumps(states))
with Path("queue.html").open("x", encoding="utf-8") as out:
    out.write(page)
print("Open queue.html")
```

```text
Open queue.html
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Showing an empty list when the request failed | The dispatcher believes there is no work, and tickets wait | Give failure its own state with a message and Retry. Say “empty” only after a successful answer with zero items |
| Adding the status region to the page at the moment you have something to say | The text appears on screen and a screen reader may stay silent | Put the region in the page from the start and change only its text |
| Building a button from a `<div>` with a click handler | Tab skips it, and Enter and Space do nothing | Use a native `<button>` |
| Moving focus whenever data refreshes in the background | The person typing loses their place in the middle of a word | Move focus only as a result of the user’s own action. Announce background changes through the status region |
| Clearing the form when validation fails | The person has to type everything again and may give up | Keep every field, mark the invalid ones and explain each problem beside its field |

## Field case

### A failed pickup booking that looks like a bad address

A courier dispatcher enters a building, pickup time and access note. The form always says “Try again.” Watch what happens when the dispatcher submits using Tab and Enter. One message hides three different paths.

| Evidence | What remains on screen | Where attention belongs |
| --- | --- | --- |
| Validation finds a missing building number | Preserve all fields and explain the missing number | Focus the first invalid field |
| The slot was taken while editing | Keep the address and offer the remaining slots | Move to the replacement choices |
| The booking request timed out | Keep the draft and show “Checking booking status” | Announce the update without moving focus |

The first failure is local. Mark the field invalid **after** validation and associate the explanation with the control so someone returning to it can hear the reason again.

```html
<label for="building">Building number</label>
<input id="building" aria-invalid="true" aria-describedby="building-error">
<p id="building-error">Enter the number on the entrance, such as 24.</p>
```

Remove the error association and invalid state once corrected. For the timeout, the courier might already be booked. Look up the original request before offering another booking.

**Keyboard rehearsal.** While the dispatcher corrects the building, available slots refresh twice. Which updates should move focus?

<details>
<summary>Check the interaction</summary>

Neither background refresh should interrupt typing. Keep the current input and announce a relevant change once through an existing status region. If the chosen slot disappears, explain that it needs replacement. Verify that Tab reaches the replacement control and the corrected address survives.

</details>

## Practice

### 1. Basic · Choose the action for a failed first load

What action should the screen offer if loading fails before it knows how many tickets exist?

<details>
<summary>Check your reasoning</summary>

Offer Retry and explain that loading failed. Reserve “Queue empty” for a successful response with no remaining work.

</details>

### 2. Intermediate · Walk the page with the keyboard only

Test the page without a mouse. Allow eight minutes.

1. Open `queue.html` directly in a browser. If the file already exists when you run the script, use a fresh scratch directory. The script protects previous files.
2. If your managed browser requires HTTP, serve only the scratch directory containing this exercise with `python3 -m http.server 8096 --bind 127.0.0.1`. Visit `http://127.0.0.1:8096/queue.html` and stop the server with Ctrl+C afterward.
3. Wait for the error. Press Tab until Retry has focus. Press Enter and note where focus lands. Press Space once.
4. Record the visible message. With a screen reader enabled, listen for the final announcement. Without one, mark the audio check untested. Reload the page to repeat.

<details>
<summary>Check your work</summary>

The same button becomes “Assign to me.” Space completes one assignment and removes the action. Expect “Ticket 42 assigned to you. Queue empty.” If silent, check the live region existed before the text changed. Python only checks the state transitions.

</details>

### 3. Advanced · Audit a booking screen’s states and its error page

Allow 45 to 60 minutes. Use only the Python standard library.

This exercise turns the field case into two checks that a team can run on every change. The first reads a state table and finds design gaps before anyone opens a browser. The second reads the HTML of a rejected form and finds fields that a screen reader user could not recover from. It adds a production constraint: the session can end and the network can time out while the dispatcher’s draft is on screen.

Copy this table into a new file. Each state lists its message, where focus goes, whether the typed details stay on screen, what the user can do under `does` and what the page does on its own under `then`. The table contains four design mistakes.

```python
SCREEN = {
    "editing":    {"message": "Enter the pickup details.", "focus": "building", "keeps_draft": True,
                   "does": {"Book pickup": "submitting"}, "then": {}},
    "invalid":    {"message": "There is a problem. Enter the building number.", "focus": "building",
                   "keeps_draft": True, "does": {"Book pickup": "submitting"}, "then": {}},
    "submitting": {"message": "Booking the pickup.", "focus": "status", "keeps_draft": True, "does": {},
                   "then": {"saved": "booked", "rejected": "invalid", "slot gone": "slot_taken",
                            "signed out": "signed_out"}},
    "slot_taken": {"message": "That time was just taken. Choose another time.", "focus": "slot",
                   "keeps_draft": False, "does": {"Book pickup": "submitting"}, "then": {}},
    "checking":   {"message": "Checking whether the pickup was booked.", "focus": "status",
                   "keeps_draft": True, "does": {}, "then": {"found": "booked", "not found": "lookup"}},
    "signed_out": {"message": "You were signed out. Your details are still here.", "focus": "status",
                   "keeps_draft": True, "does": {}, "then": {}},
    "booked":     {"message": "Pickup booked for 14:00.", "focus": "status", "keeps_draft": False,
                   "does": {}, "then": {}},
}
FINAL = {"booked"}
FIELDS = {"building": "Building number", "slot": "Pickup time"}
```

1. **Audit the states.** Write `audit(screen, start, final)`. It returns a sorted list of problems. Report an arrow that points to a state that does not exist, a state that cannot be reached from `start`, a state with an empty message, a state outside `final` with no way forward, a state where the user can only wait and no `timeout` is listed under `then`, and a state outside `final` that loses the typed details.
2. **Fix the design.** Run the audit from `"editing"`. Change the table until the audit returns an empty list. A timeout while submitting should lead to `checking`.
3. **Validate and render.** Write `validate(form)`. The building must be digits after spaces are removed from both ends. The slot must be `10:00` or `14:00`. Write `render(form, errors)`, which returns the form’s HTML with one status region, a label for each field, the typed values kept, and `aria-invalid` and `aria-describedby` on each field that has an error.
4. **Check the page.** Write `check_page(html)` with `html.parser`. Report anything other than exactly one status region, a field with no label pointing at it, a field marked invalid with no explanation, and an explanation `id` that is not on the page. Run it on your rendered page for a form with an empty building and the slot `14:00`. Then break the page by removing the slot’s label and the `id` of the building’s explanation, and run it again.

Hand in the program, its output and one sentence on what these two checks cannot tell you.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the table.

The solution uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `{"booked"}` and `x in seen` | A **set**, a collection that holds each item once, and a test for whether an item is in it |
| `while todo:` and `todo.pop()` | Repeat as long as the list `todo` has items. `pop` takes the last item off the list and returns it |
| `screen.items()`, `d.values()` | The key and value pairs of a dictionary, and its values alone |
| `continue` | Skip the rest of this pass and go to the next item |
| `elif` and `not in` | `elif` tests another condition when the ones above it were false. `not in` is true when the item is absent |
| `f"{name}: no message"` | An **f-string**. Python replaces each part in braces with its value |
| `text.isdigit()` | True when every character is a digit and there is at least one |
| `escape(text, quote=True)` | Rewrite characters such as `<` and quotation marks so the browser shows them as text |
| `a if test else b` | Gives `a` when the test is true, and `b` when it is not |
| `"\n".join(rows)` | Join a list of texts into one, with a line break between them |
| `class Page(HTMLParser):` | A **class** is a plan for objects that keep data and functions together. This one starts from Python’s own HTML reader and adds to it |
| `def __init__(self):` | Runs when `Page()` creates an object. `self` is that object, and `self.ids` is a value it keeps. `super().__init__()` runs the original setup first |
| `handle_starttag(self, tag, attrs)` | `page.feed(html)` calls this for every opening tag. `dict(attrs)` turns the tag’s attributes into a dictionary |
| `self.status += 1` | Add 1 to the stored count |
| `next(name for name in FIELDS if ...)` | The first name that passes the test |
| A backslash at the end of a line | The statement carries on in the next line |

```python
from html import escape
from html.parser import HTMLParser


def audit(screen, start, final):
    problems = []
    seen, todo = {start}, [start]
    while todo:  # walk every arrow from the start state
        state = screen[todo.pop()]
        for target in list(state["does"].values()) + list(state["then"].values()):
            if target in screen and target not in seen:
                seen.add(target)
                todo.append(target)
    for name, state in screen.items():
        targets = list(state["does"].values()) + list(state["then"].values())
        for target in targets:
            if target not in screen:
                problems.append(f"{name}: arrow to unknown state {target}")
        if name not in seen:
            problems.append(f"{name}: cannot be reached from {start}")
        if not state["message"].strip():
            problems.append(f"{name}: no message")
        if name in final:
            continue
        if not targets:
            problems.append(f"{name}: dead end, no way forward")
        elif not state["does"] and "timeout" not in state["then"]:
            problems.append(f"{name}: waits with no timeout")
        if not state["keeps_draft"]:
            problems.append(f"{name}: loses the typed details")
    return sorted(problems)


for line in audit(SCREEN, "editing", FINAL):
    print("before:", line)

SCREEN["submitting"]["then"]["timeout"] = "checking"
SCREEN["slot_taken"]["keeps_draft"] = True
SCREEN["checking"]["then"] = {"found": "booked", "not found": "editing"}
SCREEN["checking"]["does"] = {"Check again": "checking"}
SCREEN["signed_out"]["does"] = {"Sign in again": "editing"}
print("after:", audit(SCREEN, "editing", FINAL))


def validate(form):
    errors = {}
    if not form.get("building", "").strip().isdigit():
        errors["building"] = "Enter the number on the entrance, such as 24."
    if form.get("slot", "") not in ("10:00", "14:00"):
        errors["slot"] = "Choose 10:00 or 14:00."
    return errors


def render(form, errors):
    rows = ['<p id="status" role="status"></p>', "<form>"]
    for name, label in FIELDS.items():
        value = escape(form.get(name, ""), quote=True)
        extra = f' aria-invalid="true" aria-describedby="{name}-error"' if name in errors else ""
        rows.append(f'<label for="{name}">{label}</label>')
        rows.append(f'<input id="{name}" name="{name}" value="{value}"{extra}>')
        if name in errors:
            rows.append(f'<p id="{name}-error">{escape(errors[name])}</p>')
    rows.append('<button type="submit">Book pickup</button></form>')
    return "\n".join(rows)


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.labels, self.inputs, self.status = set(), set(), [], 0

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.add(attrs["id"])
        if tag == "label":
            self.labels.add(attrs.get("for"))
        if tag == "input":
            self.inputs.append(attrs)
        if attrs.get("role") == "status":
            self.status += 1


def check_page(html):
    page = Page()
    page.feed(html)
    problems = []
    if page.status != 1:
        problems.append(f"expected one status region, found {page.status}")
    for field in page.inputs:
        name = field.get("id", "(no id)")
        if name not in page.labels:
            problems.append(f"{name}: no label points at this field")
        described = field.get("aria-describedby")
        if field.get("aria-invalid") == "true" and not described:
            problems.append(f"{name}: marked invalid with no explanation")
        if described and described not in page.ids:
            problems.append(f"{name}: explanation {described} is not on the page")
    return problems


draft = {"building": "", "slot": "14:00"}
errors = validate(draft)
html = render(draft, errors)
print("errors:", errors)
print("first invalid field:", next(name for name in FIELDS if name in errors))
print("draft kept:", 'value="14:00"' in html)
print("page check:", check_page(html))
broken = html.replace('<label for="slot">Pickup time</label>', "Pickup time") \
             .replace('<p id="building-error">', "<p>")
print("broken page:", check_page(broken))
assert validate({"building": " 24 ", "slot": "10:00"}) == {}
```

```text
before: checking: arrow to unknown state lookup
before: checking: cannot be reached from editing
before: checking: waits with no timeout
before: signed_out: dead end, no way forward
before: slot_taken: loses the typed details
before: submitting: waits with no timeout
after: []
errors: {'building': 'Enter the number on the entrance, such as 24.'}
first invalid field: building
draft kept: True
page check: []
broken page: ['building: explanation building-error is not on the page', 'slot: no label points at this field']
```

To run the solution as one file, paste it under the table from the task. A correct result has these features.

- **Six findings from four mistakes.** The missing timeout on `submitting` is one mistake with two findings. Without it nothing leads to `checking`, so `checking` is also unreachable. The other three mistakes are the arrow to `lookup`, the dead end at `signed_out` and the lost draft at `slot_taken`.
- **The second run prints an empty list.** Every state now has a timeout or something the dispatcher can press, and every state outside `booked` keeps the draft and has a way forward.
- **A check that gets no answer offers “Check again”.** Sending `checking` back to `editing` after a timeout would also satisfy the audit. It would be a worse design, because the first pickup may already be booked and the dispatcher could book a second one. The audit finds dead ends. It cannot judge where an arrow should lead.
- **Validation reports only the building.** The slot `14:00` is allowed. The value `" 24 "` passes because spaces are removed before the check.
- **The draft is kept.** The rendered page still contains `value="14:00"`, so the dispatcher does not choose the time again.
- **The broken page gives two problems.** One field has an explanation that the page no longer contains. The other has no label. A screen reader user would hear an unnamed box in both cases.

These checks read a table and a string of HTML. They cannot tell you whether focus really lands on the field in a browser, whether the words make sense to a dispatcher or what a screen reader says aloud. A reviewer would ask for the keyboard walk from exercise 2 and a screen reader run on top of them.

</details>

## Quiz

1. A dispatcher is typing a note when the queue refresh fails. The previous five tickets are still visible. Which update preserves the work and describes the evidence?
   - A. Keep the draft and focus, label the list as last known and announce the failed refresh
   - B. Keep the draft and focus, clear the list and announce zero waiting tickets
   - C. Keep the draft, move focus to the first ticket and mark all five current

2. The expected text appears, but a screen reader stays silent. What should you inspect first?
   - A. Whether a longer loading delay changes the HTTP status
   - B. Whether the button label uses title case
   - C. Whether the status region existed before the text update

3. Which claim does the successful Python run support?
   - A. The simulated transitions match the checked cases
   - B. The assignment survives a service restart
   - C. The browser preserves focus after every transition

<details>
<summary>Answers and explanations</summary>

1. **A** — A failed refresh gives no new count. Retain the last known state and the user’s place, and recheck before acting on old data.
2. **C** — Assistive software needs to observe updates to a region it can already recognize.
3. **A** — The Python checks exercise a state table. Browser behavior and persistence require separate tests.

</details>

## Interview

Take three minutes. Score one each for separating empty from failed, demonstrating keyboard activation and testing announcements with an actual screen reader.

## Handoff

Tell the support lead what was shown and what still has to be checked.

“Retry and assignment are simulated. The accessibility lead should verify announcements and the service owner should connect real persistence before rollout.”

The outcome is a page whose four states can be reached and completed from the keyboard. The limit is that the service is simulated and no screen reader result is recorded yet. The accessibility lead owns the screen reader check, and the service owner owns the real save.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Teams name their states in code.** The React documentation teaches the same method as this lesson. Its page on reacting to input with state tells you to list a form’s visual states first, and its example uses Empty, Typing, Submitting, Success and Error. Teams with many states and transitions sometimes use XState, a JavaScript and TypeScript library built on state machines. You do not need either tool to work this way. A table in a design document does the job.

**The standard has names for what you built.** The Web Content Accessibility Guidelines, known as WCAG, are the standard for accessible web content from the W3C, the body that publishes web standards. [Version 2.2](https://www.w3.org/TR/WCAG22/) is a finished W3C Recommendation. Three of its success criteria map onto this lesson.

| Criterion and level | What it asks, in plain words | Where this lesson meets it |
| --- | --- | --- |
| Keyboard, level A | Everything can be operated from a keyboard | The native button and the keyboard walk |
| Error Identification, level A | When an input error is detected, the item is identified and the error is described in text | Step 6 and the field case |
| Status Messages, level AA | Status messages can be presented by assistive technology without receiving focus | The status region in step 4 |

Which criteria and which level a customer must meet is a legal and contractual question. The customer’s legal or compliance team decides it.

**Most pages still fail the basics.** WebAIM tests the home pages of the top million websites every year. In its February 2026 run, 95.9% of home pages had failures that an automatic tool could detect, up from 94.8% in 2025. Missing form labels appeared on 51% of home pages. A third of all form inputs, 33.1%, had no proper label. A labeled form is still unusual enough to be worth checking on every project.

**No single check is enough.** Use several, because each one sees something the others miss.

| Check | What it catches | What it misses |
| --- | --- | --- |
| A state table audit, as in the Advanced exercise | Dead ends, missing messages and lost drafts in the design | Anything about the real page |
| An automatic scanner such as axe-core | Missing labels, broken references and invalid attributes | Whether the order and the words make sense. The axe-core project says it finds 57% of WCAG issues on average |
| A keyboard walk | Unreachable controls and lost focus | What is spoken aloud |
| A screen reader run | Silent updates and confusing announcements | Problems on other screen readers and browsers |
| Sessions with people who rely on these tools | Whether the task can really be done | Nothing you can learn another way |

The Playwright test tool documents how to run axe-core inside automated browser tests, and its own page warns that many accessibility problems can only be found by manual testing. For screen readers, NVDA is free for Windows, and VoiceOver is built into macOS.

**Team habits.**

- Review the state table with the customer before building the page. Missing states are cheapest to find on paper.
- Do the keyboard walk for every change to a screen, and write down where focus was after each step.
- Reuse tested components for buttons, forms and error summaries.
- Write error messages that say what to do, such as “Enter the number on the entrance”. Avoid messages that only say something is wrong.

**Where this lesson’s version breaks.** It has one ticket and one failure. A real screen holds several independent pieces of state at once, such as a list, a form and a session. Answers can also arrive out of order while the person is typing. [APP-03](../APP-03/README.md) covers two people editing the same record, and [APP-04](../APP-04/README.md) covers answers that arrive late.

### A real case

The GOV.UK Design System is the set of tested page components that UK government services share. Its [error summary component](https://design-system.service.gov.uk/components/error-summary/) is a public, working answer to this lesson’s goal: a keyboard user recovering from a form error. This is an open-source implementation, not an incident.

The guidance says to show an error summary whenever there is a validation error, even when there is only one. The summary sits at the top of the page under the heading “There is a problem”. Each line in it is a link to the answer that needs fixing, worded exactly like the message beside that field. The page must move keyboard focus to the summary, and the [validation pattern](https://design-system.service.gov.uk/patterns/validation/) adds two more rules: show the page again with the fields as the user filled them in, and put “Error: ” at the start of the page title so a screen reader says it first.

The code is short enough to read. In [version 6.6.0 of the component’s script](https://github.com/alphagov/govuk-frontend/blob/v6.6.0/packages/govuk-frontend/src/govuk/components/error-summary/error-summary.mjs), published in October 2026, the constructor sets focus on the summary unless a setting turns that off. When the user follows one of the links, the script scrolls the field’s label into view and then focuses the field. A comment explains why. Left to the browser, the field would land at the top of the screen with its label out of sight. The comment also records that this made the NVDA screen reader announce the label correctly.

The page’s change history shows how small the margin is. In November 2022 the team moved `role="alert"` from the outer element of the summary to an element inside it, which fixed a case where the JAWS screen reader did not read the whole summary.

Take three things from this. Where focus goes after an error is a design decision that someone made and tested. One attribute on the wrong element changed what a blind user heard. And a team with those test results has published the component, so start from tested work when the customer’s platform offers it.

### Project task

Build a loan desk page for a community tool library in your own workspace. It takes 60 to 90 minutes and needs Python and a browser. A volunteer records which member borrowed which tool. The scenario is fictional. The work prepares you for [CAP-05](../CAP-05/README.md), where an operator has to see clearly whether an approved action was applied.

1. **Build the basic version.** Write a state table in Python for the loans panel with the states loading, error, empty and ready. Generate one HTML page from it, as the worked example does. Make the first load fail and the retry succeed with no loans. Record a keyboard walk as a table of key pressed, message shown and focused control.
   *Acceptance check:* using only the keyboard, you reach Retry, press it and read “No loans recorded today”. A failed load never shows that message. Your Python assertions cover every transition in the table.
2. **Extend it.** Add a form with a member number of four digits and a tool code such as `DR-07`. On submit, validate both. On failure, show a summary of the problems that receives focus and links to each field, mark each invalid field and connect it to its explanation, and keep what was typed.
   *Acceptance check:* submit with the member number `12`. Focus is on the summary. Tab then Enter on its first link puts focus in the member field, which still contains `12`. After you correct both fields and submit, the summary is gone, no field is marked invalid and the status region says the loan was recorded.
3. **Harden it.** Run `check_page` from the Advanced exercise on your page in a test. It reads the HTML that your program writes, so it sees the labels and the status region. It cannot see what your script adds after a failed submit, and the keyboard walk covers that part. Then write the whole panel as a table in the shape of `SCREEN`, with a state for a save that failed and one for an ended session, and prove with `audit` that neither is a dead end and both keep the draft. Last, repeat the keyboard walk with a screen reader running.
   *Acceptance check:* both checks report no problems. With a screen reader you hear the error summary and the final confirmation. If you have no screen reader, write “audio untested” in your notes and say who should test it.

Steps 1 and 2 were prototyped while writing this lesson and walked with the keyboard in a browser. The screen reader run in step 3 was not done.

### Keep learning

- [Reacting to input with state](https://react.dev/learn/reacting-to-input-with-state) in the React documentation. Read the first half, which lists a form’s visual states before any code. It is worth reading even if you never use React. Suits a Basic or Intermediate reader.
- [Recover from validation errors](https://design-system.service.gov.uk/patterns/validation/) in the GOV.UK Design System. A tested pattern for what to validate and how to tell the user. Suits a Basic reader.
- [Keyboard accessibility](https://webaim.org/techniques/keyboard/) from WebAIM. Read the sections on focus indicators and keyboard testing, then try the walk on a site you use. Suits a Basic reader.
- [ARIA live regions](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions) on MDN. It explains polite and assertive announcements and why the region must exist before its content changes. Suits an Intermediate reader.
- [axe-core](https://github.com/dequelabs/axe-core/blob/develop/README.md). The open-source scanner behind many accessibility tools. Read the README and run it on your project page. Suits an Intermediate reader.
- [Accessibility testing with Playwright](https://playwright.dev/docs/accessibility-testing). Shows how to run a scanner inside automated browser tests and what such tests cannot find. Suits an Advanced reader.

## Sources

- [W3C button pattern](https://github.com/w3c/aria-practices/blob/main/content/patterns/button/button-pattern.html) describes activation keys and focus expectations.
- [W3C ARIA22](https://github.com/w3c/wcag/blob/main/techniques/aria/ARIA22.html) explains announcing updates through an existing status region.
- [W3C technique ARIA21](https://github.com/w3c/wcag/blob/main/techniques/aria/ARIA21.html) shows when to mark invalid fields and how to associate an error description.
- [MDN ARIA live regions](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions) and the [MDN status role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role) state that a live region should exist before its content changes and that the status role is polite and atomic.
- The WCAG source for [Keyboard](https://github.com/w3c/wcag/blob/main/guidelines/sc/20/keyboard.html), [Error Identification](https://github.com/w3c/wcag/blob/main/guidelines/sc/20/error-identification.html) and [Status Messages](https://github.com/w3c/wcag/blob/main/guidelines/sc/21/status-messages.html) gives the wording and level of each criterion. The published standard is [WCAG 2.2](https://www.w3.org/TR/WCAG22/), a W3C Recommendation.
- [GOV.UK Design System error summary](https://design-system.service.gov.uk/components/error-summary/), its [validation pattern](https://design-system.service.gov.uk/patterns/validation/) and the [component script at version 6.6.0](https://github.com/alphagov/govuk-frontend/blob/v6.6.0/packages/govuk-frontend/src/govuk/components/error-summary/error-summary.mjs) support the real case.
- [The WebAIM Million](https://webaim.org/projects/million/) reports the February 2026 figures on detected failures and form labels.
- [axe-core README](https://github.com/dequelabs/axe-core/blob/develop/README.md) gives the 57% figure. [Playwright accessibility testing](https://playwright.dev/docs/accessibility-testing) states the limits of automated tests.
- [NVDA download page](https://www.nvaccess.org/download/) and the [VoiceOver User Guide](https://support.apple.com/guide/voiceover/welcome/mac) confirm that each screen reader is available at no extra cost.
- [React: reacting to input with state](https://react.dev/learn/reacting-to-input-with-state) and the [XState documentation](https://stately.ai/docs/xstate) describe the state-first method and the library.

---

[← Backend service and persistence](../APP-01/README.md) · [Customer applications](../../topics/APP.md) · [Concurrent edits and optimistic UI →](../APP-03/README.md)
