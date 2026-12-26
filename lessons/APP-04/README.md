# APP-04 · Streaming and cancellation

[Home](../../README.md) / [Customer applications](../../topics/APP.md) / Lesson 4 of 4

**45 minutes** · Advanced · Python 3.10+ · Builds on [APP-02](../APP-02/README.md), [ENG-07](../ENG-07/README.md)

**Goal.** Prevent late text and completion events from a cancelled request from changing the next answer.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

**You should be able to**

- Design a screen as a set of states and say what each one may claim. [APP-02](../APP-02/README.md#key-idea) teaches this.
- Explain why a timeout frees the caller while the other side may still be working. [ENG-07](../ENG-07/README.md#worked-example) teaches this.
- Read a Python function that changes a variable outside itself with `global`. The [Python FAQ on global variables](https://docs.python.org/3/faq/programming.html#what-are-the-rules-for-local-and-global-variables-in-python) covers it in one page.
- Recognize a JavaScript function when you see one. You will read one short example and need not write any. MDN’s [What is JavaScript?](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/What_is_JavaScript) is enough.

You need Python 3.10 or later. The core lesson runs offline.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Streaming.** Sending a response in pieces while the rest is still being produced, so the reader can start early. New in this lesson.
- **Callback.** Code you hand over now that runs later, when a piece of text, an error or a completion signal arrives. New in this lesson.
- **Cancellation.** A request to stop work that has already started. It asks. It does not prove that anything stopped. New in this lesson.
- **Network chunk.** The bytes that happen to arrive together in one read. Its edges have nothing to do with where a message begins or ends. New in this lesson.
- **Buffer.** A holding area for bytes that have arrived and do not yet form a complete message. New in this lesson.
- **Sequence number.** A number on each update that says where it belongs in the order. New in this lesson.
- **Snapshot.** A message that carries the whole current state, so earlier updates are no longer needed. Taught in [INT-04](../INT-04/README.md).
- **State (screen).** One of the distinct situations a screen can be in, such as answering or stopped. Taught in [APP-02](../APP-02/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. Your program waits five seconds for a depot, gives up and moves on. Has the depot stopped working on your request?</summary>

You cannot tell. The timeout ended your waiting. The depot may still be preparing an answer that nobody will read. This lesson applies the same fact to a Stop button. If it was new, reread the [worked example of ENG-07](../ENG-07/README.md#worked-example) and its closing paragraphs on what a timeout does not stop.

</details>

<details>
<summary>2. A screen shows half an answer when the connection drops. Which is the better message: “Complete” or “This answer is incomplete”? Why?</summary>

“This answer is incomplete”. The page never received a completion signal, so it cannot claim one. Each state of a screen may say only what the evidence supports. That is the [key idea of APP-02](../APP-02/README.md#key-idea).

</details>

**Pick your path.** New to streaming: read in order. Have built a chat screen before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Streaming lets a user see the first pieces of a response while the rest is still being produced. A callback is code that runs when a piece, error or completion signal arrives.

Suppose you switch live captions from a French channel to a Spanish one. A French caption already queued for display can still arrive. Labeling each caption with its channel lets the viewer ignore the old caption even if switching takes time.

A customer wants streaming because waiting feels different when words appear. Take an answer of 40 pieces that takes 4 seconds to produce. These figures are fictional.

| Way of sending | First words on screen | Whole answer on screen |
| --- | --- | --- |
| One response at the end | 4 seconds | 4 seconds |
| Streaming, one piece every 0.1 seconds | 0.1 seconds | 4 seconds |

The work takes just as long. The person starts reading sooner, and can see early that the answer is going the wrong way. That is why a streamed answer needs a Stop button, and the Stop button is where the trouble starts.

Think of a stream as three separate lifetimes. A server produces work, a connection carries bytes and a view displays updates. The **view** is the part of the screen that shows this answer. Each of the three can end while the others carry on.

| Lifetime | What it does | What ends it | What can still be going on |
| --- | --- | --- | --- |
| Server work | Produces the pieces | It finishes, is told to stop or reaches a limit | Bytes already sent are still traveling |
| Connection | Carries the bytes | Either side closes it, or the network fails | The server may keep producing |
| View | Shows the text | Stop, a new question or a closed page | Both of the others |

Closing a view can prevent more text appearing while the server keeps generating. So **cancellation**, asking for work to stop, is three jobs. Retire the view at once, close the connection, and tell the server. Only the first is entirely in your hands.

Even a single message can cross several network chunks. For structured data, keep a buffer until a complete message arrives, validate it, and apply it only if the view still owns the request.

## Scenario

An agent starts streaming a summary of a delayed shipment, stops it, then asks for a refund summary. A late chunk from the shipment request appears inside the new answer. The operator could send a customer the wrong information.

The support lead says: “My agent pressed Stop. She asked a new question. The answer to the old one turned up in the middle of the new one, and she nearly sent it.” You succeed when nothing from a stopped request can change the screen, an unfinished answer is never labeled complete, and you can tell the lead honestly whether Stop saves any money. Every name and number in this lesson is fictional, except in the linked real case and the sources.

### How it works

#### Step 1. Give every request a run number

A stream delivers pieces over time. A cancellation request asks the producer or transport to stop. The **transport** is whatever carries the bytes, here an HTTP connection. A callback already waiting to run may still touch the interface. Assign each run a fresh number. Let only the active run change visible text, errors or completion status.

```mermaid
flowchart TD
    A[Chunk or completion arrives] --> B{Is its run active?}
    B -->|No| C[Ignore event]
    B -->|Yes| D[Update visible answer]
    E[Stop clicked] --> F[Retire run and cancel transport]
```

The diagram has two parts. In the first, anything that arrives is checked: if its run is not the active one it is ignored, and otherwise the visible answer is updated. In the second, clicking Stop retires the run and cancels the transport. The two parts never wait for each other, which is why the check is needed.

Why not compare the question text, or use a flag called `stopped`? The same question can be asked twice. And a single flag is reset to false when the next request starts, which lets the old one back in. A number that is never reused has neither problem.

#### Step 2. Know every way a run can end

```mermaid
stateDiagram-v2
    [*] --> Active
    Active --> Active : text arrives
    Active --> Done : completion arrives
    Active --> Failed : error or early close
    Active --> Stopped : Stop clicked
    Done --> [*]
    Failed --> [*]
    Stopped --> [*]
```

The diagram shows one run. It stays Active while text arrives. It ends as Done when a completion signal arrives, as Failed when there is an error or the connection closes early, or as Stopped when the person clicks Stop. No arrow leads back to Active. A retry is a new run with a new number.

| Ending | Text on screen | Status shown |
| --- | --- | --- |
| Done | The whole answer | “Complete” |
| Failed | The part that arrived | “Connection lost. This answer is incomplete” |
| Stopped | The part that arrived | “Stopped. This answer is incomplete” |

The end of the bytes is not a completion signal. A connection that breaks also ends the bytes. Have the server send an explicit last message, and treat a stream that ends without one as failed.

#### Step 3. Stop in the right order

Retire the number as soon as Stop is clicked. In a browser, pass an `AbortController` object’s signal to the fetch request. `fetch` is the browser’s function for sending a request. Calling `abort()` on the controller asks the browser to stop the transfer. Allocate a fresh controller on retry, because a controller that has been aborted stays aborted.

This is the whole pattern in a page. `showAnswer`, `addText` and `setStatus` stand for the few lines that update the screen.

You need not write JavaScript here. These notes help you read it.

| Code | What it means |
| --- | --- |
| `let` and `const` | Give a value a name. A `let` name can be given a new value later, and a `const` name cannot |
| `++activeRun` | Add 1 to the number and use the new value. `activeRun++` also adds 1 |
| `controller?.abort()` | Call `abort` only when there is a controller. Before the first question there is none |
| `async function` and `await` | A function that can pause. `await` waits for a result without freezing the page |
| `{ question }` | Short for an object with a field `question` that holds the value of `question`. `JSON.stringify` turns it into JSON text |
| `try { ... } catch (error) { ... }` | Run the first block. If something in it fails, run the second. `throw` causes such a failure on purpose |
| `for await (const bytes of response.body)` | Loop over the pieces of the response as each one arrives |
| `===` and `!==` | Equal, and not equal |
| `decoder.decode(bytes, { stream: true })` | Turn bytes into text, and hold back a character that is not complete yet |

```js
let activeRun = 0;
let controller = null;

async function ask(question) {
  const run = ++activeRun;               // retire the old run, start a new one
  controller?.abort();                   // stop the old transfer
  controller = new AbortController();    // a fresh controller for this run
  showAnswer("", "Answering");
  try {
    const response = await fetch("/answers", {
      method: "POST", body: JSON.stringify({ question }), signal: controller.signal });
    if (!response.ok) throw new Error(response.status);  // an error page is no answer
    const decoder = new TextDecoder();
    for await (const bytes of response.body) {
      if (run !== activeRun) return;     // late piece from a retired run
      addText(decoder.decode(bytes, { stream: true }));
    }
    if (run === activeRun) setStatus("Complete");
  } catch (error) {
    if (run === activeRun) setStatus("Connection lost. This answer is incomplete.");
  }
}

function stop() {
  activeRun++;                           // retire the run first
  controller?.abort();                   // then ask the browser to stop the transfer
  setStatus("Stopped. This answer is incomplete.");
}
```

Find the five places inside the two functions that compare or change `activeRun`. Two of them change it, in `ask` and in `stop`. The other three check it before text, completion and errors reach the screen. The error check matters because `abort()` itself makes the old `fetch` raise an error, and without the check that error would mark the new answer as failed. Leaving the loop early also closes the old transfer, as a second line of defence. The check on `response.ok` matters too, because `fetch` raises no error for a 500 response, and its error page would otherwise be shown as the answer.

This short version leaves out two things. It treats the end of the bytes as completion, and the exercises replace that with an explicit message. It also expects the page to hide the Stop button once a run has ended, because pressing it later would label a whole answer as incomplete. One practical warning: Safari supports the `for await` loop over `response.body` only from version 27. For older versions, read with `response.body.getReader()`, which MDN’s guide in the sources shows.

A cancelled fetch alone cannot confirm that a remote job stopped billing. Ask the server.

#### Step 4. Put messages back together

A **network chunk** is whatever bytes arrived together. Suppose the server sends the message `data: "€40"` followed by an empty line, which marks the end of the message. The euro sign takes three bytes. The network may deliver it like this.

| Chunk | What arrives | Buffer after decoding | Complete message? |
| --- | --- | --- | --- |
| 1 | `data: "` and one byte of € | `data: "` | No. One byte is held back |
| 2 | the other two bytes of €, then `40"` | `data: "€40"` | No. The empty line has not come |
| 3 | the empty line | empty | Yes. Deliver `€40` |

A program that decodes each chunk alone would show a broken character. One that parses each chunk as a message would fail on the first. Use a decoder that remembers unfinished characters, and a **buffer** that keeps text until the end marker arrives.

The format in this example is **server-sent events**, a plain-text standard for sending a series of messages over one HTTP response. Each message is a few lines such as `event:` and `data:`, and an empty line ends it.

#### Step 5. Stop the work on the server

The server has to learn that nobody is reading. There are two ways. It can notice that the connection has closed, which works when the work happens inside the request. Or the page can send a separate “stop job 1” request, which is needed when a background worker does the job. Neither is certain to arrive. So give every job a limit of its own, such as a maximum number of pieces, and record how much each job produced and why it ended.

## Worked example

Before you read the steps, predict two things. Which of the five deliveries does the screen accept? What does it show at the end?

1. Run 1 displays “Delivery”. The operator clicks Stop. The next piece, “delayed”, arrives after the stop and the screen ignores it.
2. Run 2 clears the partial answer and displays “Refund”. A late piece from run 1 says “cancelled”. Its number differs from the active number, so the display still says “Refund”.
3. Run 2 sends “pending”. The operator now sees **Refund pending**. Without the number check, the word “cancelled” would have appeared inside the refund message.

```mermaid
sequenceDiagram
    participant O as Operator
    participant V as View
    participant S as Server
    O->>V: Ask about the shipment
    V->>S: Start run 1
    S-->>V: Run 1 Delivery
    O->>V: Click Stop
    S-->>V: Run 1 delayed, ignored
    O->>V: Ask about the refund
    V->>S: Start run 2
    S-->>V: Run 2 Refund
    S-->>V: Run 1 cancelled, ignored
    S-->>V: Run 2 pending
```

The diagram shows the operator, the view and the server. The view accepts “Delivery” from run 1. After Stop it ignores “delayed”. The operator asks again and run 2 starts. The view accepts “Refund”, ignores the late “cancelled” from run 1 and accepts “pending”.

Here is every step with the two values that matter.

| Step | Event | `active` before | Accepted? | `answer` after |
| --- | --- | --- | --- | --- |
| 1 | Run 1 delivers “Delivery ” | 1 | Yes | “Delivery ” |
| 2 | Stop is clicked | 1 | | “Delivery ”, and `active` becomes `None` |
| 3 | Run 1 delivers “delayed” | `None` | No | “Delivery ” |
| 4 | A new question starts run 2 | `None` | | empty, and `active` becomes 2 |
| 5 | Run 2 delivers “Refund ” | 2 | Yes | “Refund ” |
| 6 | Run 1 delivers “cancelled” | 2 | No | “Refund ” |
| 7 | Run 2 delivers “pending” | 2 | Yes | “Refund pending” |

Take the check away and follow the last column again. Step 6 would give “Refund cancelled” and step 7 “Refund cancelledpending”. An agent who reads the screen between those two steps sees a clear sentence that is wrong.

Save as `stream.py` and run `python3 stream.py`. The simulation delivers already decoded text in this exact order so you can reproduce the timing problem offline.

#### The Python you need to read the example

[ENG-02](../ENG-02/README.md#how-it-works) explains the basics, such as functions, loops, dictionaries, lists and `assert`. These pieces go beyond it.

| Code | What it means |
| --- | --- |
| `global answer` | Lets the function change the variable `answer` that was created outside it |
| `run != active` | True when the two values differ |
| `answer += chunk` | Add the piece to the end of the text |
| `assert not deliver(...)` | Stop with an error unless the function returned `False` |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py APP-04`.

<!-- run-example -->
```python
active = 1
answer = ""

def deliver(run, chunk):
    global answer
    if run != active:
        return False
    answer += chunk
    return True

assert deliver(1, "Delivery ")
active = None
assert not deliver(1, "delayed")
active, answer = 2, ""
assert deliver(2, "Refund ")
assert not deliver(1, "cancelled")
assert deliver(2, "pending")
assert answer == "Refund pending"
print(answer)
```

```text
Refund pending
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Relying on `abort()` alone | A piece that was already queued still reaches the new answer | Retire the run number first, then abort |
| Checking the run before adding text, and forgetting errors and completion | An old error turns the new answer red, or an old completion hides the spinner early | Put the same check in front of every change to the screen |
| Treating each network chunk as one message | Broken characters and parsing errors that appear only on slow networks | Decode with memory, buffer, and split at the end marker |
| Labeling a partial answer as complete | Someone acts on half a sentence | Require an explicit completion message and mark everything else incomplete |
| Reporting that Stop saves money because the text stopped | The bill does not change | Read the server’s record of when the job ended and what it used |

## Field case

### A train status board reconnects halfway through an update

A station streams updates for train R7. The app shows “Platform 4” when the connection drops. On reconnect the service replays its recent events. Repeating an announcement can send passengers to the wrong platform. Losing an event can be worse.

For this feed the server guarantees **consecutive sequence numbers per train**. A sequence number orders changes. The app records the last number it has actually applied. It starts at 30.

| Incoming event | Decision | Display |
| --- | --- | --- |
| R7, 31, Platform 4 | Apply and remember 31 | Platform 4 |
| R7, 31, Platform 4 | Already applied, skip | Platform 4 |
| R7, 33, Boarding | Missing 32, suspend updates | Checking platform |
| Authoritative snapshot at 33 | Replace the whole view and resume after 33 | Platform 6, boarding |

Event 32 changed the platform. Applying 33 immediately would have attached “Boarding” to platform 4. An event ID can support resuming a stream, but the server must define replay and how long it retains history.

**Change the contract.** IDs now increase across the entire railway. R7 jumps from 31 to 33. Does that prove data loss?

<details>
<summary>Choose a safe recovery signal</summary>

No. Event 32 might belong to another train. Use a per-train sequence or an explicit server signal that the resume point expired. If continuity cannot be verified, refresh the snapshot and keep the uncertainty visible until it arrives.

</details>

## Practice

### 1. Basic · Handle an error from a retired run

The first request reports an error after the second has started. Should the new answer turn red?

<details>
<summary>Check your reasoning</summary>

No. The error belongs to a retired run. Check the run number before displaying errors as well as before appending text.

</details>

### 2. Intermediate · Accept completion only from the active run

Extend `stream.py` to handle completion. Allow ten minutes.

1. After the existing example, set `status` to `"streaming"`. Write `finish(run)` to update the global `status` and `active` variables only for the current run.
2. Call `finish(1)` while run 2 is active. Record the status and the displayed text.
3. Call `finish(2)` and try `deliver(2, " late")`. Add assertions for the status after each completion and the final text. Rerun the file.

<details>
<summary>Check the race</summary>

Keep `status` at `streaming` when the old completion arrives. Only matching completion may set `done` and retire the active number. Assert a later chunk for run 2 is ignored. If the spinner disappears early, check whether an unconditional cleanup handler changes state for every request.

One final check is `assert (active, status, answer) == (None, "done", "Refund pending")`. Inside `finish`, declare `global active, status` before assigning either variable.

</details>

### 3. Advanced · Rebuild messages from bytes and measure what Stop saves

Allow 45 to 60 minutes. Use only the Python standard library.

This exercise joins the run check to the tasks and bounded work from [ENG-07](../ENG-07/README.md). The server’s text now arrives as bytes, cut every seven bytes wherever that falls. You will also measure how much work the server does after Stop, in three situations.

Copy this simulated server into a new file. `wire` is a queue that stands for the connection, and `stop` is the server’s own signal. Run 1 has 40 pieces and run 2 has four.

These pieces of Python go beyond [ENG-02](../ENG-02/README.md#how-it-works).

| Code | What it means |
| --- | --- |
| `["more "] * 38` | A list with the same item 38 times |
| `f"event: {event}\n"` | An **f-string**. Python replaces the part in braces with its value. `\n` is a line break |
| `.encode("utf-8")` | Turn text into bytes |
| `async def` and `await` | A function that can pause at each `await` while other tasks run |
| `stop.is_set()` | True once someone has sent the stop signal |
| `break` | Leave the loop at once |
| `range(0, len(data), 7)` | The numbers 0, 7, 14 and so on, up to the length. `data[i:i + 7]` takes seven bytes from position `i` |
| `await wire.put(x)` | Put `x` in the queue, and wait if the queue is full |
| `await asyncio.sleep(0)` | Give the other tasks a turn |
| `a if test else b` | Gives `a` when the test is true, and `b` when it is not |

```python
import asyncio, codecs, json

PIECES = {1: ["Delivery ", "delayed "] + ["more "] * 38, 2: ["Refund ", "of ", "€40 ", "pending"]}


def message(event, data):
    return f"event: {event}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n".encode("utf-8")


async def job(run, wire, stop, limit, log):
    """The server's work. It writes bytes to the wire and records what it produced."""
    made, reason = 0, "finished"
    for piece in PIECES[run]:
        if stop.is_set():
            reason = "stopped"
            break
        if made == limit:
            reason = "limit"
            break
        made += 1
        data = message("text", piece)
        for i in range(0, len(data), 7):  # the network cuts the bytes wherever it likes
            await wire.put(data[i:i + 7])
        await asyncio.sleep(0)
    await wire.put(message("done" if reason == "finished" else "incomplete", reason))
    await wire.put(None)  # the connection closes
    log[run] = (made, reason)
```

1. **Rebuild messages.** Write a class `Messages` with a method `feed(chunk)` that yields every complete `(event, data)` pair. Use `codecs.getincrementaldecoder("utf-8")` for characters that are split between chunks.
2. **Protect the view.** Write a class `View` with `start()`, `stop()` and `receive(run, event, data)`. It holds the text, a status and a count of ignored messages. Only the active run may change the text or status. An `incomplete` message must never lead to the status `done`.
3. **Run three scenarios.** In each one, ask question 1, press Stop when two pieces are on screen, then ask question 2 at once. First, retire the view and tell the server nothing, with a limit of 1,000 pieces. Second, also set the server’s `stop` signal. Third, tell the server nothing, with a limit of 12.
4. **Report.** Print, for each scenario, the final text and status, how many pieces job 1 made, why it ended and how many late messages the view ignored.

Predict the number of pieces for each scenario before you run it. Hand in the program, its output and one sentence for the support lead on what Stop saves.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12 and 3.14. Put it below the simulated server.

The solution uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `class View:` | A **class** is a plan for objects that keep data and functions together |
| `def __init__(self):` | Runs when `View()` creates an object. `self` is that object, and `self.text` is a value it keeps |
| `*complete, self.buffer = text.split("\n\n")` | Cut the text at every empty line. The last piece goes to `self.buffer`, and all the earlier ones go to the list `complete` |
| `dict(line.split(": ", 1) for line in ...)` | Cut each line once, at the first colon and space, and build a dictionary from the pairs |
| `yield a, b` | Hand one result to the loop that asked, then carry on from here when it asks for the next |
| `elif` and `else` | `elif` tests another condition when the ones above it were false. `else` runs when none of them was true |
| `while (chunk := await wire.get()) is not None:` | Take the next item, name it `chunk`, and repeat until the item is `None` |
| `asyncio.Event()` | A signal that starts off. `set()` turns it on and `await x.wait()` waits for it |
| `asyncio.Queue(maxsize=8)` | A queue that holds at most eight items |
| `asyncio.create_task(...)` | Start a task that runs alongside the others |
| `await asyncio.gather(*readers)` | Wait until every task in the list has ended. The star hands the items over one at a time |
| `asyncio.run(main())` | Start the whole program and wait for it to finish |
| `f"{name:14}"` and `{partial!r}` | Pad the value with spaces to 14 characters, and show text with its quotation marks |

```python
class Messages:
    """Turns chunks of bytes into complete messages."""

    def __init__(self):
        self.decoder = codecs.getincrementaldecoder("utf-8")()
        self.buffer = ""

    def feed(self, chunk):
        self.buffer += self.decoder.decode(chunk)
        *complete, self.buffer = self.buffer.split("\n\n")
        for block in complete:
            fields = dict(line.split(": ", 1) for line in block.split("\n"))
            yield fields["event"], json.loads(fields["data"])


class View:
    """What the agent sees. Only the active run may change it."""

    def __init__(self):
        self.last, self.active, self.text, self.status, self.ignored = 0, None, "", "idle", 0

    def start(self):
        self.last += 1
        self.active, self.text, self.status = self.last, "", "streaming"
        return self.last

    def stop(self):
        self.active, self.status = None, "stopped"

    def receive(self, run, event, data):
        if run != self.active:
            self.ignored += 1
        elif event == "text":
            self.text += data
        else:
            self.active, self.status = None, event


async def read(view, run, wire, seen=None):
    messages = Messages()
    while (chunk := await wire.get()) is not None:
        for event, data in messages.feed(chunk):
            view.receive(run, event, data)
            if seen and view.text.count(" ") == 2:
                seen.set()  # two pieces are on screen


async def scenario(name, tell_server, limit):
    view, log, readers = View(), {}, []
    stops = {1: asyncio.Event(), 2: asyncio.Event()}

    def ask(seen=None):
        run, wire = view.start(), asyncio.Queue(maxsize=8)
        readers.append(asyncio.create_task(job(run, wire, stops[run], limit, log)))
        readers.append(asyncio.create_task(read(view, run, wire, seen)))

    two_pieces = asyncio.Event()
    ask(two_pieces)
    await two_pieces.wait()
    view.stop()
    partial = view.text
    if tell_server:
        stops[1].set()
    ask()
    await asyncio.gather(*readers)
    assert (view.text, view.status) == ("Refund of €40 pending", "done")
    print(f"{name:14} stopped at {partial!r}, then {view.text!r} {view.status}")
    print(f"{'':14} job 1 made {log[1][0]} pieces ({log[1][1]}), late messages ignored {view.ignored}")


async def main():
    await scenario("view only", False, 1000)
    await scenario("server told", True, 1000)
    await scenario("limit of 12", False, 12)

asyncio.run(main())
```

```text
view only      stopped at 'Delivery delayed ', then 'Refund of €40 pending' done
               job 1 made 40 pieces (finished), late messages ignored 39
server told    stopped at 'Delivery delayed ', then 'Refund of €40 pending' done
               job 1 made 3 pieces (stopped), late messages ignored 2
limit of 12    stopped at 'Delivery delayed ', then 'Refund of €40 pending' done
               job 1 made 12 pieces (limit), late messages ignored 11
```

A correct result has these features.

- **The final text is the same in all three.** “Refund of €40 pending” is whole, with its euro sign, and contains nothing from job 1. The view is protected whether or not the server cooperates.
- **The first scenario made all 40 pieces.** The screen looked exactly as it did in the others. The view ignored 39 messages: the 38 pieces after the first two, and the completion. If job 1’s completion had been accepted, the new answer would have been marked done too early.
- **The second made 3.** One more piece was already on its way when Stop was pressed. Your number may be 3 or 4, depending on where you set the signal.
- **The third made 12.** Nobody told the server, and the limit ended the job. It is the backstop for a lost stop message.

If you see an error about decoding, a chunk was decoded without memory. If job 1 never ends, check that something still reads its queue. The queue holds eight chunks, so a job with no reader waits forever, which is a leak in a real service.

The parser is simplified. It expects one `event` line and one `data` line in every message. The standard also allows comments, several `data` lines and other line endings, so use a tested library in production. One sentence for the lead could be: “Stop protects your agents today, and it saves money only once the server confirms that the job ended.”

</details>

## Quiz

1. Why check the run number after requesting cancellation?
   - A. Cancellation always deletes previous output
   - B. The second response must reuse the first request
   - C. The browser may already have queued a callback

2. A per-order stream guarantees consecutive updates. After event 20 a reconnect delivers 20 and then 22. What should the client do?
   - A. Apply both because reconnects start a new sequence
   - B. Skip 20 and recover the missing state before applying 22
   - C. Show 22 immediately because its number is largest

3. What evidence shows whether cancelling the browser request saves server costs?
   - A. The server recorded the job stopping and its actual usage
   - B. The next answer displayed correctly with no late text
   - C. The spinner stopped as soon as Stop was clicked

<details>
<summary>Answers and explanations</summary>

1. **C** — Stopping the transport cannot guarantee every pending handler has disappeared.
2. **B** — Event 20 was already applied. Event 21 could change how to interpret 22. Recover the gap or load a current snapshot.
3. **A** — Local display behavior cannot measure remote work or its billing.

</details>

## Interview

In two minutes, explain why Stop and retry need separate checks. Give one point each for transport cancellation, stale callback protection, cleanup behavior and an explicit server-side limit.

## Handoff

Tell the support lead what is fixed and what is still unknown.

Ask agents to discard incomplete text. Have engineering inspect server job duration after cancellation before promising lower costs.

The outcome is that a stopped answer can no longer change the next one. The limit is that the simulation says nothing about the real provider’s work or billing. The next action is a comparison of server records for ten stopped answers, and the service owner runs it.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Pick the plainest transport that does the job.**

| Transport | Direction | What you get | Watch for |
| --- | --- | --- | --- |
| `fetch` with a streamed body | Server to page, one response | Any method, your own headers and `AbortController` | You write the parsing and any reconnection |
| `EventSource`, the browser’s built-in reader for server-sent events | Server to page, long-lived | Parsing, automatic reconnection and a `Last-Event-ID` header | It reconnects after a normal end too, so close it when the answer is complete. Without HTTP/2, a browser allows only six such connections per site across all tabs |
| WebSocket | Both ways | One connection for messages in either direction | You define message types, order and recovery yourself |

A typed question may contain customer details. Send it in the body of a `POST`, as the example does. Addresses end up in logs.

**Stop and resume pull in opposite directions.** Some products let you close the tab and come back to an answer still being written. The page can then no longer use a closed connection to mean Stop. The documentation of Vercel’s AI SDK, a TypeScript library for this kind of screen, says exactly that. In a resumable setup, a client-side abort is treated as a disconnect, and the model request can continue. You need a separate stop request. Ask the customer which behavior they want before you build either.

**The stop signal has to travel the whole chain.** A page calls your service, and your service calls a model provider. Each link must pass the cancellation on. The same documentation tells you to forward the request’s signal to the model call. gRPC, a common way for services to call each other, makes the same point in its guide: a server that is cancelled should stop its work and cancel its own calls to other servers.

**Something in the middle may hold the text back.** The nginx web server buffers responses from the service behind it by default. The page then receives the answer in lumps, or all at once. The nginx documentation describes switching this off with `proxy_buffering`, or for one response with the header `X-Accel-Buffering: no`. Test streaming through the customer’s real network path.

**Treat streamed text as provisional.** OpenAI’s streaming guide says to keep it provisional until the completion event arrives, and to handle incomplete and failed responses separately. It also warns that partial output is harder to moderate. Anthropic’s documentation shows that an error can arrive in the middle of a stream. If the text goes into an email or starts an action, wait for completion and validation.

**Team habits.**

- Log one line per job with its run or job number, the pieces produced, the reason it ended and whether anyone was still reading.
- Test on a slowed connection, with a chunk size of a few bytes.
- Test Stop followed at once by a new question. It is the fastest way to find a missing check.
- Set a limit on output and on time for every job.

**Where this lesson’s version breaks.** A run number in one tab says nothing about other tabs. If an answer starts an action such as a refund, stopping the text does not undo it. [INT-03](../INT-03/README.md) and [CAP-05](../CAP-05/README.md) cover that side.

### A real case

In August 2023 Google, Cloudflare and Amazon Web Services saw record-breaking attacks built on nothing more than cancelled requests. The technique was named HTTP/2 Rapid Reset, and it is tracked as CVE-2023-44487. Google’s [explanation](https://cloud.google.com/blog/products/identity-security/how-it-works-the-novel-http2-rapid-reset-ddos-attack) and Cloudflare’s [analysis](https://blog.cloudflare.com/technical-breakdown-http2-rapid-reset-ddos-attack/) were both published on 10 October 2023.

HTTP/2 lets one connection carry many requests at once, each called a stream. A server sets a limit on how many may be open, often 100. A client may cancel a stream at any time with one small message. A cancelled stream stops counting toward the limit immediately. The attackers opened a stream, cancelled it at once and opened another, over and over. They never went past the limit.

The server had already started. Google describes a typical server still doing significant work for each cancelled request, such as reading it, unpacking its headers and possibly passing it to a service behind. The client paid almost nothing. Google measured a peak above 398 million requests per second, and Cloudflare one above 201 million. Google reported no outage. Cloudflare reported that about 1% of requests were affected during the first wave, with peaks of about 12% for a few seconds.

The defences are the ones in this lesson, at another scale. Cloudflare extended its monitoring to count cancellations per connection and closes connections that abuse them. It also changed its internal services to respond to cancellation faster and avoid unnecessary work.

Take three things from it. Cancelled and finished are different facts, and only the server knows the second. A limit on open requests is no limit on work, because cancelled work leaves the count while it is still being cleaned up. And cancellation is normal behavior. Cloudflare gives the example of a browser cancelling images that have scrolled out of view. So count cancellations and watch the rate instead of forbidding them.

### Project task

Build an answer desk with a Stop button that stops the work. It takes 60 to 90 minutes and needs Python and a browser. No model is needed, because the service makes up its text. The scenario is fictional. The work prepares you for [CAP-02](../CAP-02/README.md), where an assistant’s answers have to be complete and permitted before anyone relies on them.

1. **Build the basic version.** Write `stream_service.py` with `ThreadingHTTPServer`, listening on `127.0.0.1`. `POST /answers` with a question streams 60 pieces, one every 0.05 seconds, such as `shipment0 shipment1`. Send each as a server-sent event, start with a `started` event that carries a job number, and finish with `done`. Write to the connection directly in the handler. Print one JSON line when a job ends, with the pieces made and the reason. Catch `OSError`, which is raised when the client has gone. Write a client that reads five bytes at a time.
   *Acceptance check:* the client rebuilds all 60 pieces in order. When it closes after five pieces, the server’s line shows far fewer than 60 pieces and a closed connection. In the prototype it was 7.
2. **Extend it.** Serve a page with a question, an Ask button, a Stop button, a status region and the answer. Use the pattern from step 3 of this lesson, with a buffer for messages.
   *Acceptance check:* ask about a shipment, press Stop, and the partial text stays with “This answer is incomplete”. Ask about a refund at once. No shipment text appears. Now remove both calls to `abort()`, make the loop count and skip late pieces where it used to `return`, and ask twice in quick succession. The count is above zero, so old pieces did arrive, and the answer is still clean.
3. **Harden it.** Move the work into a background thread that puts pieces in a queue, as a real job system would. Add `POST /answers/<job>/stop` and a limit on pieces.
   *Acceptance check:* close the client after five pieces without calling stop, and the job runs to all 60. Call stop, and it ends within a piece or two. Set the limit to 20, call nothing, and it ends at 20 with the reason `limit`. The page shows an answer that hit the limit as incomplete.

This task was prototyped while writing the lesson, with Python 3.12 on Windows and a Chromium-based browser. All the checks passed. In step 3 the three jobs made 60, 5 and 20 pieces.

### Keep learning

- [Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events) on MDN. Read the event stream format and try its examples. Suits a Basic or Intermediate reader.
- [You might not need an Effect: fetching data](https://react.dev/learn/you-might-not-need-an-effect#fetching-data) in the React documentation. The same late-answer bug in a search box, fixed with one variable named `ignore`. Suits an Intermediate reader.
- [Stopping streams](https://ai-sdk.dev/docs/advanced/stopping-streams) in the AI SDK documentation. Shows a stop signal passed from the page through the server to the model. Suits an Intermediate reader.
- [Server-Sent Events](https://hpbn.co/server-sent-events-sse/) from High Performance Browser Networking by Ilya Grigorik, free online. Explains the protocol, reconnection and what proxies do to it. Suits an Intermediate or Advanced reader.
- [Cancellation](https://grpc.io/docs/guides/cancellation/) in the gRPC guides. A short page on passing cancellation through a chain of services. Suits an Advanced reader.

## Sources

- [MDN readable streams](https://github.com/mdn/content/blob/main/files/en-us/web/api/streams_api/using_readable_streams/index.md) demonstrates incremental consumption and cancellation.
- [MDN browser compatibility data for ReadableStream](https://github.com/mdn/browser-compat-data/blob/main/api/ReadableStream.json) lists the browser versions that support `for await` over a response body.
- [MDN AbortController](https://github.com/mdn/content/blob/main/files/en-us/web/api/abortcontroller/abort/index.md) explains what aborting a fetch can interrupt.
- [MDN on server-sent event fields](https://github.com/mdn/content/blob/main/files/en-us/web/api/server-sent_events/using_server-sent_events/index.md#fields) explains event IDs and reconnect delays. The railway defines its own ordering contract.
- [HTML Standard, server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html) defines the format, the empty line that ends a message and the `Last-Event-ID` header.
- [Python codecs](https://docs.python.org/3/library/codecs.html#codecs.getincrementaldecoder) documents incremental decoding.
- [AI SDK, stopping streams](https://ai-sdk.dev/docs/advanced/stopping-streams) and [resuming streams](https://ai-sdk.dev/docs/ai-sdk-ui/chatbot-resume-streams) describe forwarding the stop signal and the conflict between stop and resume.
- [nginx proxy module](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_buffering) documents response buffering and how to disable it.
- [OpenAI streaming guide](https://developers.openai.com/api/docs/guides/streaming-responses) and [Anthropic streaming documentation](https://platform.claude.com/docs/en/build-with-claude/streaming) support the advice on provisional text and errors inside a stream.
- [MDN WebSockets API](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API) describes the two-way connection.
- [Google on Rapid Reset](https://cloud.google.com/blog/products/identity-security/how-it-works-the-novel-http2-rapid-reset-ddos-attack) and [Cloudflare on Rapid Reset](https://blog.cloudflare.com/technical-breakdown-http2-rapid-reset-ddos-attack/) support the real case.

---

[← Concurrent edits and optimistic UI](../APP-03/README.md) · [Customer applications](../../topics/APP.md) · [Choose another topic →](../../README.md#learn-by-topic)
