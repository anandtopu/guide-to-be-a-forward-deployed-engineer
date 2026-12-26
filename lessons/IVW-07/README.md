# IVW-07 · Behavioral stories and project deep dive

[Home](../../README.md) / [Interview practice](../../topics/IVW.md) / Lesson 7 of 9

**65 minutes** · Basic · Timed interview · Python 3.10+ for the example · Builds on [DSC-01](../DSC-01/README.md)

**Goal.** Tell a two-minute story that makes your personal decision, evidence and correction clear.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This lesson is an interview drill about your own work. You need no interview experience and no code. You prepare one true story against a timer, then score yourself.

Every sample story, person, employer and number here is invented, apart from the public pages linked under [Go deeper](#go-deeper) and [Sources](#sources). The samples show the level of detail to aim for. In a real interview, use only things that happened to you, and leave out anything your employer or its customers would want kept private.

**Timed attempt.** Keep every answer marked "After the timer" closed until yours stops. The drill takes 35 minutes and runs from the [worked example](#worked-example) through exercise 2 in [Practice](#practice) to the [interview](#interview). You need paper, a timer and something that records your voice. Take the [quiz](#quiz) afterward.

**You should be able to**

- Tell a fact from a guess, and say what a small sample cannot show. [DSC-01](../DSC-01/README.md#worked-example) teaches both.
- Find the middle value of a short list of numbers. [How to Find the Median Value](https://www.mathsisfun.com/median.html) is a short primer.
- Optional. Run one command in a terminal for the Python check. [ENG-01](../ENG-01/README.md) teaches that. You can skip the code and lose nothing.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Behavioral question.** An interview question about something you did in the past. It often begins "Tell me about a time when". New in this lesson.
- **Story card.** A private note with the few facts you need to tell one true story. New in this lesson.
- **Ownership.** Being able to explain what you decided, what others did and how you checked the result. New in this lesson.
- **Impact claim.** A statement that your work caused a change, such as "my dashboard cut the delay in half". New in this lesson.
- **Attribution.** Working out how much of a change came from your work and how much from other things that happened at the same time. New in this lesson.
- **Project deep dive.** A longer conversation about one piece of your work, in which the interviewer keeps asking how and why. New in this lesson.
- **Baseline.** The number you measure before you change anything. Taught in [DSC-01](../DSC-01/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. "This ticket waited 12 minutes." "The team needs another operator." Which is a fact and which is a guess?</summary>

The first is a fact, because someone can check it against a record. The second is a hypothesis, a possible explanation nobody has checked. If that was new, reread how the delay is located in [DSC-01](../DSC-01/README.md#worked-example).

</details>

<details>
<summary>2. Four waits were 3, 4, 6 and 15 minutes. What is the median?</summary>

5 minutes. With an even number of values you average the two in the middle, here 4 and 6. The one long wait does not pull the median up the way it would pull up an average. If you missed it, read the median primer linked above.

</details>

**Pick your path.** Never prepared an interview story: read in order. Have stories already: start the timer at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A **behavioral question** asks about something you did. The interviewer cannot watch you work, so they listen for one decision that was yours, what you knew when you made it and how you checked the result.

"We improved the rollout" leaves the interviewer guessing what you did. Try a sentence with a decision and a way to check it. "I asked the night shift to try the new handoff. They found a missing escalation number, so I added it and watched the next shift complete the call." This is an invented model for the level of detail to aim for. A handoff is the moment one shift passes its open work to the next. An escalation number is the phone number to call when a problem is too big for the person on duty.

Think of a friend describing a football match. "We played well and won" tells you nothing about your friend. "At half time I moved to the left, because their right back was limping" tells you what they saw, what they chose and why. You could ask three more questions about it. A good story gives the interviewer something to ask about.

**Choose a moment when another reasonable person might have decided differently.** If there was only one sensible thing to do, the story shows that you followed a procedure. In the handoff example, a colleague might have suggested training everyone immediately. Rehearsing with one shift first delayed training by a day and exposed the missing number while the old procedure was still available. Now the interviewer can ask, "What would have made you train everyone immediately?"

**Write down what you knew at that time.** Later evidence can explain a correction, but it cannot justify the original choice retroactively. "I rehearsed because I had never watched a night shift do a handoff" is a reason. "I rehearsed because a number was missing" is hindsight, because you found that out afterward.

A two-minute story has four parts. Many guides use the letters **STAR**: situation, task, action, result. This lesson uses four words that say what each part must do.

| Part | What it answers | STAR name | About how long |
| --- | --- | --- | ---: |
| Context | Who had what problem, and what limited you? | Situation and task | 25 seconds |
| Choice | What did you decide, what else could you have done, and why this? | Action | 45 seconds |
| Evidence | What did someone see or count afterward, and what is still unknown? | Result | 30 seconds |
| Learning | What were you wrong about, and what do you do differently now? | Often added to the result | 15 seconds |

That adds up to 115 seconds, which leaves 5 to breathe. Treat the split as a starting point. The common fault is a full minute of context that pushes the decision off the end.

**Why a customer cares.** When something goes wrong on site, the customer asks what you decided, what you knew and what you have changed. People trust an engineer who can answer that plainly. The interview is a rehearsal for that conversation.

> [!WARNING]
> Never invent a story, a number or a role, and never borrow a colleague’s. Interviewers ask follow-up questions, and an invented story has no answers behind it. A small true story beats a large false one.

## Scenario

A manager asks, "Tell me about a time you changed a customer’s mind and then discovered you were partly wrong." You have two minutes to answer, and then the questions begin.

Pick a real experience you can discuss. Volunteer work, coursework and internal tools are useful if you describe your actual responsibility. A "customer" can be anyone who depended on your work: a shopper, a colleague in another team, a club treasurer.

The question has a hook in it. It asks you to admit a mistake. "I can’t think of one" gives the interviewer nothing to score. A real mistake, and what it changed, shows that you notice when you are wrong.

You succeed when a listener who has never met you can repeat three things afterward: what you decided, how you know what happened, and what you corrected.

The drill has five timed parts.

| Minutes | Where | What you do |
| --- | --- | --- |
| 0–10 | [Worked example](#worked-example) | Fill in four story cards |
| 10–15 | Worked example | Put evidence beside each card and mark what you may share |
| 15–20 | Worked example | Tell one story and time its four parts |
| 20–30 | [Practice](#practice), exercise 2 | Record it, get interrupted, answer two ways |
| 30–35 | [Interview](#interview) | Tell it again and score five points |

### How it works

You turn a memory into a story in four steps. The examples in the tables are invented.

#### Step 1. Find the moment

People with no customer job often think they have no stories. Look for a time when you had to choose.

| Where to look | A moment that works | What to say about your role |
| --- | --- | --- |
| Shop, restaurant or call center | You changed how a queue was handled on a busy day | "I suggested it and ran it for one shift. My supervisor approved it." |
| Volunteering | You moved a club’s sign-up sheet from paper to a form | "I built the form. The secretary decided what it had to ask." |
| Coursework or a personal project | You dropped a feature a week before the deadline | "Four of us built it. I proposed the cut and rewrote the plan." |
| An internal tool at work | A colleague stopped using what you made, and you found out why | "I wrote the tool. She showed me the case it could not handle." |

You will write four cards, one for each kind of question that comes up often.

| Card | A question it answers |
| --- | --- |
| **Conflict** | "Tell me about a time you disagreed with someone." |
| **Ownership** | "Tell me about something you were responsible for." |
| **Failure** | "Tell me about a time something went wrong." |
| **Learning** | "Tell me about a time you changed how you work." |

One moment can fill two cards. If nothing in your past fits a question exactly, choose the nearest true moment and say how it differs.

#### Step 2. Separate you from the team

"We" hides you. "I" on its own can hide the people who helped. Use both, precisely.

| Unclear | Clear |
| --- | --- |
| "We rolled out a new form." | "I wrote the form. Our office manager tested it with two members." |
| "I turned the project around." | "I proposed cutting two features. The team voted and agreed." |

#### Step 3. Match each claim to evidence

Evidence can be a number, a test result or something a person saw. Say who saw it. If other things changed at the same time, say that you cannot tell how much was yours. That is **attribution**, and being honest about it makes the rest of your story easier to believe.

#### Step 4. Check what you may share

You may describe your own decisions. You may not give away what belongs to someone else.

```mermaid
flowchart TD
    A[A detail in your story] --> B{Would it identify a customer or person}
    B -->|Yes| C[Use a general description]
    B -->|No| D{Private number or security weakness}
    D -->|Yes| E[Leave it out and say what someone saw]
    D -->|No| F{Public or yours to share}
    F -->|Yes| G[Keep it]
    F -->|No or unsure| H[Leave it out until you have asked]
```

The diagram takes one detail at a time. If it would identify a customer or a person, you use a general description. If it is a private number or a security weakness, you leave it out and say what someone saw. If it is public or yours to share, you keep it. If it is not, or you are unsure, you leave it out until you have asked.

| Private version | Version you can say |
| --- | --- |
| The customer’s name | "A regional hotel group" |
| "They lost 212 orders in March" | "Orders were being lost, and the shop could see it" |
| A colleague’s name and mistake | "A step was missed in the handover" |
| How to get past a login you once found open | Nothing. Leave it out |

Your contract may set rules about this. Read it, and ask your manager or former employer if you are unsure. If you use an AI tool to tidy your notes, keep private details out of it, and check that it has not added facts.

## Worked example

This is the drill. Start your timer now. Work on your own stories, on paper. Write notes and not full sentences, because a script sounds like a script.

```mermaid
flowchart TD
    A[Specific constraint] --> B[Choice you made]
    B --> C[Evidence and outcome]
    C --> D[What you would change]
    D --> E[Technical follow-up]
```

The diagram shows the order of a story. It starts with a specific constraint, moves to the choice you made, then to the evidence and outcome, then to what you would change. The interviewer’s technical follow-up comes last, and it can be about any of the four.

1. **Ten minutes.** Make four private story cards. For conflict record both viewpoints. For ownership record what you personally drove. For failure name the first warning. For learning name the correction and where you applied it. If this is your first time, one complete card is enough to carry on. Fill in the others another day.
2. **Five minutes.** Identify evidence for each. Use a metric you are allowed to share, a test result or a concrete observation. A **metric** is a number that is counted the same way each time. If attribution is uncertain, state that limitation. Omit private names, tickets and financial details.
3. **Five minutes.** Choose the card that best fits the manager’s question. Tell it aloud once and time each part. Aim for two minutes in total.

Use this layout for each card. Five short lines are enough. The last column fills it in for the invented handoff example from the key idea.

| Line | What to write | Example |
| --- | --- | --- |
| Moment | Where you were, who depended on you, what limited you | Night shift, new handoff steps, training due that week |
| My choice | What you decided, and the other sensible option | Rehearse with one shift. A colleague wanted to train everyone at once |
| What I knew then | The facts you had on that day, and no later ones | I had never watched a night shift do a handoff |
| Evidence | What was seen or counted, by whom, and what it cannot show | The shift found a missing number. I saw one shift finish the call, not all of them |
| Correction | What you got wrong and what you do now | I thought my steps were complete. Now a user tries them before I call them finished |

When you have timed your story once, go to exercise 2 in [Practice](#practice).

**Stop reading here until your timer has stopped.** Everything below in this section is for review.

<details>
<summary>After the timer · A sample answer, with commentary</summary>

Dunya is invented. So are her employer, Foxholt Furnishings, and every number. Imagine that she asked her old manager and may share the counts. If you may not share yours, say what someone saw. Read her answer once for the shape. Then put your own experience in its place.

> **Context.** "I worked in customer support for a furniture delivery company. One of the shops we delivered for had a problem. In two weeks, 9 of its 60 deliveries found nobody at home. The shop manager wanted us to phone every buyer the evening before. That was about 30 calls a week, and there were two of us.
>
> **Choice.** Before I agreed, I looked at the 9 failed deliveries. For 6 of them we had already phoned that morning and nobody picked up. I showed the manager and suggested a text that people could reply to if they needed another day. He thought a text looked careless for an expensive sofa. We agreed to try it for two weeks, and to go back to calls if failures rose. A colleague set up the messages. I wrote the wording and checked the replies.
>
> **Evidence.** In those two weeks 5 of 60 failed instead of 9. They were different deliveries, so I can’t say the text caused all of that. Then I found the part I had wrong. 4 of the 5 had given us a landline number that couldn’t receive our text. I had asked whether people answer calls. I never asked who couldn’t get a text. I told the manager the same day, and we phoned the landline customers from then on. In the next two weeks 2 of 60 failed.
>
> **Learning.** Now I ask who a change can’t reach before I suggest it. A month later I asked that about our emailed receipts. We found 14 regular customers with no email address, so they kept paper."

| Move | Why it earns credit |
| --- | --- |
| The context names one shop, one problem and one limit | The listener can picture it at once. There is no company history. |
| She looks at the failures before giving an opinion | The choice rests on something she knew that day. |
| The manager’s objection is reported fairly | A disagreement with two sensible sides is worth discussing. |
| A trial length and a way back were agreed first | This is a stop rule from [DSC-01](../DSC-01/README.md), in everyday words. |
| A colleague gets credit for one part, without a name, and hers is stated separately | Credit is shared, nobody is identified and her own work is still clear. |
| She limits the first result without being asked | An interviewer who was about to ask now trusts the next number more. |
| The mistake is a real one, with its cause | It answers the second half of the question, which is easy to skip. |
| The lesson was used somewhere else, with a result | It shows a changed habit. "I learned to communicate" shows nothing. |

**The numbers.** 9 of 60 is 15%, 5 of 60 is about 8% and 2 of 60 is about 3%. Each count covers a different two weeks, so the pattern is encouraging and proves little.

**The pace.** The answer is about 260 words. At 140 words a minute that is just under two minutes. She spends about 38 seconds on evidence and 36 on her choice, where the table suggests 30 and 45. The question asks about the mistake, and the mistake is in the evidence.

</details>

<details>
<summary>After the timer · A weak answer, and what is missing</summary>

> "We were getting a lot of failed deliveries, so we introduced a messaging solution and it was a massive success. Failures dropped by nearly half, which saved the company thousands. The customer was very resistant to change, but I explained the benefits and he came round. I’d say the main thing I learned is that communication is key. If I have a fault, it’s that I care too much about the customer."

| What happened | What is missing |
| --- | --- |
| "We introduced" | Who had the idea, who built it and what the speaker did |
| "A lot of failed deliveries" | How many, out of how many, over what time |
| "Saved the company thousands" | Any source. The next question will be "how did you work that out?" |
| "Resistant to change" | His reason. It makes a sensible worry sound like a fault. |
| "Communication is key" | A specific correction, and a place where it was used |
| "I care too much" | The mistake the question asked for. This is a boast in disguise. |

Every sentence sounds confident, and none can be checked. The speaker may have done good work. The interviewer has no way to know.

</details>

<details>
<summary>After the timer · Compare with the reference solution and expected output</summary>

You do not need this code to finish the lesson, and nothing later depends on it. It checks pacing only. Give it the seconds you spent on each part. It returns "incomplete" if a part is missing or zero, and otherwise tells you how much of the two minutes is left. A negative number means you ran over. From the repository root, run `python3 tools/example.py IVW-07`.

[ENG-02](../ENG-02/README.md#the-python-you-need-to-read-the-example) explains functions, `if`, `return` and dictionaries. These pieces are extra.

| Code | What it means |
| --- | --- |
| `{"context", "choice"}` | A **set**, a group of values with no order and no repeats. `set(seconds)` makes one from the names in a dictionary |
| `seconds.values()` | The numbers stored in the dictionary. `min` finds the smallest and `sum` adds them up |
| `f"{120 - 115} seconds left"` | Text with the result filled in where the braces are |
| `dict(context=25, choice=45)` | Another way to write a dictionary |
| `dict(trial, learning=0)` | A copy of `trial` with one value changed |
| `assert x == y` | Stop with an error if the two sides differ |

<!-- run-example -->
```python
def review(seconds):
    required = {"context", "choice", "evidence", "learning"}
    if set(seconds) != required or min(seconds.values()) <= 0:
        return "incomplete"
    return f"{120 - sum(seconds.values())} seconds left"

trial = dict(context=25, choice=45, evidence=30, learning=15)
assert review({}) == "incomplete"
assert review(dict(trial, learning=0)) == "incomplete"
assert review(dict(trial, context=30)) == "0 seconds left"
print(review(trial), review(dict(trial, context=45)))
```

```text
5 seconds left -15 seconds left
```

The first result is the plan from the key idea: 25 + 45 + 30 + 15 = 115 seconds. The second has 20 more seconds of context, and the story runs 15 seconds over. The program cannot tell whether the story is true or clear.

</details>

### Common mistakes

Read this table after your attempt.

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Spending a minute on background | Time runs out before your decision. | Give the problem and one limit, then say "I decided". |
| Saying "we" all the way through | Nobody can tell what you did. | Say "I" for your part and name what each other person did. |
| Using a later discovery as the reason for your choice | The first follow-up question breaks the story. | Say what you knew that day, then what you learned afterward. |
| Claiming the whole improvement | "What else changed that week?" has no answer. | Give the number, then say what else changed. |
| Naming a customer to sound impressive | You show that you will talk about the next customer too. | Say "a regional hotel group". |

## Field case

### An interviewer challenges your impact claim

A candidate rehearses this invented opening. "My dashboard cut the handoff delay in half." The interviewer asks what else changed that week.

A dashboard is a screen of summary numbers. This one marked requests that had waited too long to be handed over. The people who hand requests over are called dispatchers. An operator is anyone who works through the list.

Prepare a small **evidence table** before rehearsing. Give each claim a source you are allowed to describe and a limit on what it proves. The age indicator is the mark that appears once a request has waited ten minutes. Its test tried a wait just under ten minutes and one just over.

| Claim | Evidence | Limit |
| --- | --- | --- |
| I added an age indicator | My reviewed change and a test at the ten-minute boundary | Verifies the feature |
| Typical delay fell from 12 to 6 minutes | Median wait across 40 cases in each of two weeks | Different cases each week |
| The dashboard caused the drop | A second dispatcher also joined the shift | The effects are mixed |

The median is the middle of the ordered observations, averaging the two middle values for these even samples. The six-minute drop is half the original median. The dashboard’s individual contribution remains unknown.

> **Revised answer** "I built the age indicator after watching an operator search the queue. The median fell from twelve to six minutes during launch week. Staffing also changed. I should have tracked shifts with comparable coverage before attributing the full drop to the dashboard."

**Your employer bars sharing volumes and timings.** Your notes show an operator found the overdue item unaided during a supervised exercise. Use that evidence in a shorter answer.

<details>
<summary>Try a version without private metrics</summary>

"I proposed an age indicator and tested its boundary. In a supervised exercise the operator found the overdue item unaided. We changed staffing at launch, so I couldn’t isolate the effect on waiting times." Use only observations you made and are permitted to share.

</details>

## Practice

### 1. Basic · Separate the result from the claim

A teammate built a filter. You wrote a replay test, which feeds saved tickets through the filter again to see what it does. All ten sample tickets passed, but nobody has run it live. Replace "I fixed production alerts" with two accurate sentences. "Production" means the live system people depend on.

<details>
<summary>Check your answer</summary>

"My teammate built the filter and I designed a replay for ten sample tickets. All ten passed, and we still need a live check before we can claim fewer missed alerts."

Check yours with three questions. Does it say who built what? Does it say what was tested? Does it say what is still unknown? Nothing here has touched production yet.

</details>

### 2. Intermediate · Rehearse an interruption

**Minutes 20–30.** Record a first attempt at the story you chose. Ask a partner to interrupt after your decision with "How did you know?" Prepare a 30-second technical answer and a plain-language answer. If your story ran over two minutes, cut background first.

With no partner, record "How did you know?" on another device, or write it on a card. Play it or turn it over right after your decision, and answer at once.

<details>
<summary>After the timer · Check your work</summary>

An illustrative technical answer for an invented rehearsal is "Support wanted to turn off duplicate alerts. I compared event IDs and proposed grouping retries. Our first check still hid separate tickets from two accounts. I added the account to the key and asked operations to verify both appeared. That passed the fixture. We hadn’t measured live volume yet." A **fixture** is a small set of test inputs with known answers.

The same answer in plain language is "The system sometimes sends one alert twice, so I grouped the copies. My first version also hid a second customer’s alert that looked similar. I fixed that, and the people who read the alerts checked that both showed up. It worked on our test cases. We hadn’t yet tried it on a normal day’s traffic."

Notice where the speaker acknowledges a mistake and distinguishes fixture evidence from impact. Both versions contain the same facts. Only the words changed.

Replace the entire story with your own experience. Without a metric, explain exactly what someone observed and what remains unknown.

**What a longer exchange looks like.**

```mermaid
sequenceDiagram
    participant I as Interviewer
    participant C as Candidate
    I->>C: Tell me about a time
    C->>I: Context and choice
    I->>C: How did you know
    C->>I: What I checked before deciding
    I->>C: What else changed
    C->>I: The limit on my result
    I->>C: What would you do now
    C->>I: The correction and where I used it
```

The diagram shows a story as a conversation. The candidate gives the context and the choice. The interviewer asks how they knew, and the candidate says what they checked. The interviewer asks what else changed, and the candidate gives the limit. The interviewer asks what they would do now, and the candidate gives the correction and where they used it. You may not get two minutes without a break, so learn the parts and not a script.

**If you froze at the interruption,** you probably learned the story as a script. Put the card away, tell the story to a friend in your own words and ask them to interrupt twice.

**If your two answers use the same words,** ask someone outside your field which words they did not know. Replace those first.

</details>

### 3. Advanced · Prepare a ten-minute project deep dive

Allow 45 to 60 minutes. Some interviews spend a long stretch on one project. A claim that survived a two-minute story may not survive ten minutes of questions. This exercise combines story cards with the counting rules from [DSC-01](../DSC-01/README.md).

**Part A. Repair a claim with data.** The candidate from the field case is allowed to use a small sample of the log. All of it is invented.

| Week | Dispatchers on shift | Waits in minutes |
| --- | ---: | --- |
| Before the dashboard | 1 | 7, 9, 10, 11, 13, 14, 18, 22 |
| After the dashboard | 1 | 6, 8, 10, 15 |
| After the dashboard | 2 | 3, 4, 5, 6 |

1. Find the median before, and the median of all eight waits after.
2. Compare only the shifts with one dispatcher. What is the drop now?
3. Write the most the candidate can claim, in two sentences.

**Part B. Build your own sheet.** Choose one true project. Fill one page with five boxes, then answer the five questions below aloud, with a timer set to ten minutes.

| Box | What goes in it |
| --- | --- |
| Problem | Who had it, and the baseline or first observation |
| Sketch | Four to six boxes and arrows that you can redraw in one minute |
| Two decisions | For each, the option you rejected and why |
| Evidence and limit | What was seen, by whom, and what else changed |
| My part | What you did, what others did, what you would redo |

The questions are: Why this and not the obvious alternative? What broke first? How did you find out? What would you change if ten times as many people used it? What did someone else do better than you would have?

You can do part A on paper. Hand in the three answers from part A, your sheet and the recording.

<details>
<summary>Compare with a worked solution</summary>

**Part A.** The median before is 12, halfway between 11 and 13. After, the eight waits in order are 3, 4, 5, 6, 6, 8, 10, 15, so the median is 6. That looks like a six-minute drop. On shifts with one dispatcher the median after is 9, halfway between 8 and 10. The like-for-like drop is 3 minutes.

"On shifts with one dispatcher the median wait fell from 12 minutes to 9, in a sample of eight waits before and four after. That is too few to be sure of, and the shorter waits on other shifts came with a second dispatcher."

This optional check was run as shown. `median` comes from a set of tools that ships with Python. `after` is a dictionary with one list of waits for each number of dispatchers, so `after[1]` is the list for one dispatcher. A `+` between two lists joins them.

```python
from statistics import median

before = [7, 9, 10, 11, 13, 14, 18, 22]
after = {1: [6, 8, 10, 15], 2: [3, 4, 5, 6]}
everything = after[1] + after[2]

print("all shifts", median(before), "to", median(everything))
print("one dispatcher", median(before), "to", median(after[1]))
assert median(before) - median(everything) == 6
assert median(before) - median(after[1]) == 3
```

```text
all shifts 12.0 to 6.0
one dispatcher 12.0 to 9.0
```

**Part B. A model sheet** for the same invented candidate.

| Box | Entry |
| --- | --- |
| Problem | One dispatcher searched a long list for overdue handoffs. Median wait 12 minutes in a sample of eight |
| Sketch | Request list, age calculation, colored marker, dispatcher, handoff |
| Two decisions | A marker. Rejected sorting by age, because staff found requests by site order. One ten-minute limit. Rejected a setting for each site, because every site used the same rule |
| Evidence and limit | 3 minutes less on like-for-like shifts, few cases. One operator found the overdue item unaided |
| My part | I built the marker and its test. A colleague added a symbol for people who cannot tell the colors apart. I would record who was on shift from day one |

**What a reviewer looks for.** Each decision has a rejected option that a sensible person might have chosen. "What broke first?" gets a specific event. At least one answer is "I don’t know, and here is how I would find out". Credit to others appears without being asked for. If you cannot name a rejected option, you may have carried out someone else’s decision. Say so, or choose another project.

</details>

## Quiz

1. What best establishes personal responsibility in a team project?
   - A. The team’s delivery date and total project budget
   - B. The decision you made and how others contributed
   - C. The architecture diagram without a description of your contribution

2. You replay ten test tickets successfully but have no live measurements. Which claim can you support?
   - A. The tested cases passed and live impact is unknown
   - B. The pilot eliminated the failure for every case like these ten
   - C. The production error rate fell to zero during the replay

3. Your answer runs 15 seconds over. What should you trim first?
   - A. Background unrelated to your decision
   - B. The first evidence that changed your mind
   - C. Your explanation of what you corrected

<details>
<summary>Answers and explanations</summary>

1. **B** — A specific action lets the interviewer ask about your reasoning while preserving credit for others.
2. **A** — A test can establish its observed result. Additional evidence is needed for customer impact.
3. **A** — Preserve the choice, its consequences and what you learned.

</details>

## Interview

**Minutes 30–35.** Start a new recording. Tell your story again in two minutes, with the card face down. Then answer one new question: "What would the other person in this story say about it?" Stop the timer, then score one point for each item you can hear in the recording.

- Identify your decision.
- Credit another person.
- Show evidence.
- Expose a limitation.
- Describe a later change.

Retry if your answer depends on an unexplained "we."

<details>
<summary>After the timer · A sample follow-up, with commentary</summary>

Dunya, the invented candidate, is asked what the shop manager would say.

> "I think he’d say I was right about the calls and too quick about the texts. He had told me some of his customers were older. I heard that as a reason to phone, and I missed what it said about landlines. He asked us to keep the text for everyone else, so I think he’d call it a fair trade."

| Move | Why it earns credit |
| --- | --- |
| She gives his view before hers | The question tests whether you understood the other side. |
| She remembers a clue she missed | It is new information, and it makes the mistake more believable. |
| "I think he’d say" | She does not present her guess about him as a fact. |

A weak reply is "He’d say I did a great job." It repeats the speaker’s own opinion in someone else’s voice.

</details>

<details>
<summary>After the timer · Self-scoring guide for the whole drill</summary>

The five points above are a quick check. This guide shows what to work on next, and you can use it alone.

1. Put your cards away and take a break of at least ten minutes.
2. Play the last recording once. Write one line each for the decision, the option turned down, the evidence, its limit, the other person’s part and the correction. Write only what you hear.
3. Mark a line as missing if you had to fill it in from memory. A stranger would not have that memory.
4. Give yourself 0, 1 or 2 for each row, using your lines and the length of the recording.

| Behavior | 0 points | 1 point | 2 points |
| --- | --- | --- | --- |
| My decision | It is missing from your lines | It is there, with no alternative | Clear in the first minute, with the option I turned down |
| What I knew then | Reasons come from hindsight | A reason, mixed with later facts | Facts from that day, then what I learned |
| Credit | "We" throughout, or nobody else mentioned | Others thanked in general | One other person’s part stated exactly |
| Evidence | An adjective such as "huge" | A number or observation with no source | What was seen or counted, by whom, and what else changed |
| Correction | None, or a boast | A mistake with no later change | A mistake, its cause and a place I used the lesson |
| Pace and privacy | Over 150 seconds, or a private detail slipped out | Slightly over two minutes | Two minutes or less, with nothing I would have to take back |

**Read your total out of 12.**

- **10 to 12.** Prepare your second card the same way, then try the deep dive in exercise 3.
- **7 to 9.** Repeat tomorrow. Work only on your lowest row.
- **6 or fewer.** Choose a different moment. Look for one where you turned down a sensible option.

</details>

## Handoff

Write a two-line follow-up for your interviewer explaining the decision you would revisit and the evidence you would seek. Keep your personal cards private. Then compare with this invented note.

> "Thank you for your questions about the delivery texts. If I ran that trial again I would check phone types before starting, and I would split the next 60 deliveries between texts and calls so that we could compare them in the same two weeks."

| Part | Where it appears |
| --- | --- |
| Outcome | The interviewer has a clear account of one decision |
| Limitation | The first trial could not compare texts and calls in the same weeks |
| Next action | Check phone types, then split the deliveries |
| Owner | You, the person who made the decision |

Follow the recruiter’s instructions about contact after the interview, and keep customer details out of the note too.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

| | In this lesson | In a real hiring process |
| --- | --- | --- |
| Listener | One person, friendly | Often several people, who may compare notes |
| Questions | One you prepared for | Several, and some will not match a card |
| Scoring | Your own five points | Sometimes a written rating scale that you do not see |
| Length | Two minutes | Two minutes, then as many follow-ups as they like |

**Some employers use structured interviews.** The U.S. Office of Personnel Management, the federal government’s personnel agency, describes a structured interview as one in which every candidate gets the same questions in the same order and every answer is rated on the same scale. That explains why an interviewer may read from a page, write while you talk and move on without comment. It also explains why a clear decision helps you. A person filling in a scale needs something to write beside it.

**Prepare stories, and choose on the day.** Four cards can answer a dozen questions if you know which part to stress. Dunya’s story could answer a question about conflict, about a mistake or about running a trial. If two interviewers are likely to compare notes, use a different story with each, or say, "I used this example with your colleague. Would you like another?"

**The job uses the same skill in writing.** After an incident, many engineering teams write a **postmortem**: what happened, its causes and what will be done to stop it happening again. Google’s free book on site reliability says postmortems should be blameless, which means they look for causes without accusing a person or a team. That is a good model for a failure story.

**Where the simple version breaks.**

- **A story too painful or too private.** You may decline to tell it. Choose another card.
- **A long project.** Two years do not fit into two minutes. Pick one week.
- **A failure that was not yours to fix.** Say what you noticed, whom you told and what happened next.
- **A second language, a disability or a speech difference.** Clear beats fast. Ask the recruiter early about extra time or another format if you need it.
- **AI tools.** Rules on using them differ between employers and between rounds. Ask before you rely on one.

### A real case

The UK Civil Service publishes what it looks for in this kind of round. Its guide to [Civil Service behaviours](https://www.gov.uk/government/publications/success-profiles/success-profiles-civil-service-behaviours) and its [candidate overview](https://www.gov.uk/government/publications/success-profiles/success-profiles-candidate-overview) are public. This is a snapshot of both pages as opened on 25 December 2026. Each says it was updated on 29 January 2025. They cover Civil Service jobs in general and do not describe a forward deployed role.

The behaviours guide defines nine behaviours, among them making effective decisions, working together, and changing and improving. For each one it gives examples of what is expected at different grades. It says no role will ask for all of them, that the job description tells you which are required, and that you need not show every part of an example to succeed. Examples may come from work, work experience, volunteering or a hobby. Both pages suggest the STAR method. The candidate overview adds a warning that beginners need: do not assume the recruiting manager will know or understand the situation you were in. It says interviews usually last 30 to 60 minutes.

Set that beside this drill. The permission to use a hobby is why step 1 looks beyond paid work. The warning about context is why Dunya opens with the shop and its problem. The published examples let a candidate choose a card before the day. Other employers use other lists, or publish none. Read the job description, then ask your recruiter what the round will involve.

### Project task

Build a private story bank that you can reuse for years. Allow 60 to 90 minutes. You need a text editor and a voice recorder. Step 2 has a version with Python, which [ENG-02](../ENG-02/README.md) teaches, and a version without. Keep the folder on your own device and out of any public repository.

1. **Build the basic version.** Write six story cards from your own true experience, using the five-line layout. Cover a time you pushed back, a missed deadline, explaining something to an executive or another non-expert, a project you owned, a disagreement and a decision that turned out wrong. Those six come from the [interview notes](https://github.com/priyankavergadia/fde-cookbook/blob/main/04-interview-prep/README.md#a-four-week-plan) listed under Sources.
   **Check.** Every card names an option you turned down. No card contains a customer’s name. At least two cards come from different jobs, courses, groups or years.
2. **Extend it.** Record your best two stories and type out exactly what you said, with every number as digits. Write a short script that reads the text and prints the word count, the time at 140 words a minute, how often you said "we" and "I", and every number you used. Count "I’d" as "I" and "we’re" as "we". Add a file of private words, such as customer names, and make the script warn if one appears. Without Python, use your editor’s word count and its Find command for the same jobs.
   **Check.** Test it on "We had a problem. I phoned 6 of the 9 buyers. I’d checked twice, and we’re sure." That is 17 words, two of each and the numbers 6 and 9. A planted private word triggers the warning. Beside every number in your own stories, you have written where it came from.
3. **Harden it.** Give a partner your six card titles only. They pick one and ask four follow-up questions of their own choosing. With no partner, draw a card without looking and answer the five questions from exercise 3. Record it. Cut or correct any claim you could not defend, and date the change on the card. Repeat a week later with a different card.
   **Check.** Your second recording scores at least 10 of 12 on the self-scoring guide. If it does not, repeat the step with your lowest row in mind. Your partner can name your decision and your correction without notes. Alone, you can write both from the recording a day later. Every claim you changed carries a date.

The deep-dive sheet from exercise 3 works for the portfolio projects too. After you finish [CAP-01](../CAP-01/README.md), fill one in while you still remember what broke.

### Keep learning

- [The STAR method](https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method) from the UK National Careers Service. One page with short examples from work and school. Suits a Basic reader.
- [Using the STAR method for your next behavioral interview](https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/) from MIT’s career office. Compare its suggested split, with 60% of the answer on your actions, with your own timing. Suits a Basic reader.
- [Preparing for behavioral interviews](https://www.techinterviewhandbook.org/behavioral-interview/) in the free Tech Interview Handbook. Written for software engineers, with question types and an order for preparing. Suits an Intermediate reader.
- [Structured interviews](https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/) from the U.S. Office of Personnel Management. The same conversation from the interviewer’s side, with a sample question and rating scale. Suits an Intermediate reader.
- [Postmortem Culture: Learning from Failure](https://sre.google/sre-book/postmortem-culture/), a chapter of Google’s Site Reliability Engineering book, free online. Read it to see how engineers write about failure without blame. Suits an Intermediate or Advanced reader.

## Sources

- [U.S. Digital Services Playbook, Play 1](https://github.com/usds/playbook/blob/gh-pages/_plays/01.md#checklist) recommends documenting observed behavior and sharing findings with the team.
- [Vergadia’s interview notes](https://github.com/priyankavergadia/fde-cookbook/blob/main/04-interview-prep/README.md#a-four-week-plan) suggest rehearsing ownership, disagreement and failed decisions.
- [Vergadia’s customer skills](https://github.com/priyankavergadia/fde-cookbook/blob/64ff9c8eb627b6f78797033d644c9baa557aa150/03-soft-skills/five-skills.md#L5-L12) adapts explanations to the listener and emphasizes follow-through.
- [UK Civil Service, Success Profiles: Civil Service behaviours](https://www.gov.uk/government/publications/success-profiles/success-profiles-civil-service-behaviours) and [Success Profiles: Candidate overview](https://www.gov.uk/government/publications/success-profiles/success-profiles-candidate-overview) give the guidance summarized under A real case. Both updated 29 January 2025. Opened 25 December 2026.
- [U.S. Office of Personnel Management, Structured interviews](https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/) says all candidates are asked the same questions in the same order and rated on the same scale. Opened 25 December 2026.
- [National Careers Service, STAR method](https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method) defines the four letters and says examples can come from work, home or volunteering. Opened 25 December 2026.
- [MIT Career Advising and Professional Development](https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/) suggests 60% of the answer on actions, and "I" statements for your own role. Opened 25 December 2026.
- [Google, Site Reliability Engineering, chapter 15](https://sre.google/sre-book/postmortem-culture/) describes blameless postmortems. Opened 25 December 2026.

---

[← Take-home and live defense](../IVW-06/README.md) · [Interview practice](../../topics/IVW.md) · [Customer presentation and pushback →](../IVW-08/README.md)
