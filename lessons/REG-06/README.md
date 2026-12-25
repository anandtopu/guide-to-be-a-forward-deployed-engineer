# REG-06 · AI risk classification and model records

[Home](../../README.md) / [Regulated delivery](../../topics/REG.md) / Lesson 6 of 6

**35 minutes** · Field exercise · Python 3.10+ for the example · Builds on [EVA-02](../EVA-02/README.md), [AIM-03](../AIM-03/README.md), [REG-01](../REG-01/README.md)

**Goal.** Classify two uses of one model by their consequences and write a record that says what was tested, who owns it and what triggers a new review.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

Classify the use, because one model can be harmless in one job and dangerous in another. Ask what happens to a person when the output is wrong.

A bathroom scale that reads two kilos heavy is a small annoyance at home. The same scale is a hazard if a nurse uses it to work out a child’s medicine dose. Only the decision that depends on it changed.

A **risk class** labels how much harm a wrong output could do in one use. A **model record** is one page on that use. It says what the model is for, how it was tested, where it is weak, who owns it and what forces another look.

## Scenario

Solvane Hotels runs 22 hotels in Spain. It pays for one language model and wants two features. The first suggests clearer wording for job adverts, and a manager checks every line. The second ranks applicants. A typical opening draws 240 people and the recruiter opens the top 40.

The IT director asks you to “get the model approved once so both teams can start.” All names and figures are fictional.

```mermaid
flowchart TD
    A[One use of the model] --> B{Decides access or safety?}
    B -->|Yes| H[High]
    B -->|No| C{Every output checked?}
    C -->|Yes| L[Low]
    C -->|No| M[Medium]
```

This is Solvane’s house rule, not a legal test. First ask whether the output helps decide someone’s access to work, money, housing, care or education, or affects their safety. Then ask whether a person checks every output in time to catch a mistake.

## Worked example

1. **Run the advert helper through the chart.** No applicant is judged, and a manager reads every line. It is low.
2. **Run the ranking through the chart.** It helps decide who gets a job, so it is high at the first question.
3. **Test the usual objection.** The recruiter says “a human makes the final choice.” She opens 40 of 240 applications, so 200 people are turned down unread. For them the ranking is the decision.
4. **Measure it on people, in groups.** Experienced recruiters mark 80 past applicants as qualified. A good ranking puts them in the group that gets opened. These results are simulated.

| Qualified applicants | Total | Reached the recruiter | Share |
| --- | --- | --- | --- |
| CV written in Spanish | 50 | 45 | 90% |
| CV translated into Spanish | 30 | 18 | 60% |
| Together | 80 | 63 | 79% |

Solvane requires at least 75% overall and in every group. The combined figure passes and the translated group fails. Passing would not prove the ranking fair or lawful, because the samples are small and a gap between groups can matter above 75% too.

5. **Write the record.**

| Field | Applicant ranking |
| --- | --- |
| Intended use | Order applications for hotel jobs in Spain |
| Not for | Rejecting anyone automatically, promotions, other countries |
| People affected | Every applicant |
| Tests | 80 qualified applicants, reported by group |
| Known limit | Misses 40% of qualified people with translated CVs |
| Owner | Nobody yet |
| Review again when | The model, the use or the data changes, or by 1 June 2027 |

6. **Decide.** The advert helper can start once the legal team confirms its class. The ranking stays off until the legal team has answered, someone owns it and the translated group passes.

A change of model, use or data sends a record back for testing. So does the review date. The program below applies the chart and lists the gaps in a record.

### What a law adds

Your class guides the engineering. The customer’s legal team decides the legal class of each use.

The EU AI Act names two routes to “high-risk.” Annex III lists uses, including filtering job applications and evaluating candidates. A July 2026 amendment moved the main high-risk duties for these uses from 2 August 2026 to 2 December 2027. The other route covers AI in certain regulated products under Annex I, where they now start on 2 August 2028. Other parts of the Act already apply. Dates can move again, so check the current text.

