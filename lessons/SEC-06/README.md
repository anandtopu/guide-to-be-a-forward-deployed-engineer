# SEC-06 · Threat modeling a customer deployment

[Home](../../README.md) / [Security and governance](../../topics/SEC.md) / Lesson 6 of 8

**45 minutes** · Intermediate · Field exercise · Python 3.10+ for the example · Builds on [SEC-03](../SEC-03/README.md), [SEC-04](../SEC-04/README.md)

**Goal.** Map a customer deployment, rank the threats at each trust boundary and record who owns every risk that remains.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Earlier lessons built single defenses: a permission check, a narrow login, a rotated secret. This lesson decides which defenses a deployment needs and what the customer agrees to live without. You can do the core of the lesson on paper. Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Say who may do what to which item, and test a refusal. [SEC-03](../SEC-03/README.md#key-idea) teaches this.
- Explain why each program gets its own login with only the permissions it uses. [SEC-04](../SEC-04/README.md#key-idea) teaches this.
- Multiply small whole numbers and read a table.
- Optional. Read a short Python program with dictionaries and tuples if you want to run the check. Chapter 5 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html) covers both.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Threat.** Something harmful that could happen to a system, written as an event. New in this lesson.
- **Threat modeling.** Working out what could go wrong with a system, and what to do about it, before it does. New in this lesson.
- **Trust boundary.** A point where control over information changes hands, or where a new group of people can see it. Taught in [SEC-01](../SEC-01/README.md).
- **Data flow diagram.** A drawing of the parts of a system, with an arrow for each piece of data that moves between them. New in this lesson.
- **STRIDE.** Six prompts for finding threats, named after their first letters. New in this lesson.
- **Risk register.** The list of threats with a score, a response and an owner for each. New in this lesson.
- **Accepted risk.** A threat the customer has chosen to live with for now, with an owner, a reason and a review date. New in this lesson.
- **Service identity.** An account that belongs to a program instead of a person, with its own permissions. Taught in [SEC-02](../SEC-02/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. Two agents have the same role at two different customers. What must a service check besides the role?</summary>

Which customer the agent belongs to, and whether the requested item belongs to that same customer. A role alone lets one customer read another’s records. If this felt new, reread the [key idea in SEC-03](../SEC-03/README.md#key-idea).

</details>

<details>
<summary>2. A program only sets a temperature, but its login can also delete history. Which rule does that break?</summary>

Least privilege, which means giving an identity only the permissions its job needs. If the login leaked, someone could erase the history as well. If you missed this, reread the [key idea in SEC-04](../SEC-04/README.md#key-idea).

</details>

**Pick your path.** New to threat modeling: read in order. Have joined a threat modeling session before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

**Threat modeling** means asking what could go wrong with a system before it does. Four questions carry it. What are we working on? What can go wrong? What will we do about it? Did we do a good job?

You already do this when a friend looks after your home. You worry about the stove and the open window. You leave a note about one and lock the other. You decide to live with the loose garden gate.

Software adds one habit. Look hardest at each **trust boundary**, the point where control passes from one party to another. Wrong assumptions hide there, because each side thinks the other is checking.

Each question produces something you can hold in your hand.

| Question | In the house story | What you produce at work |
| --- | --- | --- |
| What are we working on? | The rooms, the doors, who has a key | A drawing with numbered arrows |
| What can go wrong? | The stove stays on. Rain comes in | A list of threats, each written as an event |
| What will we do about it? | A note, a lock, a decision about the gate | A response and an owner for each threat |
| Did we do a good job? | You call your friend on day two | Evidence that each fix works, and a date to look again |

There are four honest responses to a threat.

| Response | Meaning | House example |
| --- | --- | --- |
| Fix | Make it less likely or less harmful | Lock the window |
| Remove | Stop doing the risky thing | Turn the gas off while you are away |
| Transfer | Have another party carry part of the loss, such as an insurer or a supplier | Home insurance |
| Accept | Live with it for now, knowingly | The loose garden gate |

Accepting is a real decision and often the right one. A risk that nobody mentioned has also been accepted, but by accident, and by whoever suffers from it later.

**Why a customer cares.** The customer keeps running the system after you leave. They know which failure would hurt most, and you know where the software is weak. Neither of you can rank the risks alone. An hour together with a drawing on the table settles what is fixed before launch and what the customer signs for.

## Scenario

Orla Dairy ages 12,000 wheels of cheese in a cellar. Your app sets the temperature through a controller on the dairy’s network. Staff share one tablet with one login. Your company sends updates to the site and receives a **support bundle**, a file of logs and settings, when something breaks.

The pilot starts in two weeks. The dairy’s production director asks, "What are we agreeing to live with?" You have an hour with her and the plant engineer. All names and scores are fictional.

A **controller** is a small dedicated computer that runs the cooling equipment. If your app stops, the controller keeps running.

The three people in the room bring different knowledge. The production director is responsible for the stock and carries the loss if it spoils. The plant engineer knows what happens to the cheese on a warm night. You know what your app can and cannot do. You succeed when the director can say, in her own words, which risks will be fixed before the pilot and which ones she is accepting.

### How it works

#### Step 1. Draw what you are working on

```mermaid
flowchart LR
    T[Shared tablet] -->|1 Temperature change| A[Climate app on site]
    A -->|2 Command| C[Cellar controller]
    V[Vendor releases] -->|3 Update| A
    A -->|4 Support bundle| S[Vendor support]
```

This is a **data flow diagram**. Each numbered arrow is data crossing a boundary. The shared tablet sends temperature changes to the climate app. The app sends commands to the cellar controller. Your company’s releases reach the app as updates. The app’s support bundles go to your support team.

Ask one question at every arrow: who controls each end?

| Arrow | Sender’s side | Receiver’s side | Why it is a boundary |
| --- | --- | --- | --- |
| 1 | Anyone standing at the tablet | Your app | A person’s touch becomes a command |
| 2 | Your app | The dairy’s equipment | Software changes something physical |
| 3 | Your company | The dairy’s network | Outside code enters the site |
| 4 | The dairy’s site | Your company | The dairy’s information leaves the site |

#### Step 2. Ask what can go wrong at each arrow

An empty page is hard to fill, so use prompts. **STRIDE** gives six.

| Prompt | Plain question |
| --- | --- |
| Spoofing | Can someone pretend to be another person or system? |
| Tampering | Can someone change data or code without permission? |
| Repudiation | Could someone deny an action, with no way to check? |
| Information disclosure | Can someone read what they should not? |
| Denial of service | Can someone stop it from working? |
| Elevation of privilege | Can someone do more than their role allows? |

Walk each arrow with all six. Many combinations produce nothing, and that is fine. The prompts are there to make you look.

#### Step 3. Write each threat as an event

"An altered update gets installed on site" can be tested. "Security of updates" cannot. A good event says what happens to which part of the system. If you cannot imagine a test for it, rewrite it.

#### Step 4. Rank, then decide

Give each threat a **likelihood** and an **impact** from 1 to 3 and multiply them. Then choose a response, an owner and, for anything accepted, a review date.

```mermaid
flowchart TD
    A[Threat written as an event] --> B[Score likelihood and impact]
    B --> C{Can we fix it before launch?}
    C -->|Yes| D[Fix with an owner and a test]
    C -->|No| E{Is the impact 3?}
    E -->|Yes| F[Customer who bears the loss decides]
    E -->|No| G[Named owner decides]
    F --> H[Record reason and review date]
    G --> H
```

The diagram starts with a threat written as an event. It is scored. If it can be fixed before launch, it gets an owner and a test. If it cannot, look at the impact. An impact of 3 goes to the person at the customer who bears the loss. Anything smaller goes to a named owner. In both cases, a decision to accept is written down with a reason and a review date.

#### Step 5. Check your own work

Three questions catch most gaps. Does every arrow have at least one threat? Does every fix have a test that someone has run? Does every accepted risk have an owner, a reason and a date? The program in the worked example checks part of this for you.

## Worked example

**1. Walk each arrow.** The hour with the director and the engineer produced these five events.

| Threat | Arrow | Prompt |
| --- | --- | --- |
| Anyone at the shared tablet changes the temperature | 1 | Spoofing |
| A support bundle carries the controller password | 4 | Information disclosure |
| The app’s controller login can also delete alarm history | 2 | Elevation of privilege |
| An altered update gets installed on site | 3 | Tampering |
| A flood of requests freezes the status page | 1 | Denial of service |

**2. Score likelihood and impact from 1 to 3, then multiply.** The plant engineer supplies the impact, because she knows what a warm night does to the cheese. These numbers are guesses. Use the result as a rough aid for choosing what to discuss first. A 4 is not proven worse than a 3.

Before you read the table, guess which threat ends up on top.

| Threat | Arrow | Likelihood × impact | Response |
| --- | --- | --- | --- |
| Anyone at the shared tablet changes the temperature | 1 | 3 × 3 = 9 | Fix with personal sign-in and named roles |
| A support bundle carries the controller password | 4 | 2 × 3 = 6 | Fix by leaving that file out |
| The app’s controller login can also delete alarm history | 2 | 2 × 2 = 4 | Fix with a narrower login |
| An altered update gets installed on site | 3 | 1 × 3 = 3 | Accept during the pilot |
| A flood of requests freezes the status page | 1 | 2 × 1 = 2 | Accept, since the controller keeps running |

**3. Check the low scores for high impact.** The altered update ranks fourth, yet it could spoil the whole cellar. No score can approve that. **Accepting** a risk means choosing to live with it for now. At Orla it needs a named owner, a reason and a review date within 90 days. For an impact of 3, the owner must be someone who bears the loss.

**4. Find the bad sign-off.** Your own engineer had accepted the update risk with no review date. He would lose nothing if the cheese spoiled. The production director takes it over until 15 April, when signed updates are due. A signed update carries proof of who produced it, which [SEC-07](../SEC-07/README.md) explains. Until then the plant engineer installs each update by hand, watches the temperature and keeps the old version ready. That limits the damage but would not detect an altered update.

**5. Run the check.** The program sorts the list and flags empty arrows, wrong owners and missing review dates. A person still judges the reason. The date in the program is 2 March 2026, so a review date must fall after that day and no later than 31 May, which is 90 days on. The director’s date of 15 April fits.

Follow the function `problems` by hand before you run it. It first looks for arrows with no threats. Arrows 1 to 4 all have one, so nothing is added. Then it skips every threat whose response is a fix. Two accepted risks remain. The status page flood has an impact of 1 and a date of 15 May, so it passes. The altered update has an impact of 3, an engineer from your own company as owner, and no date. That gives two problems. Once the director signs with a date, the list is empty.

The last line of the program adds an arrow 5 that nobody has reviewed, and the check reports it at once.

### The new Python in this example

[ENG-02](../ENG-02/README.md) explains functions, tuples, dictionaries and `assert`. These are the additions.

| Code | What it means |
| --- | --- |
| `date(2026, 3, 2)` | 2 March 2026. Later dates count as larger |
| `TODAY + timedelta(days=90)` | The date 90 days later |
| `{row[0] for row in register.values()}` | A **set**, a collection that holds each value once. This one holds the first value of every row, which is the arrow |
| `arrows - seen` | The items of the first set that are not in the second |
| `f"arrow {a} has no threats"` | An **f-string**. Python replaces the part in braces with its value |
| `for name, (_, _, impact, ...) in register.items():` | Take each key with its row, and name the values in the row. The underscore marks one the loop does not use |
| `not TODAY < review <= ...` | True when the review date is not after today, or is past the limit |
| `continue` | Skip the rest of the loop for this threat and go to the next one |
| `sorted(..., key=lambda r: -r[1][1] * r[1][2])` | `lambda` writes a small function in place. `r` is a pair of name and row, so this multiplies likelihood by impact. The minus sign puts the highest score first |
| `register \| {...}` | A copy of the dictionary with the listed entries added or replaced |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SEC-06`.

<!-- run-example -->
```python
from datetime import date, timedelta

TODAY = date(2026, 3, 2)
CUSTOMER = {"production director", "plant engineer"}
# threat: arrow, likelihood, impact, response, owner, review date
register = {
    "shared tablet": (1, 3, 3, "fix", "plant engineer", None),
    "password in bundle": (4, 2, 3, "fix", "vendor support", None),
    "wide controller login": (2, 2, 2, "fix", "vendor engineer", None),
    "altered update": (3, 1, 3, "accept", "vendor engineer", None),
    "status page flood": (1, 2, 1, "accept", "plant engineer", date(2026, 5, 15)),
}

def problems(register, arrows):
    seen = {row[0] for row in register.values()}
    found = [f"arrow {a} has no threats" for a in sorted(arrows - seen)]
    for name, (_, _, impact, response, owner, review) in register.items():
        if response != "accept":
            continue
        if impact == 3 and owner not in CUSTOMER:
            found.append(f"{name}: customer must accept")
        if review is None or not TODAY < review <= TODAY + timedelta(days=90):
            found.append(f"{name}: needs review date")
    return found

for name, row in sorted(register.items(), key=lambda r: -r[1][1] * r[1][2]):
    print(row[1] * row[2], name, "->", row[3])
print(problems(register, {1, 2, 3, 4}))

signed = register | {"altered update":
                     (3, 1, 3, "accept", "production director", date(2026, 4, 15))}
assert problems(signed, {1, 2, 3, 4}) == []
assert problems(signed, {1, 2, 3, 4, 5}) == ["arrow 5 has no threats"]
```

```text
9 shared tablet -> fix
6 password in bundle -> fix
4 wide controller login -> fix
3 altered update -> accept
2 status page flood -> accept
['altered update: customer must accept', 'altered update: needs review date']
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Writing a topic instead of an event, such as "network security" | Nobody can test it, score it or finish it | Write what happens to which part |
| Treating the score as a decision | A rare disaster with a score of 3 is waved through | Look at every impact of 3 by itself, whatever the total |
| Letting the vendor accept a risk for the customer | The person who signed loses nothing when it happens | The owner is someone who bears the loss |
| Filing the model after the workshop | A new connection opens a boundary nobody examined | Reopen the model whenever an arrow is added or a reason stops being true |
| Marking a threat as fixed when the code is written | The fix may not work, or may be switched off on site | Close it with a test run on the customer’s system |

## Field case

### A box office shortcut opens to the public

The Quayside Theatre sells 600 seats a night. Choosing a seat holds it for 10 minutes. In May the team noted that one login could hold any number of seats. Only four box office staff could reach that screen, so they scored it 1 × 3 = 3. The theatre manager accepted it until a review in November.

In August the team connects a resale partner, and the same hold request can now arrive from the internet. The register still says 3.

At one seat per second, a script holds 600 seats in 600 seconds, which is exactly 10 minutes. As the first hold expires, it takes that seat again. The house looks sold out with no tickets sold. The team raises the likelihood to 3, so the score is 9.

The May decision rested on four trusted staff, and that reason is gone. Write the reason beside every accepted risk, so a design change can cancel it before the review date does.

The team limits each buyer with a confirmed account to 4 seats on hold. Filling the house now takes 600 / 4 = 150 accounts, which is harder to arrange and easier to notice.

**Then the partner objects.** School groups need 40 seats at once. A developer suggests raising the limit to 40 for everyone. What do you advise?

<details>
<summary>Compare the two designs</summary>

With 40 for everyone, 600 / 40 = 15 accounts could block the house.

Give the partner its own service identity, with up to 40 seats per hold and 60 seats on hold in total. If the partner’s credential leaks, it can block 60 seats at most and 540 stay on sale. Ordinary buyers keep the limit of 4. The theatre manager decides whether 60 is acceptable and signs the entry. To test, ask for a 61st seat as the partner and a 5th as a buyer. Both should be refused.

</details>

## Practice

### 1. Basic · Who raised the temperature at 03:00?

At Orla the temperature was raised at 03:00. The log says "operator." Four people worked that night and each says it was someone else. Which STRIDE prompt covers this, and which planned fix helps?

<details>
<summary>Check your reasoning</summary>

Repudiation. The shared login cannot tell people apart. Personal sign-in gives each change a name. Check that the log records it.

</details>

### 2. Intermediate · Add an arrow the dairy forgot

The app also emails a daily temperature report to an insurer. Staff type the address on the shared tablet.

1. Add arrow 5 to the diagram. Write two threats as events, each with a different prompt.
2. At the end of a scratch copy, print `problems(signed, {1, 2, 3, 4, 5})`. Then add one of your threats with a line such as `signed["your threat"] = (5, ...)` and print it again.
3. If you chose to accept the risk, write the reason in one sentence.

<details>
<summary>Check your work</summary>

Before you add a threat, the result is `['arrow 5 has no threats']`.

Two good events are "Someone changes the address, and reports go to a stranger" (information disclosure) and "Someone edits a report to hide a warm night" (tampering). `signed["report to stranger"] = (5, 2, 2, "fix", "plant engineer", None)` gives an empty list. The fix could be an address that only the production director can change.

An empty list means the entries are complete. It does not mean you found every threat.

</details>

### 3. Advanced · Reopen the register when the design changes

Allow 45 to 60 minutes. Use only the Python standard library. The pilot went well. It is 8 June 2026, and your company wants to change three things at once. Updates will arrive from an automated release system and carry a signature. Support bundles will be sent by the app itself. Your support team will get remote access.

The register was written for the old design. Some of its reasons are no longer true, and nobody has noticed. Write the check that notices.

Copy this starter code into a new file.

```python
from datetime import date

TODAY = date(2026, 6, 8)

# arrow: (from, to, who can send on it, how it is authenticated)
PILOT = {
    1: ("tablet", "climate app", "cellar staff", "personal sign-in"),
    2: ("climate app", "controller", "climate app", "narrow service login"),
    3: ("vendor releases", "climate app", "plant engineer", "by hand"),
    4: ("climate app", "vendor support", "plant engineer", "by hand"),
}
JUNE = {
    1: ("tablet", "climate app", "cellar staff", "personal sign-in"),
    2: ("climate app", "controller", "climate app", "narrow service login"),
    3: ("vendor releases", "climate app", "vendor pipeline", "signed update"),
    4: ("climate app", "vendor support", "climate app", "service login"),
    5: ("vendor support", "climate app", "vendor support staff", "shared password"),
}

# id: arrow, likelihood, impact, response, owner, review date, reason, evidence
REGISTER = {
    "T1 tablet shared": (1, 1, 3, "fixed", "plant engineer", None,
                         "personal sign-in", "test 12 March"),
    "T2 app login too wide": (2, 1, 2, "fixed", "vendor engineer", None,
                              "narrow login", None),
    "T3 altered update": (3, 1, 3, "accepted", "production director", date(2026, 7, 1),
                          "engineer installs by hand and keeps the old version", None),
    "T4 password in bundle": (4, 1, 3, "accepted", "plant engineer", date(2026, 7, 1),
                              "engineer reads each bundle before sending", None),
    "T5 status page flood": (1, 2, 1, "accepted", "plant engineer", date(2026, 5, 15),
                             "controller keeps running", None),
}
```

Each design lists its arrows. Each arrow says who can send on it and how the sender is recognized. Each register entry now has an identifier such as T3, a reason and, for a fix, the evidence that it works.

**Build this.**

1. `changed_arrows(old, new)` returns each arrow that was added, removed or altered, and says which part changed.
2. `review(register, old, new)` lists every reason to look again: an arrow with no threats, an entry whose arrow changed, an accepted risk with a missing or passed review date, an accepted impact of 3 without a customer owner, and a fix with no evidence.
3. Run it on the two designs. Before you do, predict which of the five entries it will name.
4. Update the register as if the workshop had taken place. Add at least two threats for remote access, each from a different STRIDE prompt. Leave them open if no fix exists yet.
5. Print whether remote access may be switched on. Allow it only when the review list is empty and no entry is open.

Hand in the program, its output and a short message to the production director.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the starter code.

It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `old.keys() \| new.keys()` | Every key that is in at least one of the two dictionaries, each listed once |
| `elif` | Short for "else, if". It is tested only when the conditions above it were false |
| `zip(names, old[arrow], new[arrow])` | Walk three groups side by side: the name of a part, its old value and its new value |
| `[name for name, before, after in ... if before != after]` | The names of the parts whose value changed |
| `" and ".join(parts)` | Join a list of texts into one, with `and` between them |
| `sorted(todo)` | Tuples sort by their first value, here the arrow, and then by the next |
| `not left and not open_items` | True when both lists are empty |

```python
CUSTOMER = {"production director", "plant engineer"}


def changed_arrows(old, new):
    """Return {arrow: what changed} for arrows that were added, removed or altered."""
    changes = {}
    for arrow in sorted(old.keys() | new.keys()):
        if arrow not in old:
            changes[arrow] = "added"
        elif arrow not in new:
            changes[arrow] = "removed"
        elif old[arrow] != new[arrow]:
            parts = [name for name, before, after in
                     zip(("from", "to", "sender", "sign-in"), old[arrow], new[arrow])
                     if before != after]
            changes[arrow] = "changed " + " and ".join(parts)
    return changes


def review(register, old, new):
    """List every reason the team must look again. Order: arrow, then entry name."""
    changes = changed_arrows(old, new)
    covered = {row[0] for row in register.values()}
    todo = [(a, "no threats listed") for a in sorted(new.keys() - covered)]
    for name, row in register.items():
        arrow, _, impact, response, owner, due, reason, evidence = row
        if arrow in changes:
            todo.append((arrow, f"{name}: arrow {changes[arrow]}, was '{reason}'"))
        if response == "accepted" and (due is None or due <= TODAY):
            todo.append((arrow, f"{name}: review date missing or passed"))
        if response == "accepted" and impact == 3 and owner not in CUSTOMER:
            todo.append((arrow, f"{name}: customer must accept"))
        if response == "fixed" and not evidence:
            todo.append((arrow, f"{name}: marked fixed without evidence"))
    return sorted(todo)


assert changed_arrows(PILOT, PILOT) == {}
print(changed_arrows(PILOT, JUNE))
for arrow, reason in review(REGISTER, PILOT, JUNE):
    print(arrow, reason)

updated = REGISTER | {
    "T2 app login too wide": (2, 1, 2, "fixed", "vendor engineer", None,
                              "narrow login", "refusal test 8 June"),
    "T3 altered update": (3, 1, 3, "fixed", "vendor engineer", None,
                          "app refuses an update whose signature fails", "refusal test 8 June"),
    "T4 password in bundle": (4, 1, 3, "fixed", "vendor engineer", None,
                              "bundle built from an approved list of files", "refusal test 8 June"),
    "T5 status page flood": (1, 2, 1, "accepted", "plant engineer", date(2026, 9, 1),
                             "controller keeps running", None),
    "T6 support password shared or stolen": (5, 3, 3, "open", "vendor engineer", None,
                                             "one password for all support staff", None),
    "T7 support change nobody can trace": (5, 2, 3, "open", "vendor engineer", None,
                                           "actions are logged as support", None),
}
left = review(updated, JUNE, JUNE)
open_items = [name for name, row in updated.items() if row[3] == "open"]
print("after the workshop:", left)
print("switch on remote access:", not left and not open_items, open_items)
```

```text
{3: 'changed sender and sign-in', 4: 'changed sender and sign-in', 5: 'added'}
1 T5 status page flood: review date missing or passed
2 T2 app login too wide: marked fixed without evidence
3 T3 altered update: arrow changed sender and sign-in, was 'engineer installs by hand and keeps the old version'
4 T4 password in bundle: arrow changed sender and sign-in, was 'engineer reads each bundle before sending'
5 no threats listed
after the workshop: []
switch on remote access: False ['T6 support password shared or stolen', 'T7 support change nobody can trace']
```

A correct result has these features.

- **Four of the five entries are named, each for its own reason.** T1 is left alone, because its arrow did not change and it has a test. T2 claims a fix without evidence. T5 passed its review date on 15 May.
- **T3 and T4 lost their reasons.** The altered update was accepted because an engineer installs each update by hand. She is no longer in the path. The password in the bundle was accepted because the engineer reads each bundle. Now nobody does. Neither review date had arrived, so a calendar alone would have missed both.
- **Arrow 5 has no threats.** That is the most urgent line, because nobody has thought about it.
- **An empty review list is not permission to launch.** After the workshop every entry is complete, and two threats are still open. The last line refuses.

Your two threats may differ. Good fixes for remote access come from earlier lessons: a personal sign-in for each support person ([SEC-02](../SEC-02/README.md)), a role that can read and cannot change the temperature ([SEC-03](../SEC-03/README.md)), and access that the dairy switches on for one case and that ends by itself. A shared password for a whole support team repeats the shared tablet from the first workshop.

A reviewer would check that your message names a decision. For example: "Remote access stays off for now, because our whole support team would share one password and nobody could tell who did what. We will bring you personal sign-in and a read-only role by 22 June, with a test you can watch. Updates and support bundles are ready to switch, and today’s refusal tests are attached."

</details>

## Quiz

1. An altered update could spoil the customer’s whole stock. It scores 1 × 3 = 3 and ranks fourth of five threats. Who should accept that risk for the pilot?
   - A. The customer’s production director, who bears the loss
   - B. The vendor engineer, who knows the update process best
   - C. Nobody, because a score of 3 is too low to need an owner

2. A risk was accepted because only four staff could reach a screen. The review is due in November. In August the internet can reach it. When should the team look again?
   - A. In November, because the customer agreed to that date
   - B. After the first attack, when the likelihood can be measured
   - C. In August, because the reason for accepting it is gone

3. Your list has threats for arrows 1, 2 and 4. Arrow 3 has none. What does that tell you?
   - A. Arrow 3 is safe and can be left out of the diagram
   - B. Arrow 3 has not been reviewed, so its risk is unknown
   - C. Arrow 3 has threats, but all of them have a low impact

<details>
<summary>Answers and explanations</summary>

1. **A** — The impact is high even though the score is low. Whoever bears the loss should decide.
2. **C** — A change that breaks the reason cancels the decision.
3. **B** — An empty entry says nothing about safety.

</details>

## Interview

**Five minutes.** Model the threats to a product that runs in a customer’s network and sends you logs. Halfway through, the interviewer adds remote access for your support team. Score one point for each.

- Draw the data flows and mark who controls each side.
- State threats as events and rank them with a reason.
- Update the drawing and the list when remote access appears.
- Name a customer owner and a review date for one accepted risk.

## Handoff

Give the production director one page with the diagram, five ranked threats and two accepted risks. She owns the update risk until 15 April. The three fixes must work before the pilot starts, and the plant engineer checks them. The model covers the four arrows drawn today, so any new connection reopens it.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**When it happens.** The OWASP cheat sheet says threat modeling is ideally done early, during design, and that the model should be maintained and refined alongside the system. One practical habit is to ask a short question in every design review: does this change add an arrow, or change who is at either end of one?

```mermaid
sequenceDiagram
    participant E as Engineer
    participant M as Threat model
    participant T as Test suite
    participant C as Customer owner
    E->>M: Propose a new connection
    M-->>E: Reasons that no longer hold
    E->>T: Add a refusal test for each fix
    T-->>E: Results from the customer site
    E->>C: Remaining risks with evidence
    C->>M: Signed decision and review date
```

The diagram shows a design change passing through the model. An engineer proposes a new connection. The model answers with the reasons that no longer hold. The engineer adds a refusal test for each fix and gets results from the customer’s site. The remaining risks go to the customer’s owner with that evidence. The owner’s decision and a new review date go back into the model.

**Tools teams use.** Paper and a whiteboard are enough for a first session. A tool helps when the model has to be kept.

| Tool | What it is | Good for | Watch for |
| --- | --- | --- | --- |
| [OWASP Threat Dragon](https://owasp.org/www-project-threat-dragon/) | A free diagram editor that records threats with the drawing | A first digital model that the customer can open too | The diagram still needs an owner |
| [OWASP pytm](https://github.com/OWASP/pytm) | A Python library. You describe the system in code and it generates a diagram and a list of relevant threats | Teams that review changes as code | Its instructions list Linux and macOS as requirements |
| [Microsoft’s threat modeling tools](https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool) | Two tools. The Threat Modeling Tool is a Windows desktop program with templates and STRIDE analysis. SecureDesignStudio is an open-source workspace that runs in a browser | Teams that already use Microsoft’s templates, or want a browser tool on any system | Read the page’s support notes before choosing |

A tool that lists candidate threats gives you prompts. It cannot tell you what a warm night costs.

**Other ways in.** STRIDE suits a technical design. For a determined attacker with one valuable goal, some teams draw an **attack tree**, with the goal at the top and the ways to reach it below. The OWASP cheat sheet has a short table for choosing a technique.

**Where this lesson’s version breaks.**

- **Three levels are coarse.** They are good for ordering a conversation. A bank or a hospital may require its own scale and its own approval levels. Use theirs.
- **A list of 200 threats helps nobody.** Model a large system one boundary at a time. Start with the arrows that carry the most valuable data or cause physical effects.
- **Attackers combine steps.** Each entry here stands alone. In a real incident a small leak on one arrow supplies the password for another, as the case below shows. Ask of each accepted risk what it would make easier.

> [!WARNING]
> A finished threat model describes the weak points of a live system. Store it with restricted access. Never test a threat on a customer’s system without written permission.

### A real case

Okta sells sign-in services to other companies. Customers with a problem can send its support team a **HAR file**, a recording of the traffic between a browser and a website. Such a recording can contain session tokens, the values that keep a person signed in. This is arrow 4 of the lesson in another company: a support bundle that crosses a boundary with a credential inside.

In November 2023 Okta published [its root cause report](https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/). From 28 September to 17 October 2023 an intruder had access to files in its customer support system. Files belonging to 134 customers were reached. Session tokens found in some of them were used to take over sessions at five customers. The way in was a service account of the support system. Its username and password had been saved in an employee’s personal Google account, and Okta names the compromise of that account or of a personal device as the most likely route.

The report also describes a gap in detection. For 14 days the investigators did not see the downloads. Opening a file from a support case and reaching it through the Files tab produced different log events, and at first they looked only at the first kind.

Take three things from this. A support bundle is a boundary with its own threats, so remove credentials before it leaves the customer. A weakness on one arrow, a leaked service login, opened another arrow entirely. And "we would see it in the log" is a claim to test. Perform the action in every way the product allows and check that each one appears.

### Project task

Model a small system as data, and make the model complain when the design changes. Allow 60 to 90 minutes. You need Python and any text editor. The work prepares you for [CAP-04](../CAP-04/README.md), where you deliver software into a customer’s own environment.

The system is a loans kiosk for a fictional library, Moorhen Street. Members borrow books at the kiosk and renew them from their phones. A loans app keeps the records. A vendor’s support desk receives error reports.

1. **Build the basic version.** In a JSON file, write the parts of the system, the zone each one belongs to (library, vendor or public) and the numbered data flows. Write a program that reads it, prints a Mermaid flowchart and lists the flows that cross from one zone to another.
   **Check.** The program finds at least two crossing flows, and the flowchart renders in a Markdown preview that supports Mermaid.
2. **Extend it with threats.** Add a register file with at least six events. Record for each crossing flow which of the six STRIDE prompts you have considered, including those that produced nothing. Report the prompts nobody has considered yet.
   **Check.** The report is empty when you finish. Remove one considered prompt from the file and the program names the exact flow and prompt.
3. **Harden it.** Compute a digest of the design file, a short value that changes when any character changes ([OPS-02](../OPS-02/README.md) introduces digests). Store it beside the review date, so that any change to the design marks the register as out of date. Then pick your top threat, write a small function that contains its fix and give it an automated refusal test.
   **Check.** Adding a remote support flow makes the program report an out-of-date register and six missing prompts. The refusal test fails when you remove the fix and passes when you put it back.

### Keep learning

- [OWASP Threat Modeling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html). The four questions, STRIDE and the responses to a threat on one page. Suits a Basic or Intermediate reader.
- [Shostack’s Four Question Frame](https://github.com/adamshostack/4QuestionFrame). A short page on the wording of the four questions and why it changed over the years. Suits a Basic reader.
- [Threat Modeling Manifesto](https://www.threatmodelingmanifesto.org/). The values and principles agreed by a group of practitioners. Suits an Intermediate reader.
- [OWASP Threat Dragon](https://owasp.org/www-project-threat-dragon/). Open a sample model in the demo, then redraw Orla Dairy in it. Suits a Basic or Intermediate reader.
- [Kubernetes Threat Model, 2019](https://github.com/kubernetes/sig-security/blob/main/sig-security-external-audit/security-audit-2019/findings/Kubernetes%20Threat%20Model.pdf). A professional model of a large open-source system. Read how it divides the system into trust zones. Suits an Advanced reader.

## Sources

- [OWASP Threat Modeling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html) covers the four questions, data flow diagrams and responses to a threat. It warns that likelihood and impact are both hard to calculate.
- [Microsoft’s STRIDE categories](https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats) define the six prompts used in the worked example.
- [Okta, Unauthorized Access to Okta’s Support Case Management System: Root Cause and Remediation](https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/), 3 November 2023, is the source for the real case.
- [OWASP pytm](https://github.com/OWASP/pytm), [OWASP Threat Dragon](https://owasp.org/www-project-threat-dragon/) and [Microsoft’s tool overview](https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool) state each tool’s purpose and requirements.

The 1 to 3 scale, the 90-day limit and the rule about who accepts high impact are teaching choices.

---

[← Privacy review and auditability](../SEC-05/README.md) · [Security and governance](../../topics/SEC.md) · [Software supply chain evidence →](../SEC-07/README.md)
