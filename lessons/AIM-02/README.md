# AIM-02 · Tokens, attention and generation

[Home](../../README.md) / [Models and prompts](../../topics/AIM.md) / Lesson 2 of 7

**50 minutes** · Basic · Builds on [AIM-01](../AIM-01/README.md)

**Goal.** Explain how a model chooses the next piece of text and leave room for its reply.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This lesson opens up a language model and follows one piece of text through it. Every number is small enough to work out by hand. The examples need Python 3.10 or later and no network.

Every company, message and number here is fictional, apart from the public code and the links under [Go deeper](#go-deeper).

**You should be able to**

- Say what a model is and how training differs from prediction. [AIM-01](../AIM-01/README.md#how-it-works) teaches this.
- Multiply and add decimals, such as 0.6 × 0.5 = 0.3, and read a probability as a share between 0 and 1. The [Probability page at Math is Fun](https://www.mathsisfun.com/data/probability.html) covers it.
- Work out a weighted average, where some values count for more than others. The [Weighted Mean page](https://www.mathsisfun.com/data/weighted-mean.html) takes ten minutes.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Large language model.** A model trained on a very large amount of text to predict what comes next. Chat assistants are built on one. New in this lesson.
- **Token (text).** A piece of text that a model handles as one unit. It can be a word, part of a word or a punctuation mark. New in this lesson.
- **Embedding.** A list of numbers that a model uses to stand for a token or a longer piece of text. New in this lesson.
- **Attention.** The step in which a model decides how much each token so far should count toward the next prediction. New in this lesson.
- **Context window.** The largest number of tokens a model can work with at once. It has to hold your input and the reply. New in this lesson.
- **Sampling.** Choosing the next token by a random draw in which likelier tokens come up more often. New in this lesson.
- **Temperature.** A setting that makes sampling stick closer to the likeliest token or spread out over more of them. New in this lesson.
- **Probability.** A number from 0 to 1 that says how likely one option is. The probabilities of all the options add up to 1.

**Ready check**

<details>
<summary>1. In AIM-01, who wrote the table of word points that the classifier used?</summary>

Nobody wrote it by hand. Training produced it from labeled examples. A language model is the same kind of thing on a far larger scale: its numbers came from training on text. If that felt unfamiliar, reread [How it works in AIM-01](../AIM-01/README.md#how-it-works).

</details>

<details>
<summary>2. You pick a random number between 0 and 1. How often does it land below 0.25?</summary>

A quarter of the time, because 0.25 is a quarter of the way from 0 to 1. This lesson uses exactly that draw to choose between two words. If it was not obvious, read the [Probability page](https://www.mathsisfun.com/data/probability.html) first.

</details>

**Pick your path.** New to language models: read in order. Know what a token and a context window are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Your phone keyboard suggests the next word as you type. A **large language model** does the same job with far more skill. It looks at the text so far, works out how likely each possible next piece is, picks one, adds it to the text and repeats. A whole reply is built that way, one piece at a time. Each piece is called a **token**. A token can be shorter than a word.

A model’s **context window** limits how many tokens it can work with at once, and the reply has to fit inside it too. Picture a meeting summary tool that can use 100 units. The notes take 70 and the instructions take 10. If the summary needs 15, there are only 5 left for an example. An example of 8 units would push the request over budget.

Five words describe the whole journey. Each has a plain meaning and a small number you will see again below.

| Word | Plain meaning | In this lesson |
| --- | --- | --- |
| **Token** | A piece of text the model treats as one unit | “parcel” is token 0 and “late” is token 1 |
| **Embedding** | The list of numbers that stands for a token | “parcel” is (1, 0) and “late” is (0, 1) |
| **Attention** | Deciding how much each token so far counts | 0.25 for “parcel” and 0.75 for “late” |
| **Sampling** | Picking the next token by a weighted random draw | A draw of 0.10 gives “arrived” and 0.80 gives “delayed” |
| **Context window** | The space shared by the input and the reply | 16 units in total |

A customer cares for four practical reasons. Limits and bills are counted in tokens. A reply stops mid-sentence when its share of the window runs out. The same question can get two different answers. And a fluent reply is only likely text. The model that writes “your parcel arrived” has not looked at any parcel.

## Scenario

A help desk wants a short shipping update drafted for each customer message. The team lead has two complaints. “Sometimes the reply stops in the middle of a sentence. And yesterday the same message got two different replies. Is it broken?”

Nothing is broken. Both complaints follow from how the model works. Long demonstrations in the request sometimes crowd out the actual reply, and the model picks each token with a random draw. Your task is to trace one generation step by hand and then allocate enough room for the answer. You succeed when you can show the team lead where the variation comes from and how many units are left for examples.

To keep the arithmetic visible, this lesson’s model has a window of 16 units, a vocabulary of a few words and embeddings with two numbers each. A real model works the same way with far larger numbers.

### How it works

Follow the customer message “parcel late” through the model. There are seven stops.

```mermaid
flowchart TD
    A[Text so far] --> B[Split into tokens]
    B --> C[Look up one embedding per token]
    C --> D[Attention blends the embeddings]
    D --> E[Score every possible next token]
    E --> F[Turn scores into probabilities]
    F --> G[Pick one token]
    G --> H[Add it to the text]
    H --> I{Stop token or limit reached}
    I -->|No| C
    I -->|Yes| J[Return the reply]
```

The diagram shows a loop. The text so far is split into tokens. Each token is swapped for its embedding. Attention blends the embeddings. The model scores every possible next token and turns the scores into probabilities. One token is picked and added to the text. If that token is the stop token, or a length limit has been reached, the reply is returned. Otherwise the loop runs again from the embedding step. The new token already has an ID, so the text does not need splitting a second time.

#### Step 1. Text becomes tokens

A **tokenizer** cuts text into tokens. It is a separate small program that comes with each model. Common words are usually one token. Rare or long words are cut into pieces. The documentation for one widely used tokenizer says its encodings tend to split “encoding” into pieces like “encod” and “ing”. A space or a punctuation mark usually belongs to a token as well.

Two consequences matter to you. Tokens are not words, so a word count is only a rough guide. As a rule of thumb, one token is about three to four characters of English, and the figure changes with the language and with the model. Each model family also has its own tokenizer, so the same text can have a different token count on a different model.

This lesson treats each word as one token. “parcel late” is two tokens.

#### Step 2. Tokens become IDs, and IDs become embeddings

The model keeps a fixed list of every token it knows, called its **vocabulary**. A token’s position in that list is its **token ID**. Here “parcel” is ID 0 and “late” is ID 1. A real vocabulary is large. The small model GPT-2 has 50,257 tokens.

An ID is only an address. IDs 0 and 1 being next to each other says nothing about the words being related. To get something the model can calculate with, it looks up the ID in a table. Each row of the table is an **embedding**: a list of numbers that training has set for that token. Here the table has two rows.

| Token | ID | Embedding |
| --- | --- | --- |
| parcel | 0 | (1, 0) |
| late | 1 | (0, 1) |

Real embeddings hold hundreds or thousands of numbers. GPT-2’s smallest version uses 768 per token. Training tends to place tokens that are used in similar ways near each other, so you would expect “late” and “delayed” to have similar lists.

#### Step 3. Attention blends what came before

The model now has one embedding per token. To predict what follows “parcel late”, it has to combine them. Some earlier tokens matter more than others for the next word. **Attention** is the step that decides how much each one counts.

Think of writing the next sentence of an email. You glance back over what you wrote, and your eye rests longer on the words that matter for what comes next. Attention gives each earlier token a **weight**. The weights are positive and add up to 1, like slices of a pie.

Suppose the model finds that “parcel” matches what it needs with strength 1 and “late” with strength 3. In this lesson you turn strengths into weights by dividing each by the total. 1 ÷ 4 = 0.25 and 3 ÷ 4 = 0.75. Then you take a weighted average of the embeddings.

- 0.25 × (1, 0) = (0.25, 0)
- 0.75 × (0, 1) = (0, 0.75)
- Added together: (0.25, 0.75)

The blended list leans toward “late” because “late” had the larger weight.

Here is how a real model gets those strengths. The current position supplies a **query**, which describes what it is looking for. Each visible position supplies a **key** to compare against the query and a **value** to contribute. A better match between query and key earns a higher score. A calculation called **softmax** then turns the scores into positive weights that add up to 1. It does the same job as dividing by the total, and it also copes with scores of zero or below. The exact weights differ: softmax would turn 1 and 3 into about 0.12 and 0.88. The model multiplies each value by its weight and adds the results. A position can look only at itself and at earlier positions, never ahead.

A real model repeats this many times. GPT-2’s smallest version stacks 12 layers, and each layer runs 12 attention calculations side by side. Extra steps between the layers transform the lists further and keep track of word order.

> [!NOTE]
> Two sets of numbers in this lesson add up to 1, and they mean different things. Attention weights are spread over the tokens already in the input. Next-token probabilities are spread over the vocabulary. The first helps compute the second.

#### Step 4. Scores become probabilities for the next token

After the last layer, the model produces one score for every token in its vocabulary. Softmax turns those scores into probabilities. The result is a full list: this token 2%, that token 0.01%, and so on for every token the model knows.

The toy model skips the scoring. For this illustration only, read the blended list (0.25, 0.75) directly as the probabilities of two possible next words.

| Next word | Probability |
| --- | --- |
| arrived | 0.25 |
| delayed | 0.75 |

#### Step 5. One token is picked

There are two common ways to choose.

**Greedy decoding** always takes the likeliest token. Here that is “delayed”, every time.

**Sampling** makes a random draw in which each token’s chance equals its probability. Picture a number line from 0 to 1. The first quarter belongs to “arrived” and the rest belongs to “delayed”. Draw a random number. A draw of 0.10 lands in the first quarter and selects “arrived”. A draw of 0.80 selects “delayed”. Send the same message twice and the draws can differ. That is the team lead’s second complaint, and it is normal behavior.

**Temperature** changes the probabilities before the draw. A low temperature pushes more of the weight onto the likeliest token. A high temperature spreads it out. At a temperature of 0.5 the effect is the same as squaring each probability and rescaling so they add up to 1 again.

| | arrived | delayed | Total |
| --- | --- | --- | --- |
| Original | 0.25 | 0.75 | 1 |
| Squared | 0.0625 | 0.5625 | 0.625 |
| Rescaled by dividing by 0.625 | 0.10 | 0.90 | 1 |

“arrived” drops from one draw in four to one in ten. Replies become more predictable and less varied. Temperature changes nothing inside the model. It only reshapes the final list before the draw.

#### Step 6. The token is added and the loop repeats

The chosen token is added to the end of the text, and the whole text goes through the model again to choose the following token. A reply of 200 tokens is 200 trips around the loop. The loop ends when the model picks a special **stop token** that means “I am finished”, or when it reaches a length limit that the caller set.

```mermaid
sequenceDiagram
    participant A as Help desk app
    participant T as Tokenizer
    participant M as Model
    participant S as Sampler
    A->>T: Instructions and customer message
    T->>M: Token IDs
    M->>S: A probability for every possible next token
    S->>M: Chosen token added to the input
    M->>S: New probabilities
    S-->>A: Reply text and the reason it stopped
```

The diagram shows who does what. The app sends the instructions and the customer message to the tokenizer. The tokenizer hands token IDs to the model. The model gives the sampler a probability for every possible next token. The sampler picks one and adds it to the input, and the model produces new probabilities. This repeats. At the end the app receives the reply text together with the reason generation stopped.

That reason matters. “Finished” and “ran out of room” are different outcomes, and a reply that ran out of room is the team lead’s first complaint.

#### Step 7. Everything shares one window

The **context window** is the largest number of tokens the model can handle at once. The instructions, any examples, the customer’s message and the reply being written all sit in it together. Each new token of the reply uses one more unit.

So you budget. Reserve room for the reply first, then see what is left. With a window of 16 units:

| Part | Units | Running total |
| --- | --- | --- |
| Instructions | 6 | 6 |
| Customer message “parcel late” | 2 | 8 |
| Room reserved for the reply | 4 | 12 |
| Left for examples | 4 | 16 |

> [!WARNING]
> Reserve the reply’s room before you add examples. A request that fills the window with instructions and demonstrations leaves the model nowhere to write.

## Worked example

Before you read the steps, predict two things. With the weights 0.25 and 0.75, which word will greedy decoding choose? If the draw is 0.10, which word will sampling choose?

1. **Tokenize.** “parcel late” splits into `parcel` and `late`. Their IDs are 0 and 1.
2. **Look up embeddings.** ID 0 gives (1, 0). ID 1 gives (0, 1).
3. **Weigh.** The match strengths are 1 and 3. They total 4. The weights are 1 ÷ 4 = 0.25 and 3 ÷ 4 = 0.75.
4. **Blend.** Give “parcel” the pair (1, 0) and “late” the pair (0, 1). Weight the first by 0.25 and the second by 0.75. Adding the weighted pairs gives (0.25, 0.75), so the second coordinate dominates.
5. **Read off probabilities.** For this illustration only, use those numbers directly as probabilities for “arrived” and “delayed”.
6. **Pick.** Greedy decoding takes “delayed”, the larger of the two. Sampling depends on the draw. A draw of 0.10 falls in the first quarter and selects “arrived”. A draw of 0.80 selects “delayed”.
7. **Change the temperature.** At 0.5, square and rescale as in the table above. The probabilities become 0.10 and 0.90. The draw of 0.10 now sits exactly on the boundary and selects “delayed”, because “arrived” owns only the numbers below 0.10.
8. **Budget the shared window of 16 units.** Subtract six for instructions, two for “parcel late” and four for the reply. Four units remain for examples.

One failure is worth naming before you look at the code. If someone adds a fifth unit of examples, the request needs 6 + 2 + 5 + 4 = 17 units and no longer fits. Depending on the service, the request is refused or the reply is cut short.

This teaching model counts words and leaves out the extra computations that real models use to transform vectors, track word order and format messages.

The program prints five lines. The first shows the token IDs and the blended list. The second shows the two sampled words for draws of 0.1 and 0.8. The third is the greedy choice. The fourth shows the probabilities at temperature 0.5. The last is the number of units left for examples.

[ENG-02](../ENG-02/README.md) explains functions, lists, dictionaries and `assert`. These pieces may be new.

| Code | What it means |
| --- | --- |
| `"parcel late".split()` | Cut the text at the spaces into a list of words |
| `[{"parcel": 0, "late": 1}[w] for w in words]` | Build a list by looking up each word in a small dictionary |
| `[m / sum(match) for m in match]` | Divide each number by the total of the list |
| `zip(weights, vectors)` | Pair the first weight with the first vector, then the second with the second |
| `sum(w * v[j] for w, v in zip(...)) for j in range(2)` | For position 0 and then position 1, multiply each pair and add the results |
| `"arrived" if u < context[0] else "delayed"` | Choose between two values on one line |
| `p ** (1 / temperature)` | `**` means to the power of. At temperature 0.5 this squares `p` |
| `options[context.index(max(context))]` | Find the largest number, find its position, and take the word at the same position |
| `" ".join(f"{p:.2f}" for p in ...)` | Write each number with two decimal places and join them with spaces |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AIM-02`.

<!-- run-example -->
```python
words = "parcel late".split()
ids = [{"parcel": 0, "late": 1}[w] for w in words]
table = [(1, 0), (0, 1)]              # one row of numbers per token ID
vectors = [table[i] for i in ids]
match = [1, 3]                        # how well each token matches the need
weights = [m / sum(match) for m in match]
context = [sum(w * v[j] for w, v in zip(weights, vectors))
           for j in range(2)]
assert context == [0.25, 0.75]
# Treat these normalized coordinates as toy probabilities.
options = ("arrived", "delayed")
def draw(u):
    return "arrived" if u < context[0] else "delayed"

def sharpen(probs, temperature):
    powered = [p ** (1 / temperature) for p in probs]
    return [p / sum(powered) for p in powered]

def fits(examples):
    return 6 + len(words) + examples + 4 <= 16

assert fits(4) and not fits(5)
print(ids, context)
print(draw(0.1), draw(0.8))
print("greedy", options[context.index(max(context))])
print("temperature 0.5", " ".join(f"{p:.2f}" for p in sharpen(context, 0.5)))
print("example allowance", 16 - 6 - len(words) - 4)
```
```text
[0, 1] [0.25, 0.75]
arrived delayed
greedy delayed
temperature 0.5 0.10 0.90
example allowance 4
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Budgeting in words or characters | The estimate is off, and by a different amount for each language and model. A request that looked safe is rejected or the reply is cut | Count with the tokenizer or token counter of the exact model you will call |
| Filling the window with instructions and examples | The reply has no room and stops mid-sentence | Reserve the reply’s room first, then spend what is left |
| Showing a reply without checking why it stopped | A customer reads half a sentence | Read the stop reason on every response. Treat “ran out of room” as a failure and retry or fall back |
| Treating a different reply to the same message as a bug | Time is lost hunting for a fault that is not there | Expect variation from sampling. Test by running each case several times and checking every result |
| Treating a likely reply as a checked fact | “Your parcel arrived” goes out when nobody looked it up | Fetch the fact from a system of record and give it to the model, or check the reply against it |

## Field case

### The most likely first word leads to a weaker phrase

A warehouse asks why a reply generator keeps printing “parcel delivered” when another completion looks more likely overall. **Greedy decoding** selects the highest probability at each step. To score a whole phrase, multiply the probability of its first token by the probability of its second *given the first*. Each first token changes the next prediction.

Use this invented two-token generator. It always stops after the second token.

| First token | Probability | Possible next tokens and probabilities |
| --- | --- | --- |
| parcel | 0.60 | delivered 0.51, delayed 0.49 |
| shipment | 0.40 | delayed 0.95, delivered 0.05 |

```mermaid
flowchart LR
    S[Start] --> P[parcel 0.60]
    S --> H[shipment 0.40]
    P --> A[delivered 0.51]
    P --> B[delayed 0.49]
    H --> C[delayed 0.95]
    H --> D[delivered 0.05]
```

The diagram draws the table as a tree. From the start, one branch goes to “parcel” with probability 0.60 and one to “shipment” with 0.40. From “parcel” the branches are “delivered” at 0.51 and “delayed” at 0.49. From “shipment” they are “delayed” at 0.95 and “delivered” at 0.05. A phrase is a path from the start to a leaf, and its probability is the product of the numbers along the path.

Greedy decoding takes “parcel” and then “delivered”. That path has probability 0.60 × 0.51 = 0.306. “Shipment delayed” scores 0.40 × 0.95 = 0.38. The remaining paths score 0.294 and 0.02. All four sum to one.

Exploring more paths costs extra work and can find a more probable phrase. Neither score tells us where the package is. Fetch the carrier status before drafting a customer update.

**A new output rule.** The carrier confirms a delay. If you can emit either phrase ending in “delayed”, which has the higher original score? Would starting with the greedy first token find it?

<details>
<summary>Compare the two permitted paths</summary>

“Shipment delayed” wins at 0.38 against 0.294. Starting with “parcel” discards the better path before the second decision. Both allowed phrases now agree with the record.

</details>

## Practice

### 1. Basic · Find the word for a draw

The rule chooses “arrived” for draws below 0.25 and “delayed” otherwise. If a draw is 0.20, which reply does `draw` choose? What about exactly 0.25?

<details>
<summary>Check your reasoning</summary>

The first quarter of the interval selects “arrived”. A draw of 0.25 selects “delayed” because the comparison is strictly less than 0.25.

</details>

### 2. Intermediate · Budget a longer reply in five minutes

1. In a copy, increase the output allowance from four to six in both the `fits` function and the final printed calculation.
2. Find the largest example size that fits. Change the two checks so the first accepts that size and the second rejects one more.
3. Rerun the example. Sketch where a real tokenizer would replace the word count and list one more source of overhead.

<details>
<summary>Check your work</summary>

The instruction and case consume eight. Six output units leave two for examples. Check `fits(2)` and reject three. If an API still truncates, count the actual model’s tokens including role labels and tool definitions. Word counts break on punctuation and multilingual input.
The last line should say `example allowance 2`. The two selected words stay the same because budgeting does not change the supplied draws.

</details>

### 3. Advanced · Generate under a limit and never show a cut-off reply

Allow 40 to 60 minutes. Use only the Python standard library.

The help desk now wants whole sentences. You are given a toy model as a table. For each token it lists the possible next tokens and their probabilities. `<start>` begins every reply and `<end>` is the stop token. Copy it into a new file.

```python
# For each token, the possible next tokens and their probabilities.
NEXT = {
    "<start>": {"your": 1.0},
    "your": {"parcel": 0.6, "shipment": 0.4},
    "parcel": {"is": 1.0},
    "shipment": {"is": 1.0},
    "is": {"delayed": 0.5, "late": 0.3, "on": 0.2},
    "on": {"time": 1.0},
    "delayed": {"<end>": 0.55, "today": 0.45},
    "late": {"<end>": 1.0},
    "time": {"<end>": 1.0},
    "today": {"<end>": 1.0},
}
FALLBACK = "we are checking your parcel"
```

You will need these pieces of Python for the random draws.

| Code | What it means |
| --- | --- |
| `import random` and `rng = random.Random(7)` | Make a source of random numbers. The 7 is a **seed**: the same seed always gives the same draws, so you can repeat a run |
| `rng.random()` | The next draw, at least 0 and below 1 |
| `rng=None` in the `def` line | A default. A call that leaves this value out gets `None` |
| `Counter(replies)` | Count how often each value appears. Load it with `from collections import Counter` |

Build these five parts.

1. **Generate.** Write `generate(max_new, rng=None, temperature=1.0)`. It starts at `<start>` and makes at most `max_new` picks. With `rng=None` it is greedy. Otherwise it samples with `rng.random()`, after reshaping the probabilities for the temperature as in Step 5. It returns the words and a stop reason: `"end"` if it picked `<end>`, or `"length"` if it used up `max_new` first.
2. **Greedy against the best.** Print the greedy reply and its probability. Then list every complete reply with its probability and print the most probable one.
3. **Measure variation.** With `random.Random(7)`, generate 1,000 replies at temperature 1.0 and 1,000 at 0.5, with `max_new` of 10. For each temperature print how many distinct replies appeared and the share of the most common one.
4. **Measure cut-offs.** At temperature 1.0, for `max_new` of 5 and 6, print the share of 1,000 replies that stopped for length.
5. **Apply the production rule.** The customer must never see a reply that stopped for length. Write `safe_reply(max_new, rng)` that returns the reply only when the stop reason is `"end"` and returns `FALLBACK` otherwise. Print how often the fallback is shown at `max_new` of 5. Then work out a budget: the window is 20 units, the instructions take 6, the message takes 3 and each example takes 3. With the reply room you now know you need, how many examples fit?

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the data.

It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `for token, p in probs.items():` | Loop over a dictionary, taking each key with its value |
| `{t: p / total for t, p in powered.items()}` | Build a new dictionary with the same keys and each value divided by the total |
| `edge += p` | Add `p` to `edge` |
| `for _ in range(max_new):` | Repeat the lines at most `max_new` times. The underscore marks a number the loop does not use |
| `max(probs, key=probs.get)` | The key with the largest value |
| `yield` | Hand back one result and carry on, so a function can produce many results. `yield from` passes on every result of another call |
| `all_replies(token, words + (token,), p * q)` | The function calls itself to continue the reply from the next token. `(token,)` is a group of one value |
| `dict(all_replies())` | Collect the pairs of reply and probability into a dictionary |
| `abs(... - 1) < 1e-9` | The total is within a billionth of 1. Decimal sums are rarely exact |
| `seen.most_common(1)[0]` | The most frequent value and its count |
| `all(... for text in shown)` | True when every item passes the test |
| `a // b` | Divide and drop the remainder |

```python
import random
from collections import Counter


def reshape(probs, temperature):
    powered = {t: p ** (1 / temperature) for t, p in probs.items()}
    total = sum(powered.values())
    return {t: p / total for t, p in powered.items()}


def pick(probs, u):
    """Walk along the number line from 0 to 1 and return the token u lands in."""
    edge = 0.0
    for token, p in probs.items():
        edge += p
        if u < edge:
            return token
    return token  # guards against rounding when u is just below 1


def generate(max_new, rng=None, temperature=1.0):
    """Return (reply words, stop reason). rng=None means greedy."""
    tokens, last = [], "<start>"
    for _ in range(max_new):
        probs = NEXT[last]
        if rng is None:
            last = max(probs, key=probs.get)
        else:
            last = pick(reshape(probs, temperature), rng.random())
        if last == "<end>":
            return tokens, "end"
        tokens.append(last)
    return tokens, "length"


def all_replies(last="<start>", words=(), p=1.0):
    """Every complete reply with its probability."""
    for token, q in NEXT[last].items():
        if token == "<end>":
            yield " ".join(words), p * q
        else:
            yield from all_replies(token, words + (token,), p * q)


def safe_reply(max_new, rng):
    tokens, reason = generate(max_new, rng)
    return " ".join(tokens) if reason == "end" else FALLBACK


complete = dict(all_replies())
assert abs(sum(complete.values()) - 1) < 1e-9
greedy, reason = generate(10)
print("greedy:", " ".join(greedy), f"{complete[' '.join(greedy)]:.3f}", reason)
best = max(complete, key=complete.get)
print("most probable:", best, f"{complete[best]:.3f}")

for temperature in (1.0, 0.5):
    rng = random.Random(7)
    seen = Counter(" ".join(generate(10, rng, temperature)[0]) for _ in range(1000))
    top, count = seen.most_common(1)[0]
    print(f"temperature {temperature}: {len(seen)} distinct, top '{top}' {count / 10:.1f}%")

for max_new in (5, 6):
    rng = random.Random(7)
    cut = sum(generate(max_new, rng)[1] == "length" for _ in range(1000))
    print(f"max_new {max_new}: {cut / 10:.1f}% cut off")

rng = random.Random(7)
shown = Counter(safe_reply(5, rng) for _ in range(1000))
assert all(text == FALLBACK or text in complete for text in shown)
print(f"fallback shown {shown[FALLBACK] / 10:.1f}% at max_new 5")

window, instructions, message, per_example = 20, 6, 3, 3
reply = 6
print("examples that fit:", (window - instructions - message - reply) // per_example)
```

```text
greedy: your parcel is delayed 0.165 end
most probable: your parcel is late 0.180
temperature 1.0: 8 distinct, top 'your parcel is late' 18.9%
temperature 0.5: 8 distinct, top 'your parcel is delayed' 27.5%
max_new 5: 43.0% cut off
max_new 6: 0.0% cut off
fallback shown 43.0% at max_new 5
examples that fit: 1
```

A correct result has these features.

- **Greedy is not the best.** Greedy takes “delayed” at 0.5, then has to split between stopping at 0.55 and “today” at 0.45. Its reply has probability 0.6 × 0.5 × 0.55 = 0.165. “your parcel is late” has 0.6 × 0.3 × 1 = 0.180. This is the field case again with a longer phrase. All eight complete replies add up to 1, and your program should check that.
- **Temperature narrows the spread.** All eight replies still appear at both settings, because squaring never makes a probability zero. The top reply’s share rises from about 18% to about 27%, and the top reply changes to the greedy one. Lower temperature favors the likeliest token at each step, which is what greedy does. Your exact percentages match these only if you use the same seed and draw in the same order.
- **Cut-offs.** A reply of four words needs five picks, the fifth being `<end>`. A reply of five words needs six. At `max_new` of 5, every five-word reply is cut. In theory that is 0.5 × 0.45 + 0.2 = 0.425 of replies, and the sample gave 43.0%. At 6 nothing is cut.
- **A cut-off can look complete.** “your parcel is delayed today” at `max_new` of 5 is a full sentence, and it still stopped for length because `<end>` was never picked. You cannot tell by reading. Only the stop reason tells you.
- **Budget.** Reserve 6 for the reply. 20 − 6 − 3 − 6 = 5 units remain, which holds one example of 3 units. Two examples would need 6.

A reviewer would also ask what happens to the 43% of customers who got the fallback. The fix is to raise the limit to 6. The fallback is a safety net for the rare reply that still runs long.

</details>

## Quiz

1. The first token has probability 0.7. Given that token, the second has probability 0.5. What probability does the model assign to the pair?
   - A. 0.70
   - B. 0.60
   - C. 0.35

2. The same prompt produces two different replies. Which observation is consistent with sampling?
   - A. Different draws can select different tokens from unchanged probabilities.
   - B. The model must have learned from the first request.
   - C. Each reply must have used a different vocabulary.

3. A window holds 40 tokens. Instructions and framing take 9, the case takes 18 and the reply needs 10. How many remain for examples?
   - A. 3
   - B. 9
   - C. 13

<details>
<summary>Answers and explanations</summary>

1. **C** — Multiply 0.7 by 0.5 because only half the paths starting with that first token continue with the specified second token.
2. **A** — Giving several tokens positive probability permits several outcomes.
3. **A** — The three commitments total 37, leaving three slots.

</details>

## Interview

**Two minutes.** Why can two replies differ? What changes when the prompt doubles? Score one point for each item.

- Trace one token through attention.
- Contrast fixed selection with sampling.
- Reserve generation space before adding examples.

## Handoff

Ask the platform owner to measure real formatted prompt lengths and truncations. These invented probabilities illustrate variability and cannot establish shipping status.

Tell the team lead that both complaints have ordinary causes. Replies vary because each token is drawn at random, and replies stop early when the request leaves them too little room. The platform owner owns the token counts and the stop-reason check. The help desk lead owns the decision on what a customer sees when a reply is cut.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Tokens are the unit of every limit and every bill.** Providers publish context windows, output limits and prices in tokens. Count with the tool that belongs to the model you will call. [tiktoken](https://github.com/openai/tiktoken/blob/main/README.md) is the open-source tokenizer for OpenAI’s models, and its README says a token averages about four bytes of text. Anthropic offers a [token counting](https://platform.claude.com/docs/en/build-with-claude/token-counting) endpoint that takes the same input as a real request. Its documentation calls the result an estimate and says the endpoint is free to use.

**Counts change when the model changes.** Anthropic’s [glossary](https://platform.claude.com/docs/en/about-claude/glossary) notes that its newer models use a tokenizer that produces roughly 30 percent more tokens for the same text than its earlier ones. A budget measured on one model is not valid on the next. Measure again after every model change.

**The request holds more than your text.** Anthropic’s [context window guide](https://platform.claude.com/docs/en/build-with-claude/context-windows) lists what counts: the system prompt, every message, tool definitions and the output being generated. The role labels and tool descriptions that an application adds are the overhead that Practice 2 asked you to name.

**There are two limits, the window and the output limit you set, and they fail differently.**

| What happened | What you see | What to do |
| --- | --- | --- |
| The input alone is larger than the window | The request is rejected with an error | Shorten the input. [AIM-05](../AIM-05/README.md) shows how to trim a conversation |
| The input fits, but input plus reply reaches the end of the window | It depends on the service and model. Anthropic’s newer models stop with `model_context_window_exceeded`. Its earlier ones return an error before they start | Treat the text as cut off. Shorten the input |
| The reply reached the output limit you set | A normal response with a stop reason that says so. Anthropic names it `max_tokens`. OpenAI’s Chat Completions API reports a finish reason of `length` | Treat the text as cut off. Raise the limit or retry |
| The reply finished | A stop reason that says the model ended its turn | Use the reply, after the checks in [AIM-04](../AIM-04/README.md) |

**A full window is not a good window.** The same Anthropic guide warns that accuracy and recall fall as the token count grows. Teams put in what the task needs and leave the rest out.

**Sampling settings are not always yours to set.** Many APIs accept a temperature. Some do not. Anthropic’s [configuration reference](https://platform.claude.com/docs/en/build-with-claude/thinking/reference/configuration#sampling-parameters) lists models and API versions that reject any value except the default, or accept none at all. Its glossary also says that results are not fully deterministic even at a temperature of 0. So do not build a design that depends on getting the same reply twice. Check every reply instead.

**Team habits that prevent surprises.**

- Log the input tokens, output tokens and stop reason of every call.
- Alert on any rise in replies that stopped for length.
- Test each case several times, because one good reply does not show what the tenth looks like.
- Keep the reply’s reserved room in configuration next to the prompt, and review both together.

**Where this lesson’s version breaks.** It counts words, uses two numbers per embedding, runs attention once and reads probabilities straight off the blend. A real model has a learned tokenizer, embeddings with hundreds or thousands of numbers, many stacked layers and a separate scoring step. The loop, the shared window and the random draw are the same.

### A real case

No single incident teaches this lesson as well as reading the loop in real code, so this case walks through an open-source implementation. Andrej Karpathy’s nanoGPT is a small, readable program that trains and runs a GPT-2 sized model. Since November 2025 its [README](https://github.com/karpathy/nanoGPT/blob/master/README.md) has called the repository “very old and deprecated”. It points readers to a newer project, nanochat, and says the old code stays online for the record. It is still a good read, because the `generate` function at the end of [model.py](https://github.com/karpathy/nanoGPT/blob/master/model.py) shows the loop from this lesson in about 25 lines.

The function receives the token IDs so far and repeats a fixed number of times. First it checks the length. If the sequence is longer than the model’s block size, which is 1,024 tokens in the default configuration, it keeps only the most recent 1,024. That is the context window in code, and older tokens simply fall off. Next it runs the model and keeps the scores at the last position only, one score per vocabulary entry. It divides those scores by the temperature. Optionally it discards all but the top few scores. It applies softmax to get probabilities, draws one token at random according to them, and appends that token to the sequence. Then it goes around again.

Take three things from it. The window is enforced by cutting, and nothing in that function reports that earlier tokens were dropped. Temperature is one division applied to the scores before softmax, so it cannot make the model know more. And the choice is a random draw from a library function, which is why the same input can produce different text. This function has no stop token and always produces the number of tokens it was asked for. A hosted service has to add the stop conditions and report the stop reason.

### Project task

Build a small next-word generator from text of your own and put a budget around it. It takes 60 to 90 minutes. Steps 1 and 2 need only Python. Step 3 installs one free package. The budget function you write here is the starting point for [AIM-05](../AIM-05/README.md) and [AIM-06](../AIM-06/README.md).

Pick a plain-text source of at least a few thousand words, such as your own notes or the lesson files in this guide.

1. **Build the basic version.** Split the text into lowercase words. For every word, count which words follow it, and turn the counts into probabilities. Write a greedy generator that starts from a word you choose and produces 20 words.
   *Acceptance check:* for any word in your table, the probabilities of its followers add up to 1 within rounding. Two runs print identical text. Run it again for 60 words. Greedy text from a small table usually falls into a loop, and you can point to where it starts or say why yours did not.
2. **Extend it.** Add sampling with a seeded `random.Random`, a temperature setting, a stop rule of your choice such as a word that ends in a full stop, and a `max_new` limit. Return a stop reason with every reply.
   *Acceptance check:* the same seed gives the same text. Draw 2,000 next words after one common word that has a clear favorite. The favorite’s share is larger at a temperature of 0.5 than at 1.5. (Counting distinct 20-word replies does not show this, because nearly every reply is different at either setting.) Every reply carries `"end"` or `"length"`, and a test fails if a `"length"` reply is ever printed without a warning.
3. **Harden it.** Write `plan(window, instructions, message, reply, per_example)` that returns how many examples fit and raises an error when the reply itself cannot fit. Then install `tiktoken` and count real tokens for five paragraphs of your text with `len(tiktoken.get_encoding("o200k_base").encode(text))`. The first call downloads the vocabulary, so you need a network connection once. Put the word count, the character count divided by four and the real token count side by side.
   *Acceptance check:* tests show that `plan` never returns a negative number and refuses a request whose reply does not fit. Your table has five rows and you can say in two sentences which estimate you would trust for a budget and how far off the other was.

### Keep learning

- [Transformers, the tech behind LLMs](https://www.3blue1brown.com/lessons/gpt) by 3Blue1Brown. A visual walk through tokens, embeddings and the final probability step, with almost no formulas. Suits a Basic reader.
- [Transformer Explainer](https://poloclub.github.io/transformer-explainer/). An interactive page where you type a sentence, watch it move through a small transformer and drag a temperature slider. Suits a Basic reader who wants to see the loop run.
- [How do Transformers work?](https://huggingface.co/learn/llm-course/chapter1/4) in the Hugging Face LLM course. A short written overview of attention and of the model families built on it. Suits a Basic or Intermediate reader.
- [The Illustrated Transformer](https://jalammar.github.io/illustrated-transformer/) by Jay Alammar. It draws the query, key and value steps with small matrices. Suits an Intermediate reader.
- [Speech and Language Processing, chapter 7](https://web.stanford.edu/~jurafsky/slp3/7.pdf) by Jurafsky and Martin, draft of 19 August 2026. A free textbook chapter on transformers, pretraining and sampling with full formulas. Suits an Advanced reader.
- [Attention Is All You Need](https://arxiv.org/abs/1706.03762) by Vaswani and others. The 2017 paper that introduced the transformer. Suits an Advanced reader.

## Sources

- [OpenAI tiktoken](https://github.com/openai/tiktoken/blob/main/README.md) documents model-specific encodings and byte-pair tokenization.
- [Hugging Face course](https://github.com/huggingface/course/blob/main/chapters/en/chapter1/4.mdx) introduces attention layers and transformer architectures.
- [Transformers generation strategies](https://github.com/huggingface/transformers/blob/main/docs/source/en/generation_strategies.md#greedy-search) describes greedy selection and sampling.
- [PyTorch attention reference](https://github.com/pytorch/pytorch/blob/27c61e26a6036b6ead2f3af7f056e09f75026b8d/torch/nn/functional.py#L6527-L6551) shows the query and key comparison, softmax and weighted sum in order. Look at the final five lines with dropout disabled.
- [nanoGPT model.py](https://github.com/karpathy/nanoGPT/blob/master/model.py) supplies the generation loop in the real case and the GPT-2 figures: a vocabulary of 50,257 tokens, 768 numbers per embedding, 12 layers, 12 attention heads and a block size of 1,024.
- [Anthropic context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows) states that the window includes the response, lists what counts toward it and describes what happens when it overflows.
- [Anthropic handling stop reasons](https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons) documents the `max_tokens` and `model_context_window_exceeded` stop reasons. The [OpenAI structured outputs guide](https://platform.openai.com/docs/guides/structured-outputs) shows the `length` finish reason.
- [Anthropic glossary](https://platform.claude.com/docs/en/about-claude/glossary) supports the notes on tokens per character, the tokenizer change and non-determinism at temperature 0.

---

[← Machine learning and baselines](../AIM-01/README.md) · [Models and prompts](../../topics/AIM.md) · [Model choice and hosting →](../AIM-03/README.md)
