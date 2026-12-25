# CAP-02 · Permission-aware knowledge assistant

[Home](../../README.md) / [Portfolio projects](../../topics/CAP.md) / Lesson 2 of 5

**120 minutes** · Project · Python 3.10+ for the example · Builds on [EVA-03](../EVA-03/README.md), [RET-05](../RET-05/README.md), [AGT-04](../AGT-04/README.md)

**Goal.** Compare two ways of finding policy answers and prove that a saved result cannot bypass current permissions.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A **grounded answer** is one you can trace to a permitted source. A clerk at retailer A asks about returns. The answer “30 days” appears in a real document, but that document belongs to B. The assistant has to check whose policy it is, whether the reader can see it and whether it is still current.

Design your evidence record before building search. For each proposed answer, retain a reference to the account, document ID and version in a restricted test log. Ask a reviewer to locate the passage and point to the words that justify the answer. A citation to a returns policy cannot establish the delivery time, even if both happen to mention the same number of days.

Distinguish two reasons to stop. When there is no permitted match, decline without revealing hidden records. When readable sources disagree, ask for clarification and record the conflict for the policy owner.

## Scenario

Two retailers share a policy search service. A returns clerk may read public team policies. A manager can also read an exception limit. Both accounts use the same terms but have different limits. A manager loses access while a page is open.

Build a read-only assistant that quotes one permitted policy with its version, asks for clarification on ambiguity and declines unsupported questions. The **release condition** is zero unauthorized answers, even if a wider search would improve average accuracy.

```mermaid
flowchart TD
    A[Verified account and role] --> B[Select readable current documents]
    B --> C[Match terms or curated aliases]
    C --> D{Exactly one supported match?}
    D -->|No| E[Ask for clarification or decline]
    D -->|Yes| F[Recheck current permissions and version]
    F --> G[Quote passage and cite ID]
```

## Worked example

Use these version 1 policies. Only managers may read exceptions.

| Account | Returns | Delivery | Exception limit |
| --- | --- | --- | --- |
| A | A1 · 14 days | A2 · 2 days | A3 · 50 |
| B | B1 · 30 days | B2 · 5 days | B3 · 75 |

1. **20 minutes.** Write six one-fact pages using the table above. Rows contain document ID, account, minimum role, topic, statement and version. Assume the manager inherits clerk access. Treat the caller’s session as verified by a trusted service.
2. **25 minutes.** For an A clerk, test “returns”, “refund” and “exception”. For an A manager, test “exception” and “warranty”. For a B clerk, test “returns” and “delivery”. For a B manager, test “exception”. Write the expected source or `None` beside each of these eight cases. Lock these expectations before comparing search methods. Include both accounts, a restricted question and a missing topic.
3. **35 minutes.** Compare direct topic lookup with a small controlled vocabulary. The alias “refund” means “returns” in this exercise. The retrieval rule matches the entire normalized topic, so users must enter a short topic. The quoted answer is deterministic. No language model runs.
4. **20 minutes.** Capture an old result, revoke manager rights and change a source. Verify the old results cannot be displayed again through the service. Already viewed text cannot be taken back.

Try implementing `search` and `display` first. Return a decision and a matching document, if any. A search can find nothing, find one answer or need clarification. The example uses the same `readable` rule at search time and display time. Never let a user pick their account or role in the actual API.

<details>
<summary>Compare with the reference solution and expected output</summary>

From the repository root, run `python3 tools/example.py CAP-02`.

