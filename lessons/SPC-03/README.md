# SPC-03 · Voice and real-time interaction

[Home](../../README.md) / [Specialist systems](../../topics/SPC.md) / Lesson 3 of 5

**55 minutes** · Advanced · Python 3.10+ for the example · Builds on [APP-04](../APP-04/README.md), [AIM-05](../AIM-05/README.md)

**Goal.** Budget time to first audio and recover safely when a caller interrupts a reply.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You need no microphone and no speech service. The programs work with timestamps and run offline.

**You should be able to**

- Stop a streamed answer and ignore pieces that arrive late. [APP-04](../APP-04/README.md#how-it-works) teaches this with a number for each run.
- Say what belongs in a conversation’s history, and choose a safe action when the program is unsure. [AIM-05](../AIM-05/README.md#how-it-works) teaches both.
- Work out how long two steps take when they overlap. The [key idea in OPS-05](../OPS-05/README.md#key-idea) covers it.
- Read a short Python program with functions, loops and lists. The table [The Python you need to read the example](../ENG-02/README.md#the-python-you-need-to-read-the-example) in ENG-02 explains them.
- Divide with units, such as items ÷ items per second = seconds. The [unit conversion page at Math is Fun](https://www.mathsisfun.com/measure/unit-conversion-method.html) helps if you are rusty.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Speech recognition.** Software that turns recorded speech into text. New in this lesson.
- **Speech synthesis.** Software that turns text into a spoken voice. New in this lesson.
- **Sample rate.** How many times per second a sound is measured and stored as a number. New in this lesson.
- **Latency budget.** A target for the total wait, divided among the steps that use it up. New in this lesson.
- **Turn-taking.** Deciding who may speak now, and when the other person has finished. New in this lesson.
- **Barge-in.** A caller starting to talk while the system is still speaking. New in this lesson.
- **Playback cursor.** A marker for how much of a reply has really been played. New in this lesson.
- **Cancellation.** A request to stop work that has already started. It does not prove that anything stopped. Taught in [APP-04](../APP-04/README.md).

**Ready check**

<details>
<summary>1. In APP-04, an operator stops run 1 and starts run 2. A piece of run 1 arrives late. What does the screen do with it, and how does it know?</summary>

It ignores the piece, because the piece carries run number 1 and the active run is 2. This lesson does the same with sound. If that was unfamiliar, reread the [worked example in APP-04](../APP-04/README.md#worked-example).

</details>

<details>
<summary>2. A price lookup takes 60 ms and a stock lookup takes 90 ms. They start together and the reply needs both. When can the reply start?</summary>

After 90 ms. Steps that run at the same time cost only as much as the longest one. Steps that follow each other add up. Reread the [key idea in OPS-05](../OPS-05/README.md#key-idea) if you said 150.

</details>

**Pick your path.** New to voice systems: read in order. Know how a voice pipeline fits together: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Think of leaving a long message on an answering machine while a friend listens in the room. You have finished talking, and the machine is still playing. If your friend presses stop halfway, she has heard half. Your memory of recording the whole message tells you nothing about what reached her.

A voice system is in the same position. It can finish preparing a sentence well before the caller hears it. An assistant begins "Your code is seven four two". The caller interrupts just after "seven". If the system records all three digits as spoken, it may move on, and the caller never gets the code. A **playback cursor** records how much audio has really played. On interruption, use it to decide which part of the reply belongs in the conversation history. Stop the old audio, and repeat the code when that makes sense.

The second idea is time. On a screen, a two-second wait is a spinner. On the phone, it is silence, and people start to say "Hello? Are you there?" So you set a **latency budget**: one target for the wait, shared out among the steps. If you do not measure each step, you cannot know which one to shorten.

The third idea is caution. While someone is speaking, the system has only a guess at the words, and the guess can change. "Cancel it" may become "Cancel it on Friday, not today". You can use an early guess to look something up. Wait for a confirmed request before you do anything that is hard to undo.

A customer cares because all three go wrong out loud, in front of their own customers. A slow reply loses the caller. A wrong history repeats or skips something important. An action taken on half a sentence becomes a complaint, and someone has to listen to the recording.

## Scenario

Silverbeck Couriers runs a phone line that books delivery times. A caller interrupts the bot halfway through "Delivery Friday, between one and three." The bot must stop speaking, and must not treat the unplayed time window as confirmed.

The support lead says: "Callers tell us the bot is slow to answer, then talks over them, then acts as if they agreed to something they never heard." You succeed when you can show her where the wait goes, what the caller had heard at the moment of interruption, and why no booking can rest on words that were never played. The company and all figures are fictional.

### How it works

#### Step 1. Turn sound into numbers

A microphone measures the air pressure many times each second and stores each measurement as a number, called a **sample**. The **sample rate** is how many it takes per second. With a rate, counting samples tells you the time.

1. At 24,000 samples per second, 12,000 samples last 12,000 ÷ 24,000 = 0.5 seconds.
2. Audio travels in small packets. A packet of 20 ms holds 24,000 × 0.02 = 480 samples.
3. If each sample is a 16-bit number, it takes 2 bytes. The packet is 480 × 2 = 960 bytes.

**Mono** means one channel. Stereo has two, so it has twice the numbers for the same time. Before you turn a count into a time, ask whether it counts samples or bytes, at which rate and for how many channels.

#### Step 2. Follow the sound around the loop

| Stage | Job | In a face-to-face talk |
| --- | --- | --- |
| End-of-turn detection | Decide that the caller has finished | Noticing that someone has stopped, and is not just taking a breath |
| **Speech recognition** | Turn sound into words | Hearing the words |
| Decision | Choose a reply, perhaps after a lookup | Thinking |
| **Speech synthesis** | Turn the reply into sound | Speaking |
| Playback | Send sound to the caller’s device | The sound crossing the room |

Some products use one model that listens and speaks without separate stages. You still have to know when the caller finished, what was played and what may be acted on.

```mermaid
flowchart TD
    A[Caller finishes] --> B[Recognize speech]
    B --> C[Decide and synthesize]
    C --> D[Play buffered audio]
    D -->|Reply ends| A
    D -->|Caller interrupts| E[Stop playback and cancel generation]
    E --> F[Trim history to playback cursor]
    F --> B
```

The diagram shows a loop. The caller finishes, the speech is recognized, a reply is chosen and synthesized, and the audio plays. If the reply plays to its end, it is the caller’s turn again. If the caller interrupts, playback stops, generation is cancelled and the history is cut back to the playback cursor. Then the new speech is recognized.

#### Step 3. Share out the wait

**Time to first audio** runs from the moment the caller stops to the moment they hear a reply. Picture a relay race. If each runner waits for the baton, the times add up. If two run side by side and both must finish, only the slower one counts.

Three ways to shorten it, from least to most risky:

- Run independent steps together. An account lookup of 120 ms and a schedule lookup of 200 ms cost 200 ms, instead of 320.
- Stream. Start speaking the first phrase while the rest is still being written.
- Start early on a guess. Prepare a reply before the caller has clearly finished, and throw it away if they go on.

#### Step 4. Decide when the caller has finished

This is **turn-taking**, and it hides a wait that many budgets forget. The simplest rule is to wait for a silence of a fixed length. Any length is a compromise. Here is a caller reading a number, with a pause of 450 ms in the middle: "It is seven four ... two one."

| Silence rule | At the 450 ms pause | Added wait after every turn | With 700 ms of other work |
| --- | --- | --- | --- |
| 300 ms | Cuts the caller off after "four" | 300 ms | 1,000 ms |
| 600 ms | Lets the caller finish | 600 ms | 1,300 ms |

A short rule talks over people. A long rule makes every reply slow. More advanced detectors also consider the words or the tone of voice. "It is seven four" sounds unfinished to a person, and a trained detector can learn that too.

#### Step 5. Keep three clocks apart

At the moment of interruption, three different amounts are true.

| Amount | Meaning | In this call |
| --- | --- | --- |
| **Generated** | Audio the system has made | 1,580 ms, the whole sentence |
| **Sent** | Audio the system has passed to the caller’s device | 1,340 ms |
| **Played** | Audio the device has put through its speaker | 850 ms |

Only the player knows the last number. Even that is an estimate of what a person heard, because a train may have been passing.

#### Step 6. Stop in the right order

A caller talking over the system is called **barge-in**. Give every reply a turn number, as APP-04 did with runs.

```mermaid
sequenceDiagram
    participant C as Caller
    participant P as Player
    participant S as Voice service
    S-->>P: Turn 1 audio
    P-->>C: Delivery Friday
    C->>P: Starts talking at 850 ms
    P->>P: Stop and clear the queue
    P->>S: Turn 1 played 850 ms
    S->>S: Cancel and trim turn 1
    S-->>P: Late packet of turn 1, ignored
    S-->>P: Turn 2 audio
    P-->>C: New reply
```

The diagram shows the player receiving audio for turn 1 and playing "Delivery Friday". The caller starts talking at 850 ms. The player first stops and clears its queue, then reports how much it played. The service cancels turn 1 and trims its history. A late packet of turn 1 is ignored, and turn 2 begins. The player acts before it tells anyone, because the caller should not have to wait for a message to cross the network.

#### Step 7. Treat a noise, a nod and a yes differently

People say "mm hm" and "ok" while they listen. These small signals mean "go on". They are called **backchannels**. A cough means nothing at all. A real "yes" counts as agreement only if the person has heard what they are agreeing to. So the program that books or charges needs a rule of its own, in code:

1. The words that matter, such as a fee, finished playing.
2. The question finished playing.
3. The answer came after that, and it is a clear yes.

```mermaid
flowchart TD
    A[Caller speaks during or after a reply] --> B{Fee and question fully played?}
    B -->|Yes| C{Clear yes?}
    B -->|No| D{Only a listening word?}
    C -->|Yes| E[Book]
    C -->|No| F[Answer or ask again]
    D -->|Yes| G[Keep talking]
    D -->|No| H[Stop, then repeat the fee or answer]
```

The diagram shows the rule as two questions. If the fee and the question have both played, a clear yes books and anything else leads to an answer or another question. If they have not, a listening word such as "mm hm" lets the assistant keep talking. Any other speech stops it, and it repeats the fee or answers the caller. Only one path reaches a booking.

Repeating the fact and asking again is the safe fallback from AIM-05 in spoken form.

> [!WARNING]
> Stopping the voice does not stop work that has started. If a booking request has already gone to another system, muting the reply leaves the booking in place. Ask that system what happened.

## Worked example

One call to Silverbeck’s line, with fictional timings. In this test the caller holds a button while speaking and releases it at the end. So there is no silence to wait for, and Step 4 adds nothing. On an open phone line it would.

Before you read on, predict two things. How long until the first audio? Which words has the caller heard when they interrupt at 850 ms of playback?

1. **Start the first clock when the caller finishes speaking.** Each stage waits for the one before it.

| Stage | Time | Running total |
| --- | --- | --- |
| Recognition turns audio into words | 180 ms | 180 ms |
| Reasoning selects an answer | 270 ms | 450 ms |
| Synthesis produces the first speech | 150 ms | 600 ms |
| The network carries it | 100 ms | **700 ms** |

These stages take **700 ms to first audio**. Real systems can overlap some of them.

2. **Start a new clock when playback begins.** Each piece of the reply has an **end time**. The first clock no longer matters.

3. **Compare each end time with the cursor.** The caller interrupts at 850 ms.

| Word | Ends at | Finished by 850 ms? | Keep in history |
| --- | --- | --- | --- |
| Delivery | 300 ms | Yes | Yes |
| Friday | 650 ms | Yes | Yes |
| between | 980 ms | No, it was cut off | No |
| one | 1,200 ms | No | No |
| and | 1,340 ms | No | No |
| three | 1,580 ms | No | No |

4. **Act.** Stop output, discard buffered audio and ignore later packets from the old turn. Keep "Delivery Friday" because only those two words finished playing.
5. **Say what follows.** The caller has heard a day and no time. Nothing about "between one and three" may be treated as agreed.

A likely failure is to save the whole sentence, because the system generated all of it. The next reply would then say "Great, see you Friday" to someone who never heard a time.

This simulation keeps only completed words. A real audio protocol may cut within a word. Never use the length of the text to work out how much was played, because "one" and "Wednesday" take different times to say.

The function `heard` returns the words that finished by a given cursor. It rejects a cursor outside the recording. The assertions test one millisecond on each side of the end of "Friday".

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SPC-03`.

It uses a few pieces of Python that ENG-02 does not cover.

| Code | What it means |
| --- | --- |
| `fragments[-1][0]` | The last pair in the list, and the first value in that pair. Here it is the length of the recording |
| `if not 0 <= ms <= end` | True when `ms` lies outside the range from 0 to `end` |
| `" ".join(word for end, word in fragments if end <= ms)` | Take each word that has ended by `ms`, and join them with spaces |
| `assert a == b and c == d` | Stop with an error unless both comparisons are true |
| `a, b, c, d = 180, 270, 150, 100` | Give four names their values in one line |

<!-- run-example -->
```python
fragments = [(300, "Delivery"), (650, "Friday"), (980, "between"),
             (1200, "one"), (1340, "and"), (1580, "three")]

def heard(ms):
    if not 0 <= ms <= fragments[-1][0]:
        raise ValueError("invalid cursor")
    return " ".join(word for end, word in fragments if end <= ms)

assert heard(0) == "" and heard(649) == "Delivery"
assert heard(650) == "Delivery Friday"
recognition, reasoning, synthesis, network = 180, 270, 150, 100
latency = recognition + reasoning + synthesis + network
print("First audio", latency, "ms")
print("Retain", heard(850))
```

```text
First audio 700 ms
Retain Delivery Friday
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Saving the generated text as history | The assistant believes the caller heard a time, a code or a fee that never played | Save what the playback cursor supports |
| Leaving end-of-turn silence out of the budget | The report says 700 ms and callers wait over a second | Start the clock at the end of the caller’s speech and include the silence |
| Stopping the generator and leaving the queue | The old sentence carries on for a second or two after the interruption | Clear the player’s queue first, then cancel |
| Treating "ok" during a reply as agreement | A nod becomes a booking | Accept only a clear yes after the full question has played |
| Counting bytes as samples | Playback seems twice as far along, so an unheard fee looks heard | Write down the rate, bytes per sample and channels next to every conversion |

## Field case

### A caller interrupts before hearing the cancellation fee

A rental assistant starts saying “Cancellation costs thirty dollars. Shall I continue?” The caller says “yes” while the voice is playing. The transcript alone looks like consent. The customer requires the fee to be disclosed before asking for approval.

Measure the caller’s actual playback position. Assume mono audio at 24,000 samples per second and a client that counts **played samples for this response**. The client has received 72,000 samples, but the output device has played 19,200.

```text
Received audio     72,000 / 24,000 = 3.0 seconds
Played audio       19,200 / 24,000 = 0.8 seconds
Fee fully spoken   1.6 seconds into the recording
```

The device has not played the full fee yet. Stop playback, clear queued sound for this response and align the server’s conversation state to 800 ms of played audio. Confirm the interruption was processed. Keep the booking unchanged, repeat the fee and ask for fresh confirmation. Even a complete playback record cannot prove that a listener understood.

**Check a device change.** A new client reports 38,400 played **bytes** of uncompressed 16-bit mono audio at the same rate. What timestamp should it report?

<details>
<summary>Convert the units before acting</summary>

Each sample uses two bytes. Divide by two to get 19,200 samples, then divide by 24,000 and multiply by 1,000. The result is still 800 ms. Treating bytes as samples would incorrectly place playback at the end of the fee.

</details>

## Practice

### 1. Basic · Read the cursor

At a playback cursor of 649 ms, which complete words can the assistant keep?

<details>
<summary>Check your reasoning</summary>

Only "Delivery". The "Friday" fragment ends at 650 ms, one millisecond beyond the cursor.

</details>

### 2. Intermediate · Handle an interrupted reply

Allow five minutes.

1. Add a 220 ms tool call that must finish before speech can start. Compare the new first-audio delay with an 800 ms target.
2. In a copy, evaluate `heard(1205)`. Mark the last complete word and the part of the time range that was still queued.
3. Write the next line if the caller asks "What time?" Explain what must happen to buffered speech from the interrupted turn.

<details>
<summary>Check your work</summary>

920 ms misses by 120 ms. At 1,205 ms the complete fragments end at "one", and "and three" was still queued. The caller lacks a complete range. Repeat "The available window is one to three. Does that work?" after verifying current availability. A fast acknowledgment can help perceived delay, but measure time to useful content separately. If old audio resumes, check the turn identifier at playback.

Clear the old playback queue and discard any delayed packets belonging to that turn. Acknowledging a question is a separate event from confirming a booking.

</details>

### 3. Advanced · Choose a pause and guard a booking

Allow 45 to 60 minutes. Use only the Python standard library.

Dunmarch Vets has a phone assistant that moves appointments for a $20 fee. Clients complain that it cuts them off. One client was charged after saying "OK" while the assistant was still talking. Everything here is invented.

**Part A. The pause.** You measured ten pauses inside real sentences, in ms: 180, 220, 250, 310, 340, 420, 480, 560, 700 and 900. After the caller has finished, the other stages take 700 ms. The clinic wants first audio within 1,300 ms. For silence rules of 300, 500, 600 and 800 ms, print how many pauses would be cut off and the time to first audio. A pause is cut off when it is at least as long as the rule. Recommend one.

**Part B. The guard.** Write a small class for one call. The assistant says two things: "Moving the visit costs twenty dollars.", which lasts 2,100 ms, and "Shall I move it?", which lasts 900 ms. The class needs to:

- give each reply a turn number, and drop audio that belongs to an old turn
- track the played time, and return the parts that finished
- on a listening word such as "ok" or "uh huh" during playback, keep talking
- on other speech, stop, clear the queue and save only the finished parts to the history
- book only when both parts finished playing before a clear yes, and otherwise repeat the fee and ask again

Test these six calls.

| Played when the caller speaks | Caller says | Your prediction |
| --- | --- | --- |
| 1,200 ms | OK | |
| 1,200 ms | Yes | |
| 2,500 ms | Yes | |
| 3,000 ms | Yes please | |
| 900 ms | Wait, what fee? | |
| 3,000 ms | OK | |

After each call that stops playback, deliver one late packet from the old turn and check that it is dropped. Hand in the program, its output and two sentences for the clinic: your pause and its price, and the rule for charging.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. It uses a class. If `class` and `self` are new to you, read the table in the [Advanced exercise of APP-04](../APP-04/README.md#practice) first. These pieces are new here.

| Code | What it means |
| --- | --- |
| `sum(p >= silence for p in PAUSES)` | Count the pauses that are at least as long as the rule. A true comparison counts as 1 |
| `{"yes", "yes please", "go ahead"}` | A **set**, a group of values with no order and no repeats |
| A vertical bar between `ACCEPT` and `LISTENING` | One set with everything that is in either of them |
| `{"fee", "question"} <= {p[2] for p in ...}` | True when both roles appear among the parts that were heard |
| `def reply(self, *parts)` | Collect any number of values into one group called `parts` |
| `self.packet(self.turn, *part)` | Hand over the values in `part` one by one |
| `self.parts or []` | Use an empty list when `parts` is `None`, which here means the reply was stopped |
| `words.lower().strip(" .?!")` | Change to small letters, then remove spaces and end punctuation |
| `{played:>5}` and `{words!r:<18}` | Pad a number to 5 characters, and show text with its quotation marks, padded to 18 |

```python
PAUSES = [180, 220, 250, 310, 340, 420, 480, 560, 700, 900]   # pauses inside sentences, ms
WORK_MS = 700                                                  # recognition to first audio
TARGET_MS = 1_300

for silence in (300, 500, 600, 800):
    cut = sum(p >= silence for p in PAUSES)
    total = silence + WORK_MS
    print(f"wait {silence} ms: cuts off {cut} of {len(PAUSES)} pauses, "
          f"first audio {total} ms, {'meets' if total <= TARGET_MS else 'misses'} target")

ACCEPT = {"yes", "yes please", "go ahead"}
LISTENING = {"ok", "uh huh", "mm hm", "right"}

class Call:
    def __init__(self):
        self.turn, self.parts, self.played = 0, [], 0
        self.dropped, self.history, self.booked = 0, [], False

    def reply(self, *parts):                     # parts: (text, length in ms, role)
        self.turn += 1
        self.parts, self.played = [], 0
        for part in parts:
            self.packet(self.turn, *part)
        return self.turn

    def packet(self, turn, text, length, role):
        if turn != self.turn or self.parts is None:
            self.dropped += 1                    # late audio from a stopped reply
            return
        start = self.parts[-1][1] if self.parts else 0
        self.parts.append((text, start + length, role))

    def play(self, ms):                          # reported by the audio device
        if self.parts:
            self.played = min(self.played + ms, self.parts[-1][1])

    def heard(self):
        return [p for p in self.parts or [] if p[1] <= self.played]

    def finished(self):
        return bool(self.parts) and self.played == self.parts[-1][1]

    def stop(self):
        self.history.append(" ".join(p[0] for p in self.heard()))
        self.parts = None                        # clears the queue and closes the turn

    def caller(self, words):
        words = words.lower().strip(" .?!")
        if not self.finished() and words in LISTENING:
            return "keep talking"
        disclosed = self.finished() and {"fee", "question"} <= {p[2] for p in self.heard()}
        self.stop()
        if words in ACCEPT and disclosed:
            self.booked = True
            return "book"
        if words in ACCEPT | LISTENING:
            return "repeat the fee and ask again"
        return "answer the caller"

FEE = ("Moving the visit costs twenty dollars.", 2_100, "fee")
ASK = ("Shall I move it?", 900, "question")

for played, words in [(1_200, "OK"), (1_200, "Yes"), (2_500, "Yes"), (3_000, "Yes please"),
                      (900, "Wait, what fee?"), (3_000, "OK")]:
    call = Call()
    old = call.reply(FEE, ASK)
    call.play(played)
    action = call.caller(words)
    if call.parts is None:
        call.packet(old, "late audio", 300, "question")
    print(f"{played:>5} ms {words!r:<18} -> {action}; kept {call.history}; dropped {call.dropped}")
    assert call.booked == (action == "book")
```

```text
wait 300 ms: cuts off 7 of 10 pauses, first audio 1000 ms, meets target
wait 500 ms: cuts off 3 of 10 pauses, first audio 1200 ms, meets target
wait 600 ms: cuts off 2 of 10 pauses, first audio 1300 ms, meets target
wait 800 ms: cuts off 1 of 10 pauses, first audio 1500 ms, misses target
 1200 ms 'OK'               -> keep talking; kept []; dropped 0
 1200 ms 'Yes'              -> repeat the fee and ask again; kept ['']; dropped 1
 2500 ms 'Yes'              -> repeat the fee and ask again; kept ['Moving the visit costs twenty dollars.']; dropped 1
 3000 ms 'Yes please'       -> book; kept ['Moving the visit costs twenty dollars. Shall I move it?']; dropped 1
  900 ms 'Wait, what fee?'  -> answer the caller; kept ['']; dropped 1
 3000 ms 'OK'               -> repeat the fee and ask again; kept ['Moving the visit costs twenty dollars. Shall I move it?']; dropped 1
```

- **The pause.** 600 ms is the longest of the four rules that meets the target. It still cuts off two pauses in ten. At 300 ms the reply is quicker and seven in ten are cut off. If two in ten is too many, shorten the other stages or use a detector that looks at the words. Waiting longer breaks the target.
- **"OK" at 1,200 ms.** This is the complaint. The word is a nod, the fee was still playing, and the assistant carries on. Nothing is booked.
- **"Yes" at 2,500 ms.** The fee was heard and the question was not. The guard asks again. That costs a few seconds, and a wrong charge costs a client.
- **"OK" at 3,000 ms.** The question is over, and "OK" is still not on the list of clear answers. Whether it should count is the clinic’s decision. Write it down.
- **Only one of the six calls books.** If your version books any other, look for a check that uses generated text instead of played parts.

A reviewer would ask how the ten pauses were chosen, since ten callers are few and people reading out numbers pause longer. They would also ask what happens when the booking system does not answer.

</details>

## Quiz

1. The client receives three seconds of audio but plays only 12,000 samples at 24,000 mono samples per second before interruption. How much audio should count as played?
   - A. 3 seconds
   - B. 1 second
   - C. 0.5 seconds

2. Why might a late packet need to be discarded after an interruption?
   - A. Every old turn must be erased from all records.
   - B. The speech recognizer cannot process new words.
   - C. It belongs to a reply the user has already stopped.

3. Recognition and a lookup run in parallel and both must finish before synthesis. How do you budget their joint delay if they start together?
   - A. Add both full durations.
   - B. Use the longer duration.
   - C. Use only the recognition duration.

<details>
<summary>Answers and explanations</summary>

1. **C** — 12,000 / 24,000 is half a second. Buffered samples were never played and cannot establish that a disclosure was heard.
2. **C** — A turn identifier lets the player avoid restarting canceled audio.
3. **B** — The next stage waits for the last prerequisite. Overlapping work contributes only the longer shared interval.

</details>

## Interview

Use 90 seconds. Give one point each for cancellation, clearing queued audio, truncating history and asking again before booking.

## Handoff

Tell the support lead where the wait goes and what the caller heard. In the fictional test the first audio takes 700 ms, and an open phone line adds the silence used to detect the end of a turn. After the interruption at 850 ms, the history keeps "Delivery Friday" and no time window. The booking stays unconfirmed.

Have voice operations review interrupted-call traces with turn IDs and played milliseconds, without retaining raw customer audio by default. The booking team owns the rule for what counts as a yes.

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

**Find out who holds the cursor.** It depends on how the audio travels. OpenAI’s [realtime guide](https://developers.openai.com/api/docs/guides/realtime-conversations) describes both cases. Over WebRTC, a browser standard for live audio, or a phone connection called SIP, their server manages the output buffer and cuts unplayed audio itself. Over a plain WebSocket the client plays the sound, so the client must stop, measure and send the played time. The guide adds a limit: the service cannot line up its text exactly with the audio, so it removes the text of the unplayed part and does not give you a shortened transcript.

**Turn detection is a set of dials.** These come from LiveKit’s [tuning page](https://docs.livekit.io/agents/logic/turns/tuning), read in December 2026.

| Symptom | What to change | What it costs |
| --- | --- | --- |
| Cuts people off | Raise the minimum wait after silence | Every reply starts later |
| Slow to answer | Prepare the reply before the turn is certain | Some work is thrown away |
| Stops at every cough | Require longer speech, or a model that recognizes nods | A short "no" may be missed |
| Goes silent after a false alarm | Resume the old sentence after a set time | The caller hears a gap |

**Measure at the caller’s ear.** A framework reports the times it can see. It cannot see the caller’s network or phone. The network itself uses up part of the budget. ITU-T, the body that sets telephone standards, advises in [Recommendation G.114](https://www.itu.int/rec/T-REC-G.114-200305-I/en) keeping one-way delay under 400 ms when planning networks, and says most applications feel natural below 150 ms.

**The microphone hears the speaker.** On a speakerphone, the assistant’s own voice can come back in and look like a barge-in. Phones and browsers can remove this echo. Test with the devices the customer’s callers really use.

**Tools teams use.** [Pipecat](https://github.com/pipecat-ai/pipecat) and [LiveKit Agents](https://github.com/livekit/agents) are open-source frameworks that connect the stages. [Silero VAD](https://github.com/snakers4/silero-vad) is a small open model that tells speech from silence. All three had new releases in November or December 2026.

**Team habits that prevent surprises.**

- Log times, turn numbers and played milliseconds for every turn. Keep raw audio only when there is an agreed reason and a deletion date.
- Report p95 as well as the typical time, for each stage.
- Keep a set of awkward recordings: pauses, corrections, accents, a television in the background, someone saying "mm hm".
- Check amounts, dates and codes separately from overall word accuracy.
- Offer a way to reach a person at any moment.

**Rules apply to voices.** Recording calls, storing voices and calling people with a synthetic voice are regulated in many places. One example, for the United States only: on 8 February 2024 the telephone regulator, the FCC, released [ruling 24-17](https://docs.fcc.gov/public/attachments/FCC-24-17A1.txt). It confirms that AI-generated voices count as "artificial" under the Telephone Consumer Protection Act. So a call made with such a voice needs the called person’s consent first, unless it is an emergency or an exemption applies. We read the ruling as released and did not check later changes or the rules of single states. The customer’s legal team decides what applies today.

### A real case

In November 2026 a team at Freight Technologies, a logistics company, posted [a comparison of three voice agents](https://arxiv.org/abs/2611.19118) that negotiate freight prices in Spanish. The authors are reporting on their own work. They built the agents and the test, all are employed by the company, and they declare that as a possible conflict of interest. The paper is a preprint, which means it was posted before peer review. Two used the separate stages from Step 2, built with Pipecat and LiveKit. The third used a single OpenAI model that listens and speaks. A program played the same recorded lines to all three and timed the replies from the listener’s side.

Listeners waited longer than the frameworks reported. The reported figure fell short of the real wait by 9% for Pipecat and 22% for LiveKit. For the single model, most of the gap was the audio’s trip through the provider’s service. A tool call added about a second in every design.

The more serious result was one they were not looking for. When the recorded carrier said "ok" while the agent was speaking, the two staged agents, on default settings, usually stopped and often treated it as an answer. An agreement was registered right after such an "ok" in 3 of 15 Pipecat calls and 2 of 15 LiveKit calls, and in none of the single model’s. The single model was not perfect. In one of its calls it registered an agreement the carrier had not accepted. In one call, the agent had only begun to say it could raise its offer. The log held the whole message, including the question "Do we agree on that amount and those conditions?" The model read the "ok" as the reply to a question nobody had heard.

The authors advise a check in code that the final amount was heard in full and accepted with more than a nod. That is the guard you built in the Advanced exercise. Keep the limits in mind. One speaker recorded the lines, there was no real phone network, and the single model was tested 18 days after the others. The agreement counts are small, and the authors ran no statistical test on them. Both frameworks have settings to reduce the problem, which the study left at their defaults.

### Project task

Build a voice loop you can hear, with sound files in place of a caller. It takes 90 to 120 minutes and needs only Python. It is good preparation for [CAP-05](../CAP-05/README.md), where an agent also needs a clear yes before it acts.

1. **Find the end of a turn.** Use the three functions below, built on Python’s [`wave` module](https://docs.python.org/3/library/wave.html), to write a file at 16,000 samples per second, 16-bit, mono. Fill it with 600 ms of a 220 Hz tone, 360 ms of silence, 500 ms of tone and 1,200 ms of silence. The tones stand for speech. Read it back in frames of 20 ms. To measure how loud a frame is, square every sample, take the average and then the square root. The frame is loud when that number reaches a level you choose. The turn ends when the quiet frames after speech add up to your silence rule. After an end, wait for new speech before you look for another.
   *Acceptance check:* the file holds 42,560 samples and lasts 2.66 seconds. With tones at height 8,000 and a level of 500, a 300 ms rule reports two ends, at 900 ms and 1,760 ms, so it cut the caller off. A 500 ms rule reports one, at 1,960 ms.
2. **Play and interrupt.** Write a player that takes 20 ms packets with a turn number and counts the samples it plays. Keep the same sample rate, and let the player stop in the middle of a packet, because 850 ms is 42 and a half packets. Send the first 100 packets of a 3-second reply, play 850 ms, interrupt, then send the other 50. Save what was played as `heard.wav` and listen to it.
   *Acceptance check:* `heard.wav` holds 13,600 samples, the player reports 850 ms, its queue is empty and it dropped 50 late packets.
3. **Harden it.** Add random noise of up to 1,500 to every sample in step 1 and make the detector work again. Let the client report its position in bytes or samples, and convert both. Then connect the guard from the Advanced exercise, and write a log line for every stop, dropped packet and booking decision.
   *Acceptance check:* with noise and the old level of 500, no end is ever found, because every frame looks loud. After you raise the level, the 500 ms rule gives 1,960 ms again. Any level from 1,000 to 5,000 worked in our 200 runs with different noise. A report of 27,200 bytes converts to 850 ms. A test fails if those bytes are treated as samples, which would give 1,700 ms. The log holds no transcript text.

Start from these functions. `sin` makes the wave, `array("h", ...)` stores the samples as 16-bit numbers, and `with` closes the file when the block ends.

```python
import wave
from array import array
from math import pi, sin

RATE = 16_000

def tone(ms, height=8_000):
    return [int(height * sin(2 * pi * 220 * i / RATE)) for i in range(RATE * ms // 1_000)]

def save(name, samples):
    with wave.open(name, "wb") as f:
        f.setnchannels(1)        # mono
        f.setsampwidth(2)        # bytes per sample
        f.setframerate(RATE)
        f.writeframes(array("h", samples).tobytes())

def load(name):
    with wave.open(name, "rb") as f:
        return list(array("h", f.readframes(f.getnframes())))
```

Silence is a list of zeros, such as `[0] * (RATE * 360 // 1_000)`. Joining lists with `+` joins the sounds.

### Keep learning

- [Unit 1 of the Hugging Face Audio Course](https://huggingface.co/learn/audio-course/chapter1/audio_data). Explains sampling, sample rate and bit depth with pictures. Suits a Basic reader.
- [Where voice agents fail in production, part 1](https://aaif.io/blog/where-voice-agents-fail-in-production-part-1-latency-turns-and-interruptions) from the Agentic AI Foundation. A readable tour of latency, turns and interruptions. Suits an Intermediate reader.
- [The Voice Agent Latency Playbook](https://huggingface.co/blog/dvalle08/voice-agent-latency-playbook). One developer traces 36 turns and shows where the time went. Read it for the method, since the sample is small. Suits an Intermediate reader.
- [Realtime conversations](https://developers.openai.com/api/docs/guides/realtime-conversations). Read the part on interruption and truncation to see this lesson as a real protocol. Suits an Intermediate reader.
- [Code and data for the freight study](https://github.com/AILabFr8tech/voice-negotiation-agents). Look at how the test program times replies from outside. Suits an Advanced reader.

## Sources

- [OpenAI realtime event types](https://github.com/openai/openai-node/blob/master/src/resources/realtime/realtime.ts) describe item truncation and the audio end time. The [realtime guide](https://developers.openai.com/api/docs/guides/realtime-conversations) supports who tracks playback on each kind of connection.
- [Realtime reference client](https://github.com/openai/openai-realtime-api-beta/blob/main/README.md) illustrates interruption with a played sample count. Its beta method names are historical.
- [LiveKit turn-taking tuning](https://docs.livekit.io/agents/logic/turns/tuning) documents the settings behind the symptom table.
- [Hugging Face Audio Course](https://huggingface.co/learn/audio-course/chapter1/audio_data) supports the description of samples, rate and bit depth.
- [ITU-T Recommendation G.114](https://www.itu.int/rec/T-REC-G.114-200305-I/en), May 2003 and listed as in force on 25 December 2026, supports the 150 ms and 400 ms one-way figures.
- [Popoca Moran and colleagues, arXiv 2611.19118](https://arxiv.org/abs/2611.19118) is the real case. Opened 25 December 2026.
- [FCC declaratory ruling 24-17](https://docs.fcc.gov/public/attachments/FCC-24-17A1.txt), released 8 February 2024, supports the note on AI-generated voices in the United States.

---

[← Model adaptation and fine-tuning](../SPC-02/README.md) · [Specialist systems](../../topics/SPC.md) · [Multimodal document processing →](../SPC-04/README.md)
