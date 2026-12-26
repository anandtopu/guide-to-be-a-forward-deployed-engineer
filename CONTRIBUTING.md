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

When all lessons are available, first propose a new skill in the relevant section of `CATALOG.md`. Give it a unique ID and put it after all prerequisites. For example, to add a lesson on interviewing a second shift, insert this row below DSC-05.

```markdown
| DSC-06 | Interview a second shift | DSC-03 | Compare two shifts and identify one assumption that fails overnight. |
```

After adding the row, create a draft. Use the new ID throughout.

```sh
python3 tools/roadmap.py new DSC-06
```

The command fills in the catalog details in `lessons/DSC-06/README.md`. It refuses to overwrite existing work. Resume an existing draft by opening that file. Replace every `TODO`. Use [DSC-02](lessons/DSC-02/README.md) as a short example of the layout.

- Give the lesson one level: Basic, Intermediate or Advanced. A lesson may build only on lessons at its own level or below. Put the level right after the minutes, then an optional format (Field exercise, Timed interview or Project), then the tools.
- Open with **Before you start**. List the skills the lesson assumes and link every prerequisite lesson, or a free outside primer for skills the guide does not teach. Under **Words to know**, define four to eight terms as `- **Term.** Plain definition.` and end each with `New in this lesson.` or `Taught in` and a link to the lesson, or with nothing for an everyday technical word. Add a two-question **Ready check** with hidden answers. The glossary is built from these lists.
- Continue with a goal, an everyday explanation and a customer scenario. Write for a reader who has only the listed prerequisites. Define new terms as they appear. The offline quiz uses the first two paragraphs of the key idea and scenario for review.
- Make the worked example readable with the code closed. Show actual input, an intermediate decision, the outcome and why it follows. Include at least two diagrams in the lesson, each with a text explanation. Say what the diagram shows without left, right, upper or lower, because a phone gets a different layout. Give every line or bar series in a chart a name, such as `line "With caching" [20, 22]`. Then end the worked example with a short table of common mistakes.
- Add a **Field case** before Practice. Start with a plain-text third-level heading that names a second customer problem. Walk through a realistic input and the consequences of a decision. Change one constraint, let the learner decide, then explain the outcome inside a details block. Link to the case from the topic guide. Cite the source for the underlying behavior and identify any local policy or simulated numbers.
- Give at least three numbered exercises titled `### 1. Basic · Name`, `### 2. Intermediate · Name` and `### 3. Advanced · Name`. Start with a quick prediction, change one constraint for a hands-on task, then set a realistic task that adds a production constraint or combines an earlier lesson. Give each its own expandable answer. Keep any required input visible before the solution.
- Write three multiple-choice questions with three distinct choices each. Include all the facts needed to solve them. Use the template’s numbering and indentation, one line per choice. Give one correct letter and a reason for every answer inside the details block. Vary the correct position.
- Follow the quiz with a scored interview prompt and a short customer handoff.
- Close with **Go deeper**, which has four parts in this order. **In the field** says what changes on a real project. **A real case** summarizes a public, linked incident report, case study or open-source implementation in your own words. **Project task** sets a build in three steps with an acceptance check for each. **Keep learning** lists at least three annotated links.
- End with sources and links to the adjacent lessons.

For short standalone examples, place `<!-- run-example -->` on the line immediately before one fenced `python` block. Follow the block with a fenced `text` block containing its exact stdout. Include assertions for both success and a likely failure. Use standard input only for the script itself. Keep it deterministic, offline and independent of the current directory. Read code before running it. Temporary directories do not sandbox it.

For larger coding projects, include runnable code, a tiny synthetic fixture if needed and local `test_*.py` files using `unittest`. Cover success, invalid input and the customer’s most costly failure. Keep practice answers separate from the starter. Show commands from the repository root, exact expected output and common fixes. Prefer offline examples. State costs and supply a simulation if discussing a paid integration.