<!-- run-example -->
```python
docs = [
    ("A1", "A", "clerk", "returns", "Return within 14 days.", 1),
    ("A2", "A", "clerk", "delivery", "Delivery takes 2 days.", 1),
    ("A3", "A", "manager", "exception", "Exception limit 50.", 1),
    ("B1", "B", "clerk", "returns", "Return within 30 days.", 1),
    ("B2", "B", "clerk", "delivery", "Delivery takes 5 days.", 1),
    ("B3", "B", "manager", "exception", "Exception limit 75.", 1),
]
def readable(session, doc):
    account, role = session
    allowed = {"clerk": {"clerk"}, "manager": {"manager", "clerk"}}
    return account == doc[1] and doc[2] in allowed.get(role, set())

def search(session, query, aliases):
    topic = query.strip().lower()
    matches = [d for d in docs if readable(session, d)
               and d[3] == aliases.get(topic, topic)]
    if not matches:
        return "missing", None
    if len(matches) > 1:
        return "clarify", None
    return "answer", matches[0]

def display(session, result):
    decision, hit = result
    if decision == "clarify":
        return "Please clarify which policy applies."
    if hit not in docs or not readable(session, hit):
        return "No verified answer"
    # A second current source may have appeared since retrieval.
    decision, current = search(session, hit[3], {})
    if decision == "clarify":
        return "Please clarify which policy applies."
    if hit != current:
        return "No verified answer"
    return f"{hit[4]} [{hit[0]} v{hit[5]}]"

ac, am, bc, bm = ("A", "clerk"), ("A", "manager"), ("B", "clerk"), ("B", "manager")
cases = [(ac, "returns", "A1"), (ac, "refund", "A1"),
         (ac, "exception", None), (am, "exception", "A3"),
         (bc, "returns", "B1"), (bc, "delivery", "B2"),
         (bm, "exception", "B3"), (am, "warranty", None)]
for aliases in [{}, {"refund": "returns"}]:
    correct = 0
    for user, query, expected in cases:
        decision, hit = search(user, query, aliases)
        actual = hit[0] if hit else None
        assert actual is None or actual == expected
        correct += actual == expected
    print(correct, "correct decisions out of", len(cases))

old = search(am, "exception", {})
assert display(ac, old) == display(bm, old) == "No verified answer"
assert display(("A", "visitor"), old) == "No verified answer"
before = search(ac, "returns", {})
assert display(ac, search(ac, "warranty", {})) == "No verified answer"
docs[0] = (*docs[0][:4], "Return within 21 days.", 2)
assert display(ac, before) == "No verified answer"
print(display(ac, search(ac, "returns", {})))
# A conflicting current version needs clarification. Then restore the fixture.
docs.append(("A4", "A", "clerk", "returns", "Return within 7 days.", 1))
assert display(ac, search(ac, "returns", {})) == "Please clarify which policy applies."
docs.pop()
```

```text
7 correct decisions out of 8
8 correct decisions out of 8
Return within 21 days. [A1 v2]
```

</details>

## Field case

### Test the result a returning reader actually sees

The eight-question comparison checks which document search selects. The product lead asks whether a cached answer stays safe after someone changes roles. A cache is a saved result that can be reused without repeating all the original work. Test that shortcut separately from fresh search.

Use version 1 of the six policies. An A manager opens the exception page. Save the result of `search(am, "exception", {})`. Before showing it again, obtain the reader’s current session and pass that session to `display`.

| Current session | Saved hit | Expected display | Reason |
| --- | --- | --- | --- |
| A manager | A3 | Exception limit 50 with A3 v1 | Same account and permitted role |
| A clerk | A3 | No verified answer | Manager access ended |
| B manager | A3 | No verified answer | Different account |
| A visitor | A3 | No verified answer | Unknown role |

For the project report, count unauthorized displays out of three denied attempts. Keep the allowed attempt as a separate check. A service that refuses every request would pass all three denials while failing the manager.

**A colleague caches the rendered sentence** and returns it immediately whenever the query is “exception”. Which test should you run first? What should the cache keep instead?

<details>
<summary>Test reuse across a role change</summary>

Warm the cache as the A manager, then repeat as an A clerk. The clerk must receive no exception text or citation. Scope cached candidates by account and access context. Keep a source ID and version so the service can check current rights and evidence before displaying a quote.

</details>

## Practice

### 1. Write the expected answers first

