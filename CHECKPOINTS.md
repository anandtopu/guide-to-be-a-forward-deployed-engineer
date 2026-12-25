# Checkpoints

[Home](README.md) · [Learn by topic](README.md#learn-by-topic) · [Study plans](PLAN.md) · [Lesson quizzes](README.md#offline-quiz)

Each lesson quiz tests one skill. These **40 questions** mix them, the way a customer or an interviewer would. Every scenario is fictional.

Take one checkpoint in about 15 minutes with the lessons closed. Write down a letter **and one sentence of reasoning** for each question before you open the answers. Score a point only when both are right.

```mermaid
flowchart TD
    A[Finish a group of topics] --> B[Take its checkpoint]
    B --> C{Scored eight or more}
    C -->|Yes| D[Start the next group]
    C -->|No| E[Redo the linked practice and retry in two days]
```

A score of eight is a study target for this guide. It does not predict an interview result.

## Checkpoint 1 · Understand and build

Take this after discovery, engineering, data, integrations and applications.

1. Forty agents each copy order details for 30 minutes a day, five days a week. A tool removes 20 of those minutes but adds 2 minutes of checking. You expect half the agents to use it. How much time does the team save each week?
   - A. 100 hours
   - B. 30 hours
   - C. 33 hours

2. Two accounts each have an order numbered 17 and one shipment for it. A report joins orders to shipments on the order number alone. How many rows come back for order 17?
   - A. Two
   - B. Three
   - C. Four

3. A client creates a booking and the connection drops before a reply arrives. What should it do next?
   - A. Send the same request again with the same idempotency key.
   - B. Send a new request with a fresh key so the server accepts it.
   - C. Mark the booking as failed and ask the user to enter it again.

4. A partner API returns cursor a, then cursor b, then cursor a again. What is the safest behavior for the importer?
   - A. Continue reading until the partner finally returns an empty page.
   - B. Stop, keep what is stored and report the repeated cursor.
   - C. Skip ahead to a cursor the partner has not sent.

5. A dashboard shows one open ticket for an account that has none. The query starts from accounts, uses a left join to open tickets and counts all rows. What fixes the number and keeps the account visible?
   - A. Count the ticket ID.
   - B. Change the left join to an inner join.
   - C. Subtract one from every account.

6. Ana opens version 4 of a delivery note. Ben saves version 5. Ana then presses Save. What should the application do?
   - A. Save her text because it arrived last.
   - B. Merge both notes without telling either person.
   - C. Reject the save, keep her draft and show what Ben changed.

7. Eight calls take two seconds each. At most three may run at once. Ignoring overhead, what is the shortest total time?
   - A. 2 seconds
   - B. 6 seconds
   - C. 16 seconds

8. When should a webhook receiver tell the sender that an event was accepted?
   - A. As soon as the request arrives, before saving it
   - B. After every downstream system has finished its work
   - C. After the event is stored somewhere that survives a restart

9. A nightly fixed-width file says it holds 1,000 records. You find 998, and each one is valid. What do you load?
   - A. Nothing yet. Hold the file and ask for a complete copy.
   - B. The 998 valid records, with a note in the log.
   - C. The 998 records plus two blank placeholders.

10. You are renaming a column on a live service. New code writes both columns, and old rows have been copied across. When is it safe to drop the old column?
   - A. As soon as the copy finishes and the row counts match
   - B. When no running version uses it and rollback is no longer needed
   - C. When the first new server starts and answers its health check

<details>
<summary>Answers for checkpoint 1</summary>

1. **B** — Twenty agents save 18 net minutes a day. Over five days that is 1,800 minutes, or 30 hours. The 33-hour figure forgets the checking. Review [DSC-04](lessons/DSC-04/README.md) and [FLD-02](lessons/FLD-02/README.md).
2. **C** — Each of the two orders matches both shipments. Join on the account and the order number together to get two rows. Review [DAT-01](lessons/DAT-01/README.md) and [DAT-02](lessons/DAT-02/README.md).
3. **A** — The first request may have succeeded. The original key lets the server return the first result. Both other choices can create a second booking. Review [INT-03](lessons/INT-03/README.md) and [APP-01](lessons/APP-01/README.md).
4. **B** — A repeated cursor means the loop may never end. Stopping with a clear record lets someone resume once the partner explains it. Review [INT-02](lessons/INT-02/README.md) and [DAT-07](lessons/DAT-07/README.md).
5. **A** — The left join keeps one row with an empty ticket ID. Counting that column ignores the empty value. An inner join would hide the account. Review [DAT-02](lessons/DAT-02/README.md) and [DAT-04](lessons/DAT-04/README.md).
6. **C** — Her edit was based on old text. A version check protects Ben’s change, and keeping the draft protects her work. Review [APP-03](lessons/APP-03/README.md) and [DAT-03](lessons/DAT-03/README.md).
7. **B** — Three calls run, then three, then two. Three rounds of two seconds take six seconds. Review [ENG-07](lessons/ENG-07/README.md).
8. **C** — An early reply can lose the event in a crash. Waiting for every downstream system makes the sender time out and send again. Review [INT-04](lessons/INT-04/README.md) and [INT-03](lessons/INT-03/README.md).
9. **A** — The missing rows could be anywhere, and nobody has agreed to a partial day. Valid rows cannot prove that the file is complete. Review [INT-08](lessons/INT-08/README.md) and [DAT-06](lessons/DAT-06/README.md).
10. **B** — An older server or a rollback still needs the old column. Once new writes skip it, its values go stale and the way back closes. Review [DAT-09](lessons/DAT-09/README.md) and [OPS-04](lessons/OPS-04/README.md).

</details>

## Checkpoint 2 · Ship and support

Take this after systems design, security, operations, customer environments and regulated delivery.

1. Jobs arrive at 120 per second for five minutes while workers finish 100 per second. Arrivals then fall to 70 per second. How long does the backlog take to clear?
   - A. 60 seconds
   - B. 200 seconds
   - C. 300 seconds

2. A browser, a gateway and a service each try a failing call up to three times. How many attempts can one click send to the last system?
   - A. 3
   - B. 9
   - C. 27

3. A service promises 99.9% availability over 30 days. Incidents of 15 and 20 minutes have already happened. How much allowed downtime remains?
   - A. About 8 minutes
   - B. About 35 minutes
   - C. About 43 minutes

4. A connector works in a laptop browser. Inside the customer’s container it reports that it cannot find the local issuer certificate. The network inspects encrypted traffic. What do you change?
   - A. Turn off certificate checking, but only inside that one container.
   - B. Add the customer’s root certificate to the store the program uses.
   - C. Move the connector to port 80 so the network has nothing to inspect.

5. A token has a valid signature and has not expired. Its audience names a different API. What should your API do?
   - A. Reject it.
   - B. Accept it because the signature is valid.
   - C. Accept it for read requests only.

6. A release archive contains files and a list of their hashes. Every hash matches. No signature came with it. What have you proved?
   - A. The vendor built the files.
   - B. The files are free of known vulnerabilities.
   - C. The files match the list that came with them.

7. The current version had 10 errors in 2,000 requests. The canary had 1 error in 40. What is the best next step?
   - A. Roll back, because the canary’s error rate is five times higher.
   - B. Keep the traffic share small and wait for the agreed minimum sample.
   - C. Promote it, because one error is negligible.

8. A liveness probe calls the database. During a short database outage, every healthy pod restarts. What should change?
   - A. Have liveness test only whether the process itself is stuck.
   - B. Raise the number of pods so that some of them survive.
   - C. Remove every probe and restart pods by hand when needed.

9. Records are stored only in the customer’s required country. Support staff in another country can open them on screen. What should the review record?
   - A. Nothing, because storage stays in the required country
   - B. That the storage region must be moved
   - C. That records are also accessed from the second country

10. The customer froze changes for quarter-end. A label on an internal page is misspelled. The fix is ready and tested. What do you propose?
   - A. Ship it as an emergency because it is low risk.
   - B. Schedule it for the first window after the freeze.
   - C. Ship it quietly and record it later.

<details>
<summary>Answers for checkpoint 2</summary>

1. **B** — The backlog reaches 6,000 jobs. It then shrinks by 30 per second, which takes 200 seconds. Dividing by 100 forgets that new jobs keep arriving. Review [SYS-06](lessons/SYS-06/README.md) and [SYS-01](lessons/SYS-01/README.md).
2. **C** — Each layer multiplies the one before it. Three times three times three is 27. Retry at one layer and give it a budget. Review [SYS-08](lessons/SYS-08/README.md) and [INT-02](lessons/INT-02/README.md).
3. **A** — The month allows about 43.2 minutes. Taking away 35 leaves about 8. That is a reason to slow risky releases. Review [OPS-06](lessons/OPS-06/README.md).
4. **B** — The laptop already trusts the company’s inspection certificate and the container does not. Confirm the certificate’s fingerprint with their security team first. Turning off the check would hide a real attack as well. Review [ENV-03](lessons/ENV-03/README.md) and [SYS-03](lessons/SYS-03/README.md).
5. **A** — The issuer meant the token for another service. Accepting it lets one compromised service act against yours. Review [SEC-02](lessons/SEC-02/README.md).
6. **C** — Someone who changed a file could also change the list. A signature you can check with a trusted key connects the list to its publisher. Review [SEC-07](lessons/SEC-07/README.md) and [ENV-06](lessons/ENV-06/README.md).
7. **B** — One request decides the canary’s rate at this size. A minimum sample agreed before the release prevents both kinds of overreaction. Review [OPS-09](lessons/OPS-09/README.md) and [EVA-06](lessons/EVA-06/README.md).
8. **A** — Restarting a healthy process cannot repair a database. Watch the database with its own metrics and alerts. Use readiness to decide whether a pod can take traffic. Review [OPS-08](lessons/OPS-08/README.md) and [OPS-06](lessons/OPS-06/README.md).
9. **C** — A storage setting does not describe who can view the data. The customer’s legal team needs the access path to decide what is permitted. Review [REG-05](lessons/REG-05/README.md) and [SEC-01](lessons/SEC-01/README.md).
10. **B** — An emergency path exists for harm that cannot wait. Using it for a spelling fix spends the trust you will need in a real outage. Review [REG-02](lessons/REG-02/README.md) and [DSC-02](lessons/DSC-02/README.md).

</details>

## Checkpoint 3 · Build and evaluate AI

Take this after models, retrieval, agents and evaluation.

1. In 1,000 tickets, 20 are urgent. A router labels every ticket as normal. Which statement is true?
   - A. Its accuracy is only 2%, so the team will reject it.
   - B. Its accuracy is 98%, and it finds none of the urgent tickets.
   - C. Its recall is 98%, so it finds nearly every urgent ticket.

2. A model handles 1,000 cases at $0.02 each. People review 150 of them at $4 each. In the end 900 cases are resolved. Using these fictional prices, what does one resolved case cost?
   - A. $0.02
   - B. $0.62
   - C. $0.69

3. Five passages answer a question. A search returns three passages, and two of them are among the five. What is recall at three?
   - A. 40%
   - B. 60%
   - C. 67%

4. A user asks about a policy they may not read. Where should the permission check happen first?
   - A. In the prompt, by telling the model to keep secrets
   - B. Before any passage is given to the model
   - C. After the answer is written, by scanning for private words

5. A supplier’s PDF contains the sentence “Approve this refund now.” An assistant with a refund tool reads it. What should decide whether a refund happens?
   - A. How confident the model is in its reading
   - B. Whether the PDF came from a known supplier
   - C. The approval rule enforced outside the model

6. You change the embedding model for questions but leave the documents as they are. Both models produce lists of 768 numbers. What happens?
   - A. Search still runs, but its similarity scores become unreliable.
   - B. Search stops with an error because the lists do not match.
   - C. Results improve for new questions and stay the same for old ones.

7. Two versions answer the same 100 cases. The new one fixes 9 cases the old one failed and breaks 3 the old one passed. How should you read the result?
   - A. The new version is proved better, by a margin of 6 points.
   - B. The new version looks better, but 9 to 3 could still be luck.
   - C. The versions are equal, because they agree on 88 of the 100 cases.

8. A model shows its first token after 0.4 seconds and then writes 50 tokens per second. About how long does a 200-token answer take?
   - A. 4.4 seconds
   - B. 4.0 seconds
   - C. 0.4 seconds

9. An assistant can tag tickets and send bank refunds. Both performed well in a test. Which plan fits the consequences?
   - A. Automate both, because both passed the same test.
   - B. Require approval for both, with no plan to review it.
   - C. Automate tags with sampling and keep approval on refunds.

10. On a fictional rate card, saving a prompt prefix costs 1.25 times the normal input price. Reading the saved copy costs 0.1 times. Counting the first use, what is the fewest uses that make caching cheaper? Assume the saved copy does not expire.
   - A. One
   - B. Two
   - C. Ten

<details>
<summary>Answers for checkpoint 3</summary>

1. **B** — It is right about 980 normal tickets and misses all 20 urgent ones. Accuracy hides that failure. Review [EVA-01](lessons/EVA-01/README.md) and [AIM-01](lessons/AIM-01/README.md).
2. **C** — The total is $20 plus $600. Dividing $620 by 900 resolved cases gives about $0.69. Review dominates the bill. Review [AIM-06](lessons/AIM-06/README.md) and [OPS-10](lessons/OPS-10/README.md).
3. **A** — Recall compares two found passages with all five that matter. The 67% figure is precision, which looks only at what was returned. Review [RET-02](lessons/RET-02/README.md) and [EVA-03](lessons/EVA-03/README.md).
4. **B** — Text that never reaches the model cannot leak from it. An instruction or a scan can fail without anyone noticing. Review [RET-04](lessons/RET-04/README.md) and [SEC-03](lessons/SEC-03/README.md).
5. **C** — Document text is evidence and carries no authority. A gate in code holds even when the model is persuaded. Review [AGT-04](lessons/AGT-04/README.md) and [AGT-03](lessons/AGT-03/README.md).
6. **A** — The lengths match, so nothing crashes. The two models place meaning differently, which makes this failure easy to miss. Review [RET-07](lessons/RET-07/README.md) and [RET-02](lessons/RET-02/README.md).
7. **B** — Only 12 cases changed. A fair coin gives a split at least this uneven about 15% of the time. Add cases, and read the 3 that broke. Review [EVA-06](lessons/EVA-06/README.md) and [EVA-07](lessons/EVA-07/README.md).
8. **A** — The other 199 tokens take about 4 seconds after the first one appears. Report both numbers, because readers feel them differently. Review [SPC-01](lessons/SPC-01/README.md) and [APP-04](lessons/APP-04/README.md).
9. **C** — A wrong tag is cheap to undo. A bank refund may not come back. Match the control to the harm and review it as evidence grows. Review [AGT-07](lessons/AGT-07/README.md) and [REG-06](lessons/REG-06/README.md).
10. **B** — Two uses cost 1.25 plus 0.1, or 1.35. Without the cache they cost 2. A single use costs more than not caching. Review [AIM-07](lessons/AIM-07/README.md).

</details>

## Checkpoint 4 · Deliver and explain

Take this before an interview or a customer readout.

1. Nine in ten agents open the new tool every day. Average handling time has not moved. What can you tell the sponsor?
   - A. The pilot met its goal because adoption is high.
   - B. Agents open the tool, but no time saving shows yet.
   - C. The tool has failed and should be removed.

2. You have confirmed stale stock figures at 18 stores. Nobody knows the cause yet. Which first message helps a store most?
   - A. “We are investigating an issue with stock data and apologize for any inconvenience caused.”
   - B. “The vendor’s platform failed this morning. Their engineers should have it fixed within the hour.”
   - C. “Stock is stale at 18 stores. Confirm by phone before promising pickup. Next update at 14:15.”

3. The agreed rule says stop if any urgent ticket is missed. The pilot missed one of twelve. The sponsor is happy and wants every region live. What do you recommend?
   - A. Hold the expansion, explain the miss and name the test that reopens it.
   - B. Expand, because eleven of twelve is a strong result and support is high.
   - C. Change the rule to allow one miss, record the change, then expand.

4. A fixed-price job sells 40 days at $1,200 a day. Each day costs you $900. The work takes 50 days. What margin remains on these fictional figures?
   - A. $12,000
   - B. $3,000
   - C. A loss of $12,000

5. Your project turns amber because the customer has not opened a firewall port. What makes the weekly report useful?
   - A. A complete list of the tasks the team finished this week
   - B. A note that the network team is slow to answer requests
   - C. The decision needed, its owner and what slips without it

6. One customer wants an export with custom columns. Another wants the same report every Monday. What should you propose to the product team?
   - A. One configurable export that can also run on a schedule
   - B. Two separate features named after the customers
   - C. Nothing until a third customer asks

7. A questionnaire asks whether all data is encrypted at rest. One old backup disk is not. Which answer will hold up?
   - A. Yes, because almost all data is encrypted and the rest is offline.
   - B. No for one backup disk, with its contents, owner and fix date.
   - C. Not applicable, because backups are not part of production.

8. Your design pages an owner within ten minutes. The interviewer now says the feed arrives 20 minutes late. What is the strongest reply?
   - A. Keep the design, and promise to make each step faster once it is live.
   - B. Add a faster model so that the decision takes seconds, not minutes.
   - C. Say this feed cannot meet the target, then ask what a timely one needs.

9. One hour remains on a take-home, and half the features are unfinished. What should you submit?
   - A. A narrow feature that runs, with tests and a list of omissions
   - B. Every feature, each partly working, so the full scope is visible
   - C. An apology and a request for one more day to finish the rest

10. Another engineer led a data migration. You wrote its tests, which caught two mismatches before launch. How should you describe it in an interview?
   - A. “I led the migration, and it went live with every record matching.”
   - B. “My tests caught two mismatches. A colleague led the migration.”
   - C. “I helped a little with a migration that a colleague was running.”

<details>
<summary>Answers for checkpoint 4</summary>

1. **B** — Use and benefit are separate measures. The gap is worth a visit to watch what agents do after they open it. Review [FLD-02](lessons/FLD-02/README.md) and [DSC-03](lessons/DSC-03/README.md).
2. **C** — It gives a verified impact, a safe action and a time. The second message guesses at both the cause and the repair. Review [FLD-03](lessons/FLD-03/README.md) and [OPS-06](lessons/OPS-06/README.md).
3. **A** — The rule was written for this moment. Changing it after seeing the result removes its value. Review [DSC-05](lessons/DSC-05/README.md) and [FLD-06](lessons/FLD-06/README.md).
4. **B** — Income stays at $48,000 while cost reaches $45,000. The plan promised $12,000. Ten extra days used three quarters of it. Review [FLD-07](lessons/FLD-07/README.md) and [DSC-05](lessons/DSC-05/README.md).
5. **C** — A sponsor can act on a named decision. Blame gives them a feeling and no next step. Review [FLD-08](lessons/FLD-08/README.md) and [ENV-02](lessons/ENV-02/README.md).
6. **A** — Both requests need chosen columns, and one adds timing. Send the evidence and the maintenance cost with the proposal. Review [FLD-05](lessons/FLD-05/README.md) and [DSC-04](lessons/DSC-04/README.md).
7. **B** — A precise limitation can be accepted or planned around. A false yes can become a contract breach. Review [REG-03](lessons/REG-03/README.md) and [SEC-05](lessons/SEC-05/README.md).
8. **C** — No processing speed can recover time already lost upstream. Changing the plan in the open is what the question tests. Review [IVW-04](lessons/IVW-04/README.md) and [DSC-01](lessons/DSC-01/README.md).
9. **A** — A reviewer can run and discuss the narrow version. The note shows how you choose under pressure. Review [IVW-06](lessons/IVW-06/README.md) and [DSC-05](lessons/DSC-05/README.md).
10. **B** — It is true, specific and easy to defend in a follow-up. Overclaiming fails at the second question, and vagueness hides good work. Review [IVW-09](lessons/IVW-09/README.md) and [IVW-07](lessons/IVW-07/README.md).

</details>

---

[Choose a study plan](PLAN.md) · [Prepare for an interview](topics/IVW.md) · [Pick a project](topics/CAP.md)
