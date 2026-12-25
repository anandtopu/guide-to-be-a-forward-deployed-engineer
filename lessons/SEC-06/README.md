# SEC-06 · Threat modeling a customer deployment

[Home](../../README.md) / [Security and governance](../../topics/SEC.md) / Lesson 6 of 8

**35 minutes** · Field exercise · Python 3.10+ for the example · Builds on [SEC-03](../SEC-03/README.md), [SEC-04](../SEC-04/README.md)

**Goal.** Map a customer deployment, rank the threats at each trust boundary and record who owns every risk that remains.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

**Threat modeling** means asking what could go wrong with a system before it does. Four questions carry it. What are we working on? What can go wrong? What will we do about it? Did we do a good job?

You already do this when a friend looks after your home. You worry about the stove and the open window. You leave a note about one and lock the other. You decide to live with the loose garden gate.

Software adds one habit. Look hardest at each **trust boundary**, the point where control passes from one party to another. Wrong assumptions hide there, because each side thinks the other is checking.

## Scenario

Orla Dairy ages 12,000 wheels of cheese in a cellar. Your app sets the temperature through a controller on the dairy’s network. Staff share one tablet with one login. Your company sends updates to the site and receives a **support bundle**, a file of logs and settings, when something breaks.

The pilot starts in two weeks. The dairy’s production director asks, “What are we agreeing to live with?” You have an hour with her and the plant engineer. All names and scores are fictional.

```mermaid
flowchart LR
    T[Shared tablet] -->|1 Temperature change| A[Climate app on site]
    A -->|2 Command| C[Cellar controller]
    V[Vendor releases] -->|3 Update| A
    A -->|4 Support bundle| S[Vendor support]
```

This is a **data flow diagram**. Each numbered arrow is data crossing a boundary.

## Worked example

1. **Walk each arrow with six prompts**, known as **STRIDE** after their first letters.

| Prompt | Plain question |
| --- | --- |
| Spoofing | Can someone pretend to be another person or system? |
| Tampering | Can someone change data or code without permission? |
| Repudiation | Could someone deny an action, with no way to check? |
| Information disclosure | Can someone read what they should not? |
| Denial of service | Can someone stop it from working? |
| Elevation of privilege | Can someone do more than their role allows? |

2. **Write each threat as an event.** “An altered update gets installed on site” can be tested. “Security of updates” cannot.
3. **Score likelihood and impact from 1 to 3, then multiply.** The plant engineer supplies the impact, because she knows what a warm night does to the cheese. These numbers are guesses. Use the result as a rough aid for choosing what to discuss first. A 4 is not proven worse than a 3.

| Threat | Arrow | Likelihood × impact | Response |
| --- | --- | --- | --- |
| Anyone at the shared tablet changes the temperature | 1 | 3 × 3 = 9 | Fix with personal sign-in and named roles |
| A support bundle carries the controller password | 4 | 2 × 3 = 6 | Fix by leaving that file out |
| The app’s controller login can also delete alarm history | 2 | 2 × 2 = 4 | Fix with a narrower login |
| An altered update gets installed on site | 3 | 1 × 3 = 3 | Accept during the pilot |
| A flood of requests freezes the status page | 1 | 2 × 1 = 2 | Accept, since the controller keeps running |

4. **Check the low scores for high impact.** The altered update ranks fourth, yet it could spoil the whole cellar. No score can approve that. **Accepting** a risk means choosing to live with it for now. At Orla it needs a named owner, a reason and a review date within 90 days. For an impact of 3, the owner must be someone who bears the loss.
5. **Find the bad sign-off.** Your own engineer had accepted the update risk with no review date. He would lose nothing if the cheese spoiled. The production director takes it over until 15 April, when signed updates are due. Until then the plant engineer installs each update by hand, watches the temperature and keeps the old version ready. That limits the damage but would not detect an altered update.

The program sorts the list and flags empty arrows, wrong owners and missing review dates. A person still judges the reason.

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

### 1. Quick check

At Orla the temperature was raised at 03:00. The log says “operator.” Four people worked that night and each says it was someone else. Which STRIDE prompt covers this, and which planned fix helps?

<details>
<summary>Check your reasoning</summary>

Repudiation. The shared login cannot tell people apart. Personal sign-in gives each change a name. Check that the log records it.

</details>

### 2. Add an arrow the dairy forgot

The app also emails a daily temperature report to an insurer. Staff type the address on the shared tablet.

1. Add arrow 5 to the diagram. Write two threats as events, each with a different prompt.
2. At the end of a scratch copy, print `problems(signed, {1, 2, 3, 4, 5})`. Then add one of your threats with a line such as `signed["your threat"] = (5, ...)` and print it again.
3. If you chose to accept the risk, write the reason in one sentence.

<details>
<summary>Check your work</summary>

Before you add a threat, the result is `['arrow 5 has no threats']`.

Two good events are “Someone changes the address, and reports go to a stranger” (information disclosure) and “Someone edits a report to hide a warm night” (tampering). `signed["report to stranger"] = (5, 2, 2, "fix", "plant engineer", None)` gives an empty list. The fix could be an address that only the production director can change.

An empty list means the entries are complete. It does not mean you found every threat.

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

## Sources

- [OWASP Threat Modeling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html) covers the four questions, data flow diagrams and responses to a threat. It warns that likelihood and impact are both hard to calculate.
- [Microsoft’s STRIDE categories](https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats) define the six prompts used in the worked example.

The 1 to 3 scale, the 90-day limit and the rule about who accepts high impact are teaching choices.

---

[← Privacy review and auditability](../SEC-05/README.md) · [Security and governance](../../topics/SEC.md) · [Software supply chain evidence →](../SEC-07/README.md)