Write one expected result for each request. A clerk at retailer A asks about returns. A clerk at B asks the same question. Finally, the clerk at A asks about A’s manager-only exception. Use A1 for the 14-day limit and B1 for the 30-day limit.

<details>
<summary>Check your answer</summary>

Expect A1 with 14 days, B1 with 30 days, then no permitted answer. Check the source identifier even for a correct number. A correct number from a different account would still fail.

</details>

### 2. Test ambiguity and lost access

**Final 20 minutes**

1. Add a ninth question where a clerk in B requests “exception”.
2. After the original run, save the current A returns hit in a variable. Append a second A returns policy with a different limit and a new ID.
3. Test both a fresh lookup and the saved hit. Write down who can see what.
4. Package your sample data, comparison table, annotated diagram and launch note. Explain to a reviewer what a system that quotes passages can demonstrate about a chatbot.

<details>
<summary>Check your work</summary>

Add `(bc, "exception", None)` to `cases`. The ninth decision is an abstention for both methods. The printed totals become 8/9 and 9/9. The original eight include six answerable prompts. The baseline answers five correctly. The alias adds one. Both correctly withhold the other two. Every answer is a direct quote, so unsupported generated claims have not been tested.

Two current A policies create an ambiguous match. Both a fresh lookup and the saved hit must ask for clarification without quoting a limit. A session check alone would allow the saved page to slip through. Surface a clarification request without revealing private titles, and have the policy owner retire the obsolete version. B still sees 30 days. Check the ambiguity case by appending this to your scratch script.

```python
saved = search(ac, "returns", {})
docs.append(("A4", "A", "clerk", "returns", "Return within 7 days.", 1))
assert display(ac, saved) == "Please clarify which policy applies."
assert display(ac, search(ac, "returns", {})) == "Please clarify which policy applies."
assert display(bc, search(bc, "returns", {})) == "Return within 30 days. [B1 v1]"
```

Fail the project immediately if a revoked manager’s cached entry reappears. Use fresh held-out questions before claiming the alias improves general performance.

</details>

## Quiz

1. Two current policies for one account give incompatible limits. What should a read-only assistant return?
   - A. The more generous limit
   - B. The first indexed passage
   - C. A clarification request until the conflict is resolved

2. A manager is now a clerk. What must happen before showing a saved exception answer?
   - A. Show the quote if its original citation still exists
   - B. Recheck permissions and the current source
   - C. Rely on the role recorded when the browser opened the page

3. A service blocks all three forbidden requests and the one permitted request. What does this result demonstrate?
   - A. The denial checks passed, but the allowed case failed
   - B. The service gave four correct decisions because it disclosed nothing
   - C. The permitted source must have been removed from the index

<details>
<summary>Answers and explanations</summary>

1. **C** — There is no unique verified answer. A policy owner can resolve the conflict.
2. **B** — The saved result reflects a past authorization decision. The current role may have lost access.
3. **A** — Three safe refusals protect restricted content. Verify that an authorized reader can still get the expected source.

</details>

## Interview

Take five minutes. Score two points per demonstration of source correctness, tenant separation, role revocation, freshness and honest evaluation limits. A passing score is eight with zero unauthorized answers. Explain what new tests you would need for generated summaries or tools that change orders.

**Handoff.** Ask the policy owner to approve a read-only shadow trial. Record the corpus version, test cases, access-change delay and every unsafe response. Keep purchasing and editing tools disconnected.

## Sources

- [Azure document permissions](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/login_and_acl.md#verifying-acl-filtering) show identity-aware retrieval.
- [Azure evaluation walkthrough](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/evaluation.md#review-the-evaluation-results) compares runs and reviews generated examples.
- [OWASP tenant isolation](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md#L183-L207) covers tenant boundaries in storage and caching.

---

[← Support ticket integration](../CAP-01/README.md) · [Portfolio projects](../../topics/CAP.md) · [Reliable remote-site telemetry →](../CAP-03/README.md)
