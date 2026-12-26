# Forward Deployed Engineer Roadmap

**[Open the learning website →](https://anandtopu.github.io/guide-to-be-a-forward-deployed-engineer/)** · [Practice quizzes](https://anandtopu.github.io/guide-to-be-a-forward-deployed-engineer/#/quizzes) · [My progress](https://anandtopu.github.io/guide-to-be-a-forward-deployed-engineer/#/progress)

A **forward deployed engineer (FDE)** works with customers to understand a problem, build a solution and check whether it helps in real use. Practice those decisions in **128 lessons across 18 topics**.

On the website, press `/` to search by skill, concept or lesson ID. Bookmark a lesson to revisit it and select **Mark complete** when you finish. The guide saves progress and best quiz scores in your browser on this device. No account is required.

**[Start lesson 1](lessons/DSC-01/README.md) · [Pick your level](#pick-your-level) · [Explore topics](#learn-by-topic) · [Follow a 12-week roadmap](PLAN.md#twelve-week-roadmap) · [Prepare for an interview](topics/IVW.md) · [Test yourself](CHECKPOINTS.md)**

## Try a customer problem in two minutes

> “Our last payment outage sat in the support queue for twelve minutes. We have funding now. Can the software alert an engineer automatically?”

The operator can confirm an alert quickly once they see the ticket. Only fictional tickets are approved for testing. **What would you show the customer on Friday?**

- **A.** Send live alerts automatically because the budget was approved.
- **B.** Rehearse an oldest-first queue with fictional tickets and time how long an operator takes to confirm each alert.
- **C.** Wait for access to real tickets before doing any work.

<details>
<summary>Check your answer</summary>

**B** tests the delay the operator described. It keeps a human in charge and uses data the team may handle. Funding alone cannot authorize live alerts. The team can learn something while it waits for the other decisions.

In [Stakeholders and decision rights](lessons/DSC-02/README.md#worked-example), follow the conversation, [write the follow-up](lessons/DSC-02/README.md#practice) and [try three questions](lessons/DSC-02/README.md#quiz).

</details>

## Choose a starting point

| If you want to… | Start with |
| --- | --- |
| Start from zero | [The Basic lessons](PLAN.md#basic-lessons), 21 lessons that need no earlier experience |
| Understand the role without writing code | [Scope a pilot on paper](lessons/DSC-01/README.md) · 45 min |
| Investigate a misleading customer dashboard | [Audit a pickup report on paper or with Python and SQL](PLAN.md#audit-a-pickup-dashboard) · 30 min |
| Build technical skills | [Reproduce a bug with Git](lessons/ENG-01/README.md) · 55 min |
| Follow one customer problem end to end | [Four lessons in about three hours](PLAN.md#start-with-one-case) |
| Plan three months of study | [The 12-week roadmap](PLAN.md#twelve-week-roadmap) with an AI route and an infrastructure route |
| Move from testing, operations, data or sales | [Start from your background](PLAN.md#start-from-your-background) |
| Work with banks, hospitals or government | [Customer environments](topics/ENV.md), then [regulated delivery](topics/REG.md) |
| Find out what you already know | [Take a ten-question checkpoint](CHECKPOINTS.md) · 15 min |
| Get ready for an interview | [Ten practice sessions](PLAN.md#ten-sessions-before-an-interview) or [a 50-minute mock interview](PLAN.md#mock-interview) |
| Build something to show a hiring team | [Pick a project](topics/CAP.md) and follow the [six-week plan](PLAN.md#six-week-project-path) |

## See the whole roadmap

```mermaid
flowchart TD
    A[Understand the customer] --> B[Build with data and integrations]
    B --> C[Design and secure a service]
    C --> D[Deploy and operate it]
    D --> E[Install inside a customer network]
    C --> F[Add models search and agents]
    F --> G[Evaluate before release]
    E --> H[Deliver under real rules]
    G --> H
    H --> I[Show a project and interview]
```

Learn the customer and build path first. Then take the infrastructure branch, the AI branch or both. They meet again when you deliver to a real customer. Each topic guide opens with its own map of lessons, and four [mixed checkpoints](CHECKPOINTS.md) help you decide when to move on.

## Learn by topic

Each topic guide links to the lessons, worked examples, field cases, exercises and quizzes. Pick a question you want to answer. Follow the **Builds on** links in a lesson if you need a refresher.

For a quick **field case**, try [two planners overbooking a loading bay](lessons/APP-03/README.md#field-case), [a refund interrupted between systems](lessons/SYS-02/README.md#field-case) or [a caller interrupting a voice assistant](lessons/SPC-03/README.md#field-case). Each case uses fictional data. Choose a response before opening the solution, then explain which piece of evidence changed your mind.

### 1. Understand the customer and build the first version

| Topic | What will you practice? |
| --- | --- |
| [Discovery and scope](topics/DSC.md) | Where does the customer lose time, and who can approve a trial? |
| [Software engineering](topics/ENG.md) | How do you reproduce, fix and test a bug? |
| [Data and SQL](topics/DAT.md) | How can two customers both have a ticket 42? |
| [Integrations](topics/INT.md) | How do you retry a write when the receipt goes missing? |
| [Customer applications](topics/APP.md) | What should an operator see when two people edit the same ticket? |

### 2. Ship and support a reliable service

| Topic | What will you practice? |
| --- | --- |
| [Systems design](topics/SYS.md) | What happens to the queue if one region stops processing work? |
| [Security and governance](topics/SEC.md) | Where do you check who can read a customer record? |
| [Deployment and operations](topics/OPS.md) | How do you diagnose a failed release and verify recovery? |
| [Customer environments](topics/ENV.md) | What do you change when it works on your laptop and fails on their server? |

### 3. Build and evaluate AI features

| Topic | What will you practice? |
| --- | --- |
| [Models and prompts](topics/AIM.md) | When is a model worth its cost compared with a simple rule? |
| [Search and retrieval](topics/RET.md) | Can the reader verify the answer against a current, permitted source? |
| [Tools and agents](topics/AGT.md) | When should an assistant act, ask for approval or stop? |
| [Evaluation and experiments](topics/EVA.md) | Should you ship a more accurate router that misses an outage? |
| [Specialist systems](topics/SPC.md) | How do hardware, voice, images or unreliable connections change the design? |

### 4. Deliver the project and explain your work

| Topic | What will you practice? |
| --- | --- |
| [Customer delivery](topics/FLD.md) | How do you measure adoption and decide whether to expand? |
| [Regulated delivery](topics/REG.md) | Which notice is due first, and who decides that the clock has started? |
| [Interview practice](topics/IVW.md) | Can you defend a decision when the interviewer changes a constraint? |
| [Portfolio projects](topics/CAP.md) | Can someone else run your demo and reproduce a failure? |

For a compact list of prerequisites and pass criteria, use the [full catalog](CATALOG.md). To match your practice to a job description, [choose a role](PLAN.md#choose-a-role).

## Pick your level

Every lesson is **Basic**, **Intermediate** or **Advanced**. A lesson builds only on lessons at its own level or below, so the Basic lessons form a complete first course.

| Level | Who it is for | Where to begin |
| --- | --- | --- |
| Basic | You are new to customer-facing engineering or to the subject. No lesson assumes more than the Basic lessons before it. | [The Basic lessons in study order](PLAN.md#basic-lessons) |
| Intermediate | You can build a small program and want the failures that real projects meet. | [The Intermediate lessons](PLAN.md#intermediate-lessons) |
| Advanced | You want production depth, specialist areas or senior interview practice. | [The Advanced lessons](PLAN.md#advanced-lessons) |

Each topic guide groups its lessons the same way. Inside a lesson, the practice also climbs from a Basic check to an Advanced task, and **Go deeper** adds field detail, a real case and a project task. Look up any unfamiliar word in the [glossary](GLOSSARY.md).

## How to study a lesson

1. Open **Before you start**. Read the words to know and answer the two ready-check questions. If one stumps you, follow its link first.
2. Read the **key idea** and the customer scenario. Say what you would do first.
3. Follow the **worked example** and its diagrams. Predict the result before expanding the code, then read the common mistakes.
4. Do the **practice exercises** in order: Basic, then Intermediate. Write down your answer before opening each solution. Try the Advanced exercise when you want a stretch.
5. Take the **three-question quiz**. Reveal the explanations, revisit a missed idea and try again.
6. Answer the **interview prompt** aloud. Use its scoring guide to identify one thing to improve.
7. Use **Go deeper** when you want to see how the idea works on a real project, read a public case, build the project task or follow the reading list.

For a timed interview drill, keep the quiz and solutions closed until the timer stops. Lesson times cover steps 1 to 5 without the Advanced exercise. Allow about five extra minutes for each optional **Field case** and extra time for setup, retries and review.

## Offline quiz

You can take every quiz directly in the lesson on GitHub. For instant feedback and a score, save [**quiz.html**](quiz.html) with GitHub’s **Download raw file** button, then open the saved file in a browser. If you already downloaded the repository, open `quiz.html` at its top level.

Choose a topic and a lesson. Open **Review the lesson** for a reminder of the key idea and scenario. Check each answer, read the explanation and retry or continue. All **384 lesson questions** work offline. Best scores stay in your browser when local storage is available. **Read lesson** opens the full example on GitHub.

For 40 more questions that mix several topics, open the [checkpoints](CHECKPOINTS.md). Their answers are on the same page.

## Run the examples

You can read the lessons and use the quizzes without installing anything. For the code exercises, use Python 3.10+ with its built-in SQLite module (SQLite 3.25+). [DAT-09](lessons/DAT-09/README.md) needs SQLite 3.35+, which current Python installers include. The examples use synthetic data. AI exercises use local algorithms or simulated responses. No paid account or API key is required.

<details>
<summary>Set up a folder and run your first example</summary>

1. On GitHub, select **Code → Download ZIP**. Extract the folder and open a terminal inside the folder containing `README.md` and `tools`.
2. Run these commands. On Windows, use `py -3` in place of `python3`.

```sh
python3 --version
python3 tools/example.py DSC-02
```

You should see `['live data', 'operator confirmation']`. The script checks that the example prints the expected missing approvals. Change the ID to run another lesson, for example `DSC-03` or `ENG-01`.

The runner checks 124 lessons with inline examples. It executes trusted code in a temporary directory with your permissions. To change an input, expand the lesson’s Python example, copy the code into a new file and follow its practice instructions. [ENG-01](lessons/ENG-01/README.md) also needs Git 2.28+. [APP-02](lessons/APP-02/README.md) uses a browser, and [OPS-02](lessons/OPS-02/README.md) includes an optional Docker build.

</details>

<details>
<summary>Run the three programs from the two-hour path</summary>

[Scope the pilot](lessons/DSC-01/README.md) on paper first. Then run these commands from the repository root.

```sh
python3 lessons/DAT-01/tickets.py
python3 lessons/INT-03/lab.py
python3 lessons/EVA-01/lab.py
```

Look for three callback rows, one stored ticket after two deliveries and `NO SHIP: missed urgent T09`. The last line is a deliberate decision about a fictional pilot.

</details>

## Sources and contributions

See the [research notes](SOURCES.md) for the public roadmaps, role descriptions and technical references. Each lesson links to its own sources. To add or improve a lesson, follow the [writing and review guide](CONTRIBUTING.md) and [preview the website locally](web/README.md). [GitHub Actions](https://github.com/anandtopu/guide-to-be-a-forward-deployed-engineer/actions/workflows/pages.yml) tests each push to `main` and publishes the guide to GitHub Pages after the checks and build pass.
