# IVW-09 · Repositioning your background

[Home](../../README.md) / [Interview practice](../../topics/IVW.md) / Lesson 9 of 9

**70 minutes** · Intermediate · Timed interview · Python 3.10+ for the example · Builds on [IVW-07](../IVW-07/README.md), [FLD-05](../FLD-05/README.md)

**Goal.** Match your real experience to a forward deployed role, name one gap and answer “why this move?” in 90 seconds.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This lesson is an interview drill about your own career. You study how invented candidates from testing, support, data analysis and consulting describe what they have done. Then you map yourself to one real job posting against a timer.

Every candidate, employer, posting and number in the examples is invented, unless a link says otherwise. Real postings are described in our own words with a date, so you do not need the original pages. For your own answers, use only true experience, and leave out anything confidential to an employer or its customers.

**Timed attempt.** Keep every answer marked "After the timer" closed until yours stops. The drill takes 30 minutes: exercise 2 in [Practice](#practice), then the [interview](#interview). You need one job posting, paper and something that records your voice. Exercise 2 says how to find a posting, and has an invented one if you have none.

**You should be able to**

- Tell a true two-minute story that names your decision, your evidence and its limit. [IVW-07](../IVW-07/README.md#worked-example) teaches it.
- Separate what stays the same for every customer from what changes for each one. [FLD-05](../FLD-05/README.md#key-idea) teaches it for product features. Here you do the same with your experience.
- Optional. Run a Python file from a terminal. [ENG-01](../ENG-01/README.md) covers that.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Repositioning.** Describing true experience in terms of a new job’s needs. New in this lesson.
- **Direct evidence.** Something you did that is the same work the posting asks for. New in this lesson.
- **Adjacent evidence.** Something you did that is similar, in another setting. You say what differs. New in this lesson.
- **Experience gap.** A need in the posting for which you have nothing to describe. New in this lesson.
- **Evidence bank.** One private list of true things you have done, from which you choose for each posting. New in this lesson.
- **Ownership.** Being able to explain what you decided, what others did and how you checked the result. Taught in [IVW-07](../IVW-07/README.md).
- **On-call.** It is this person’s turn to respond to urgent problems, at any hour. Taught in [OPS-06](../OPS-06/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. "We cut the waiting time in half." What would an interviewer ask next, and what should you have ready?</summary>

"What did you do yourself?" and "What else changed?" Have your own decision ready, and a limit on the claim. If that was not obvious, reread the [field case](../IVW-07/README.md#field-case) in IVW-07.

</details>

<details>
<summary>2. Two customers want the same reminder, one after 15 minutes and one after 30. What is shared, and what is a setting?</summary>

The reminder is shared. The number of minutes is a setting. In this lesson your facts are the shared part, and the order you show them in is the setting. If the idea is new, read [FLD-05](../FLD-05/README.md#key-idea).

</details>

**Pick your path.** New to changing roles: read in order. Have a posting ready: read the [worked example](#worked-example), then start the timer at exercise 2. Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

**Repositioning** means describing true experience in terms of a new job’s needs. The facts stay fixed. You choose which facts to show first.

A **claim** is something you say you can do. **Evidence** is a specific thing you did that you can describe under questioning. A school cook applying to a restaurant can say, “I served 300 lunches by noon each day.” If she has never run a dinner service, she says so.

Sort each match into three groups. **Direct** evidence is the same work. **Adjacent** evidence is similar work in another setting, and you say what differs. A **gap** has no evidence.

| Group | The cook’s example | What she says |
| --- | --- | --- |
| Direct | The posting asks for bulk preparation. She did it daily | "I prepared 300 portions every morning." |
| Adjacent | It asks for ordering stock. She ordered for one school and not from restaurant suppliers | "I ordered for one kitchen, from a fixed supplier list." |
| Gap | It asks for evening service. She has never done one | "I haven’t run a dinner service. I have two trial shifts booked." |

**Adjacent is a good group to be in.** Most people changing roles have more adjacent evidence than direct. The sentence that names the difference does the work. It shows the interviewer you understand both jobs.

**A named gap costs less than a hidden one.** An interviewer who finds a hidden gap starts to doubt the claims that were true. When you name it yourself, with what you are doing about it, the conversation moves on.

**Why a customer cares.** You will do this again on your first day at a customer site. They will ask whether you have worked with a system like theirs. "Not that one. I have connected to two similar ones, and here is what I would check first" is a better start than a yes that lasts until Tuesday.

> [!WARNING]
> Never change a job title, a date, a number or a level of responsibility to match a posting. Changing the order of true facts is repositioning. Changing the facts is lying, and it can cost you the job after you have started it.

## Scenario

Tamsin has spent six years in software testing at a company that sells parking permits. She wants to become a forward deployed engineer. A friend tells her to write “owned production systems” on her resume. Another team ran production, and Tamsin was never on call.

She has a fictional posting with five needs. Which experience counts, and what does she say about the rest?

**Production** is the live system that customers use. "Owning" it means being the person who answers when it breaks, so the friend’s phrase makes a large promise.

Success is a 90-second answer to "why this move?" in which every sentence would survive three more questions.

### How it works

#### Step 1. Read real postings before you rewrite anything

These three are dated snapshots, and any may have closed. Each row lists only some of what the posting said. You do not need to know the tools it names. Look at how much the three differ.

| Role | Snapshot | What it asked for |
| --- | --- | --- |
| Anthropic, Applied AI, London | February 2026 | Four or more years facing customers in a technical role, or consulting as an engineer. Python, production language models, evaluation |
| Red Hat, AI inference, U.S. | February 2026 | Eight or more years in backend, reliability or infrastructure work. Deep Kubernetes, Python and Go |
| OpenAI, New York | 25 December 2026 | Seven or more years of full-stack work. Relational databases, scopes of work, up to 50% travel |

One title covers different jobs, so map yourself to a specific posting.

#### Step 2. Know where your background usually helps

This table is this guide’s opinion about where to look first. It says nothing about you until you can describe your own example.

| Coming from | Look here for evidence | Expect questions about |
| --- | --- | --- |
| Testing and QA | Acceptance checks, finding failures | Owning a service after release |
| Technical support | Customer conversations, tracing faults on someone else’s network | Code that others review and depend on |
| Data analysis | SQL, checking numbers, explaining results | Building software that runs without you |
| Data engineering | Messy sources, SQL, reconciliation | APIs, user interfaces and live customer work |
| Consulting | Scoping, running meetings, writing for executives | What you built yourself, and what happened after you left |
| DevOps and site reliability (SRE) | Installs, incidents, access and networks | Application code and customer discovery |
| Product engineering | Building and testing features | Working inside systems you do not control |
| Solutions engineering | Discovery, demos, difficult meetings | Code that you kept running for months |

#### Step 3. Sort each need

For each need in the posting, ask what you could describe if someone asked three more questions.

```mermaid
flowchart TD
    A[Need in the posting] --> B{Can you describe what you did?}
    B -->|Same work| C[Direct evidence]
    B -->|Similar setting| D[Adjacent and name the difference]
    B -->|No| E[Gap]
    E --> F[Start one small project and date it]
```

The diagram takes one need from the posting at a time. If you can describe doing the same work, it is direct evidence. If you did it in a similar setting, it is adjacent and you name the difference. If you have nothing to describe, it is a gap, and you start one small project and put a date on it.

#### Step 4. Give the gap a small dated project

A project changes what you may say, one stage at a time.

```mermaid
stateDiagram-v2
    [*] --> Gap
    Gap --> Planned: Date chosen
    Planned --> Running: Work started
    Running --> Reviewed: Someone else tried it
    Reviewed --> [*]
```

A need starts as a Gap. When you choose a date it becomes Planned. When the work has begun it is Running. When someone else has tried the result it is Reviewed.

| Stage | What you may say |
| --- | --- |
| Gap | "I haven’t done that." |
| Planned | "I haven’t done that. I start a two-week project on Monday." |
| Running | "I’m one week into a small project. So far I’ve learned this." |
| Reviewed | "I ran a small service for two weeks as a personal project. A friend followed my recovery guide and found two missing steps." |

Even at the last stage it is a personal project. It is not production experience, and you say so.

## Worked example

Read Tamsin’s case before you start your own timer.

1. Tamsin writes one claim beside each need.
2. She asks, “What could I describe if someone asked three more questions?”
3. She labels each result and refuses any claim without evidence.

| Need | Tamsin’s evidence | Result |
| --- | --- | --- |
| Python service | Wrote a test-data service that four teams use | Direct |
| Evaluating model answers | Built release checks that stopped three bad builds | Adjacent, because they tested ordinary software |
| Customer discovery | Met support agents weekly to choose which failures to test first | Adjacent, because they were colleagues |
| Production ownership | “Basically ran production”, with nothing to describe | Refused, so a gap |
| Customer network install | None | Gap |

Three of five needs have evidence, and two of those come with a stated difference. The refused claim is the dangerous one. An interviewer would ask, “What paged you last?” and then doubt her true answers too.

A gap leads to a small dated project. Tamsin picks production ownership. From Monday she will run a small service for two weeks, cause one failure on purpose and write the recovery steps. She will call it a personal project, because it is not production experience.

**Her answer, inside 90 seconds.** “I’ve tested software for six years. The part I liked most was meeting our support agents each week, because their stories changed what we tested. I want to do that with customers and build the fix myself. I wrote a Python service that four teams use, and my release checks stopped three bad builds. Those checks covered ordinary software, so judging model answers is new to me. I also haven’t been on call. Another team ran production. On Monday I start a two-week project. I’ll run a small service, break it on purpose and write the recovery guide. I can send you the guide when it’s done.”

Tamsin is fictional. Replace every sentence with your own facts.

### Three other starting points

These people are invented too. Look at how the strongest evidence and the gap change with the background, while the method stays the same.

| | Mirela, support engineer | Zofia, data analyst | Bram, consultant |
| --- | --- | --- | --- |
| Where | Booking software for clinics | A water company | A firm that advises shops |
| Direct evidence | Traced a printing fault on a clinic’s own network with their IT person | Wrote a nightly SQL check on meter readings that is still in use | Scoped nine short projects with shop managers and wrote each agreement |
| Adjacent evidence, with the difference | A Python script six colleagues run. Nobody has reviewed it | Interviewed eight meter readers. They were colleagues | Built a stock spreadsheet that a shop used for a season. It was not software |
| Gap | Responsible for code in production | A service that others call | Code of any kind that others run |
| First project | A small service with tests and a recovery note | Turn one check into a small API | Rebuild the spreadsheet as a small web app and give it to one user |
| Tempting overclaim | "Fixed bugs in the product" when engineers made the fix | "Built the data platform" | "Delivered the system" when a partner firm built it |

Bram’s gap is the largest for a coding role, and his discovery evidence is the strongest of the four. A posting that centers on scoping and presenting would fit him now. A posting that opens with seven years of software work would not. Choosing the right posting is part of repositioning.

<details>
<summary>Compare with the reference solution and expected output</summary>

The program sorts Tamsin’s claims. It is optional. `coverage` takes the needs and the claims, and returns the needs with evidence, the refused claims and the gaps. From the repository root, run `python3 tools/example.py IVW-09`.

[ENG-02](../ENG-02/README.md#the-python-you-need-to-read-the-example) explains functions, loops, lists, dictionaries, tuples and `raise`. These pieces are extra.

| Code | What it means |
| --- | --- |
| `found, refused = {}, []` | Start with an empty dictionary and an empty list |
| `for need, kind, evidence in claims:` | Take one claim at a time and name its three parts |
| `need not in needs` | True when the list has no such item |
| `{"direct", "adjacent"}` | A set, a group of values with no order and no repeats |
| `found[need] = kind` | Store the kind in the dictionary under the name of the need |
| `[need for need in needs if need not in found]` | A new list of the needs that have no entry in `found` |
| `found.items()` | Each name in the dictionary with its value |
| `assert x == y` | Stop with an error if the two sides differ |

<!-- run-example -->
```python
needs = ["python service", "evaluating model answers", "customer discovery",
         "production ownership", "customer network install"]

claims = [
    ("python service", "direct", "test-data service I wrote, used by four teams"),
    ("evaluating model answers", "adjacent", "release checks that stopped three bad builds"),
    ("customer discovery", "adjacent", "weekly sessions with support agents"),
    ("production ownership", "direct", "")]

def coverage(needs, claims):
    found, refused = {}, []
    for need, kind, evidence in claims:
        if need not in needs or kind not in {"direct", "adjacent"}:
            raise ValueError("check claim: " + need)
        if evidence.strip():
            found[need] = kind
        else:
            refused.append(need)
    return found, refused, [need for need in needs if need not in found]

found, refused, gaps = coverage(needs, claims)
print(len(found), "of", len(needs), "have evidence")
for need, kind in found.items():
    print(kind, "|", need)
print("refused", refused)
print("gaps", gaps)
assert refused == ["production ownership"] and "production ownership" in gaps
assert coverage(needs, [("python service", "direct", "  ")])[0] == {}
```

```text
3 of 5 have evidence
direct | python service
adjacent | evaluating model answers
adjacent | customer discovery
refused ['production ownership']
gaps ['production ownership', 'customer network install']
```

The program refuses an empty claim. It cannot tell whether written evidence is true.

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Rewriting your title to match the posting | A reference check finds the real one. | Keep the title. Add one summary line about direction. |
| Calling adjacent evidence direct | The second follow-up question exposes the difference. | Name the difference yourself in half a sentence. |
| Hiding the gap | The interviewer finds it and wonders what else is missing. | Say it once, plainly, with a dated project. |
| Offering a boast as a gap | "I care too much about quality" sounds rehearsed and answers nothing. | Pick a need from the posting that you cannot meet today. |
| Sending one resume to every posting | The best evidence for this job sits on page two. | Keep one evidence bank and reorder it for each posting. |

## Field case

### A recruiter suggests a better job title

Halvard is a site reliability engineer at a concert ticket company. A recruiter edits his resume and says, “Everyone does this.”

| Suggested line | What Halvard can support | Line he can defend |
| --- | --- | --- |
| Title: Forward Deployed Engineer | His contract gives another title | Site Reliability Engineer |
| Led deployments for 12 customers | Maintained 12 internal services for nine product teams | Maintained 12 internal services used by nine product teams |
| Cut outages by 60% | Monthly pages fell from 40 to 16 after he cleaned up alerts and two services were retired | Monthly pages fell from 40 to 16 after alert cleanup and two retirements |

The drop from 40 to 16 is 60%, but it counts pages, which are alerts that call an engineer. The suggested line changes what was measured and hides the retirements.

A reference check could expose the false title. Halvard restores the real one and adds a truthful summary, “Reliability engineer moving into customer deployment work.”

**Halvard remembers something.** During one incident he joined two calls with network engineers at a venue, one of the company’s customers, and tested a firewall change with them. Does this make “led deployments for 12 customers” acceptable?

<details>
<summary>Decide what the memory supports</summary>

No. It supports a smaller line of its own. “Joined two incident calls with a venue’s network engineers and tested a firewall change with them.” He should leave out the venue’s name unless he may share it.

</details>

## Practice

### 1. Basic · Label the evidence

A solutions engineer built a demo application that colleagues showed in three sales calls. The posting asks for two things, “builds applications for customers” and “has maintained code in production”. Label the evidence for each as direct, adjacent or a gap.

<details>
<summary>Check your answer</summary>

Building for customers is adjacent, because the code was a demo that nobody depended on. Maintaining production code is a gap. “I built a demo that we showed in three sales calls. I haven’t maintained code that customers rely on.” Saying that three customers used it would go beyond the facts.

</details>

### 2. Intermediate · Map yourself to one live posting

**Before the timer, find a posting.** Any employer and any current posting will do. Search a careers page or a job site for "forward deployed engineer". If that finds nothing near you, try "implementation engineer", "solutions engineer" or "deployment strategist". Save the text in a file with today’s date, because postings disappear when a role closes.

No internet, or nothing suitable? Use this invented posting from a company that sells scheduling software to bus operators.

> **Implementation engineer.** You will visit bus depots and learn how they plan their shifts. You will load each customer’s old schedules into our product. You will write Python or SQL that your colleagues rely on. You will explain faults to people who do not write code. One week in six, you will answer urgent calls about the live system.

**Then pick five needs.** Take the first five things the posting asks you to do or to have done. If it lists fewer, use the ones it has. If one line holds two different needs, split it. Skip pay, perks and descriptions of the company. Note firm requirements, such as a work permit or a number of years, on a separate line.

Now set a 25-minute timer.

1. Copy the five needs and write one piece of evidence for each. Leave the cell empty if you have none. Omit anything confidential.
2. Choose one real gap. Define a project of two weeks or less with a result another person can inspect, such as a recovery guide a friend has followed.
3. Record a 90-second answer to “why this move?”
4. Ask a listener to write down the gap they heard. If they cannot name one, you hid it.

| Minutes | What you do |
| --- | --- |
| 0–12 | Five needs, evidence and labels |
| 12–16 | One gap and one dated project |
| 16–25 | Notes for the answer, then one recording |

With no listener, go on to the interview. An hour later, play the recording and write down only the gap you hear.

<details>
<summary>After the timer · Check your work</summary>

Every filled cell should survive “what exactly did you do?” Check the recording for claims a former colleague would dispute, and for a planned project described as finished. A common mistake is a gap that is really a boast, such as “I care too much about quality”.

If you filled fewer than two cells, the posting may be the wrong one for now. Try another before you decide that your experience is the problem.

</details>

<details>
<summary>After the timer · A sample answer from a support background, with commentary</summary>

Mirela’s fictional posting asks for customer discovery, faultfinding on customer systems, Python, clear writing and production ownership.

> "I’ve spent five years supporting booking software for clinics. The best days were the ones spent at a clinic. Last year I sat with reception staff at three of them, a day each, and saw that bookings failed when two people opened the same slot. No ticket had ever said that. I want to find a problem like that and then build the fix. In my job, the building goes to another team.
>
> What I bring is the customer half. I’ve traced faults on a clinic’s own network with their IT person, and I write the guides our clinics use. I also wrote a Python script that checks settings before an install, and six colleagues run it.
>
> Here’s what I don’t have. Nobody has reviewed that script, and I’ve never been responsible for code in production. So on 4 January I start a two-week project: a small booking checker with tests and a log. A friend who writes software will review it. Then I’ll break it on purpose and write down how to recover.
>
> Why now? I’ve learned most of what I can by describing fixes for other people to make."

| Move | Why it earns credit |
| --- | --- |
| The reason is one scene she can describe | "I’m passionate about customers" could be said by anyone. This could only be hers. |
| Direct evidence comes before adjacent | The listener hears her strongest match to the posting first. |
| The script’s weakness is stated beside the script | She labels it adjacent before anyone asks who tested it. |
| The gap uses the posting’s own word, production | The interviewer does not have to work out which need is missing. |
| The project has a date, a size and a reviewer | It can be checked, and it is described as something she has not done yet. |
| "Why now?" is answered without criticizing her employer | It explains the timing and gives nobody a reason to worry. |

The answer is about 190 words, which is a little over 80 seconds at a steady pace.

</details>

<details>
<summary>After the timer · A weak answer, and what is missing</summary>

This one comes from the invented consultant, Bram, on a bad day.

> "Honestly, I’ve basically been a forward deployed engineer for years, we just called it consulting. I’ve delivered transformation programs end to end for some very big names, which I’m sure you’d recognize. I’ve led technical teams, so I’m comfortable with code. I’m a fast learner, so I don’t see any real gaps. I’m ready for a new challenge, and your company is doing amazing things in this space."

| What he said | What is missing |
| --- | --- |
| "Basically been a forward deployed engineer" | One thing he did. The word "basically" asks the listener to skip the check. |
| "Delivered end to end" | Who built it. In his case a partner firm did. |
| "Some very big names" | It hints at clients he should not discuss, and proves nothing. |
| "Comfortable with code" | Whether he has written any that somebody else ran |
| "I don’t see any real gaps" | The gap the interviewer has already noticed |
| "Amazing things in this space" | Why this role, and why now |

He had good material. "I scoped nine short projects with shop managers, and I haven’t yet written software that others run" would have started a real conversation.

</details>

### 3. Advanced · One evidence bank, two postings

Allow 45 to 60 minutes. Zofia, the invented data analyst, is applying for two fictional roles. She keeps one evidence bank and builds a different answer for each. This is the shared feature with settings from [FLD-05](../FLD-05/README.md), applied to a person.

| Employer and role | Needs |
| --- | --- |
| Brindle, forward deployed engineer | SQL pipelines, customer discovery, Python service, production ownership |
| Quillford, deployment strategist | Data analysis, customer discovery, presenting results, training users |

| Need | Kind she gave it | Evidence | Finished | May be shared as written |
| --- | --- | --- | --- | --- |
| SQL pipelines | Direct | Wrote the nightly meter check, still in use | Yes | Yes |
| Data analysis | Direct | Found why 1 bill in 40 was estimated twice | Yes | Yes |
| Customer discovery | Adjacent | Sat with eight meter readers, who were colleagues | Yes | Yes |
| Presenting results | Direct | Monthly results to three directors | Yes | Yes |
| Training users | Adjacent | Two sessions for 15 colleagues | Yes | Yes |
| Python service | Adjacent | Alert service, starts 11 January | No | Yes |
| Production ownership | Direct | Ran the fix for a named client’s outage | Yes | No |

1. Write a program, or a careful table, that gives each posting’s needs one of four results: the kind, "gap", "gap, project planned" or "reword before use". Unfinished work never counts as evidence.
2. Rewrite the last row so that Zofia may share it. The facts are these: a large customer’s data feed failed one night, and she coordinated the repair with their team until morning. Then check whether "direct" is still the right label.
3. Write the first two sentences of her answer for each posting. Use only the bank.
4. Decide which posting she should answer first, and give a reason that is not the count.

Hand in the output, the new row, the two openings and the decision.

<details>
<summary>Compare with a worked solution</summary>

**What a correct result looks like.** For Brindle, 2 of 4 needs are ready to say. The Python service is a gap with a project planned, and the outage row must be reworded. For Quillford, 4 of 4 are ready. A table on paper gets the same answer. The program below was run as shown. Three pieces of it are new.

| Code | What it means |
| --- | --- |
| `{need: "gap" for need in needs}` | A dictionary in which every need starts as `"gap"` |
| `continue` | Skip the rest of this turn of the loop and go on to the next item |
| `f"{name}: {len(ready)} of {len(needs)}"` | Text with the values filled in where the braces are |

```python
postings = {
    "Brindle": ["sql pipelines", "customer discovery", "python service", "production ownership"],
    "Quillford": ["data analysis", "customer discovery", "presenting results", "training users"]}

# need, kind, evidence, finished, shareable
bank = [
    ("sql pipelines", "direct", "wrote the nightly meter check, still in use", True, True),
    ("data analysis", "direct", "found why 1 bill in 40 was estimated twice", True, True),
    ("customer discovery", "adjacent", "sat with eight meter readers, who were colleagues", True, True),
    ("presenting results", "direct", "monthly results to three directors", True, True),
    ("training users", "adjacent", "two sessions for 15 colleagues", True, True),
    ("python service", "adjacent", "alert service, starts 11 January", False, True),
    ("production ownership", "direct", "ran the fix for a named client's outage", True, False)]


def sort_claims(needs, bank):
    result = {need: "gap" for need in needs}
    for need, kind, evidence, finished, shareable in bank:
        if need not in result or not evidence.strip():
            continue
        if not finished:
            result[need] = "gap, project planned"
        elif not shareable:
            result[need] = "reword before use"
        else:
            result[need] = kind
    return result


for name, needs in postings.items():
    result = sort_claims(needs, bank)
    ready = [need for need, kind in result.items() if kind in {"direct", "adjacent"}]
    print(f"{name}: {len(ready)} of {len(needs)} ready to say")
    for need, kind in result.items():
        print("  ", need, "|", kind)

assert sort_claims(["travel"], bank) == {"travel": "gap"}
assert sort_claims(["python service"], bank)["python service"] != "adjacent"
```

```text
Brindle: 2 of 4 ready to say
   sql pipelines | direct
   customer discovery | adjacent
   python service | gap, project planned
   production ownership | reword before use
Quillford: 4 of 4 ready to say
   data analysis | direct
   customer discovery | adjacent
   presenting results | direct
   training users | adjacent
```

**The new row.** "Coordinated one overnight repair of a customer’s data feed with their team." The label drops to adjacent. One night of coordination is not ownership, and she would say, "It was one incident, and I wasn’t on a rota." With that row, Brindle has 3 of 4 ready.

**The openings.** For Brindle: "I wrote a nightly check on a water company’s meter readings, and it still runs. I want to build the service around a check like that, and I’d be starting that part from scratch." For Quillford: "I found out why 1 bill in 40 was being estimated twice, and I explained it to three directors. The part I enjoyed was sitting with meter readers to learn how the numbers were really collected."

**The decision.** Either can be right. If she wants to write software, she answers Brindle and says that the Python service is her gap. If she wants to work on problems with people, Quillford fits now. The count says how much she can describe today. It is not her chance of being hired, and nothing in the program measures how strong each piece of evidence is.

**What a reviewer looks for.** The same facts appear in both openings with nothing exaggerated. The planned service is never described as built. The label changed when the wording became more accurate.

</details>

## Quiz

1. A posting asks for customer discovery. You interviewed your own company’s warehouse staff to redesign a screen. How should you present this?
   - A. As adjacent evidence, and say the users were colleagues
   - B. As direct evidence, because every user counts as a customer
   - C. As a gap, because only interviews with paying customers count

2. You are asked about being on call. Your team had a rota, and you were never on it. Last week you began running a small service at home. Which answer works best?
   - A. “We handled on-call as a team, and I know the process well.”
   - B. “On-call matters less now, so I focused on building features.”
   - C. “I wasn’t on the rota. I’m now running a small service at home.”

3. Someone offers to change your past job title on your resume to match a posting. What should you do?
   - A. Accept it, because titles differ so much between companies
   - B. Keep the real title and explain the fit in a summary
   - C. Remove all titles so that nobody can compare them with yours

<details>
<summary>Answers and explanations</summary>

1. **A** — The interviews are real discovery work. Naming the setting keeps it honest.
2. **C** — It states the fact and a current step. The first answer hides that you were never on call.
3. **B** — The title is a fact someone can check. A summary line can show direction without changing the record.

</details>

## Interview

**Minutes 25–30.** Start a new recording. In 90 seconds, answer “Why this move, and why now?” Then take one follow-up. “You’ve never owned production, so why should I take the risk?” If production is not your gap, replace it with the one you chose. With no partner, write the follow-up on a card, turn it over when your 90 seconds are up and answer at once.

Score one point each for a specific reason, two pieces of evidence you can defend, a gap stated without being asked, a dated project and a calm answer to the follow-up. Score zero for the round if any claim has no evidence.

<details>
<summary>After the timer · A sample follow-up, with commentary</summary>

Mirela, the invented support engineer, answers.

> "It’s a fair worry, and I’d have it too. I haven’t carried that responsibility, so I’d expect to start with someone reviewing my code and to share on-call before I hold it alone. What I can offer from the first week is the other side of an outage. I’ve been the person talking to the clinic while it was down, and I know what they need to hear and how often. If the project I start in January goes badly, I’ll tell you that as well."

| Move | Why it earns credit |
| --- | --- |
| "It’s a fair worry" | She does not argue with a true statement. |
| She says what support she would need | It turns a vague risk into something a manager can plan for. |
| Her evidence is about outages | It is close to the gap, so it answers the question and does not change the subject. |
| She promises bad news too | It fits someone who will report from customer sites. |

A weak reply is "I’m a quick learner, I’ll pick it up." The interviewer asked about risk and got a wish.

</details>

<details>
<summary>After the timer · Self-scoring guide for the whole drill</summary>

The five points above are a quick check. This guide shows what to work on next, and you can use it alone. Wait an hour if you can. Play the recording once without your table. Write down the reason, each piece of evidence, the gap, the project’s date and your first sentence after the follow-up. Score from those lines, and use your table only for the Labels row. Give yourself 0, 1 or 2 for each row.

| Behavior | 0 points | 1 point | 2 points |
| --- | --- | --- | --- |
| Reason | Could be said by anyone | Specific to the role | Specific, with a moment from your own work |
| Evidence | A claim with nothing behind it | One item you can defend | Two items, matched to needs in the posting |
| Labels | Adjacent evidence called direct | The difference is in your table only | The difference is said aloud |
| Gap | Hidden, or a boast | Named when asked | Named unprompted, and your listener, or you an hour later, wrote it down from the recording |
| Project | None, or described as done | Planned with no date | Dated, two weeks or less, with someone to inspect it |
| Follow-up | Defensive, or changed the subject | Accepted the point | Accepted it, then offered related evidence or a safer start |

**Read your total out of 12.**

- **10 to 12.** Map a second posting from the same evidence, as in the Advanced exercise.
- **7 to 9.** Repeat tomorrow. Work on your lowest row.
- **6 or fewer.** Go back to your cards from [IVW-07](../IVW-07/README.md). A shortage of stories is easier to fix than a weak answer.

Any claim without evidence makes the round zero, whatever the total.

</details>

## Handoff

Give your interview partner the five-row table, your saved copy of the posting and your gap project’s due date. Ask them to challenge one row each week. You own correcting any line they disprove.

| Part | Where it appears |
| --- | --- |
| Outcome | A five-row table matched to one posting |
| Limitation | The gap, in your own words |
| Next action | One row challenged each week until the project’s due date |
| Owner | Your partner challenges. You correct |

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

**What postings mention most.** The AI Engineering Field Guide, a public project, analyzed 277 different forward deployed postings collected between February and November 2026. This is what they mentioned.

| Mentioned in the posting | Postings | Share |
| --- | ---: | ---: |
| Building or deploying production systems | 275 | 99% |
| Working directly with customers | 251 | 91% |
| Integrating systems, APIs or data | 232 | 84% |
| Scoping requirements or discovery | 192 | 69% |
| Evaluation, testing or monitoring | 183 | 66% |
| Travel or on-site work | 69 | 25% |

```mermaid
xychart-beta
    title "Share of 277 postings"
    x-axis [Production, Customers, Integration, Scoping, Evaluation, Travel]
    y-axis "Percent" 0 --> 100
    bar [99, 91, 84, 69, 66, 25]
```

The chart plots the last column of the table. Production and customer work are the two tallest bars, and travel is the shortest. The sample covers AI job listings only, so it does not describe every forward deployed role. Still, almost every posting mentions both building and customers. Most people arrive strong in one, so check which half is yours and point your gap project at the other.

| | In this lesson | In a real job search |
| --- | --- | --- |
| Postings | One | Ten or more, with the same evidence reordered |
| Reader | An interviewer who listens | Software and a recruiter first, each with little time |
| Requirements | All treated alike | Some fixed, such as work permits or languages. Some flexible |
| Your gap | One | Several. Name the one that matters most to this posting |

**Your resume has two readers.** The UK National Careers Service says some employers use applicant tracking software that compares your skills with what the job needs, and that it often looks for keywords from the job description. Use the posting’s words where they are true of you. The same page warns that many of these systems check whether AI wrote the CV and may reject it, and that AI can include incorrect information about you. If you use it to edit, check every line against your evidence bank.

**Where this lesson’s version breaks.**

- **A firm requirement.** A license, a language or a legal right to work is not a gap that a two-week project closes. Ask the recruiter before you spend time.
- **Years of experience.** A number in a posting may or may not be fixed. State your real number and let them decide.
- **A career break.** Say it in one sentence and move to your evidence. You do not owe anyone a private reason.
- **Work you may not discuss.** Say so, then describe the kind of problem and your part in it.

### A real case

Palantir, a U.S. software company, says in its own posting that it pioneered the forward deployed software engineer role. On 25 December 2026 its public job board showed several different jobs in this family. The table compares three of them as they read that day, in our own words, and each row covers only part of the posting. Everything you need is in the table. The links go to copies in the Internet Archive, a nonprofit library of web pages. We compared each copy with the live page on 25 December 2026, and the text was the same.

| Posting | What it asks for | What it says about the work | Archived copy |
| --- | --- | --- | --- |
| Forward Deployed Software Engineer, New York | At least one year of relevant work after college. A strong coder. A strong engineering background, with some fields preferred | Custom applications, large data and direct contact with customers. Up to 25% travel | [11 December 2026](https://web.archive.org/web/20261211204322/https://jobs.lever.co/palantir/dab396d4-2f14-4796-aac0-0d82883dccf0) |
| Forward Deployed Enablement Engineer, Customer Success, New York | A technical or scientific background, or equivalent practical experience in a technical role | Sorting support requests, unblocking customer engineers, a 24/7 on-call rotation | [12 October 2026](https://web.archive.org/web/20261012174629/https://jobs.lever.co/palantir/4cba9c95-d16f-440d-83e7-2352480f689f) |
| Deployment Strategist, London | Comfort with open-ended problems. Programming is listed as a plus | On-site visits, training sessions and presenting results. 25% to 75% travel | [14 July 2026](https://web.archive.org/web/20260714101455/https://jobs.lever.co/palantir/79c3f906-622b-4261-8fc6-8af0028caa27) |

The second posting also says that the team includes people who studied sales or psychology, people who went to a bootcamp and people who switched industries.

Set that beside this lesson. The invented candidates would read the same board differently. Mirela, from support, matches the daily work of the second posting, and its on-call rotation is the gap she would raise. Zofia and Bram would look at the third first, since it leads with data, users and presenting. Tamsin could bring her Python service to the first. One employer has three jobs in the same family, and each asks for different evidence. The postings do not say how candidates are scored or how flexible each line is. That is a question for the recruiter. For roles open now, start at [Palantir’s careers page](https://www.palantir.com/careers/) or any other employer’s.

### Project task

Build an evidence bank and take the first step on your real gap. Allow 90 to 120 minutes. You need Python. A friend helps with step 3. Keep the bank private.

1. **Build the basic version.** Create `evidence.csv` with the columns need, kind, evidence, finished and shareable. Write `yes` or `no` in the last two. Add at least ten true items from your work, study or volunteering. If you are stuck, look up your current job in [O*NET OnLine](https://www.onetonline.org/) and use its task list to jog your memory. Keep an item only if you did it, or if it is a project you have planned and marked `no` under finished. Then save the needs of three current postings in `posting-1.txt`, `posting-2.txt` and `posting-3.txt`, one need on each line. Use the same short name for the same need in every file, such as `customer discovery`. Keep the full text and the date in a separate file.
   **Check.** Every finished item answers "what exactly did you do?" in one sentence. No item names a customer. Each file opens in a text editor with one item on each line.
2. **Extend it.** Adapt the program from exercise 3 to read these files. [ENG-02](../ENG-02/README.md) shows how to read a CSV file. Print a table for each posting, and list the needs that are gaps in two or more of them. A planned project is still a gap. Make the program stop with the row number if a kind is misspelled or the evidence is empty. Two things change when the data comes from a file.
   - Every cell is text, and Python treats the text `no` as true. Compare it with `"yes"` or `"no"`.
   - Two items may serve one need. Keep the strongest result, in this order: direct, adjacent, reword before use, planned, gap.

   **Check.** Zofia’s bank and postings, typed into files, give the same results as exercise 3. Add a second, unfinished `sql pipelines` row at the bottom, and that need still says direct. Misspell one kind, then empty one evidence cell: each time the program stops and names the row. With your own files, you can say which gap appears most often.
3. **Harden it.** Spend the last 45 minutes on that gap. If it is production ownership, start here. Make a new folder named `site` that holds one small `index.html` and nothing private, because the server shows every file in the folder. Run `python3 -m http.server 8000 --bind 127.0.0.1 --directory site`. The address `127.0.0.1` means this computer only. In a second terminal, run a script that requests `http://127.0.0.1:8000` every five seconds and adds a line to a log with the time and "up" or "down". In Python, `urllib.request.urlopen(address, timeout=3)` makes the request. It raises `OSError` when nothing answers, so catch that and write "down". Stop the server on purpose with Ctrl+C. Read from the log when it went down, start it again and write a recovery note. For any other gap, make one small thing that another person can inspect, such as a one-page interview summary that the person you interviewed has corrected.
   **Check.** The log shows the change to "down" and back to "up". A friend restores the page using only your note. Alone, wait a day and follow the note word for word. You add one line to the bank, dated and labeled as a personal project.

A finished portfolio project is stronger evidence than a small one. [CAP-01](../CAP-01/README.md) gives you an importer you can demonstrate and defend.

### Keep learning

- [Palantir’s careers page](https://www.palantir.com/careers/). Follow it to the open roles, compare three titles from one employer and practice sorting their needs. [OpenAI’s careers page](https://openai.com/careers/) works too. Suits a Basic reader.
- [How to write a CV](https://nationalcareers.service.gov.uk/careers-advice/cv-sections) from the UK National Careers Service. Read the parts on tracking software and on work history. Suits a Basic reader.
- [O*NET OnLine](https://www.onetonline.org/) from the U.S. Department of Labor. Task and skill lists for hundreds of occupations, useful for remembering what you did. Suits a Basic reader.
- [Forward Deployed Engineers: What Our Job Data Shows](https://github.com/alexeygrigorev/ai-engineering-field-guide/blob/bb0c198c99ca88a8a2343cecfd78135e5b7542a1/role/06-fde.md) in the AI Engineering Field Guide. The counts behind the chart, with skills and tools. Suits an Intermediate reader.
- [Being On-Call](https://sre.google/sre-book/being-on-call/), chapter 11 of Google’s Site Reliability Engineering book, free online. Read it if production ownership is your gap. Suits an Intermediate or Advanced reader.

## Sources

All opened on 25 December 2026. Individual job pages disappear when a role closes, so the postings below link to copies that were already in the Internet Archive or in a public dataset.

- [AI Engineering Field Guide analysis](https://github.com/alexeygrigorev/ai-engineering-field-guide/blob/bb0c198c99ca88a8a2343cecfd78135e5b7542a1/role/06-fde.md) counts customer work in 251 of 277 sampled postings and evaluation, testing or monitoring in 183. The sample covers AI job listings only.
- [Archived Anthropic description](https://github.com/alexeygrigorev/ai-engineering-field-guide/blob/bb0c198c99ca88a8a2343cecfd78135e5b7542a1/job-market/data_raw/2026-02-04/7861411_Anthropic_Forward_Deployed_Engineer_Applied_AI.yaml) and [archived Red Hat description](https://github.com/alexeygrigorev/ai-engineering-field-guide/blob/bb0c198c99ca88a8a2343cecfd78135e5b7542a1/job-market/data_raw/2026-02-04/8291315_Red_Hat_Forward_Deployed_Engineer_AI_Inference_vLLM_and.yaml) support the first two rows of the postings table.
- [Archived OpenAI posting, 5 November 2026](https://web.archive.org/web/20261105063138/https://jobs.ashbyhq.com/openai/533c0fc9-b773-476d-9f96-a0528efbab0e) supports the third. The live page had the same text on 25 December 2026.
- Archived Palantir postings for a [Forward Deployed Software Engineer](https://web.archive.org/web/20261211204322/https://jobs.lever.co/palantir/dab396d4-2f14-4796-aac0-0d82883dccf0), a [Forward Deployed Enablement Engineer](https://web.archive.org/web/20261012174629/https://jobs.lever.co/palantir/4cba9c95-d16f-440d-83e7-2352480f689f) and a [Deployment Strategist](https://web.archive.org/web/20260714101455/https://jobs.lever.co/palantir/79c3f906-622b-4261-8fc6-8af0028caa27) support A real case.
- [Palantir careers](https://www.palantir.com/careers/) and [OpenAI careers](https://openai.com/careers/) lead to the roles each company has open now.
- [National Careers Service, How to write a CV](https://nationalcareers.service.gov.uk/careers-advice/cv-sections) describes applicant tracking software, and warns that such systems may reject a CV written with AI and that AI can add incorrect information.

---

[← Customer presentation and pushback](../IVW-08/README.md) · [Interview practice](../../topics/IVW.md) · [Choose another topic →](../../README.md#learn-by-topic)
