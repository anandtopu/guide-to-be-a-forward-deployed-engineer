# REG-06 · AI risk classification and model records

[Home](../../README.md) / [Regulated delivery](../../topics/REG.md) / Lesson 6 of 6

**50 minutes** · Advanced · Field exercise · Python 3.10+ for the example · Builds on [EVA-02](../EVA-02/README.md), [AIM-03](../AIM-03/README.md), [REG-01](../REG-01/README.md)

**Goal.** Classify two uses of one model by their consequences and write a record that says what was tested, who owns it and what triggers a new review.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You can do the core of this lesson on paper. People, companies and test results here are fictional, apart from the real case, the official texts and the links under [Go deeper](#go-deeper).

> [!WARNING]
> This lesson is not legal advice. The customer’s legal or compliance team decides the legal class of each use, which rules apply and from when. Rules were checked on 25 December 2026 and can change.

**You should be able to**

- Explain what an evaluation set is and why its labels need a guide. [EVA-02](../EVA-02/README.md#key-idea) teaches this.
- Say who runs a model and who can change its version. [AIM-03](../AIM-03/README.md#key-idea) teaches this.
- Give a control an owner and a dated record. [REG-01](../REG-01/README.md#key-idea) teaches this.
- Turn "18 of 30" into a percentage. [Percentages explained](https://www.mathsisfun.com/percentage.html) is a short refresher.
- For the optional code and the Advanced exercise, read a short Python function. [ENG-02](../ENG-02/README.md) covers it. This lesson explains any other Python before you need it.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Risk class.** A label for how much harm a wrong output could do in one use. New in this lesson.
- **Model record.** One page on one use of a model: its purpose, tests, limits, owner and review rules. New in this lesson.
- **Intended use.** The job a model was tested and approved for. New in this lesson.
- **Review trigger.** An event that sends a record back for a fresh look, such as a new model version. New in this lesson.
- **High-risk.** The EU AI Act’s legal term for uses that carry extra duties. A house rule may use a similar word with another meaning. New in this lesson.
- **Profiling a person.** Evaluating someone automatically from their personal data. New in this lesson.
- **Evaluation set.** A collection of cases, each with a label, that you use to score a system. Taught in [EVA-02](../EVA-02/README.md).
- **Managed endpoint.** A model that a provider runs for you. Taught in [AIM-03](../AIM-03/README.md).

**Ready check**

<details>
<summary>1. A test set has 90 easy cases and 10 hard ones. The system gets 90 right overall. What should you ask next?</summary>

Which 10 it missed. If they are the 10 hard ones, it fails completely where it matters most. An overall score can hide that. If this felt new, reread the [key idea in EVA-02](../EVA-02/README.md#key-idea).

</details>

<details>
<summary>2. You call a model through a managed endpoint. Can its behavior change without a release from your team?</summary>

Yes. The provider runs it and may replace or retire a version. Record the exact version you tested. [AIM-03](../AIM-03/README.md#key-idea) covers who controls what.

</details>

<details>
<summary>3. A record says "reviewed regularly". Why would an auditor reject it?</summary>

It has no date, no named reviewer and no result. Nobody can check it. Reread [REG-01](../REG-01/README.md#key-idea) if you missed one.

</details>

**Pick your path.** New to AI governance: read in order. Have written a model card or a risk assessment: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Classify the use, because one model can be harmless in one job and dangerous in another. Ask what happens to a person when the output is wrong.

A bathroom scale that reads two kilos heavy is a small annoyance at home. The same scale is a hazard if a nurse uses it to work out a child’s medicine dose. Only the decision that depends on it changed.

Now think about the label you would put on a nurse’s scale. It would say what the scale is for, when it was last checked, how far off it can be, who looks after it and when to check it again. You would also check it again after someone dropped it.

| On the scale’s label | In a model record |
| --- | --- |
| For weighing children before dosing | **Intended use**, and what the model must not be used for |
| Checked on 3 May with test weights | Tests, with results for each group of people |
| Reads up to 100 g heavy below 10 kg | Known limit |
| Ward manager | Owner |
| Check yearly, or after a fall | **Review triggers** |

A **risk class** labels how much harm a wrong output could do in one use. A **model record** is one page on that use. The class decides how much testing the use needs. The record shows that the testing was done and says when it stops counting.

**Why a customer cares.** The customer answers for the decision, whoever built the model. If a rejected applicant or a regulator asks why, "the provider’s model is approved" is no answer. A page that names the use, the test and the owner is.

## Scenario

Solvane Hotels runs 22 hotels in Spain. It pays for one language model and wants two features. The first suggests clearer wording for job adverts, and a manager checks every line. The second ranks applicants. A typical opening draws 240 people and the recruiter opens the top 40.

The IT director, Baltasar, asks you to "get the model approved once so both teams can start." It sounds efficient. It would give a tool that ranks people the same light check as a tool that fixes commas.

You succeed when each use has its own class and its own record, and Baltasar knows which one can start and what the other still lacks.

### How it works

#### Step 1. Write each use as a sentence

Name the model, what it does and what happens next. "The model orders applications, and the recruiter opens the first 40." The last part matters most, because it shows what depends on the output.

#### Step 2. Give each use a class

```mermaid
flowchart TD
    A[One use of the model] --> B{Helps decide access or safety}
    B -->|Yes| H[High]
    B -->|No| C{Person checks every output}
    C -->|Yes| L[Low]
    C -->|No| M[Medium]
```

The diagram asks two questions. First, does the output help decide someone’s access to work, money, housing, care or education, or affect their safety? If yes, the use is high. If no, does a person check every output in time to catch a mistake? If yes, it is low. Otherwise it is medium.

This is Solvane’s house rule. It guides the engineering, and it is not a legal test.

#### Step 3. Test in proportion

A low use needs a quick check by its owner. A medium use needs a test on realistic cases. A high use needs three things: results for each group of people who could be treated differently, limits agreed before the test, and a legal answer.

#### Step 4. Write the record and name an owner

The owner is a person at the customer who can switch the use off. You can draft the record. You cannot own the decision.

#### Step 5. Review again when something changes

A test result belongs to one model, one use and one kind of data. Change any of them and the result no longer describes what is running.

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Testing: owner named
    Testing --> Refused: a limit is not met
    Refused --> Testing: fixed and measured again
    Testing --> Approved: limits met and legal answer in
    Approved --> Review: model, use or data changed
    Approved --> Review: review date passed
    Review --> Testing: test again
    Review --> Retired: use switched off
    Retired --> [*]
```

A record starts as a draft and moves to testing once it has an owner. If a limit is not met it is refused, and it returns to testing after a fix. If the limits are met and the legal team has answered, it is approved. A change of model, use or data sends it to review, and so does the review date. From review it is tested again or retired.

## Worked example

Before you read on, decide which class each of Solvane’s two uses gets, and why.

**1. Run the advert helper through the chart.** No applicant is judged, and a manager reads every line. It is low.

**2. Run the ranking through the chart.** It helps decide who gets a job, so it is high at the first question.

**3. Test the usual objection.** The recruiter says "a human makes the final choice." She opens 40 of 240 applications, so 200 people are turned down unread. For them the ranking is the decision.

**4. Measure it on people, in groups.** Experienced recruiters mark 80 past applicants as qualified. A good ranking puts them in the group that gets opened. These results are simulated.

| Qualified applicants | Total | Reached the recruiter | Share |
| --- | --- | --- | --- |
| CV written in Spanish | 50 | 45 | 45 ÷ 50 = 90% |
| CV translated into Spanish | 30 | 18 | 18 ÷ 30 = 60% |
| Together | 80 | 63 | 63 ÷ 80 = 79% |

Solvane requires at least 75% overall and in every group. The combined figure passes and the translated group fails.

> [!IMPORTANT]
> Passing would not prove the ranking fair or lawful. The samples are small, and a gap between groups can matter above 75% too.

**5. Write the records.** Here are both, filled in.

| Field | Applicant ranking | Advert helper |
| --- | --- | --- |
| Intended use | Order applications for hotel jobs in Spain | Suggest clearer wording for job adverts in Spanish |
| Not for | Rejecting anyone automatically, promotions, other countries | Choosing who sees an advert, writing to applicants |
| People affected | Every applicant | Readers of the advert |
| Model | Provider’s text model, version 4 | Provider’s text model, version 4 |
| House class | High | Low |
| Tests | 80 qualified applicants on 24 February 2027. Spanish 45 of 50, translated 18 of 30 | 20 adverts read by two managers on 22 February 2027. 3 suggestions changed the meaning |
| Known limit | Misses 40% of qualified people with translated CVs | Can drop a required certificate, so the manager compares with the original |
| Owner | Nobody yet | Recruitment marketing manager |
| Review again when | The model, the use or the data changes, or by 1 June 2027 | The same, or by 1 March 2028 |
| Decision | Off | On once the legal team confirms its class |

Look at the "Known limit" row. "May contain errors" would fit any model. "Misses 40% of qualified people with translated CVs" tells the owner what to fix.

**6. Decide.** The advert helper can start once the legal team confirms its class. The ranking stays off until the legal team has answered, someone owns it and the translated group passes.

This is the note you send Baltasar.

> Two uses, two answers. The advert helper is ready and waits only for your legal team. The ranking is off. It found 18 of 30 qualified people whose CVs were translated, which is 60% against your limit of 75%, and nobody owns it yet. Could you name an owner by Friday? We will test the translated CVs again after a fix and send you the figures for both groups.

### What a law adds

Your class guides the engineering. The customer’s legal team decides the legal class of each use. Each row below is one place’s rule, checked on 25 December 2026. None of them speaks for another country.

| Rule | Who it binds | What matters here | Status |
| --- | --- | --- | --- |
| [EU AI Act](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng), Annex III | Mainly providers and professional users of AI systems in the EU | Filtering job applications and evaluating candidates are listed as **high-risk** | In force. A [July 2026 amendment](https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng) moved the main high-risk duties for listed uses from 2 August 2026 to 2 December 2027. They are not in force yet |
| [GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng), Article 22 | Controllers, the organizations that decide why and how personal data is used | Limits decisions with legal or similarly significant effects that are based solely on automated processing | In force. Changes have been proposed and are not law |
| [New York City Local Law 144](https://www.nyc.gov/site/dca/about/automated-employment-decision-tools.page) | Employers and employment agencies in the city that use such tools | A bias audit within one year of use, public information about it, and notices | Enforced since 5 July 2023 |
| [Colorado SB 26-189](https://leg.colorado.gov/bills/sb26-189) | Those doing business in Colorado who build or use tools that materially influence important decisions about people, such as who gets a job | Documentation, notices and a route to human review | Signed 14 May 2026, not in force yet. It applies to decisions made on or after 1 January 2027 |

Signed, in force and enforced can be three different dates. Colorado shows it. The state’s attorney general, who enforces the act, has written rules that take effect on 14 January 2027. A [letter of 11 December 2026](https://coag.gov/app/uploads/2026/12/2026.12.11-ADMT-Chatbot-Cover-Letter_.pdf) says the office will take no enforcement action under the act for the first three months after the effective date. The duties still apply in those months. Whether to rely on such a promise is a question for the legal team.

The AI Act has a second route to high-risk. It covers AI in certain regulated products under Annex I, where the main duties now start on 2 August 2028. Other parts of the Act already apply, including its list of banned practices. A system already in use before these dates is covered only if its design changes significantly afterwards, with a separate rule for public authorities. Dates can move again, so check the current text.

Article 6(3) exempts a listed use that poses no significant risk of harm and meets one of four conditions, such as doing only a narrow procedural task. A system that **profiles** people, meaning it evaluates them automatically from personal data, can never use that exemption. The ranking needs testing today either way.

### The new Python in this example

[ENG-02](../ENG-02/README.md) explains functions, dictionaries and `assert`. These are the additions.

| Code | What it means |
| --- | --- |
| `"low" if every_output_checked else "medium"` | Choose between two values on one line |
| `[f"missing {k}" for k in (...) if not record.get(k)]` | Build a list with one line for each field that is absent or empty. `record.get(k)` gives `None`, meaning no value, when the field is absent |
| `f"{group} {reached / total:.0%}"` | An **f-string**. Python replaces the parts in braces with their values. `:.0%` writes 0.6 as `60%` |
| `for group, (reached, total) in record["tests"].items()` | Take each group with its two numbers, and give every value a name |
| `date(2027, 6, 1)` | 1 June 2027. `today > record["review_by"]` is true when today is later |
| `{**ranking, "owner": "Head of hiring"}` | A copy of `ranking` with a new owner. The original stays as it was |

<details>
<summary>View the Python example and expected output</summary>

The program applies the chart and lists the gaps in a record. From the repository root, run `python3 tools/example.py REG-06`.

<!-- run-example -->
```python
from datetime import date

def risk(decides_access, every_output_checked):
    if decides_access:
        return "high"
    return "low" if every_output_checked else "medium"

def gaps(record, live_model, today):
    found = [f"missing {k}" for k in ("use", "not_for", "limit", "owner")
             if not record.get(k)]
    for group, (reached, total) in record["tests"].items():
        if reached / total < 0.75:
            found.append(f"{group} {reached / total:.0%}")
    if live_model != record["model"]:
        found.append("model changed")
    if today > record["review_by"]:
        found.append("review overdue")
    return found

ranking = {
    "use": "order applications", "not_for": "automatic rejection",
    "limit": "translated CVs", "owner": None, "model": "v4",
    "tests": {"Spanish": (45, 50), "translated": (18, 30)},
    "review_by": date(2027, 6, 1),
}
today = date(2027, 3, 2)
print("advert wording:", risk(False, True))
print("applicant ranking:", risk(True, True))
print("gaps:", gaps(ranking, "v4", today))

assert (45 + 18) / 80 > 0.75  # The combined score hides the weak group.
fixed = {**ranking, "owner": "Head of hiring",
         "tests": {"Spanish": (45, 50), "translated": (24, 30)}}
assert gaps(fixed, "v4", today) == []
assert gaps(fixed, "v5", date(2027, 6, 2)) == ["model changed", "review overdue"]
```

```text
advert wording: low
applicant ranking: high
gaps: ['missing owner', 'translated 60%']
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Approving the model once for every use | A risky use rides in on a harmless one | Write one record for each use |
| Saying "a human decides" without counting | People nobody looked at were turned down by a ranking | Ask how many outputs a person really opens |
| Reporting one overall score | A weak group stays hidden | Report every group with its count |
| Writing "may contain errors" as the limit | The owner has nothing to act on | Name the case, the group and the number |
| Tying reviews to the calendar only | A new version or a new rule runs for months untested | Add triggers for model, use and data |

## Field case

### A sorting tool starts closing repair requests

Marram Homes rents out flats. A model reads each repair request and suggests a label such as plumbing, electrical or cosmetic. A coordinator reads every request and decides what happens. The record says low risk, and that was fair.

In March a manager adds a rule. Anything labeled cosmetic now closes itself. Nobody touched the model, so nobody told you. A tenant with damp behind the wallpaper gets no visit. The output now affects safety at home, so the use is high.

Last month 300 requests closed this way. You read 60, picked at random, and find 3 with damp or exposed wiring. That is 5%, or about 15 in 300 if the sample is typical. All counts are simulated.

The manager turns off the rule and keeps the labels. The team reopens and reads all 300 requests. Under "Not for" the record now says "closing a request."

**Then the provider retires the model.** The new version arrives on Friday. The team tests both on the same 500 requests, including 30 known hazards.

| Version | All labels correct | Hazards caught |
| --- | --- | --- |
| Current | 470 of 500 | 29 of 30 |
| New | 480 of 500 | 26 of 30 |

The manager says "It’s better, so the old approval covers it." Do you agree?

<details>
<summary>Read the row that carries the harm</summary>

No. The total rose from 94% to 96%, but missed hazards rose from 1 to 4. A new version also triggers a review.

Ask the provider for more time. If Friday is fixed, switch over only with a coordinator reading every request, whatever the label says. Record the 4 missed hazards as a known limit. To check, send in a made-up request about exposed wiring and confirm that a person sees it.

</details>

## Practice

### 1. Basic · Does reading everything lower the class?

The recruiter now opens all 240 applications, still in ranked order. A teammate says the use is low because a person checks every output. Use the chart. Is the teammate right?

<details>
<summary>Check your reasoning</summary>

No. The ranking still helps decide who gets a job, so it is high at the first question. Reading all 240 is a useful safeguard, but order can still steer a tired reader.

</details>

### 2. Intermediate · Write two records for a language school

A language school uses one speech model twice. The first use gives learners private feedback on pronunciation, and nobody else sees it. The second places applicants into course levels, and anyone below level B is refused a scholarship. In a simulated test it placed 54 of 60 adults and 28 of 40 teenagers correctly.

1. Classify both uses with the chart.
2. Write the placement record with every field from the worked example. Include the result for each group.
3. In a scratch copy, replace the values in `ranking` with yours, name an owner and run it. Can placement launch under the 75% rule?

<details>
<summary>Check your work</summary>

Feedback is medium. It decides nothing about access, but no person checks it. Placement is high because it affects education and money.

Adults score 90% and teenagers 70%. Your output should include `teenagers 70%`, so placement cannot launch yet. If it shows no gap, check that you entered the groups separately, because the combined 82% hides the problem. A sound "Not for" line is "refusing a scholarship without a teacher’s review."

</details>

### 3. Advanced · Find records that no longer match what runs

Allow 45 to 60 minutes. Use only the Python standard library.

Fennick Lettings is a fictional letting agency in Leeds, in the United Kingdom. It uses AI in four places. Three have a test on file. Your job is to compare each test with what is running today. A test counts only if the model, the action and the place are all the same.

The **action** is what happens with the output. "Waits for a person" and "sends by itself" are two different uses.

Copy this starter into a new file.

```python
from datetime import date

TODAY = date(2027, 4, 12)
# use: (decides access or safety, every output checked, review date,
#       what runs today as (model, action, place))
USES = {
    "tenant ranking": (True, True, date(2027, 9, 1),
                       ("text v5", "orders the list", "Leeds")),
    "damp photo triage": (True, True, date(2027, 9, 1),
                          ("photo p2", "suggests a label", "Leeds")),
    "reply drafts": (False, False, date(2027, 9, 1),
                     ("text v4", "sends by itself", "Leeds")),
    "advert wording": (False, True, date(2027, 3, 31),
                       ("text v4", "suggests words", "Leeds")),
}
# use: (what was tested, {group: (correct, total)})
TESTS = {
    "tenant ranking": (("text v4", "orders the list", "Leeds"),
                       {"UK rent history": (46, 50), "rent history abroad": (34, 40)}),
    "damp photo triage": (("photo p2", "suggests a label", "Leeds"),
                          {"daylight": (57, 60), "flash": (11, 12)}),
    "reply drafts": (("text v4", "waits for a person", "Leeds"),
                     {"all requests": (88, 100)}),
}
MIN_SHARE, MIN_GROUP = 0.75, 30
```

1. Write `risk` from the chart, then `reasons(name, today)`. It returns every reason a use may not run, or an empty list.
2. A low use needs no test on file, only a review date that has not passed. Every other use needs a matching test, at least 30 cases in each group and at least 75% in each group.
3. Predict the reasons for all four uses before you run it.
4. The provider retires text v4 next month. List the uses that run on it.
5. The agency manager says "88% and 92% are good scores, so nothing is wrong." Answer in two sentences.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the starter. It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `"high" if decides else "low" if checked else "medium"` | Two choices in a row, read from left to right |
| `zip(("model", "action", "place"), tested, running)` | Walk through three lists together, one position at a time |
| `elif` | Test this only when the test above it was false |
| `for name, (decides, checked, *_) in USES.items()` | Name the first two values. `*_` collects the rest, which you do not need here |
| `"; ".join(...) or "may run"` | Put the reasons on one line. When there are none the text is empty, and `or` supplies `may run` |
| `use[-1][0]` | The last item of `use`, then the first item inside it. That is the model |

```python
def risk(decides, checked):
    return "high" if decides else "low" if checked else "medium"


def reasons(name, today):
    decides, checked, review_by, running = USES[name]
    found = ["review overdue"] if today > review_by else []
    if risk(decides, checked) == "low":
        return found
    if name not in TESTS:
        return found + ["never tested"]
    tested, groups = TESTS[name]
    for part, old, new in zip(("model", "action", "place"), tested, running):
        if old != new:
            found.append(f"{part} was '{old}', now '{new}'")
    for group, (good, total) in groups.items():
        if total < MIN_GROUP:
            found.append(f"{group}: only {total} cases")
        elif good / total < MIN_SHARE:
            found.append(f"{group}: {good / total:.0%}")
    return found


for name, (decides, checked, *_) in USES.items():
    why = "; ".join(reasons(name, TODAY)) or "may run"
    print(f"{name} [{risk(decides, checked)}] {why}")
print("on text v4:", [n for n, use in USES.items() if use[-1][0] == "text v4"])
```

```text
tenant ranking [high] model was 'text v4', now 'text v5'
damp photo triage [high] flash: only 12 cases
reply drafts [medium] action was 'waits for a person', now 'sends by itself'
advert wording [low] review overdue
on text v4: ['reply drafts', 'advert wording']
```

Check these points.

- **Tenant ranking** passed its test with 92% and 85%. The test describes version 4, and version 5 is running.
- **Damp photos** got 11 of 12 with flash, which is 92%. With 12 cases, two more mistakes would bring it to 75%. The honest result is "too few to judge".
- **Reply drafts** changed class as well as action. When a person checked every reply the use was low. Sending by itself made it medium, and the old test never covered that.
- **Advert wording** has no test problem. Somebody simply missed the date.

One answer to the manager: "Those scores are real, but the 88% was measured when a person checked every reply, and the 92% for flash photos rests on 12 cases. Let us pause both, test what is running now and give you figures you can rely on."

A reviewer would ask where `USES` comes from. If people type it in, it shows what they believe is running. Read the model version and the action from the live configuration. This exercise uses the house rule only. The agency’s legal team decides which UK rules apply.

</details>

## Quiz

1. One model drafts social media captions and also ranks loan applicants. How should the team classify them?
   - A. Give both the same class, because they share one model and one provider
   - B. Classify only the version of the model, then reuse that result everywhere
   - C. Give each use its own class, based on the harm a wrong output could do

2. A ranking tool shows a recruiter 63 of 80 qualified people. One group scores 90% and another 60%. The rule is 75% overall and for every group. What follows?
   - A. It fails, since one group is below the limit
   - B. It passes, since 79% overall is above the limit
   - C. It passes once the groups are averaged to 75%

3. A model labels requests, and a person reads each one. Later the label closes requests by itself. The model is unchanged. What should happen to the record?
   - A. It stays valid until the next scheduled review date
   - B. It needs a new review, because the use has changed
   - C. It stays valid, because the tested version is still running

<details>
<summary>Answers and explanations</summary>

1. **C** — A bad caption can be deleted. A bad ranking can cost someone a loan.
2. **A** — The rule applies to each group. An average can hide the people who are being missed.
3. **B** — The output now decides something without a person checking. That is a change of use.

</details>

## Interview

**Three minutes.** A customer says "Our provider’s model is certified, so we don’t need our own risk process." Then the interviewer adds that the feature will screen tenants. Score one point for each.

- Classify the use by who could be harmed and how.
- Ask for test results by group.
- Name an owner and two triggers for a new review.
- Leave the legal class to the customer’s legal team and say what evidence you will give them.

## Handoff

Give Solvane two records. The ranking stays off because it has no owner and finds only 60% of qualified people with translated CVs. The head of hiring names an owner. Solvane’s legal team decides the legal class of both uses, which rules apply and from what date.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Start with a list of uses.** Many customers cannot say how many AI features they run. Ask each team one question: "Where does a model’s output change what you do next?" Vendor products count too. The NIST framework below asks for such an inventory.

**Published frameworks give you shared words.** The [NIST AI Risk Management Framework 1.0](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/) is voluntary guidance from the US standards institute. Three of its items match this lesson.

| NIST item | In plain words | In this lesson |
| --- | --- | --- |
| Govern 1.6 | Keep an inventory of AI systems | One record for each use |
| Map 1.1 | Understand and write down intended purposes | "Intended use" and "Not for" |
| Measure 2.11 | Evaluate fairness and bias, and document the results | Results by group |

On 9 December 2026 NIST [released a draft of version 2.0](https://www.nist.gov/itl/ai-risk-management-framework) under a new name, the Super Intelligence Risk Management Framework. NIST wants comments before 8 February 2027. A draft can change, so cite 1.0 until the new version is final.

**Tools store the record beside the model.**

| Tool | What it helps with | What it leaves to you |
| --- | --- | --- |
| [Hugging Face model cards](https://huggingface.co/docs/hub/model-cards) | A page that travels with a published model, with intended uses and limits | It describes the model. Your customer’s use needs its own page |
| [MLflow Model Registry](https://mlflow.org/docs/latest/ml/model-registry/) | Versions, tags and the run that produced each version | It cannot see that someone added a rule which acts on the output |
| [Fairlearn](https://fairlearn.org/main/user_guide/assessment/index.html) `MetricFrame` | A score split by group | Choosing the groups, the limit and what to do about a gap |

**Some customers have rules of their own.** US banks have long managed "model risk". In 2026 their regulators issued new guidance, and [OCC Bulletin 2026-13](https://www.occ.gov/news-issuances/bulletins/2026/bulletin-2026-13.html) says two kinds of AI are outside its scope: generative AI, which writes text or makes images, and agentic AI, which takes steps by itself. That does not mean "no rules". Ask a US bank which internal policy applies.

**Where the simple version breaks.**

- **You may lack the group data.** Many customers do not record language, age or disability, and collecting it raises privacy questions. Ask the legal team what may be collected for testing.
- **Small groups give shaky numbers.** One person more or less moves 11 of 12 by eight points. Report the count beside the share.
- **Labels carry old habits.** If past recruiters overlooked a group, "qualified" in your test set repeats it. [EVA-02](../EVA-02/README.md#key-idea) shows how to check labels with a second reviewer.
- **People lean on scores.** A reviewer who agrees with the model 99% of the time may have stopped checking. With the customer’s agreement, add known wrong cases now and then and measure whether they are caught.
- **The law can differ from your class.** The European Commission’s [employment examples](https://ai-act-service-desk.ec.europa.eu/en/employment-0) treat a candidate ranking tool as high-risk even when recruiters can override it. They come from [guidelines](https://digital-strategy.ec.europa.eu/en/library/draft-commission-guidelines-classification-high-risk-ai-systems) that were still a draft on 25 December 2026.

### A real case

SCHUFA is a private German company that provides credit information to clients such as banks. One of its products is a score, a prediction of how likely a person is to repay. The bank decides about the loan. SCHUFA supplies a number. So who makes the decision?

Some members of the public objected to the scoring. The data protection commissioner responsible declined to act, and they challenged that refusal before a court in Wiesbaden. The court asked the EU’s highest court how to read GDPR.

The [answer came on 7 December 2023](https://curia.europa.eu/jcms/upload/docs/application/pdf/2023-12/cp230186en.pdf), in case C-634/21. The score itself must be regarded as an automated individual decision, in so far as clients such as banks give it a determining role in granting credit. GDPR prohibits such decisions in principle. It was left to the German court to assess whether national law contained a valid exception.

Compare that with Solvane. A recruiter who never opens application 41 has let the ranking settle that person’s case. Whether the law sees it the same way is a question for Solvane’s lawyers. The engineering lesson is clear without them. "We only supply a score" does not describe what a score does.

When you write a record, look downstream. Count how often the person who receives your output decides differently. If the answer is almost never, say so in the record.

### Project task

Build a small gate that refuses to start a ranking tool until its record is complete and true. Allow 60 to 90 minutes. You need Python. The customer is Sablecrest College, a fictional college that ranks 240 scholarship applicants and reads the top 80. It prepares you for [CAP-05](../CAP-05/README.md), where an agent must pass a release gate.

These pieces of Python cover the parts that this lesson has not used yet.

| Code | What it means |
| --- | --- |
| `random.Random(7)` | A source of made-up numbers that gives the same numbers on every run |
| `number % 3 == 0` | True for every third number |
| `sorted(people, key=score, reverse=True)[:80]` | Sort by the result of `score`, highest first, and keep the first 80 |
| `{p["id"] for p in ...}` | A set of IDs. `5 in ids` asks whether 5 is in it |
| `json.dumps(tool.WEIGHTS, sort_keys=True).encode()` | The weights as text in a fixed order, then as bytes, ready for the digest. Load the tools with `import json` and `import tool` |
| `hashlib.sha256(data).hexdigest()[:12]` | The first 12 characters of the digest. Load it with `import hashlib` |
| `Path("record-1.json").write_text(json.dumps(record, indent=2))` | Save a dictionary as a JSON file. `json.loads(path.read_text())` reads it back. Load it with `from pathlib import Path` |
| `date.fromisoformat("2027-06-01")` | Turn text into a date. JSON has no dates, so store the review date as text |
| `sys.exit(1)` | Stop with **exit code** 1, the number by which a program reports failure ([OPS-01](../OPS-01/README.md) introduces it). Code 0 means success. Load it with `import sys` |

Save this made-up tool as `tool.py`. Some statements were translated, and translated statements come out shorter.

```python
import random

WEIGHTS = {"need": 10, "words": 1}


def applicants():
    chance, people = random.Random(7), []
    for number in range(240):
        group = "translated" if number % 3 == 0 else "original"
        need = chance.randint(1, 10)
        words = chance.randint(150, 260) + (60 if group == "original" else 0)
        people.append({"id": number, "group": group, "need": need,
                       "words": words, "qualified": need >= 8})
    return people


def opened(people):
    def score(p):
        return WEIGHTS["need"] * p["need"] + WEIGHTS["words"] * p["words"]
    return {p["id"] for p in sorted(people, key=score, reverse=True)[:80]}
```

1. **Build the basic version.** Measure how many qualified applicants in each group reach the top 80. Write the result into `record-1.json` with every field from the worked example. Invent an owner and a review date in the future. Add a field for the action, "orders the list". In the "Model" field, store the first 12 characters of a SHA-256 digest of the weights. A digest is a short value that changes when the input changes ([OPS-02](../OPS-02/README.md) introduces it).
   **Check.** You find 40 of 50 for original statements and 4 of 24 for translated ones. Together that is 44 of 74.
2. **Extend it with a gate.** Write `gate.py`. It reads the record and the live tool, prints every reason to refuse and exits with code 1 if there is one. Use the 75% limit for each group.
   **Check.** The gate refuses and names the translated group at 17%. Now set the `words` weight to 0 and leave the record alone. The gate also says that the model changed.
3. **Harden it.** Measure the new weights and write `record-2.json`, keeping the first record. Tell the gate what the tool does with its output today, so that "rejects by itself" no longer matches the record. Add automated tests with `unittest`, which [ENG-05](../ENG-05/README.md#practice) teaches, for a missing owner, a changed action, a changed model and a passed review date.
   **Check.** With the new record the gate opens, at 50 of 50 and 24 of 24. Each of the four tests makes it refuse for its own reason. Set `words` to 0.5 and it refuses again.

A perfect score should make you suspicious. Here "qualified" was defined from the same `need` number that the tool ranks by. Write that under "Known limit". Real labels must come from people who have not seen the ranking.

### Keep learning

- [Annotated model card](https://huggingface.co/docs/hub/model-card-annotated). Explains what to write in each section and who should write it. Suits a Basic reader.
- [Model Cards for Model Reporting](https://arxiv.org/abs/1810.03993). The paper that proposed short records with results by group. Suits an Intermediate reader.
- [Fairlearn on fairness assessment](https://fairlearn.org/main/user_guide/assessment/index.html). Shows how to split a score by group in Python. Suits an Intermediate reader.
- [NIST AI RMF core](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/). Read the Map and Measure tables with one of your own records beside you. Suits an Advanced reader.

## Sources

All were read on 25 December 2026.

- [Regulation (EU) 2026/1744](https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng) amends Article 113 of the AI Act and sets both new dates for Chapter III, Sections 1 to 3. The [Commission’s timeline](https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act) shows them.
- [Regulation (EU) 2024/1689](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng) is the AI Act. Article 6 sets the two routes and the exemption. Annex III point 4 lists recruitment. Under Article 113 the first two chapters, which include the banned practices, applied from 2 February 2025.
- [The Commission’s employment examples](https://ai-act-service-desk.ec.europa.eu/en/employment-0) come from draft guidelines. They treat candidate ranking as high-risk even when recruiters can override it, and leave out a tool used only to flag discriminatory wording in adverts.
- [GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng) Article 22 covers automated decisions. The [October 2026 position](https://data.consilium.europa.eu/doc/document/ST-14756-2026-INIT/en/pdf) of the Council of the EU, where the governments sit, contains proposed changes.
- [Court of Justice press release 186/23](https://curia.europa.eu/jcms/upload/docs/application/pdf/2023-12/cp230186en.pdf) summarizes the SCHUFA judgment.
- [New York City’s page on Local Law 144](https://www.nyc.gov/site/dca/about/automated-employment-decision-tools.page) and [Colorado’s page on SB 26-189](https://leg.colorado.gov/bills/sb26-189) describe each rule and its dates. The [Colorado attorney general’s page](https://coag.gov/ai/) has the final rules and the letter about enforcement.
- [NIST’s framework page](https://www.nist.gov/itl/ai-risk-management-framework) announces the draft of version 2.0, its name and the comment period.
- [Model Cards for Model Reporting](https://arxiv.org/abs/1810.03993) proposes short records with intended use and results by group.
- [OCC Bulletin 2026-13](https://www.occ.gov/news-issuances/bulletins/2026/bulletin-2026-13.html) says the 2026 model risk guidance from three US bank regulators leaves generative and agentic AI out of scope.

The three classes, the 75% rule and all counts are teaching examples.

---

[← Residency and support access](../REG-05/README.md) · [Regulated delivery](../../topics/REG.md) · [Choose another topic →](../../README.md#learn-by-topic)