Change only the relevant skill cell to a link using the existing title, for example `[Interview a second shift](lessons/DSC-06/README.md)`. Keep four columns, an em dash (`—`) for no prerequisites and comma-separated prerequisite IDs that occur earlier. Avoid literal pipe characters within table cells. Add substantive new references to [SOURCES.md](SOURCES.md). The lesson list in the [topic guide](topics/DSC.md) is generated, so you do not edit it. Revise the guide’s hand-written sections (Why this matters, Before you start, Topic project and Go further) if the new lesson changes them. Update counts wherever they appear in prose. If the lesson changes what a stage covers, add or replace a question in [CHECKPOINTS.md](CHECKPOINTS.md).

## 4. Test, review and publish

After linking the draft on your branch, run its example with `python3 tools/example.py DSC-06` using the new ID. After changing a lesson’s quiz, introduction or catalog title, run the first command below to update [quiz.html](quiz.html). This file works on its own. Its generated question data comes from the lessons. Edit the Markdown for content changes and keep any interface changes outside the generated block. Run the remaining checks before publication.

```sh
python3 tools/quiz.py
python3 tools/maps.py
python3 tools/levels.py
python3 tools/glossary.py
python3 tools/check.py
git diff --check
git status --short
```

`tools/maps.py` redraws the lesson map in each topic guide from the catalog. Run it after adding a lesson, a title or a prerequisite, and leave the generated block alone. `tools/levels.py` rebuilds the lesson list in each topic guide, grouped by level, and the level tables in the study plans. `tools/glossary.py` rebuilds [GLOSSARY.md](GLOSSARY.md) from each lesson’s words to know.

The checker validates IDs, prerequisite order, linked lesson paths, ordered lesson sections, levels and prerequisites that respect them, the parts of Before you start and Go deeper, three graded exercises with hidden answers, quiz structure, workbook freshness, diagram blocks, source count and local inline file links. It executes marked examples, compares the output and runs the tool and lesson test suites separately. It intentionally fails on an unlinked draft. A successful run cannot establish source accuracy, working fragment links, diagram rendering or educational quality.

Have someone other than the author repeat the exercise. Review the diff including new files.

- [ ] A learner with the listed prerequisites can state the goal and complete the steps without hidden setup.
- [ ] The diagram renders and the accompanying text conveys the same information.
- [ ] Each source opens and supports the claim. Estimates and simulations are labeled.
- [ ] The worked output matches a fresh run. The practice check distinguishes an incorrect answer from a correct one. Test counts are positive for each suite.
- [ ] A reviewer solved each quiz question independently. In the offline file, a correct and an incorrect choice both show the expected explanations.
- [ ] The task includes a realistic failure, an operational response and a client-facing decision.
- [ ] The interview scoring criteria reward reasoning, observable results and explicit uncertainty.
- [ ] No customer data, scratch answers, generated caches or secrets are in the diff.

Capture the decision with the change using the note below. Fix any failures, rerun affected checks and get a second look. Publish only the reviewed version through the repository’s normal review process. After merging, run `next` again.

## 5. Update the website

The [learning website](https://anandtopu.github.io/guide-to-be-a-forward-deployed-engineer/) reads these same lessons at build time. Follow the [local site checks](web/README.md#check-and-publish) before merging. Every push to `main` automatically tests, builds and publishes the guide. Check the [workflow run](https://github.com/anandtopu/guide-to-be-a-forward-deployed-engineer/actions/workflows/pages.yml) for your commit, then open the changed lesson on the live site.

## Continue in a later session

Copy this prompt and replace the topic ID. A reviewer can use the same prompt with the final instruction changed to “Review only.”

```text
Prepare one FDE lesson for DSC-06. Read CONTRIBUTING.md, its CATALOG.md row,
prerequisites and any existing draft first. Open two reliable sources and
summarize what they establish. Use an original customer case. Follow the
template with a level, Before you start, a worked example, a field case, three graded
exercises, an explained three-question quiz, an interview rubric and Go deeper.
Run the example, the four generators in section 4 and python3 tools/check.py. Ask for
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