Article 6(3) exempts a listed use that poses no significant risk of harm and meets one of four conditions, such as doing only a narrow procedural task. A system that **profiles** people, meaning it evaluates them automatically from personal data, can never use that exemption. The ranking needs testing today either way.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py REG-06`.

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

## Field case

### A sorting tool starts closing repair requests

Harrow Lane Homes rents out flats. A model reads each repair request and suggests a label such as plumbing, electrical or cosmetic. A coordinator reads every request and decides what happens. The record says low risk, and that was fair.

In March a manager adds a rule. Anything labeled cosmetic now closes itself. Nobody touched the model, so nobody told you. A tenant with damp behind the wallpaper gets no visit. The output now affects safety at home, so the use is high.

Last month 300 requests closed this way. You read 60, picked at random, and find 3 with damp or exposed wiring. That is 5%, or about 15 in 300 if the sample is typical. All counts are simulated.

The manager turns off the rule and keeps the labels. The team reopens and reads all 300 requests. Under “Not for” the record now says “closing a request.”

**Then the provider retires the model.** The new version arrives on Friday. The team tests both on the same 500 requests, including 30 known hazards.

| Version | All labels correct | Hazards caught |
| --- | --- | --- |
| Current | 470 of 500 | 29 of 30 |
| New | 480 of 500 | 26 of 30 |

The manager says “It’s better, so the old approval covers it.” Do you agree?

<details>
<summary>Read the row that carries the harm</summary>

No. The total rose from 94% to 96%, but missed hazards rose from 1 to 4. A new version also triggers a review.

Ask the provider for more time. If Friday is fixed, switch over only with a coordinator reading every request, whatever the label says. Record the 4 missed hazards as a known limit. To check, send in a made-up request about exposed wiring and confirm that a person sees it.

</details>

## Practice

### 1. Quick check

The recruiter now opens all 240 applications, still in ranked order. A teammate says the use is low because a person checks every output. Use the chart. Is the teammate right?

<details>
<summary>Check your reasoning</summary>

No. The ranking still helps decide who gets a job, so it is high at the first question. Reading all 240 is a useful safeguard, but order can still steer a tired reader.

</details>

### 2. Write two records for a language school

A language school uses one speech model twice. The first use gives learners private feedback on pronunciation, and nobody else sees it. The second places applicants into course levels, and anyone below level B is refused a scholarship. In a simulated test it placed 54 of 60 adults and 28 of 40 teenagers correctly.

1. Classify both uses with the chart.
2. Write the placement record with all seven fields from the worked example. Include the result for each group.
3. In a scratch copy, replace the values in `ranking` with yours, name an owner and run it. Can placement launch under the 75% rule?

<details>
<summary>Check your work</summary>

Feedback is medium. It decides nothing about access, but no person checks it. Placement is high because it affects education and money.

Adults score 90% and teenagers 70%. Your output should include `teenagers 70%`, so placement cannot launch yet. If it shows no gap, check that you entered the groups separately, because the combined 82% hides the problem. A sound “Not for” line is “refusing a scholarship without a teacher’s review.”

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

**Three minutes.** A customer says “Our provider’s model is certified, so we don’t need our own risk process.” Then the interviewer adds that the feature will screen tenants. Score one point for each.

- Classify the use by who could be harmed and how.
- Ask for test results by group.
- Name an owner and two triggers for a new review.
- Leave the legal class to the customer’s legal team and say what evidence you will give them.

## Handoff

Give Solvane two records. The ranking stays off because it has no owner and finds only 60% of qualified people with translated CVs. The head of hiring names an owner. Solvane’s legal team decides the legal class of both uses, which rules apply and from what date.

## Sources

- [Regulation (EU) 2026/1744](https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng) amends Article 113 of the AI Act and sets both new dates for Chapter III, Sections 1 to 3.
- [Regulation (EU) 2024/1689](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng) is the AI Act. Article 6 sets the two routes and the exemption. Annex III point 4 lists recruitment.
- [The Commission’s employment examples](https://ai-act-service-desk.ec.europa.eu/en/employment-0) come from draft guidelines. They treat candidate ranking as high-risk even when recruiters can override it, and leave out a tool used only to flag discriminatory wording in adverts.
- [Model Cards for Model Reporting](https://arxiv.org/abs/1810.03993) proposes short records with intended use and results by group.
- [OCC Bulletin 2026-13](https://www.occ.gov/news-issuances/bulletins/2026/bulletin-2026-13.html) says the 2026 model risk guidance from three US bank regulators leaves generative and agentic AI out of scope. Ask a US bank which internal policy applies.

The three classes, the 75% rule and all counts are teaching examples.

---

[← Residency and support access](../REG-05/README.md) · [Regulated delivery](../../topics/REG.md) · [Choose another topic →](../../README.md#learn-by-topic)
