# Write and review one lesson

[Catalog](CATALOG.md) · [Research index](SOURCES.md) · [Lesson template](templates/lesson.md)

One contribution should let a learner **do one new thing** and explain why it matters to a customer. Work from the repository root with Python 3.10+ and SQLite 3.25+. Use separate sessions for research, writing and independent review when needed.

## 1. Choose a topic

```sh
python3 tools/roadmap.py next
python3 tools/roadmap.py path CAP-01
```

`next` shows up to three planned topics whose direct prerequisites have lessons, in catalog order. A draft on disk is labeled. `path` lists a goal and all its prerequisites, including the gaps. You may choose any planned topic that fits the current project. Check open work before starting a second draft.

The [catalog](CATALOG.md) is the backlog. An unlinked skill is a brief. A new folder on your branch holds the draft. Link the skill when the lesson is ready for review. A link on the main branch should mean someone has checked the lesson. Use a branch or pull request for work across sessions.

## 2. Research the decision

Find at least two credible sources. Prefer specifications, official guides, public assessments and code or tests that demonstrate the behavior. Open the relevant section. For a job claim, distinguish an archived description from current hiring policy. Keep short notes on the link, version, evidence, assumptions and what you could not verify. Write your own scenario and examples. Never include real customer records, tokens or confidential interview content.

## 3. Start and finish a draft

For example, the command below was used to illustrate drafting DSC-02. Replace that ID with a plain title’s ID. Existing lessons are protected against overwriting.

```sh
python3 tools/roadmap.py new DSC-02
```

The command fills in the catalog details in `lessons/DSC-02/README.md`. It refuses to overwrite existing work. Resume an existing draft by opening that file. Replace every `TODO`. A full lesson includes a short introduction, a worked example, a text explanation of the diagram, an independent task, a checkable answer, an interview drill and a handoff.

For short standalone examples, place `<!-- run-example -->` on the line immediately before one fenced `python` block. Follow the block with a fenced `text` block containing its exact stdout. Include assertions for both success and a likely failure. Run it with `python3 tools/example.py DSC-02` using your lesson ID. Use standard input only for the script itself. Keep it deterministic, offline and independent of the current directory. Read code before running it. Temporary directories do not sandbox it.

For larger coding projects, include runnable code, a tiny synthetic fixture if needed and local `test_*.py` files using `unittest`. Cover success, invalid input and the customer’s most costly failure. Keep practice answers separate from the starter. Show commands from the repository root, exact expected output and common fixes. Prefer offline examples. State costs and supply a simulation if discussing a paid integration.

Change only the relevant skill cell to a link using the existing title, for example `[Stakeholders and decision rights](lessons/DSC-02/README.md)`. Keep four columns, an em dash (`—`) for no prerequisites and comma-separated prerequisite IDs that occur earlier. Avoid literal pipe characters within table cells. Add substantive new references to [SOURCES.md](SOURCES.md).

## 4. Test, review and publish

```sh
python3 tools/check.py
git diff --check
git status --short
```

The checker validates IDs, prerequisite order, linked lesson paths, required sections, diagram blocks, source count and local inline file links. It executes marked examples, compares the output and runs the tool and lesson test suites separately. It intentionally fails on an unlinked draft. A successful run cannot establish source accuracy, working fragment links, diagram rendering or educational quality.

Have someone other than the author repeat the exercise. Review the diff including new files.

- [ ] A learner with the listed prerequisites can state the goal and complete the steps without hidden setup.
- [ ] The diagram renders and the accompanying text conveys the same information.
- [ ] Each source opens and supports the claim. Estimates and simulations are labeled.
- [ ] The worked output matches a fresh run. The practice check distinguishes an incorrect answer from a correct one. Test counts are positive for each suite.
- [ ] The task includes a realistic failure, an operational response and a client-facing decision.
- [ ] The interview scoring criteria reward reasoning, observable results and explicit uncertainty.
- [ ] No customer data, scratch answers, generated caches or secrets are in the diff.

Capture the decision with the change using the note below. Fix any failures, rerun affected checks and get a second look. Publish only the reviewed version through the repository’s normal review process. After merging, run `next` again.

## Continue in a later session

Copy this prompt and replace the topic ID. A reviewer can use the same prompt with the final instruction changed to “Review only.”

```text
Prepare one FDE lesson for DSC-02. Read CONTRIBUTING.md, its CATALOG.md row,
prerequisites and any existing draft first. Open two reliable sources and
summarize what they establish. Use an original customer case. Follow the
template and include a hands-on task, a way to fail, a worked answer and
an interview rubric. Run the example and python3 tools/check.py. Ask for
independent review and record the results and next topic. Stop before
publication unless authorized.
```

Save a short handoff in the draft pull request or your session notes. This is useful even when work stops mid-lesson.

```text
Topic and stage
Sources checked and remaining uncertainty
Files changed and artifact a learner should produce
Commands, expected vs observed results and test counts
Reviewer findings and corrections
Decision (revise or ready), next action and next topic
```
