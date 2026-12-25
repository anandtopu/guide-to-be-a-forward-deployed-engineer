# APP-02 · Frontend state and accessible interaction

[Home](../../README.md) / [Customer applications](../../topics/APP.md) / Lesson 2 of 4

**30 minutes** · Beginner · Builds on [APP-01](../APP-01/README.md)

**Goal.** Test whether a keyboard user can recover from an error, complete an assignment and receive confirmation.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ and a browser. This exercise simulates the service locally. No internet or browser packages are required.

## Key idea

An interface communicates through text, available controls and keyboard focus. Focus identifies which control will receive the next keystroke. A live region is a part of the page whose changes assistive software can announce without moving focus.

Consider a search for a library book. “No copies available” can make a reader choose another title. “Catalog unavailable” gives them a reason to retry. An empty list alone leaves them guessing.

## Scenario

A dispatcher uses only a keyboard. A failed request currently leaves a blank screen that looks identical to an empty queue. Help the dispatcher recover, assign ticket 42 and hear confirmation through assistive technology.

### How it works

```mermaid
flowchart LR
    Loading --> Error
    Error --> Retry --> Ready
    Ready --> Assigned --> Empty
```

A **state** describes what the user sees and which action is allowed next. Keep the status region present from page load so updates can be announced. A native button supports Enter and Space. The same button stays in focus when its label changes from Retry to Assign. In the final state the button is hidden. A production queue with more work should provide a sensible next focus target.

## Worked example

The dispatcher sees “Loading queue” and then “Queue unavailable”. At this point the dispatcher has no way to tell whether anyone needs help.

| Keyboard action | What changes on screen |
| --- | --- |
| Tab to Retry, then press Enter | “Ticket 42 needs an owner” appears. The focused button now says “Assign to me”. |
| Press Space on that button | “Ticket 42 assigned to you. Queue empty.” appears and the button disappears. |

The final message confirms both who took the ticket and how much work remains. To try it, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. It creates a local page called `queue.html`.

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

## Practice

### 1. Quick check

What action should the screen offer if loading fails before it knows how many tickets exist?

<details>
<summary>Check your reasoning</summary>

Offer Retry and explain that loading failed. Reserve “Queue empty” for a successful response with no remaining work.

</details>

### 2. Hands-on task

Test the page without a mouse. Allow eight minutes.

1. Open `queue.html` directly in a browser. If the file already exists when you run the script, use a fresh scratch directory. The script protects previous files.
2. If your managed browser requires HTTP, serve only the scratch directory containing this exercise with `python3 -m http.server 8096 --bind 127.0.0.1`. Visit `http://127.0.0.1:8096/queue.html` and stop the server with Ctrl+C afterward.
3. Wait for the error. Press Tab until Retry has focus. Press Enter and note where focus lands. Press Space once.
4. Record the visible message. With a screen reader enabled, listen for the final announcement. Without one, mark the audio check untested. Reload the page to repeat.

<details>
<summary>Check your work</summary>

The same button becomes “Assign to me.” Space completes one assignment and removes the action. Expect “Ticket 42 assigned to you. Queue empty.” If silent, check the live region existed before the text changed. Python only checks the state transitions.

</details>

## Quiz

1. What does the keyboard focus indicator identify?
   - A. The control that will receive the next keypress
   - B. The last request that completed
   - C. The message a screen reader most recently announced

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

1. **A** — A visual focus indicator lets keyboard users predict which action they will activate.
2. **C** — Assistive software needs to observe updates to a region it can already recognize.
3. **A** — The Python checks exercise a state table. Browser behavior and persistence require separate tests.

</details>

## Interview

Take three minutes. Score one each for separating empty from failed, demonstrating keyboard activation and testing announcements with an actual screen reader.

## Handoff

“Retry and assignment are simulated. The accessibility lead should verify announcements and the service owner should connect real persistence before rollout.”

## Sources

- [W3C button pattern](https://github.com/w3c/aria-practices/blob/main/content/patterns/button/button-pattern.html) describes activation keys and focus expectations.
- [W3C ARIA22](https://github.com/w3c/wcag/blob/main/techniques/aria/ARIA22.html) explains announcing updates through an existing status region.

---

[← Backend service and persistence](../APP-01/README.md) · [Customer applications](../../topics/APP.md) · [Concurrent edits and optimistic UI →](../APP-03/README.md)
