# APP-02 · Frontend state and accessible interaction

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Beginner · 30 minutes · Prerequisites APP-01**. Use Python 3.10+ and a browser. This exercise simulates the service locally. No internet or browser packages are required.

## Scenario

A dispatcher uses only a keyboard. A failed request currently leaves a blank screen that looks identical to an empty queue. Help the dispatcher recover, assign ticket 42 and hear confirmation through assistive technology.

## How it works

```mermaid
flowchart LR
    Loading --> Error
    Error --> Retry --> Ready
    Ready --> Assigned --> Empty
```

A **state** describes what the user sees and which action is allowed next. Keep the status region present from page load so updates can be announced. A native button supports Enter and Space. Reuse it across steps so the operator keeps keyboard focus.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. It writes a local HTML exercise. The first load deliberately fails. A retry returns one ticket.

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

## Practice

Open the file offline. If a managed browser requires HTTP, serve just the empty scratch directory containing the exercise with `python3 -m http.server 8096 --bind 127.0.0.1`, visit `http://127.0.0.1:8096/queue.html` and stop the server with Ctrl+C afterward. Allow eight minutes. Wait for the error, press Tab to reach Retry, then Enter. Check the focus indicator before pressing Space. With a screen reader enabled, record the final announcement. Repeat in a fresh directory if the file already exists.

<details>
<summary>Check your work</summary>

The same button becomes “Assign to me.” Space completes one assignment and removes the action. Expect “Ticket 42 assigned to you. Queue empty.” If silent, check the live region existed before the text changed. Python only checks the state transitions.

</details>

## Interview

Take three minutes. Score one each for separating empty from failed, demonstrating keyboard activation and testing announcements with an actual screen reader.

## Handoff

“Retry and assignment are simulated. The accessibility lead should verify announcements and the service owner should connect real persistence before rollout.”

## Sources

- [W3C button pattern](https://github.com/w3c/aria-practices/blob/main/content/patterns/button/button-pattern.html) describes activation keys and focus expectations.
- [W3C ARIA22](https://github.com/w3c/wcag/blob/main/techniques/aria/ARIA22.html) explains announcing updates through an existing status region.
