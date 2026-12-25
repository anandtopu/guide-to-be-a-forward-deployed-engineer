# CAP-02 · Permission-aware knowledge assistant

[Home](../../README.md) · [Catalog](../../CATALOG.md) · **120 minutes** · Builds on [EVA-03](../EVA-03/README.md), [RET-05](../RET-05/README.md), [AGT-04](../AGT-04/README.md)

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

### Build the evaluation first

1. **20 minutes.** Write six one-fact pages using the table in the program. Rows contain document ID, account, minimum role, topic, statement and version. Assume the manager inherits clerk access. Treat the caller’s session as verified by a trusted service.
2. **25 minutes.** Create the eight questions below with an expected source or `None`. Lock these expectations before comparing search methods. Include both accounts, a restricted question and a missing topic.
3. **35 minutes.** Compare direct topic lookup with a small controlled vocabulary. The alias “refund” means “returns” in this exercise. The retrieval rule matches the entire normalized topic, so users must enter a short topic. The quoted answer is deterministic. No language model runs.
4. **20 minutes.** Capture an old result, revoke manager rights and change a source. Verify the old results cannot be displayed again through the service. Already viewed text cannot be taken back.

Try implementing the two functions first. The example uses the same `readable` rule at search time and display time. Never let a user pick their account or role in the actual API.

Run the example from the guide root with `python3 tools/example.py CAP-02`.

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
    return matches[0] if len(matches) == 1 else None

def display(session, hit):
    if hit not in docs or not readable(session, hit):
        return "No verified answer"
    # A second current source may have appeared since retrieval.
    if search(session, hit[3], {}) != hit:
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
        hit = search(user, query, aliases)
        actual = hit[0] if hit else None
        assert actual is None or actual == expected
        correct += actual == expected
    print(correct, "correct decisions out of", len(cases))

old = search(am, "exception", {})
assert display(ac, old) == display(bm, old) == "No verified answer"
assert display(("A", "visitor"), old) == "No verified answer"
before = search(ac, "returns", {})
docs[0] = (*before[:4], "Return within 21 days.", 2)
assert display(ac, before) == "No verified answer"
print(display(ac, search(ac, "returns", {})))
```

```text
7 correct decisions out of 8
8 correct decisions out of 8
Return within 21 days. [A1 v2]
```

## Practice

**Final 20 minutes.** Add a ninth question where a clerk in B requests “exception”. After the original run, save the current A returns hit in a variable, then append a second A returns policy with a different limit and a new ID. Test both a fresh lookup and the saved hit. Write down who can see what. Package your fixture, comparison table, annotated diagram and launch note. Include a message for the reviewer who expects a fluent chatbot.

<details>
<summary>Check your work</summary>

The ninth decision is an abstention for both methods. The original eight include six answerable prompts. The baseline answers five correctly. The alias adds one. Both correctly withhold the other two. Every answer is a direct quote, so unsupported generated claims have not been tested.

Two current A policies create an ambiguous match. Both the fresh search and the saved hit must produce no verified answer. A session check alone would allow the saved page to slip through. Surface a clarification request without revealing private titles, and have the policy owner retire the obsolete version. B still sees 30 days. Check the ambiguity case by appending this to your scratch script.

```python
saved = search(ac, "returns", {})
docs.append(("A4", "A", "clerk", "returns", "Return within 7 days.", 1))
assert display(ac, saved) == "No verified answer"
assert search(ac, "returns", {}) is None
assert display(bc, search(bc, "returns", {})) == "Return within 30 days. [B1 v1]"
```

Fail the project immediately if a revoked manager’s cached entry reappears. Use fresh held-out questions before claiming the alias improves general performance.

</details>

## Interview

Take five minutes. Score two points per demonstration of source correctness, tenant separation, role revocation, freshness and honest evaluation limits. A passing score is eight with zero unauthorized answers. Explain what new tests you would need for generated summaries or tools that change orders.

**Handoff.** Ask the policy owner to approve a read-only shadow trial. Record the corpus version, test cases, access-change delay and every unsafe response. Keep purchasing and editing tools disconnected.

## Sources

- [Azure document permissions](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/login_and_acl.md) show identity-aware retrieval.
- [Azure evaluation walkthrough](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/evaluation.md) compares runs and reviews generated examples.
- [OWASP tenant isolation](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md) covers tenant boundaries in storage and caching.
