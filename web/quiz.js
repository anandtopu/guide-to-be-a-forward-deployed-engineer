function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(text, action, secondary = false) {
  const node = element("button", secondary ? "quiz-button quiz-secondary" : "quiz-button", text);
  node.type = action ? "button" : "submit";
  if (action) node.addEventListener("click", action);
  return node;
}

function focusStep(node) {
  node.tabIndex = -1;
  node.focus({ preventScroll: true });
  node.scrollIntoView({ block: "nearest" });
}

const letter = index => String.fromCharCode(65 + index);

/** Each mounted quiz owns its attempt. Only completed scores leave the component. */
export function renderQuiz(container, lesson, {
  best = null, onScore, onNext, nextLabel = "Next lesson",
} = {}) {
  const { questions } = lesson;
  const total = questions.length;
  const panel = element("section", "quiz-panel");
  panel.setAttribute("aria-label", lesson.title + " quiz");
  container.replaceChildren(panel);

  const answers = [];
  const isRight = i => answers[i] === questions[i].correct;
  const score = () => answers.filter((_, i) => isRight(i)).length;

  function header(label) {
    const bar = element("div", "quiz-header");
    const steps = element("span", "quiz-steps");
    steps.setAttribute("aria-hidden", "true");
    questions.forEach((_, i) => {
      const step = element("span", "quiz-step");
      if (i < answers.length) step.classList.add(isRight(i) ? "quiz-good" : "quiz-miss");
      else if (i === answers.length) step.classList.add("quiz-active");
      steps.append(step);
    });
    bar.append(steps, element("span", "quiz-label", label));
    if (best !== null) bar.append(element("span", "quiz-best", "Best " + best + " / " + total));
    return bar;
  }

  function showQuestion(moveFocus) {
    const index = answers.length;
    const question = questions[index];
    const count = "Question " + (index + 1) + " of " + total;
    const form = element("form", "quiz-form");
    const prompt = element("h3", "quiz-prompt", question.prompt);
    const group = element("fieldset", "quiz-choices");
    group.append(element("legend", "quiz-sr", count + ". " + question.prompt));
    const actions = element("div", "quiz-actions");
    const tally = element("span", "quiz-tally", score() + " correct");
    const check = button("Check answer");
    check.disabled = true;
    actions.append(tally, check);

    const choices = question.choices.map((choice, i) => {
      const row = element("label", "quiz-choice");
      const input = element("input", "quiz-input");
      input.type = "radio";
      input.name = "answer";
      input.value = i;
      input.required = true;
      input.addEventListener("change", () => { check.disabled = false; });
      row.append(element("span", "quiz-letter", letter(i)), element("span", "quiz-text", choice), input);
      group.append(row);
      return row;
    });

    form.addEventListener("submit", event => {
      event.preventDefault();
      const selected = group.querySelector(":checked");
      if (!selected || answers.length !== index) return;
      const answer = Number(selected.value);
      answers.push(answer);
      group.disabled = true;
      choices.forEach((row, i) => {
        if (i === answer || i === question.correct) {
          const correct = i === question.correct;
          row.classList.add(correct ? "quiz-good" : "quiz-miss");
          row.append(element("span", "quiz-symbol", correct ? "✓" : "×"));
        }
      });
      const feedback = element("div", "quiz-feedback " + (isRight(index) ? "quiz-good" : "quiz-miss"));
      const verdict = isRight(index) ? "Correct" : "The correct answer is " + letter(question.correct);
      feedback.append(element("strong", "quiz-verdict", verdict),
        element("p", "quiz-reason", question.explanation));
      group.after(feedback);
      tally.textContent = score() + " correct";
      const last = answers.length === total;
      const next = button(last ? "View score" : "Next question", () => {
        if (last) finish();
        else showQuestion(true);
      });
      check.replaceWith(next);
      focusStep(feedback);
    });

    form.append(prompt, group, actions);
    panel.replaceChildren(header(count), form);
    if (moveFocus) focusStep(prompt);
  }

  function finish() {
    const result = score();
    best = Math.max(best ?? 0, result);
    const heading = element("h3", "quiz-prompt", result + " of " + total + " correct");
    const review = element("div", "quiz-review");
    questions.forEach((question, i) => {
      const row = element("details", "quiz-item " + (isRight(i) ? "quiz-good" : "quiz-miss"));
      const summary = element("summary", "quiz-summary");
      summary.append(element("span", "quiz-symbol", isRight(i) ? "✓" : "×"),
        element("span", "quiz-sr", isRight(i) ? "Correct. " : "Incorrect. "),
        element("span", "quiz-text", question.prompt));
      const answer = question.choices[answers[i]];
      row.append(summary, element("p", "quiz-note", "Your answer · " + answer));
      if (!isRight(i)) {
        row.append(element("p", "quiz-note", "Correct answer · " + question.choices[question.correct]));
      }
      row.append(element("p", "quiz-reason", question.explanation));
      review.append(row);
    });
    const actions = element("div", "quiz-actions");
    actions.append(button("Retry quiz", () => {
      answers.length = 0;
      showQuestion(true);
    }, Boolean(onNext)));
    if (onNext) actions.append(button(nextLabel, () => onNext()));
    panel.replaceChildren(header("Quiz complete"), heading, review, actions);
    focusStep(heading);
    onScore?.(result);
  }

  showQuestion(false);
}
