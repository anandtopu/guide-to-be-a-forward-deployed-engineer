(()=>{var pe={topics:[{id:"DSC",title:"Discovery and scope",intro:"A sponsor asks for an AI assistant. The person doing the work says the real delay happens before anyone sees a ticket. Learn how to choose a small trial and agree on what would stop it.",challenge:"Draft a five-line proposal for a slow repair queue. Name the user, the delay, the trial, the success measure and the person who can stop it.",answer:"Could the operator run the trial with today\u2019s permissions? Could the sponsor tell on Friday whether the result justifies a larger test?"},{id:"ENG",title:"Software engineering",intro:"Your teammate sends a file that breaks an import. Start by reproducing their setup, then follow a row through parsing, testing, debugging and review.",challenge:"Give a teammate a command that reproduces one bad input and a test that shows your fix. Include a second input that should still work.",answer:"A clean checkout should reproduce both results. Explain one case the fix deliberately leaves for human review."},{id:"DAT",title:"Data and SQL",intro:"Two retailers both have a ticket 42. Learn to keep them separate, ask useful questions with SQL and repair reports when old data changes.",challenge:"Sketch two accounts with overlapping ticket numbers. Add one account with no tickets. Write a query that returns a count for every account.",answer:"The empty account should appear with zero. A duplicate delivery should leave the count unchanged. Explain which key guarantees this."},{id:"INT",title:"Integrations",intro:"A customer sends an order. Your service stores it but the reply never arrives. Explore how APIs, retries, queues and reconciliation keep both sides in agreement.",challenge:"Draw the steps from accepting an event to issuing a receipt. Cross out the first response and walk through the retry.",answer:"Show the key that survives the retry, how the sender sees the first outcome, and where a conflicting change goes for investigation."},{id:"APP",title:"Customer applications",intro:"An operator edits a ticket while a colleague has the same page open. Follow the change from the keyboard to storage and back to both screens.",challenge:"Sketch a form before submission, while a save is pending and after a conflict. Walk through it using just the keyboard.",answer:"The operator can discover what happened, retain unsaved work and retry deliberately. A second click cannot silently overwrite the other edit."},{id:"SYS",title:"Systems design",intro:"A service works at one branch. What changes when hundreds of branches start sending records together? Estimate demand and follow one request through a failure.",challenge:"Sketch a queue accepting 120 records per second. A slowdown cuts processing to 90 per second for one minute. How much space would you reserve for the extra work?",answer:"At least 1,800 records accumulate before allowing for bursts. Identify where they wait, what a client sees and what capacity will clear the queue."},{id:"SEC",title:"Security and governance",intro:"One product serves several customers. Decide what data may cross each boundary, how to verify the caller and where to check access again.",challenge:"Trace a request for an invoice from sign-in through the database and the audit log. Change the requested account to a different customer.",answer:"The service rejects the request before returning any private data. An operator can identify the failed action from the log without seeing the invoice."},{id:"OPS",title:"Deployment and operations",intro:"A deployment succeeds, yet some stores see stale data. Follow the release from its running process to the signals an on-call engineer needs to investigate and recover.",challenge:"Write a short recovery note for a release that starts returning old positions. Name the customer impact, the first signal to check, the rollback owner and the recovery test.",answer:"Have a partner follow it. They should be able to verify a fresh position at an affected store, even if the status page stayed green throughout."},{id:"AIM",title:"Models and prompts",intro:"A team wants to add a model to a support queue. Start with a simple rule, compare results on fresh examples and estimate what each request costs.",challenge:"Choose a task that a simple rule can perform. Give an example the rule handles, one it misses and one where the model should ask a human.",answer:"State how you would compare both approaches on unseen cases with the same budget and what evidence would make you keep the rule."},{id:"RET",title:"Search and retrieval",intro:"A search result looks persuasive, but its source belongs to another team. Follow a document from ingestion through ranking to a citation a reader can verify.",challenge:"Write an answer to a policy question with one permitted citation. Now change the policy version and withdraw the reader\u2019s access.",answer:"Explain when to refresh the index, when to withhold the answer and why a previously cached quotation needs another check."},{id:"AGT",title:"Tools and agents",intro:"An assistant can look up a booking. Should it also cancel one? Separate model suggestions from the permissions, limits and approvals that govern real actions.",challenge:"Draw the steps for a booking change. Mark the point at which an assistant must pause for confirmation. Try a duplicate request and an expired approval.",answer:"The duplicate produces one change at most. The expired approval stops execution. Identify where a reviewer can see each decision."},{id:"EVA",title:"Evaluation and experiments",intro:"The new router gets more tickets right overall but misses an outage. Learn to design a test set, inspect failures and make a release decision.",challenge:"Compare a system that finds all four emergencies and sends two false alarms with one that finds three and sends none. Choose a release rule before picking a winner.",answer:"Report urgent recall of 4/4 versus 3/4. Explain the cost of a miss and who must agree to accept that risk."},{id:"SPC",title:"Specialist systems",intro:"A job description mentions GPUs, live voice, document images or unreliable connections. Choose the lesson closest to the work and test the constraint that matters most.",challenge:"Pick a deployment constraint and write a small acceptance test. Examples include time to first token, an interruption during a call or offline storage during a link failure.",answer:"State the unit, input conditions, passing threshold and fallback. Say what would still need to be measured on real equipment."},{id:"FLD",title:"Customer delivery",intro:"A demo worked. The next question is whether the people doing the job can use it safely through a full shift. Plan a rollout, a handoff and a decision about expansion.",challenge:"Write a three-sentence update for a sponsor who wants to expand a successful pilot after one serious failure.",answer:"Acknowledge the gain, apply the agreed stop rule and give an owner and time for the retest. The operator should know which process to use today."},{id:"IVW",title:"Interview practice",intro:"Choose a drill for your next interview. Start a timer, speak your assumptions out loud and keep the reference solution closed. Use the quiz for review after the timed attempt.",challenge:"Repeat your lowest-scoring drill with one constraint changed. Ask a partner to interrupt halfway through with new information.",answer:"Explain which part of your answer changed and which assumptions still hold. Compare the second attempt against the same scoring criteria."},{id:"CAP",title:"Portfolio projects",intro:"Choose one project to take from a customer request to a working demonstration. Each uses synthetic data and includes a reference solution for comparison.",challenge:"Hand a teammate your project README, sample data and run command. Ask them to reproduce the normal result and one failure without your help.",answer:"They should be able to show the failure, explain what was protected, and identify the evidence still needed before a live rollout."}],lessons:[{id:"DSC-01",topic:"DSC",title:"Turn a vague request into a pilot",minutes:25,level:"Beginner",goal:"Turn a broad request into a small experiment with a measurable result and a clear stop rule.",needs:[],questions:[{prompt:"Which question best reveals where a store is waiting?",choices:["Which model should we buy?","Would a chatbot be popular?","Can you walk me through the last outage from report to first response?"],correct:2,explanation:"Following an actual case shows where time passes and who can affect it."},{prompt:"A ticket arrives at 14:00, gets an owner at 14:10 and a reply at 14:17. Did it meet the ten-minute first-owner target?",choices:["Yes, exactly at the limit","No, the reply was late","We need the resolution time first"],correct:0,explanation:"The agreed clock stops at assignment and includes the tenth minute."},{prompt:"The pilot requires all urgent markers to remain visible. Five of six cases meet the time target, but one urgent marker disappears. What does the pilot agreement allow?",choices:["Expand to all stores","Stop, investigate the missed marker and keep the original queue","Exclude that ticket and recount"],correct:1,explanation:"The safety condition applies even if the headline time target is met."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Paper or a text editor</p>
<p>All numbers are fictional.</p>
<p>A <strong>pilot</strong> is a limited trial that helps someone decide what to do next. A <strong>baseline</strong> is the number you measure before trying the change.</p>
<p>Imagine five of ten customers currently reach a human within a minute. Moving to seven of ten on the same mix of calls would give the team a useful comparison. \u201CWe installed a chatbot\u201D tells you what changed, but says nothing about how long customers waited.</p>
`},{id:"scenario",title:"Scenario",html:`<blockquote>
<p>\u201COur busiest stores wait forever for help. We need an AI assistant by Friday.\u201D</p>
</blockquote>
<p>You\u2019re on a call with the head of support. The first temptation is to choose a model. Instead, find one decision that could change by Friday. Start with a specific incident.</p>
<h3 id="interview-the-operator--5-minutes">Interview the operator \xB7 5 minutes</h3><p>Say your first three questions aloud. Then open the answers below. Ask someone else to play the operator if you can.</p>
<details>
<summary>Operator\u2019s answers</summary><table>
<thead>
<tr>
<th>Ask</th>
<th>What you learn</th>
</tr>
</thead>
<tbody><tr>
<td>Walk me through the last affected ticket.</td>
<td>At 09:00 a store reported a payment outage. An operator opened it at 09:12, assigned it at 09:14 and the on-call engineer responded at 09:16.</td>
</tr>
<tr>
<td>What did the operator do in those two minutes?</td>
<td>They read the subject, looked up the account and picked a team. Before that the ticket waited in a shared inbox.</td>
</tr>
<tr>
<td>What happens when the system is wrong?</td>
<td>A missed payment outage can stop sales. Duplicate imports can page two engineers. The on-call lead must approve routing changes.</td>
</tr>
<tr>
<td>What can we change this week?</td>
<td>We can analyze a synthetic export and propose a queue view. We cannot send pages, move tickets or use a live model on customer data.</td>
</tr>
</tbody></table>
</details>`},{id:"worked-example",title:"Worked example",html:`<h3 id="locate-the-delay--5-minutes">Locate the delay \xB7 5 minutes</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/DSC-01-1.svg" title="Open full-size diagram"><img width="212" height="541" loading="lazy" alt="DSC-01 diagram. Open full size in a new tab." src="diagrams/DSC-01-1.svg" /></a><p>Arrival to <strong>first owner</strong> took 14 minutes. Arrival to <strong>first response</strong> took 16. The longest delay happened before the operator began reading. Even perfect automation of the two minutes of triage alone would have left a 12-minute wait in this case.</p>
<p>Write down one fact and one hypothesis. \u201CThis ticket waited 12 minutes\u201D is a fact about this example. \u201CThe team needs another operator\u201D is a hypothesis. Check arrivals by hour and staffing before recommending it.</p>
<h3 id="set-a-baseline--5-minutes">Set a baseline \xB7 5 minutes</h3><p>The support lead wants a first owner within <strong>10 minutes, inclusive</strong>. This sample contains six unique cases. All have been observed for at least 10 minutes.</p>
<table>
<thead>
<tr>
<th>Ticket</th>
<th align="right">Minutes until first owner</th>
<th>Urgent</th>
</tr>
</thead>
<tbody><tr>
<td>A</td>
<td align="right">14</td>
<td>Yes</td>
</tr>
<tr>
<td>B</td>
<td align="right">6</td>
<td>No</td>
</tr>
<tr>
<td>C</td>
<td align="right">10</td>
<td>No</td>
</tr>
<tr>
<td>D</td>
<td align="right">18</td>
<td>No</td>
</tr>
<tr>
<td>E</td>
<td align="right">8</td>
<td>Yes</td>
</tr>
<tr>
<td>F</td>
<td align="right">Still unassigned after 20 minutes</td>
<td>No</td>
</tr>
</tbody></table>
<p>Count B, C and E. The baseline is <strong>3 of 6, or 50%</strong>. F stays in the denominator. Excluding it would reward the system for failing to assign work. Repeated deliveries of A should count once.</p>
<p>Optional Python check from a Bash terminal, with <code>None</code> meaning no owner yet.</p>
<pre><code class="language-sh">python3 - &lt;&lt;<span class="hljs-string">'PY'</span>
minutes = [14, 6, 10, 18, 8, None]
within_target = <span class="hljs-built_in">sum</span>(m is not None and m &lt;= 10 <span class="hljs-keyword">for</span> m <span class="hljs-keyword">in</span> minutes)
<span class="hljs-built_in">print</span>(f<span class="hljs-string">"{within_target}/{len(minutes)} within target"</span>)
PY</code></pre><p>Expected output is <code>3/6 within target</code>. Change 10 to 11 in the <strong>list</strong>. The answer should fall to <code>2/6</code>.</p>
`},{id:"practice",title:"Practice",html:`<h3 id="1-check-the-denominator">1. Check the denominator</h3><p>A second team receives four tickets. Three reach an owner in 4, 9 and 11 minutes. The fourth is still unassigned after 15 minutes. What fraction met the ten-minute target? Write the fraction and the reason for your denominator.</p>
<details>
<summary>Check your answer</summary><p>Two of four, or 50%. All four tickets have had a chance to meet the target. Dropping the unassigned one would inflate performance.</p>
</details><h3 id="2-design-fridays-rehearsal">2. Design Friday\u2019s rehearsal</h3><p><strong>Write a five-line proposal \xB7 7 minutes.</strong> Name the user, the target, a small change, a safety condition and the owner of the next decision. Compare a simpler queue view with automated assignment. What can you honestly show by Friday?</p>
<details>
<summary>One defensible proposal</summary><ol>
<li>Support operators need to see aging tickets before stores have waited ten minutes.</li>
<li>In the six-case sample, three reached an owner in time. Aim for at least five of six in a timed rehearsal with the same arrivals and staffing.</li>
<li>By Friday, replay the synthetic cases with an age-sorted queue and an urgent marker. Keep manual assignment. Compare against the current view using the same timing rules.</li>
<li>Stop if either urgent case loses its urgent marker, waits longer than before, or a duplicate generates a second assignment. Keep the original queue available throughout.</li>
<li>The support lead reviews the timings and exceptions on Friday. If the rehearsal passes, request a larger supervised trial. Six rehearsed cases cannot establish production impact.</li>
</ol>
<p>A queue change targets the observed wait and can be reversed immediately. Automatic assignment may reduce triage time, but it introduces a new risk of choosing the wrong owner and lacks approval this week.</p>
</details><p><strong>New constraint.</strong> The export contains two copies of A. Their subjects match. How would you decide if these were one incident? Ask for an account and a stable delivery or event ID. A shared subject alone cannot tell you. <a href="#/lesson/INT-03">Try the importer</a> to see why.</p>
`},{id:"interview",title:"Interview",html:`<p><strong>Give a 90-second answer, then score it \xB7 3 minutes.</strong> \u201CThe sponsor still wants a chatbot. How do you respond?\u201D</p>
<p>Give yourself one point for each observable behavior.</p>
<ul>
<li>You name the operator and ask about a real incident before proposing a solution.</li>
<li>You distinguish wait, triage and response, and calculate the baseline including F.</li>
<li>You compare two possible changes against the same target and this week\u2019s access limits.</li>
<li>You name the urgent-case stop condition, the decision owner and the next review.</li>
</ul>
<p>Repeat until you can score four without reading. Finish with a customer-facing sentence such as \u201COn Friday we can show whether a queue change helps staff reach urgent requests sooner, then decide together if a larger trial is justified.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/usds/playbook/blob/gh-pages/_plays/01.md" target="_blank" rel="noopener noreferrer">U.S. Digital Services Playbook, Play 1</a> recommends observing users and testing prototypes with them.</li>
<li><a href="https://github.com/usds/playbook/blob/gh-pages/_plays/12.md" target="_blank" rel="noopener noreferrer">Play 12</a> connects service measurements with user behavior and feedback.</li>
<li><a href="https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/README.md" target="_blank" rel="noopener noreferrer">Priyanka Vergadia\u2019s field templates</a> distinguish the problem, stakeholder map, agreed scope and readout.</li>
</ul>
`}]},{id:"DSC-02",topic:"DSC",title:"Stakeholders and decision rights",minutes:20,level:"Beginner",goal:"Leave a meeting knowing who can approve each step, what you can do today and what must wait.",needs:["DSC-01"],questions:[{prompt:"A sponsor funds the trial. Which action is already covered by that decision?",choices:["Read live customer records","Spend the approved budget on the agreed trial","Remove the human confirmation step"],correct:1,explanation:"The sponsor controls the budget. Access and alerting rules have separate owners."},{prompt:"Lee approves live data and Noor approves routing. A new urgent ticket arrives. What is still required?",choices:["Jo, the operator, confirms the alert for that ticket","Kim, the sponsor, approves the same budget again","Lee approves the routing logic"],correct:0,explanation:"The operator checks each alert. A one-time design approval cannot replace that check."},{prompt:"Your data owner is on leave. Which plan keeps the project moving within its permissions?",choices:["Assume no objection means approval","Use a small sample of live tickets without asking","Rehearse with approved fictional cases and locate the delegated approver"],correct:2,explanation:"The rehearsal can proceed without real data. A named delegate can resolve the remaining decision."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Paper or optional Python 3.10+</p>
<p>A <strong>stakeholder</strong> is someone who does the work, depends on it, pays for it or controls a risk. A <strong>decision right</strong> is the authority to approve one particular action.</p>
<p>Imagine your manager says, \u201CThe budget is approved. Show us a demo on Friday.\u201D Does that include permission to copy customer records into the demo? You have a decision about money. You still need a decision about data.</p>
<p><strong>A useful question for your next meeting</strong> is \u201CWho can say yes to this step, and what will they need to see?\u201D Ask it separately for funding, data access and changing a live system.</p>
`},{id:"scenario",title:"Scenario",html:`<blockquote>
<p>\u201COur last payment outage sat in the queue for twelve minutes. We have funding now. Can the software alert an engineer automatically?\u201D</p>
</blockquote>
<p>The support team calls an urgent alert a <strong>page</strong>. An operator must confirm each page before it goes out. The <strong>on-call lead</strong> is responsible for the team that responds. A false page wakes someone up. A missed page leaves a store unable to take payments.</p>
<p>You are the engineer building the pilot. Your task is to find a faster way to handle tickets while preserving the required human check.</p>
`},{id:"worked-example",title:"Worked example",html:`<h3 id="step-1-find-the-people-behind-the-request">Step 1. Find the people behind the request</h3><p>These four people work on the same pilot. Notice how the decision changes with the question.</p>
<table>
<thead>
<tr>
<th>Person</th>
<th>Concern</th>
<th>Decision</th>
</tr>
</thead>
<tbody><tr>
<td>Jo, operator</td>
<td>Two tickets can look identical</td>
<td>Confirms each page after checking the account</td>
</tr>
<tr>
<td>Kim, sponsor</td>
<td>Stores lose sales while waiting</td>
<td>Funds the rehearsal and owns the target</td>
</tr>
<tr>
<td>Lee, data owner</td>
<td>Exports can include sensitive text</td>
<td>Permits only a synthetic replay this week</td>
</tr>
<tr>
<td>Noor, on-call lead</td>
<td>A false page wakes an engineer</td>
<td>Approves live routing rules and requires human review</td>
</tr>
</tbody></table>
<h3 id="step-2-turn-the-request-into-a-safe-trial">Step 2. Turn the request into a safe trial</h3><p><strong>You ask Jo</strong> \u201CWhere do those twelve minutes go?\u201D</p>
<p><strong>Jo</strong> \u201CThe ticket is buried in the inbox. I can confirm an alert quickly once I see it.\u201D</p>
<p><strong>You</strong> \u201CLet\u2019s put the oldest waiting tickets at the top and time a rehearsal. You\u2019ll still confirm each alert.\u201D</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/DSC-02-2.svg" title="Open full-size diagram"><img width="258" height="421" loading="lazy" alt="DSC-02 diagram. Open full size in a new tab." src="diagrams/DSC-02-2.svg" /></a><h3 id="step-3-record-the-decision">Step 3. Record the decision</h3><table>
<thead>
<tr>
<th>Can start now</th>
<th>Still on hold</th>
<th>Who follows up</th>
</tr>
</thead>
<tbody><tr>
<td>Jo times a sorted queue using fictional tickets.</td>
<td>Reading real tickets or changing live alerts.</td>
<td>Lee reviews the data request. Noor reviews the trial results.</td>
</tr>
</tbody></table>
<p>The sorted queue targets the long wait before anyone opens a ticket. Removing the confirmation step would change a safety rule and might save very little time.</p>
<p><strong>Optional code check.</strong> Suppose funding and routing are approved. The example subtracts those approvals from the set needed to send a live alert. Predict which two checks remain.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py DSC-02</code>.</p>

<pre><code class="language-python">required = {<span class="hljs-string">"live data"</span>, <span class="hljs-string">"routing"</span>, <span class="hljs-string">"operator confirmation"</span>}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">missing</span>(<span class="hljs-params">grants</span>):
    <span class="hljs-keyword">return</span> <span class="hljs-built_in">sorted</span>(required - grants)

<span class="hljs-keyword">assert</span> missing(required) == []
<span class="hljs-keyword">assert</span> missing({<span class="hljs-string">"routing"</span>, <span class="hljs-string">"live data"</span>}) == [<span class="hljs-string">"operator confirmation"</span>]
<span class="hljs-built_in">print</span>(missing({<span class="hljs-string">"funding"</span>, <span class="hljs-string">"routing"</span>}))</code></pre><pre><code class="language-text">['live data', 'operator confirmation']</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-match-a-request-to-its-owner">1. Match a request to its owner</h3><p>You can ask one person each question. Who would you ask for permission to read real tickets? Who decides whether to change the routing rule? Who presses the final confirmation button?</p>
<p>Try answering with people's names before looking back at the table.</p>
<details>
<summary>Check your answer</summary><p>Lee decides on data access. Noor decides on the routing rule. Jo confirms an individual alert. Kim can fund and prioritize the work but cannot grant those three permissions.</p>
</details><h3 id="2-write-the-message-you-would-send-today">2. Write the message you would send today</h3><p>Noor approves the routing design. Lee is unavailable. Kim wants a progress update in five minutes.</p>
<ol>
<li>Write one sentence naming what Jo can test now.</li>
<li>Write one sentence naming the blocked action and why it matters.</li>
<li>Ask the right person for a decision. Include a fallback if they are away.</li>
</ol>
<p>Use this sentence starter if you get stuck. \u201CWe can show [demo] by Friday. Before we [action], we need [decision] from [owner].\u201D</p>
<details>
<summary>Check the decision</summary><p>\u201CJo can rehearse the sorted queue with fictional tickets by Friday. We\u2019ll keep real records out of the demo until data access is approved. Kim, can you help us find Lee\u2019s authorized delegate so we can schedule a supervised test?\u201D</p>
<p>Check that your message gives a next step, keeps human confirmation and names the missing approval.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In 90 seconds, answer \u201CWhy can\u2019t we go live today?\u201D Score one point each for naming the blocked decision, identifying its owner, preserving review and proposing useful work today.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CJo, rehearse sorting on fictional tickets. Record urgent waits for Noor. Kim will request Lee\u2019s access decision before we schedule a live test.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/stakeholder-map.md" target="_blank" rel="noopener noreferrer">Vergadia\u2019s stakeholder map</a> prompts questions about incentives and who can block progress.</li>
<li><a href="https://github.com/usds/playbook/blob/gh-pages/_plays/06.md" target="_blank" rel="noopener noreferrer">U.S. Digital Services Playbook, Play 6</a> explains the authority needed by an accountable product owner.</li>
</ul>
`}]},{id:"DSC-03",topic:"DSC",title:"Workflow observation and decomposition",minutes:25,level:"Beginner",goal:"Separate waiting time from hands-on work and pick the first delay to investigate.",needs:["DSC-01"],questions:[{prompt:"A ticket sits untouched for 12 minutes and needs three minutes of typing. Typing gets twice as fast. How much total time is saved?",choices:["One and a half minutes","Seven and a half minutes","Six minutes"],correct:0,explanation:"Only the three active minutes change. Half of three is 1.5."},{prompt:"Approval is logged at minute 7, before the request at minute 9. What should you do first?",choices:["Replace the negative interval with zero","Count a two-minute improvement","Check time zones, clocks and event definitions"],correct:2,explanation:"Impossible ordering can signal a logging issue. Repair the measurement before estimating savings."},{prompt:"The ordinary case takes six minutes and the exception takes eighteen. What can you conclude from those two cases?",choices:["Approval delay is worth measuring across more exceptions","Every ticket waits eleven minutes for approval","The team always needs more reviewers"],correct:0,explanation:"The traces point to a hypothesis. They do not show how common it is."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Paper or optional Python 3.10+</p>
<p>Imagine a parcel spends 45 minutes on a shelf, then takes 60 seconds to scan. A scanner that works twice as fast saves 30 seconds. Picking up the parcel ten minutes earlier saves ten minutes.</p>
<p>Use the same idea when you study software. Write down <strong>when</strong> each step starts and ends. Mark who is actively working and when the item is waiting. A long wait points to a question for the team, not necessarily a step you can remove.</p>
`},{id:"scenario",title:"Scenario",html:`<p>The <a href="#/lesson/DSC-01">support lead</a> wants a faster way to read tickets. Watch an operator handle an ordinary request and one that needs a supervisor. A <strong>workflow</strong> is the route a request takes through people and systems. Decompose it into intervals with one clear start and end each.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Here are two fictional traces. Times are minutes since arrival. The operator stops working on the exception while waiting for a supervisor.</p>
<table>
<thead>
<tr>
<th>Case</th>
<th align="right">Open</th>
<th align="right">Finish reading</th>
<th align="right">Approval arrives</th>
<th align="right">Finish assignment</th>
</tr>
</thead>
<tbody><tr>
<td>Ordinary</td>
<td align="right">3</td>
<td align="right">5</td>
<td align="right">5</td>
<td align="right">6</td>
</tr>
<tr>
<td>Exception</td>
<td align="right">4</td>
<td align="right">6</td>
<td align="right">17</td>
<td align="right">18</td>
</tr>
</tbody></table>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/DSC-03-3.svg" title="Open full-size diagram"><img width="230" height="489" loading="lazy" alt="DSC-03 diagram. Open full size in a new tab." src="diagrams/DSC-03-3.svg" /></a><p>Both routes include reading and assignment. Only the exception waits for approval. An ordinary request can go straight from reading to assignment, so its approval interval has length zero.</p>
<ol>
<li>Draw a line from zero to the finish time for each case. Shade reading and assignment.</li>
<li>Sum the shaded minutes. Both have two minutes of reading and one of assignment.</li>
<li>Add the unshaded intervals. The exception waits four minutes in the inbox and eleven for approval. Check that waiting plus working equals total time.</li>
</ol>
<p>The pair below represents waiting minutes followed by working minutes. The guard rejects clocks that run backward.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py DSC-03</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">split</span>(<span class="hljs-params">opened, read, approved, done</span>):
    <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> <span class="hljs-number">0</span> &lt;= opened &lt;= read &lt;= approved &lt;= done:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"check timestamps"</span>
    work = (read - opened) + (done - approved)
    <span class="hljs-keyword">return</span> done - work, work

<span class="hljs-keyword">assert</span> split(<span class="hljs-number">3</span>, <span class="hljs-number">5</span>, <span class="hljs-number">5</span>, <span class="hljs-number">6</span>) == (<span class="hljs-number">3</span>, <span class="hljs-number">3</span>)
<span class="hljs-keyword">assert</span> split(<span class="hljs-number">4</span>, <span class="hljs-number">6</span>, <span class="hljs-number">2</span>, <span class="hljs-number">18</span>) == <span class="hljs-string">"check timestamps"</span>
<span class="hljs-built_in">print</span>(<span class="hljs-string">"wait, work:"</span>, split(<span class="hljs-number">4</span>, <span class="hljs-number">6</span>, <span class="hljs-number">17</span>, <span class="hljs-number">18</span>))</code></pre><pre><code class="language-text">wait, work: (15, 3)</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-draw-a-second-timeline">1. Draw a second timeline</h3><p>A ticket arrives at 0, opens at 2, finishes reading at 5, receives approval at 9 and gets an owner at 11. Draw a line for each interval and label it wait or work. Check the total.</p>
<details>
<summary>Check your answer</summary><p>Waiting takes 2 + 4 = 6 minutes. Work takes 3 + 2 = 5 minutes. The sum is 11. The longest individual interval is approval wait, from minute 5 through minute 9.</p>
</details><h3 id="2-test-a-faster-approval-path">2. Test a faster approval path</h3><p>A backup reviewer says they can cut the exception\u2019s approval wait to three minutes. Keep the other intervals fixed.</p>
<ol>
<li>Start with the exception in the table. Keep the time reading ends.</li>
<li>Add the new approval wait and the original assignment time.</li>
<li>Draw the new timeline. Does it reach an owner within ten minutes? State one assumption you need to verify.</li>
</ol>
<details>
<summary>Check your timeline</summary><p>Approval arrives at minute nine. Assignment takes one more minute. Total time is ten, including seven waiting. It meets the inclusive target. If your answer is eighteen, move the downstream assignment with the approval. Verify whether a backup really has capacity before forecasting this saving.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes, explain where to experiment. Award one point each for separating waits from work, quantifying the longest delay, keeping review intact and requesting more observations before generalizing.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Ask the shift lead to log approval times across busy and quiet shifts. Keep the review rule unchanged until the team tests coverage.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/usds/playbook/blob/gh-pages/_plays/02.md" target="_blank" rel="noopener noreferrer">Digital Services Playbook, Play 2</a> covers offline steps and measurements across a service.</li>
<li><a href="https://github.com/usds/playbook/blob/gh-pages/_plays/12.md" target="_blank" rel="noopener noreferrer">Play 12</a> connects observed performance to user feedback when deciding what to improve.</li>
</ul>
`}]},{id:"DSC-04",topic:"DSC",title:"Value, feasibility and uncertainty",minutes:25,level:"Beginner",goal:"Calculate monthly hours saved after review work and test whether a different assumption changes your recommendation.",needs:["DSC-03"],questions:[{prompt:"A rule saves two minutes per case. Out of 600 eligible cases, half use it. How many hours are released?",choices:["5","20","10"],correct:2,explanation:"300 uses times two minutes is 600 minutes, or ten hours."},{prompt:"A new view cuts the customer\u2019s wait by 12 minutes while the employee still works for six. How many staff minutes are released per case?",choices:["Six","Zero","Twelve"],correct:1,explanation:"Customer waiting and active labor have different clocks. Measure each separately."},{prompt:"A form saves two minutes up front but triggers three extra minutes of follow-up per use. What changed?",choices:["There is no change in total work","The team still saves two minutes","Each use adds one minute of work"],correct:2,explanation:"Three extra minutes more than consume the two saved. Include the downstream cost."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Paper or optional Python 3.10+</p>
<p><strong>Adoption</strong> is the share of eligible work that actually uses a change. If a shortcut saves two minutes and only 30 of 100 requests use it, you save one hour. Counting all 100 would predict more than three hours.</p>
<p>Use this formula on paper. <strong>Hours saved = cases using the change \xD7 minutes saved per case \xF7 60.</strong> Include time spent checking or correcting the new output.</p>
`},{id:"scenario",title:"Scenario",html:`<p>After observing the queue, a manager asks how many hours the team could recover each month. A shorter wait benefits a store. Only reduced <strong>active work</strong> releases operator time. Keep separate estimates for those two outcomes.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Assume 1,200 eligible requests a month, each costing six minutes of active work today. An adopted change replaces that work with handling plus review. All numbers are fictional estimates.</p>
<table>
<thead>
<tr>
<th>Change</th>
<th align="right">Handling minutes</th>
<th align="right">Review minutes</th>
<th>Constraint</th>
</tr>
</thead>
<tbody><tr>
<td>Keyword rule</td>
<td align="right">3</td>
<td align="right">1</td>
<td>Requires a stable vocabulary</td>
</tr>
<tr>
<td>Shorter intake form</td>
<td align="right">4</td>
<td align="right">0</td>
<td>Requires the form owner\u2019s approval</td>
</tr>
<tr>
<td>Model suggestion</td>
<td align="right">1</td>
<td align="right">2</td>
<td>Requires approved data and a reviewer</td>
</tr>
</tbody></table>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/DSC-04-4.svg" title="Open full-size diagram"><img width="517" height="336" loading="lazy" alt="DSC-04 diagram. Open full size in a new tab." src="diagrams/DSC-04-4.svg" /></a><p>Only adopted cases contribute savings. Assume every remaining case takes the original six minutes. At 25% adoption, the rule handles 300 cases. Two minutes saved per case gives 600 minutes, or ten hours.</p>
<table>
<thead>
<tr>
<th>Monthly hours released</th>
<th align="right">25% adoption, 300 requests</th>
<th align="right">75% adoption, 900 requests</th>
</tr>
</thead>
<tbody><tr>
<td>Rule</td>
<td align="right">10</td>
<td align="right">30</td>
</tr>
<tr>
<td>Form</td>
<td align="right">10</td>
<td align="right">30</td>
</tr>
<tr>
<td>Model suggestion</td>
<td align="right">15</td>
<td align="right">45</td>
</tr>
</tbody></table>
<p>The model saves three minutes each time if review takes two minutes. A longer review can change the ranking. A negative result means extra work.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py DSC-04</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">hours</span>(<span class="hljs-params">adoption, handling, review</span>):
    <span class="hljs-keyword">return</span> <span class="hljs-number">1200</span> * adoption * (<span class="hljs-number">6</span> - handling - review) / <span class="hljs-number">60</span>

<span class="hljs-keyword">assert</span> hours(<span class="hljs-number">.25</span>, <span class="hljs-number">3</span>, <span class="hljs-number">1</span>) == <span class="hljs-number">10</span>
<span class="hljs-keyword">assert</span> hours(<span class="hljs-number">0</span>, <span class="hljs-number">1</span>, <span class="hljs-number">2</span>) == <span class="hljs-number">0</span>
<span class="hljs-keyword">assert</span> hours(<span class="hljs-number">.75</span>, <span class="hljs-number">1</span>, <span class="hljs-number">6</span>) == -<span class="hljs-number">15</span>
<span class="hljs-keyword">for</span> name, work, review <span class="hljs-keyword">in</span> [(<span class="hljs-string">"rule"</span>, <span class="hljs-number">3</span>, <span class="hljs-number">1</span>), (<span class="hljs-string">"form"</span>, <span class="hljs-number">4</span>, <span class="hljs-number">0</span>), (<span class="hljs-string">"model"</span>, <span class="hljs-number">1</span>, <span class="hljs-number">2</span>)]:
    <span class="hljs-built_in">print</span>(name, hours(<span class="hljs-number">.25</span>, work, review), hours(<span class="hljs-number">.75</span>, work, review))</code></pre><pre><code class="language-text">rule 10.0 30.0
form 10.0 30.0
model 15.0 45.0</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-find-the-break-even-point">1. Find the break-even point</h3><p>A suggested response takes one minute to produce. A manual response takes six. How long can the operator spend reviewing the suggestion before all the time savings disappear?</p>
<details>
<summary>Check your answer</summary><p>Five minutes. One minute of preparation plus five of review equals the six-minute manual baseline. At six minutes of review the new method adds work.</p>
</details><h3 id="2-choose-a-trial-under-a-new-constraint">2. Choose a trial under a new constraint</h3><p>Reviewers now expect four minutes per suggestion. The form owner can approve a trial this week.</p>
<ol>
<li>Recalculate the model row at both adoption levels.</li>
<li>Compare the result with the form. Which would you test first?</li>
<li>Write one measurement that would make you reverse the choice.</li>
</ol>
<details>
<summary>Compare approaches</summary><p>The model saves one minute per adopted case, giving five or fifteen hours. Try the form if it preserves all required details. Track follow-up minutes per request. Two extra minutes of clarification erase its expected benefit. If you calculated 45 hours again, check whether you subtracted the new review time.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take 90 seconds to defend the estimate. Award one point each for a fixed workload, explicit adoption, review time and an unmeasured cost such as maintenance.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Tell the manager these are capacity estimates. Ask operators to time both routine cases and rework before committing staffing changes.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/readout.md" target="_blank" rel="noopener noreferrer">Vergadia\u2019s readout</a> connects a measured change to a business decision.</li>
<li><a href="https://github.com/usds/playbook/blob/gh-pages/_plays/12.md" target="_blank" rel="noopener noreferrer">Digital Services Playbook, Play 12</a> explains why usage and service performance both matter.</li>
</ul>
`}]},{id:"DSC-05",topic:"DSC",title:"Scope, constraints and acceptance",minutes:30,level:"Beginner",goal:"Write an agreement that distinguishes a successful rehearsal from permission to go live.",needs:["DSC-02","DSC-04"],questions:[{prompt:"The agreed 20 cases arrive but only two are urgent. Can this sample prove the four-urgent-case requirement?",choices:["Yes, if every case is timely","No, the agreed urgent sample is missing","Yes, if both urgent cases pass"],correct:1,explanation:"A different case mix answers a different question. Obtain the agreed cases or agree to a new test before using its results."},{prompt:"The rehearsal passes every check. Only Noor can authorize a live trial. What can Kim do next?",choices:["Automatic paging begins","Kim can ask Noor for a supervised trial","All stores switch immediately"],correct:1,explanation:"The test gives Kim evidence for a request. Noor still owns the live routing decision."},{prompt:"A comparison fails its safety check. What makes a retest fair?",choices:["Fix the cause and rerun with the same acceptance rules","Drop the failed cases","Lower the threshold after reviewing the results"],correct:0,explanation:"Keeping the agreed criteria lets both sides interpret the new result against the same standard."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Paper or optional Python 3.10+</p>
<p>A <strong>scope agreement</strong> says exactly what you will test, how you will judge it and who can authorize the next step. A good agreement helps when a deadline slips.</p>
<p>For example, a manager can approve a mock-up after three staff members try it. Turning it on for paying customers may still require a privacy review. Writing down both decisions protects the team from making a promise it cannot keep.</p>
`},{id:"scenario",title:"Scenario",html:`<p>The support manager wants a Friday launch. Your team can rehearse a change before then. Agree on a trial with Jo, the operator, Kim, the sponsor, Lee, the data owner, and Noor, the lead responsible for live alerts.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Use this fictional one-page example. Read it aloud and underline every promise that depends on another person.</p>
<table>
<thead>
<tr>
<th>Question</th>
<th>Agreement</th>
</tr>
</thead>
<tbody><tr>
<td>What changes?</td>
<td>Jo tests an age-sorted view against the current view with identical staffing and arrivals.</td>
</tr>
<tr>
<td>What is needed?</td>
<td>Lee supplies 20 approved, de-identified cases including four urgent cases by Tuesday.</td>
</tr>
<tr>
<td>What counts?</td>
<td>Today 12 of 20 reach an owner within ten minutes. Require at least 16 of 20, all four urgent cases on time and zero duplicate assignments.</td>
</tr>
<tr>
<td>Who decides?</td>
<td>Kim reviews the results Friday. Passing permits a request to Noor for a supervised trial.</td>
</tr>
<tr>
<td>What remains excluded?</td>
<td>Live writes, automatic pages, staffing reductions and claims about other stores.</td>
</tr>
</tbody></table>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/DSC-05-5.svg" title="Open full-size diagram"><img width="555" height="763" loading="lazy" alt="DSC-05 diagram. Open full size in a new tab." src="diagrams/DSC-05-5.svg" /></a><p>Start with the question \u201CApproved sample ready?\u201D A demonstration with invented inputs can test a screen, but cannot satisfy the agreed comparison.</p>
<p><strong>Try a decision.</strong> Seventeen cases were on time, including three urgent ones. There were no duplicates. The team must still hold the trial because one urgent case was late. The optional code assumes the approved sample includes exactly four urgent cases.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py DSC-05</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">verdict</span>(<span class="hljs-params">approved, total, timely, urgent_timely, duplicates</span>):
    <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> approved <span class="hljs-keyword">or</span> total != <span class="hljs-number">20</span> <span class="hljs-keyword">or</span> <span class="hljs-keyword">not</span> <span class="hljs-number">0</span> &lt;= urgent_timely &lt;= timely &lt;= total:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"insufficient evidence"</span>
    <span class="hljs-keyword">if</span> urgent_timely != <span class="hljs-number">4</span> <span class="hljs-keyword">or</span> timely &lt; <span class="hljs-number">16</span> <span class="hljs-keyword">or</span> duplicates:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"hold"</span>
    <span class="hljs-keyword">return</span> <span class="hljs-string">"request trial"</span>

<span class="hljs-keyword">assert</span> verdict(<span class="hljs-literal">True</span>, <span class="hljs-number">20</span>, <span class="hljs-number">16</span>, <span class="hljs-number">4</span>, <span class="hljs-number">0</span>) == <span class="hljs-string">"request trial"</span>
<span class="hljs-keyword">assert</span> verdict(<span class="hljs-literal">False</span>, <span class="hljs-number">20</span>, <span class="hljs-number">20</span>, <span class="hljs-number">4</span>, <span class="hljs-number">0</span>) == <span class="hljs-string">"insufficient evidence"</span>
<span class="hljs-keyword">assert</span> verdict(<span class="hljs-literal">True</span>, <span class="hljs-number">20</span>, <span class="hljs-number">19</span>, <span class="hljs-number">4</span>, <span class="hljs-number">1</span>) == <span class="hljs-string">"hold"</span>
<span class="hljs-built_in">print</span>(verdict(<span class="hljs-literal">True</span>, <span class="hljs-number">20</span>, <span class="hljs-number">17</span>, <span class="hljs-number">3</span>, <span class="hljs-number">0</span>))</code></pre><pre><code class="language-text">hold</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-apply-every-condition">1. Apply every condition</h3><p>The team has 20 approved cases. Sixteen reach an owner in time, including all four urgent cases. There is one duplicate assignment. What should Kim decide? Name the check that decides it.</p>
<details>
<summary>Check your answer</summary><p>Hold the trial. Both timing tests pass, but one duplicate violates the requirement of zero. Fix the duplication and rerun the same comparison.</p>
</details><h3 id="2-renegotiate-a-missed-deadline">2. Renegotiate a missed deadline</h3><p>Lee's export will arrive a week late. Rewrite Friday\u2019s agreement in three lines.</p>
<ol>
<li>Name what Jo can still demonstrate without the export.</li>
<li>State which decision Kim can make on Friday and which must wait.</li>
<li>Set a new checkpoint and preserve the original acceptance tests.</li>
</ol>
<details>
<summary>Example revision</summary><p>Jo rehearses six invented cases and records usability issues. Friday, Kim can approve screen revisions. Move the comparison to the Friday after delivery and keep its original thresholds. Changing the denominator while retaining the same success claim would invalidate the comparison.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes, explain the delay. Score one point each for dependency, revised artifact, unchanged safety criterion and named decision owner.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Ask Lee to confirm the revised date. Jo keeps the existing queue active.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/one-page-scope.md" target="_blank" rel="noopener noreferrer">Vergadia\u2019s scope template</a> includes exclusions and ownership of a measured target.</li>
<li><a href="https://github.com/usds/playbook/blob/gh-pages/_plays/04.md" target="_blank" rel="noopener noreferrer">Digital Services Playbook, Play 4</a> supports small working increments with early feedback.</li>
</ul>
`}]},{id:"ENG-01",topic:"ENG",title:"Terminal, Git and reproducible setup",minutes:30,level:"Beginner",goal:"Reproduce a bug in a fresh Git clone and reverse the commit that introduced it while keeping a teammate\u2019s later work.",needs:[],questions:[{prompt:"Why does the exercise run the script in a new clone?",choices:["To restore the default version of Python","To verify that recorded files reproduce the bug without local edits","To keep all changes made but never committed"],correct:1,explanation:"The clone starts from committed history. It will still use the available interpreter."},{prompt:"Which comparison isolates the change made by a particular ordinary commit?",choices:["That commit against the latest revision","The current working directory against the latest revision","Its parent against that commit"],correct:2,explanation:"Comparing the parent with its child isolates the change that occurred at that step."},{prompt:"A shared branch has a bad commit followed by a good one. What preserves the later commit and documents the recovery?",choices:["Check out the parent of the bad commit and leave it checked out","Revert the bad commit by ID and check both behaviors","Revert the latest commit first"],correct:1,explanation:"A targeted revert adds an inverse change while keeping the later work in history."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use Git 2.28+ and Python 3.10+. A terminal runs commands in a working directory. In a shell, <code>pwd</code> shows where you are and <code>ls</code> lists files.</p>
<p>Imagine a school timetable with two edits. Monday\u2019s first edit moves maths to the wrong room. The next adds Tuesday\u2019s science lesson. Returning to the original timetable loses science. Reversing only the room change keeps both days correct.</p>
<p>Git gives each saved revision a unique ID. A <strong>diff</strong> shows what changed between two revisions. A <strong>revert</strong> records a new revision that undoes a chosen change. This leaves the full sequence visible to teammates.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A warehouse's status script now says \u201Cclosed\u201D during opening hours. A teammate added useful shift notes afterward. Restore the status, preserve the notes and show the next operator exactly what changed. Both the warehouse and repository below are fictional.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/ENG-01-6.svg" title="Open full-size diagram"><img width="675" height="89" loading="lazy" alt="ENG-01 diagram. Open full size in a new tab." src="diagrams/ENG-01-6.svg" /></a><p>Each <strong>commit</strong> records a snapshot. The fourth commit reverses the second change while keeping the third. A <strong>clone</strong> copies the project's recorded history into a fresh directory. Reproducing the error there helps rule out unsaved local edits.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Three commits set the warehouse status to <code>open</code>, mistakenly change it to <code>closed</code>, then add the note <code>Gate 2</code>. A fresh clone prints <code>closed</code>, which reproduces the bug.</p>
<p>Compare the second commit to its parent. The diff removes <code>print('open')</code> and adds <code>print('closed')</code>. Reverting that specific commit creates a fourth commit. The corrected program now prints <code>open</code>, and the shift notes still say <code>Gate 2</code>.</p>
<ol>
<li>From the guide root, run <code>git --version</code> and <code>python3 --version</code>. For practice, copy the next block into a new file called <code>warehouse.py</code> in a scratch directory. Run it there with <code>python3 warehouse.py</code>. Everything runs offline inside a disposable folder.</li>
<li>Follow each <code>git</code> call as a terminal command. For example, <code>git("clone", "../source", ".")</code> runs <code>git clone ../source .</code>. Here <code>..</code> means the parent folder and <code>.</code> means the current folder. The wrapper supplies a temporary identity and ignores personal Git settings. No edits reach this guide\u2019s history.</li>
<li>Read <code>bad + "^"</code> as the parent of the bad commit. <code>git diff</code> compares it with <code>bad</code>. The minus sign marks a removed line and the plus marks an added one. After the revert, verify both the script output and the notes.</li>
</ol>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py ENG-01</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">from</span> pathlib <span class="hljs-keyword">import</span> Path
<span class="hljs-keyword">from</span> subprocess <span class="hljs-keyword">import</span> check_output
<span class="hljs-keyword">from</span> tempfile <span class="hljs-keyword">import</span> TemporaryDirectory
<span class="hljs-keyword">import</span> os, sys

<span class="hljs-keyword">with</span> TemporaryDirectory() <span class="hljs-keyword">as</span> tmp:
    root = Path(tmp)
    env = <span class="hljs-built_in">dict</span>(PATH=os.<span class="hljs-property">enviro</span>n[<span class="hljs-string">"PATH"</span>], HOME=tmp, GIT_CONFIG_NOSYSTEM=<span class="hljs-string">"1"</span>)
    folder = root / <span class="hljs-string">"source"</span>
    folder.<span class="hljs-title function_ invoke__">mkdir</span>()

    <span class="hljs-keyword">def</span> <span class="hljs-title function_">git</span>(<span class="hljs-params">*args</span>):
        <span class="hljs-keyword">return</span> check_output(
            [<span class="hljs-string">"git"</span>, <span class="hljs-string">"-c"</span>, <span class="hljs-string">"user.name=Demo"</span>, <span class="hljs-string">"-c"</span>, <span class="hljs-string">"user.email=lab@example.org"</span>, *args],
            cwd=folder, env=env, text=<span class="hljs-literal">True</span>
        ).<span class="hljs-title function_ invoke__">strip</span>()

    <span class="hljs-keyword">def</span> <span class="hljs-title function_">save</span>(<span class="hljs-params">name, text, message</span>):
        (folder / name).<span class="hljs-title function_ invoke__">write_text</span>(text + <span class="hljs-string">"\\n"</span>)
        git(<span class="hljs-string">"add"</span>, name)
        git(<span class="hljs-string">"commit"</span>, <span class="hljs-string">"-qm"</span>, message)

    git(<span class="hljs-string">"init"</span>, <span class="hljs-string">"-q"</span>, <span class="hljs-string">"-b"</span>, <span class="hljs-string">"main"</span>)
    save(<span class="hljs-string">"status.py"</span>, <span class="hljs-string">"print('open')"</span>, <span class="hljs-string">"Initial"</span>)
    save(<span class="hljs-string">"status.py"</span>, <span class="hljs-string">"print('closed')"</span>, <span class="hljs-string">"Wrong status"</span>)
    bad = git(<span class="hljs-string">"rev-parse"</span>, <span class="hljs-string">"HEAD"</span>)
    save(<span class="hljs-string">"notes.txt"</span>, <span class="hljs-string">"Gate 2"</span>, <span class="hljs-string">"Shift notes"</span>)

    folder = root / <span class="hljs-string">"copy"</span>
    folder.<span class="hljs-title function_ invoke__">mkdir</span>()
    git(<span class="hljs-string">"clone"</span>, <span class="hljs-string">"-q"</span>, <span class="hljs-string">"../source"</span>, <span class="hljs-string">"."</span>)

    <span class="hljs-keyword">def</span> <span class="hljs-title function_">status</span>():
        <span class="hljs-keyword">return</span> check_output([sys.<span class="hljs-property">executable</span>, <span class="hljs-string">"status.py"</span>], cwd=folder, text=<span class="hljs-literal">True</span>).<span class="hljs-title function_ invoke__">strip</span>()

    <span class="hljs-keyword">assert</span> status() == <span class="hljs-string">"closed"</span>
    <span class="hljs-keyword">assert</span> <span class="hljs-keyword">not</span> git(<span class="hljs-string">"status"</span>, <span class="hljs-string">"--porcelain"</span>)
    <span class="hljs-keyword">for</span> line <span class="hljs-keyword">in</span> git(<span class="hljs-string">"diff"</span>, bad + <span class="hljs-string">"^"</span>, bad).<span class="hljs-title function_ invoke__">splitlines</span>():
        <span class="hljs-keyword">if</span> line.<span class="hljs-title function_ invoke__">startswith</span>((<span class="hljs-string">"-print"</span>, <span class="hljs-string">"+print"</span>)):
            <span class="hljs-built_in">print</span>(line)
    git(<span class="hljs-string">"revert"</span>, <span class="hljs-string">"--no-edit"</span>, bad)
    <span class="hljs-keyword">assert</span> status() == <span class="hljs-string">"open"</span> <span class="hljs-keyword">and</span> git(<span class="hljs-string">"show"</span>, <span class="hljs-string">"HEAD:notes.txt"</span>) == <span class="hljs-string">"Gate 2"</span>
    <span class="hljs-built_in">print</span>(status(), git(<span class="hljs-string">"show"</span>, <span class="hljs-string">"HEAD:notes.txt"</span>))</code></pre><pre><code class="language-text">-print('open')
+print('closed')
open Gate 2</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Look at the two lines beginning with a minus and a plus. Which status was present immediately before the mistake, and which line introduced the bug?</p>
<details>
<summary>Check your answer</summary><p>The minus line shows the old value, <code>open</code>. The plus line shows the replacement, <code>closed</code>. Read the pair in the order of the comparison, from parent to child.</p>
</details><h3 id="2-recover-after-another-handoff--5-minutes">2. Recover after another handoff \xB7 5 minutes</h3><ol>
<li>Open your scratch copy of <code>warehouse.py</code>. Find the first <code>save</code> call for <code>notes.txt</code> and add a second one immediately after it, changing the gate to Gate 5.</li>
<li>Before running, predict the status and gate if the script reverted <code>HEAD</code>, the most recent commit in the clone, instead of the recorded bad commit.</li>
<li>Keep the revert targeted at <code>bad</code>. Update the gate in the final assertion. Run <code>python3 warehouse.py</code> and compare the printed status and gate with your prediction.</li>
</ol>
<details>
<summary>Check your work</summary><p>Use <code>save("notes.txt", "Gate 5", "Move pickup")</code>. Expect <code>open Gate 5</code>. Reverting the tip would restore Gate 2 and leave the script broken. To see the history before the temporary clone disappears, add <code>print(git("log", "--oneline"))</code> just before the scripted revert. In a persistent working copy, inspect <code>git status</code> if Git reports a conflict. Use <code>git revert --abort</code> to cancel an unresolved revert.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take three minutes. Explain the recovery if the bad change has already been shared. Award one point each for reproducing it in a clone, comparing the bad commit with its parent and verifying both outputs without rewriting shared history.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CThe local check shows open and the shift notes survived. The release owner still needs to test the deployed script before reopening pickup.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/git/git/blob/master/Documentation/git-clone.adoc" target="_blank" rel="noopener noreferrer">Git clone manual</a> explains what the new directory contains.</li>
<li><a href="https://github.com/git/git/blob/master/Documentation/git-diff.adoc" target="_blank" rel="noopener noreferrer">Git diff manual</a> defines the two-commit comparison.</li>
<li><a href="https://github.com/git/git/blob/master/Documentation/git-revert.adoc" target="_blank" rel="noopener noreferrer">Git revert manual</a> documents the clean working tree requirement and the inverse commit.</li>
</ul>
`}]},{id:"ENG-02",topic:"ENG",title:"Python, files and data validation",minutes:30,level:"Beginner",goal:"Convert two different exports into matching records, preserving identifiers and explaining which rows need human review.",needs:["ENG-01"],questions:[{prompt:"Which input should the validator preserve exactly as an identifier?",choices:["The integer 7 produced by a spreadsheet",'The literal string "007" from the original feed',"An empty string from a missing cell"],correct:1,explanation:"The original characters carry identity. Lost padding cannot reliably be recovered without a separate rule."},{prompt:"A valid JSON row contains a blank subject. Where should the problem be reported?",choices:["During timezone conversion","During field validation for that row","As a failure to decode the whole document"],correct:1,explanation:"The JSON parser can read an empty string. The business rule requires a nonblank value."},{prompt:"Which pair represents the same instant on the same date?",choices:["08:00 UTC and 10:00 at UTC+02:00","08:00 UTC and 08:00 at UTC+02:00","08:00 UTC and 10:00 at UTC\u221202:00"],correct:0,explanation:"Subtract two hours from a clock reading at UTC+02:00 to obtain UTC."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Practice reading rows and handling exceptions in Python 3.10+. No packages or network needed.</p>
<p>A bus pass labeled \u201C003\u201D can be different from pass \u201C3\u201D. A spreadsheet might treat both as the same number. Decide what each field means before converting it. Leave a pass number as text, convert a passenger count to a number and check that the count is sensible.</p>
<p><strong>Normalization</strong> gives equivalent inputs the same representation. <strong>Validation</strong> decides whether there is enough reliable information to do that conversion.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A dispatcher receives a spreadsheet export every morning and a JSON attachment at night. Manual copying splits \u201CHall, north\u201D into two fields. Keep the original ticket identifiers, including leading zeros, and explain every rejection.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/ENG-02-7.svg" title="Open full-size diagram"><img width="636" height="165" loading="lazy" alt="ENG-02 diagram. Open full size in a new tab." src="diagrams/ENG-02-7.svg" /></a><p>CSV stores fields in delimited rows. JSON can represent a list of records with named fields. A parser reads the format\u2019s punctuation and quoting rules. A validator checks the business rules behind the values. Both feeds must produce the same record shape. Here IDs and subjects are nonempty strings and timestamps include an offset. An offset says how far a clock is ahead of or behind Coordinated Universal Time (UTC). Convert accepted times to UTC for comparison. Set invalid rows aside with a reason for correction.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Process two CSV rows followed by two JSON rows. Compare the ID, subject and time before deciding whether to accept each record.</p>
<table>
<thead>
<tr>
<th>Row</th>
<th>Input detail</th>
<th>Decision</th>
</tr>
</thead>
<tbody><tr>
<td>1 \xB7 CSV</td>
<td>ID <code>007</code>, quoted subject \u201CHall, north\u201D, 10:00 at UTC+02:00</td>
<td>Accept. The comma belongs to the subject and the ID keeps both zeros.</td>
</tr>
<tr>
<td>2 \xB7 CSV</td>
<td>Empty ID</td>
<td>Reject. There is no stable ticket reference.</td>
</tr>
<tr>
<td>3 \xB7 JSON</td>
<td>ID <code>8</code>, subject \u201CCaf\xE9\u201D, 08:00 UTC on the same date</td>
<td>Accept. Its timestamp matches row 1 after conversion.</td>
</tr>
<tr>
<td>4 \xB7 JSON</td>
<td>Time given as \u201Cyesterday\u201D</td>
<td>Reject. There is no precise timestamp.</td>
</tr>
</tbody></table>
<p>The importer accepts two rows and reports the other two by row number and field. The example uses UTF-8, which supports characters such as \xE9. Each <code>assert</code> checks an expected result and stops the script if the prediction fails.</p>
<p>To try a variation, expand the example, save the Python block as <code>demo.py</code> in an empty scratch directory and run <code>python3 demo.py</code> there.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py ENG-02</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">import</span> csv, io, json
<span class="hljs-keyword">from</span> datetime <span class="hljs-keyword">import</span> datetime, timezone

sheet = io.<span class="hljs-title function_ invoke__">StringIO</span>(<span class="hljs-string">'id,subject,at\\n007,"Hall, north",2026-04-03T10:00:00+02:00\\n'</span>
                    <span class="hljs-string">',Lift,2026-04-03T10:00:00+02:00\\n'</span>)
feed = <span class="hljs-string">'[{"id":"8","subject":"Caf\xE9","at":"2026-04-03T08:00:00+00:00"},'</span> \\
       <span class="hljs-string">'{"id":"9","subject":"Gate","at":"yesterday"}]'</span>

<span class="hljs-keyword">def</span> <span class="hljs-title function_">normalize</span>(<span class="hljs-params">row</span>):
    <span class="hljs-keyword">for</span> key <span class="hljs-keyword">in</span> (<span class="hljs-string">"id"</span>, <span class="hljs-string">"subject"</span>, <span class="hljs-string">"at"</span>):
        <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> <span class="hljs-built_in">isinstance</span>(row.<span class="hljs-title function_ invoke__">get</span>(key), <span class="hljs-built_in">str</span>) <span class="hljs-keyword">or</span> <span class="hljs-keyword">not</span> row[key].<span class="hljs-title function_ invoke__">strip</span>():
            <span class="hljs-keyword">raise</span> ValueError(key)
    <span class="hljs-keyword">try</span>:
        stamp = datetime.<span class="hljs-title function_ invoke__">fromisoformat</span>(row[<span class="hljs-string">"at"</span>])
        <span class="hljs-keyword">if</span> stamp.<span class="hljs-property">tzinfo</span> <span class="hljs-keyword">is</span> <span class="hljs-literal">None</span>:
            <span class="hljs-keyword">raise</span> ValueError
    <span class="hljs-keyword">except</span> ValueError:
        <span class="hljs-keyword">raise</span> ValueError(<span class="hljs-string">"at"</span>)
    <span class="hljs-keyword">return</span> row[<span class="hljs-string">"id"</span>].<span class="hljs-title function_ invoke__">strip</span>(), row[<span class="hljs-string">"subject"</span>].<span class="hljs-title function_ invoke__">strip</span>(), stamp.<span class="hljs-title function_ invoke__">astimezone</span>(timezone.<span class="hljs-property">utc</span>)

accepted, rejected = [], []
<span class="hljs-keyword">for</span> i, row <span class="hljs-keyword">in</span> <span class="hljs-built_in">enumerate</span>([*csv.<span class="hljs-title function_ invoke__">DictReader</span>(sheet), *json.<span class="hljs-title function_ invoke__">loads</span>(feed)], <span class="hljs-number">1</span>):
    <span class="hljs-keyword">try</span>:
        accepted.<span class="hljs-title function_ invoke__">append</span>(normalize(row))
    <span class="hljs-keyword">except</span> ValueError <span class="hljs-keyword">as</span> error:
        rejected.<span class="hljs-title function_ invoke__">append</span>((i, <span class="hljs-built_in">str</span>(error)))

<span class="hljs-keyword">assert</span> [r[:<span class="hljs-number">2</span>] <span class="hljs-keyword">for</span> r <span class="hljs-keyword">in</span> accepted] == [(<span class="hljs-string">"007"</span>, <span class="hljs-string">"Hall, north"</span>), (<span class="hljs-string">"8"</span>, <span class="hljs-string">"Caf\xE9"</span>)]
<span class="hljs-keyword">assert</span> accepted[<span class="hljs-number">0</span>][<span class="hljs-number">2</span>] == accepted[<span class="hljs-number">1</span>][<span class="hljs-number">2</span>]
<span class="hljs-keyword">assert</span> rejected == [(<span class="hljs-number">2</span>, <span class="hljs-string">"id"</span>), (<span class="hljs-number">4</span>, <span class="hljs-string">"at"</span>)]
<span class="hljs-built_in">print</span>(<span class="hljs-string">"accepted"</span>, <span class="hljs-built_in">len</span>(accepted), <span class="hljs-string">"rejected"</span>, <span class="hljs-built_in">len</span>(rejected), rejected)</code></pre><pre><code class="language-text">accepted 2 rejected 2 [(2, 'id'), (4, 'at')]</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>The first CSV subject includes a comma. How many fields belong in that row, and what would a plain split on commas produce?</p>
<details>
<summary>Check your answer</summary><p>Three fields belong in the row. Splitting on every comma produces four pieces. A CSV reader treats the comma inside the quoted subject as part of its text.</p>
</details><h3 id="2-repair-a-timestamp-without-guessing--8-minutes">2. Repair a timestamp without guessing \xB7 8 minutes</h3><ol>
<li>In your scratch <code>demo.py</code>, append a third object to the JSON array with string ID <code>10</code>, subject <code>Pump</code> and timestamp <code>2026-04-03T08:00:00</code>. Put it before the closing square bracket and separate the objects with a comma.</li>
<li>Predict the new rejected row number and reason. Add that pair to the rejection assertion and run the script.</li>
<li>Assume the vendor confirms the time is UTC. Add its explicit offset, restore the original rejection assertion and extend the expected accepted list. Run again and reconcile all five rows.</li>
</ol>
<details>
<summary>Check your work</summary><p>Expect two accepted and three rejected, including <code>(5, "at")</code>. The missing offset makes the instant ambiguous. Confirm UTC with the producer before appending <code>+00:00</code>. Rerun for three accepted and two rejected. A malformed JSON document fails earlier, so report a file-level error separately.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In three minutes explain how to import a much larger file. Score one each for streaming CSV rows, preserving quoted names and reporting rejected counts without exposing customer text. Explain the memory cost of loading the JSON array.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CTwo rows loaded. The dispatcher should request the missing ID and exact time before replaying the remaining two.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/csv.rst" target="_blank" rel="noopener noreferrer">Python CSV documentation</a> explains quoted fields and mapping column names to values.</li>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/json.rst" target="_blank" rel="noopener noreferrer">Python JSON documentation</a> shows how arrays become lists and when decoding raises an error.</li>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/datetime.rst" target="_blank" rel="noopener noreferrer">Python datetime</a> covers timezone conversion while preserving the instant.</li>
</ul>
`}]},{id:"ENG-03",topic:"ENG",title:"Collections, algorithms and complexity",minutes:30,level:"Beginner",goal:"Rank the busiest queues for each account and prove the result stays the same when the order of events changes.",needs:["ENG-02"],questions:[{prompt:"Why group by account before ranking?",choices:["To make all queue names globally unique","To remove duplicate names from the input before counting","To count each customer\u2019s workload independently"],correct:2,explanation:"The same queue name can have different workloads under different customers."},{prompt:"Why can nsmallest find the busiest queues here?",choices:["It uses the last field of the ranking key first","A larger count produces a smaller negative number","It switches to descending order for tuples"],correct:1,explanation:"A count of 8 maps to \u22128, which sorts before \u22123."},{prompt:"What extra memory is still needed when the result contains only three queues?",choices:["Only three independent counters per account","One copy of every raw input row","A counter for every distinct queue in each account"],correct:2,explanation:"The heap limits selection space, while the exact counts here are built first for every queue."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use Python 3.10+ lists and dictionaries offline. The input has already passed validation.</p>
<p>A library wants the two most borrowed books. Blue has nine loans, Amber seven and Green seven. Counting tells us Blue wins. It leaves two candidates for the second place. If the library agrees to sort ties alphabetically, Amber wins even when Green was scanned first.</p>
<p>The choice of what to count and how to break ties belongs in the report specification. The choice of how to compute it can change as data grows.</p>
`},{id:"scenario",title:"Scenario",html:`<p>Dispatch can staff only three queues per customer. Each incoming event counts as one unit of work. A previous report changed winners whenever two queues tied and the input file arrived in a different order.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/ENG-03-8.svg" title="Open full-size diagram"><img width="868" height="89" loading="lazy" alt="ENG-03 diagram. Open full size in a new tab." src="diagrams/ENG-03-8.svg" /></a><p>A dictionary separates accounts. A counter per account turns repeated queue names into one count each. Rank by <strong>descending count, then ascending queue name</strong>. A Python tuple compares its first field first, so using a negative count makes the busiest queue sort first. Assume lowercase queue codes.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Account A sends five events in order, for lift, gate, lift, desk and mail. Account B sends one mail event.</p>
<ol>
<li>Count separately. A has two lift events and one each for gate, desk and mail. B has one mail event.</li>
<li>Rank by count, then alphabetically for ties. Lift wins first place for A. Desk and gate take the two remaining places ahead of mail.</li>
<li>Repeat with the events reversed. A still gets lift, desk and gate. B still gets mail.</li>
</ol>
<p>The first implementation sorts all counts. The second uses a <strong>heap</strong>, a structure that can keep just the best few entries during selection. Both must produce those same shortlists.</p>
<p>To try a variation, expand the example, save the Python block as <code>demo.py</code> in an empty scratch directory and run <code>python3 demo.py</code> there.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py ENG-03</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">from</span> collections <span class="hljs-keyword">import</span> Counter, defaultdict
<span class="hljs-keyword">from</span> heapq <span class="hljs-keyword">import</span> nsmallest

events = [(<span class="hljs-string">"A"</span>, q) <span class="hljs-keyword">for</span> q <span class="hljs-keyword">in</span> <span class="hljs-string">"lift gate lift desk mail"</span>.<span class="hljs-title function_ invoke__">split</span>()]
events += [(<span class="hljs-string">"B"</span>, <span class="hljs-string">"mail"</span>)]

<span class="hljs-keyword">def</span> <span class="hljs-title function_">report</span>(<span class="hljs-params">rows, k, use_heap</span>):
    counts = defaultdict(Counter)
    <span class="hljs-keyword">for</span> account, queue <span class="hljs-keyword">in</span> rows:
        counts[account][queue] += <span class="hljs-number">1</span>

    <span class="hljs-keyword">def</span> <span class="hljs-title function_">rank</span>(<span class="hljs-params">item</span>):
        queue, count = item
        <span class="hljs-keyword">return</span> -count, queue

    result = {}
    <span class="hljs-keyword">for</span> account, queues <span class="hljs-keyword">in</span> counts.<span class="hljs-title function_ invoke__">items</span>():
        <span class="hljs-keyword">if</span> use_heap:
            result[account] = nsmallest(k, queues.<span class="hljs-title function_ invoke__">items</span>(), key=rank)
        <span class="hljs-keyword">else</span>:
            result[account] = <span class="hljs-built_in">sorted</span>(queues.<span class="hljs-title function_ invoke__">items</span>(), key=rank)[:k]
    <span class="hljs-keyword">return</span> result

expected = {<span class="hljs-string">"A"</span>: [(<span class="hljs-string">"lift"</span>, <span class="hljs-number">2</span>), (<span class="hljs-string">"desk"</span>, <span class="hljs-number">1</span>), (<span class="hljs-string">"gate"</span>, <span class="hljs-number">1</span>)], <span class="hljs-string">"B"</span>: [(<span class="hljs-string">"mail"</span>, <span class="hljs-number">1</span>)]}
<span class="hljs-keyword">assert</span> report(events, <span class="hljs-number">3</span>, <span class="hljs-literal">False</span>) == expected
<span class="hljs-keyword">assert</span> report(<span class="hljs-built_in">reversed</span>(events), <span class="hljs-number">3</span>, <span class="hljs-literal">True</span>) == expected
<span class="hljs-keyword">assert</span> report([], <span class="hljs-number">3</span>, <span class="hljs-literal">True</span>) == {}
<span class="hljs-built_in">print</span>(report(events, <span class="hljs-number">3</span>, <span class="hljs-literal">True</span>))</code></pre><pre><code class="language-text">{'A': [('lift', 2), ('desk', 1), ('gate', 1)], 'B': [('mail', 1)]}</code></pre></details><p><strong>Big O</strong> describes how work or memory grows with input size. O(n) means doubling the input roughly doubles the work. The symbol <code>k</code> is the requested number of results.</p>
<p>For one account with <code>n</code> events and <code>q</code> queues, counting costs expected O(n) time and O(q) memory. Sorting takes O(q log q) time. A heap with small fixed <code>k</code> uses O(q log k) selection time for <code>k \u2265 2</code> and O(k) extra entries. Both retain the counters.</p>
`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>If B has only one queue and the report asks for three, which queues should B\u2019s supervisor see?</p>
<details>
<summary>Check your answer</summary><p>Only B\u2019s mail queue qualifies. Three is the maximum for each account. Filling empty slots from A would mix customers\u2019 work.</p>
</details><h3 id="2-test-both-ranking-methods-under-a-tie--6-minutes">2. Test both ranking methods under a tie \xB7 6 minutes</h3><ol>
<li>Add <code>events.append(("A", "mail"))</code> below the existing B event. Count each queue on paper and write the new top three in order.</li>
<li>Update A\u2019s list in <code>expected</code> and run the script. Both assertions use that same expected ranking.</li>
<li>Change <code>return -count, queue</code> to <code>return -count</code>. Print both reports before the assertions and run again. Compare all three positions. Restore the tie rule.</li>
</ol>
<details>
<summary>Check your work</summary><p>A gets lift 2, mail 2, desk 1. B stays unchanged. Without a tie rule, first appearance can decide which one-event queue wins. Compare both input orders. For A the forward order becomes lift, mail, gate. The reversed input produces mail, lift, desk. Comparing just the counts can hide this difference.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take three minutes. Score one point each for explaining account separation, naming a deterministic tie rule and choosing a full sort when nearly every queue must be returned.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CDispatch gets a repeatable shortlist. The lead should confirm that event volume reflects workload before allocating shifts.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/collections.rst" target="_blank" rel="noopener noreferrer">Python collections</a> shows how Counter counts repeated values.</li>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/heapq.rst" target="_blank" rel="noopener noreferrer">Python heapq</a> compares small selections with full sorting.</li>
</ul>
`}]},{id:"ENG-04",topic:"ENG",title:"Graphs, intervals and state",minutes:30,level:"Intermediate",goal:"Schedule work that can finish, identify a circular dependency and explain which other tasks must wait.",needs:["ENG-03"],questions:[{prompt:'What does "report": ["stock"] mean in this model?',choices:["Report and stock must start together","Report waits for stock","Stock waits for report"],correct:1,explanation:"The dictionary lists prerequisites on the right of each job name."},{prompt:"A job depends on a cycle, but no member of the cycle depends on that job. How should it appear?",choices:["As another member of the loop","As finished because it is outside the loop","As blocked by the loop"],correct:2,explanation:"A downstream job can be unable to start even though no path leads back to it."},{prompt:"Two independent imports each need the only scanner from 09:00 to 09:10. What changes?",choices:["A resource check must prevent the overlap","Mark both done when they request the scanner","Add a dependency in each direction"],correct:0,explanation:"Readiness expresses dependency order. Scheduling also has to respect limited resources."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use dictionaries and sets with Python 3.10+. The import scheduler runs entirely in memory.</p>
<p>A baker can weigh flour while the oven heats. Mixing waits for the flour. Baking waits for both the mixed batter and a hot oven. The order of these tasks comes from prerequisites.</p>
<p>A <strong>graph</strong> represents each job as a point and each requirement as an arrow. A job moves from waiting to ready when all its prerequisites finish. Even if tasks can overlap in time, they may still compete for the same oven.</p>
`},{id:"scenario",title:"Scenario",html:`<p>An operator adds a rule requiring tickets before assignments. A second rule requires assignments before tickets. Both jobs now wait forever, and the warehouse still needs its independent stock report.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/ENG-04-9.svg" title="Open full-size diagram"><img width="296" height="219" loading="lazy" alt="ENG-04 diagram. Open full size in a new tab." src="diagrams/ENG-04-9.svg" /></a><p>A directed edge points from a prerequisite to a dependent job. Tickets and assignments form a <strong>cycle</strong>, a path back to the starting job. Stock and report have no path into that loop. Store prerequisites with each job so the scheduler can ask what is ready now.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Accounts and stock can start immediately. The report requires stock. Tickets require accounts and assignments, while assignments require tickets.</p>
<table>
<thead>
<tr>
<th>Wave</th>
<th>With the cycle</th>
<th>After removing the requirement for assignments before tickets</th>
</tr>
</thead>
<tbody><tr>
<td>1</td>
<td>Accounts and stock</td>
<td>Accounts and stock</td>
</tr>
<tr>
<td>2</td>
<td>Report</td>
<td>Report and tickets</td>
</tr>
<tr>
<td>3</td>
<td>Blocked on tickets and assignments</td>
<td>Assignments</td>
</tr>
</tbody></table>
<p>Each wave contains jobs ready together. Here they all finish successfully. The original cycle blocks two imports but leaves the stock report available. The repaired order lets a ticket exist before its first assignment.</p>
<p>To try a variation, expand the example, save the Python block as <code>demo.py</code> in an empty scratch directory and run <code>python3 demo.py</code> there.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py ENG-04</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">from</span> graphlib <span class="hljs-keyword">import</span> CycleError, TopologicalSorter

<span class="hljs-keyword">def</span> <span class="hljs-title function_">plan</span>(<span class="hljs-params">deps</span>):
    sorter = TopologicalSorter(deps)
    cycle = []
    <span class="hljs-keyword">try</span>:
        sorter.<span class="hljs-title function_ invoke__">prepare</span>()
    <span class="hljs-keyword">except</span> CycleError <span class="hljs-keyword">as</span> error:
        cycle = error.<span class="hljs-property">arg</span>s[<span class="hljs-number">1</span>]
    waves = []
    <span class="hljs-keyword">while</span> sorter.<span class="hljs-title function_ invoke__">is_active</span>():
        ready = <span class="hljs-built_in">sorted</span>(sorter.<span class="hljs-title function_ invoke__">get_ready</span>())
        waves.<span class="hljs-title function_ invoke__">append</span>(ready)
        sorter.<span class="hljs-title function_ invoke__">done</span>(*ready)
    <span class="hljs-keyword">return</span> waves, cycle

jobs = {<span class="hljs-string">"accounts"</span>: [], <span class="hljs-string">"tickets"</span>: [<span class="hljs-string">"accounts"</span>, <span class="hljs-string">"assignments"</span>],
        <span class="hljs-string">"assignments"</span>: [<span class="hljs-string">"tickets"</span>], <span class="hljs-string">"stock"</span>: [], <span class="hljs-string">"report"</span>: [<span class="hljs-string">"stock"</span>]}
waves, cycle = plan(jobs)
<span class="hljs-keyword">assert</span> waves == [[<span class="hljs-string">"accounts"</span>, <span class="hljs-string">"stock"</span>], [<span class="hljs-string">"report"</span>]]
<span class="hljs-keyword">assert</span> cycle[<span class="hljs-number">0</span>] == cycle[-<span class="hljs-number">1</span>] <span class="hljs-keyword">and</span> <span class="hljs-built_in">set</span>(cycle) == {<span class="hljs-string">"tickets"</span>, <span class="hljs-string">"assignments"</span>}
<span class="hljs-built_in">print</span>(<span class="hljs-string">"Ready waves"</span>, waves)
<span class="hljs-built_in">print</span>(<span class="hljs-string">"Circular dependency involving"</span>, <span class="hljs-built_in">sorted</span>(<span class="hljs-built_in">set</span>(cycle)))

jobs[<span class="hljs-string">"tickets"</span>] = [<span class="hljs-string">"accounts"</span>]
fixed, cycle = plan(jobs)
<span class="hljs-keyword">assert</span> fixed == [[<span class="hljs-string">"accounts"</span>, <span class="hljs-string">"stock"</span>], [<span class="hljs-string">"report"</span>, <span class="hljs-string">"tickets"</span>], [<span class="hljs-string">"assignments"</span>]]
<span class="hljs-keyword">assert</span> <span class="hljs-keyword">not</span> cycle
<span class="hljs-built_in">print</span>(<span class="hljs-string">"Repaired"</span>, fixed)</code></pre><pre><code class="language-text">Ready waves [['accounts', 'stock'], ['report']]
Circular dependency involving ['assignments', 'tickets']
Repaired [['accounts', 'stock'], ['report', 'tickets'], ['assignments']]</code></pre></details><p><code>prepare</code> identifies the cycle. Catch that specific error so <code>get_ready</code> can still return independent jobs. A valid order with each prerequisite first is a <strong>topological order</strong>. Only mark a real import done after its success is confirmed.</p>
`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>The tickets job is blocked. Should stock and report both run immediately? Name the first step available to the stock team.</p>
<details>
<summary>Check your answer</summary><p>Stock can run immediately. Report still needs stock to finish. Independence from a broken branch does not remove the dependencies within the healthy branch.</p>
</details><h3 id="2-add-a-job-downstream-of-a-cycle--8-minutes">2. Add a job downstream of a cycle \xB7 8 minutes</h3><ol>
<li>Insert <code>jobs["billing"] = ["tickets"]</code> immediately before <code>waves, cycle = plan(jobs)</code>. Draw the extra arrow on paper.</li>
<li>List jobs that cannot run and circle only the ones on the loop. Print <code>cycle</code> before the repair to check the route.</li>
<li>Predict the new final wave after repair. Update the <code>fixed</code> assertion and run the script. Keep the two independent jobs in the first wave.</li>
</ol>
<details>
<summary>Check your work</summary><p>Billing waits behind the cycle without belonging to it. After repair it runs beside assignments in the third wave. If billing appears sooner, inspect the direction of its edge. Print <code>cycle</code> before repair to trace the loop in order. The final wave should be <code>["assignments", "billing"]</code>. If both jobs require the same exclusive resource for overlapping time intervals, run one after the other even though both are ready.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In four minutes explain what changes if stock fails. Award one point each for holding report, allowing independent accounts to finish and distinguishing a failed dependency from a circular one.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CThe stock report can proceed. The integration owner should verify that tickets can be created without initial assignments before removing that prerequisite.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/graphlib.rst" target="_blank" rel="noopener noreferrer">Python graphlib</a> documents how ready jobs can still be read after cycle detection.</li>
<li><a href="https://github.com/python/cpython/blob/3.12/Lib/graphlib.py" target="_blank" rel="noopener noreferrer">CPython scheduler source</a> shows when completed nodes release successors.</li>
</ul>
`}]},{id:"ENG-05",topic:"ENG",title:"Unit, integration and contract tests",minutes:30,level:"Beginner",goal:"Reproduce a type mismatch with a simulated service and prove that uncertain requests go to review.",needs:["ENG-02"],questions:[{prompt:"Which test examines the routing decision without exercising the queue?",choices:["Call route directly with a known Boolean","Run the full fetch-and-append loop","Send one ticket through a live vendor"],correct:0,explanation:"A direct call isolates the decision from transport and queue behavior."},{prompt:"What does a passing test against a stub establish?",choices:["The provider still sends that exact shape","The live provider meets the response deadline","The consumer handled the supplied examples as expected"],correct:2,explanation:"A stub supplies predefined data. Independent provider evidence is needed to verify current behavior."},{prompt:"Which assertion catches an accidental switch from a Boolean type check to equality?",choices:["True routes to page","A missing field routes to review","Integer 1 routes to review"],correct:2,explanation:"In Python, 1 compares equal to True even though the two values have different types."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use Python 3.10+ and its built-in test tools. No connection to a vendor is needed.</p>
<p>A clinic accepts a yes-or-no consent field. A person can read \u201Cno\u201D on a form. Software that checks only whether the box contains text could interpret the same answer as yes.</p>
<p>A <strong>contract</strong> states how each value is represented and what it means. A useful test supplies two similar-looking values with different meanings and checks the decision made for each.</p>
`},{id:"scenario",title:"Scenario",html:`<p>The priority service is down during development. Yesterday its response changed from <code>{"urgent": false}</code> to <code>{"urgent": "false"}</code>. Night staff received an alert, or page, for every ticket. A nonempty Python string is <strong>truthy</strong>, meaning an ordinary <code>if</code> treats it as true.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/ENG-05-10.svg" title="Open full-size diagram"><img width="716" height="193" loading="lazy" alt="ENG-05 diagram. Open full size in a new tab." src="diagrams/ENG-05-10.svg" /></a><p>A <strong>unit test</strong> checks a decision directly. A <strong>contract test</strong> checks that both sides agree on field names and types. An <strong>integration test</strong> checks how pieces interact. Here a <strong>stub</strong> stands in for the unavailable service and supplies predefined responses, the validator enforces the contract and an in-memory list stands in for the queue.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Send three responses through the priority rule. The first and last are genuine Boolean values. The middle response contains a string.</p>
<table>
<thead>
<tr>
<th>Value of <code>urgent</code></th>
<th>Old decision</th>
<th>Corrected decision</th>
</tr>
</thead>
<tbody><tr>
<td><code>true</code></td>
<td>Page</td>
<td>Page</td>
</tr>
<tr>
<td><code>"false"</code></td>
<td>Page because the text is nonempty</td>
<td>Review because the type is wrong</td>
</tr>
<tr>
<td><code>false</code></td>
<td>Normal</td>
<td>Normal</td>
</tr>
</tbody></table>
<p>The first test intentionally reproduces the false alarm. A <code>try</code> block catches the failed assertion and prints the old result. The remaining tests verify the corrected queue order of page, review and normal.</p>
<p>To try a variation, expand the example, save the Python block as <code>demo.py</code> in an empty scratch directory and run <code>python3 demo.py</code> there.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py ENG-05</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">from</span> unittest.mock <span class="hljs-keyword">import</span> Mock

<span class="hljs-keyword">def</span> <span class="hljs-title function_">old</span>(<span class="hljs-params">row</span>):
    <span class="hljs-keyword">return</span> <span class="hljs-string">"page"</span> <span class="hljs-keyword">if</span> row[<span class="hljs-string">"urgent"</span>] <span class="hljs-keyword">else</span> <span class="hljs-string">"normal"</span>

<span class="hljs-keyword">def</span> <span class="hljs-title function_">route</span>(<span class="hljs-params">row</span>):
    <span class="hljs-keyword">if</span> <span class="hljs-built_in">type</span>(row.<span class="hljs-title function_ invoke__">get</span>(<span class="hljs-string">"urgent"</span>)) <span class="hljs-keyword">is</span> <span class="hljs-keyword">not</span> <span class="hljs-built_in">bool</span>:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"review"</span>
    <span class="hljs-keyword">return</span> <span class="hljs-string">"page"</span> <span class="hljs-keyword">if</span> row[<span class="hljs-string">"urgent"</span>] <span class="hljs-keyword">else</span> <span class="hljs-string">"normal"</span>

drift = {<span class="hljs-string">"urgent"</span>: <span class="hljs-string">"false"</span>}
<span class="hljs-keyword">try</span>:
    <span class="hljs-keyword">assert</span> old(drift) == <span class="hljs-string">"review"</span>
<span class="hljs-keyword">except</span> AssertionError:
    <span class="hljs-built_in">print</span>(<span class="hljs-string">"Old rule failed:"</span>, old(drift))
<span class="hljs-keyword">else</span>:
    <span class="hljs-keyword">raise</span> AssertionError(<span class="hljs-string">"expected to reproduce the bug"</span>)

<span class="hljs-keyword">assert</span> route({<span class="hljs-string">"urgent"</span>: <span class="hljs-literal">False</span>}) == <span class="hljs-string">"normal"</span>
<span class="hljs-keyword">assert</span> route({<span class="hljs-string">"urgent"</span>: <span class="hljs-literal">True</span>}) == <span class="hljs-string">"page"</span>
<span class="hljs-keyword">for</span> invalid <span class="hljs-keyword">in</span> (drift, {}, {<span class="hljs-string">"urgent"</span>: <span class="hljs-number">1</span>}, {<span class="hljs-string">"urgent"</span>: <span class="hljs-literal">None</span>}):
    <span class="hljs-keyword">assert</span> route(invalid) == <span class="hljs-string">"review"</span>

fetch = Mock(side_effect=[{<span class="hljs-string">"urgent"</span>: <span class="hljs-literal">True</span>}, drift, {<span class="hljs-string">"urgent"</span>: <span class="hljs-literal">False</span>}])
queue = [route(fetch()) <span class="hljs-keyword">for</span> _ <span class="hljs-keyword">in</span> <span class="hljs-built_in">range</span>(<span class="hljs-number">3</span>)]
<span class="hljs-keyword">assert</span> fetch.<span class="hljs-property">call_count</span> == <span class="hljs-number">3</span> <span class="hljs-keyword">and</span> queue == [<span class="hljs-string">"page"</span>, <span class="hljs-string">"review"</span>, <span class="hljs-string">"normal"</span>]
<span class="hljs-built_in">print</span>(queue)</code></pre><pre><code class="language-text">Old rule failed: page
['page', 'review', 'normal']</code></pre></details><p>The tests show how this consumer handles known examples. A live provider might send a different document shape. Confirm sample responses with its owner before deployment.</p>
`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>A row contains an actual Boolean false. A second row contains the text \u201Cfalse\u201D. Where should the corrected function send each one?</p>
<details>
<summary>Check your answer</summary><p>Boolean false is a valid nonurgent signal, so it enters the normal queue. The string violates the agreed field type, so it goes to review. Guessing the sender\u2019s intent could hide a broken integration.</p>
</details><h3 id="2-expose-a-misleading-equality-test--7-minutes">2. Expose a misleading equality test \xB7 7 minutes</h3><ol>
<li>In <code>demo.py</code> add <code>{"urgent": 0}</code> as the fourth response in <code>side_effect</code>. Update the loop length and expected call count to four. Predict the fourth queue entry and extend the expected list.</li>
<li>Run the script. Then replace the invalid-field condition with <code>if row.get("urgent") not in (True, False):</code> and rerun.</li>
<li>Identify the first failing assertion. Restore the strict type check and rerun all four responses.</li>
</ol>
<details>
<summary>Check your work</summary><p>The fourth item belongs in review. Python compares 0 equal to False and 1 equal to True. The membership check lets both slip through. Restore the explicit type check and rerun the invalid cases. The standalone check containing the integer 1 fails first, before the queue is built.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take three minutes. Score one point each for reproducing the false page, separating the three levels of evidence and naming a response shape the stub misses.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CThe local check holds ambiguous requests for review. The on-call lead must staff that queue and confirm the vendor's Boolean contract.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/unittest.mock.rst" target="_blank" rel="noopener noreferrer">Python mock examples</a> show scripted return values and side effects.</li>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/unittest.rst" target="_blank" rel="noopener noreferrer">Python unittest</a> illustrates how to check expected results and failure cases.</li>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/json.rst" target="_blank" rel="noopener noreferrer">Python JSON decoder</a> shows Boolean and string values decode to distinct types.</li>
</ul>
`}]},{id:"ENG-06",topic:"ENG",title:"Debugging an unfamiliar codebase",minutes:25,level:"Beginner",goal:"Trace a calendar-day error to the first wrong transformation and keep boundary cases as regression tests.",needs:["ENG-05"],questions:[{prompt:"Which pair of inputs gives the most useful starting point for a suspected midnight bug?",choices:["Two copies of the same record from yesterday","Two otherwise similar events just before and after local midnight","Two unrelated events at noon in different cities"],correct:1,explanation:"Keeping other details fixed helps isolate the effect of the date boundary."},{prompt:"What information disappears if the program extracts only the UTC date first?",choices:["The order of dictionary keys","The site's preferred display format","The hour needed to determine the local date"],correct:2,explanation:"A UTC date spans parts of two different local dates in this example."},{prompt:"A new office observes daylight saving time. What would make the test representative?",choices:["Reuse today\u2019s offset throughout the year","Use its named timezone and add cases near both clock changes","Compare calendar dates without hours"],correct:1,explanation:"A named timezone can apply different offsets at different instants. A fixed offset cannot express seasonal changes."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use Python 3.10+ to trace a tiny offline reporting pipeline. Keep a copy of each failing input.</p>
<p>Imagine a receipt stamped 01:00 Wednesday in London in January. In a city five hours behind London, it was still 20:00 Tuesday. Both clocks describe the same purchase. Removing the time before converting the clock makes it impossible to recover the right sales day.</p>
<p>When investigating an unfamiliar program, write down the expected value at each step. The earliest mismatch narrows the search for the defect.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A dispatcher\u2019s Monday report is missing a late ticket. It appears in Tuesday\u2019s totals. The customer uses a fixed UTC\u221205:00 business clock for this report. You have no production access. Locate the first bad value before editing anything.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/ENG-06-11.svg" title="Open full-size diagram"><img width="618" height="89" loading="lazy" alt="ENG-06 diagram. Open full size in a new tab." src="diagrams/ENG-06-11.svg" /></a><p>Start at the wrong count and follow the data back to the source. Then replay one record forward. Parsing should preserve the instant, conversion should show the business clock and only then should the code extract the calendar date. A date alone has already lost the hour needed for conversion.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Compare two events on March 3 UTC. Subtract five hours to read each timestamp on the shift clock, then extract its local date.</p>
<table>
<thead>
<tr>
<th>UTC time</th>
<th>Shift time</th>
<th>Old report date</th>
<th>Correct date</th>
</tr>
</thead>
<tbody><tr>
<td>04:59</td>
<td>March 2 at 23:59</td>
<td>March 3</td>
<td>March 2</td>
</tr>
<tr>
<td>05:01</td>
<td>March 3 at 00:01</td>
<td>March 3</td>
<td>March 3</td>
</tr>
</tbody></table>
<p>The adjusted report counts one ticket per day. The script prints these four columns in order. A <strong>regression test</strong> keeps both examples so a later change that breaks either case raises an error.</p>
<p>To try a variation, expand the example, save the Python block as <code>demo.py</code> in an empty scratch directory and run <code>python3 demo.py</code> there.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py ENG-06</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">from</span> collections <span class="hljs-keyword">import</span> Counter
<span class="hljs-keyword">from</span> datetime <span class="hljs-keyword">import</span> datetime, timedelta, timezone

shift = timezone(timedelta(hours=-<span class="hljs-number">5</span>))
cases = [
    (<span class="hljs-string">"2026-03-03T04:59:00+00:00"</span>, <span class="hljs-string">"2026-03-02"</span>),
    (<span class="hljs-string">"2026-03-03T05:01:00+00:00"</span>, <span class="hljs-string">"2026-03-03"</span>),
]

<span class="hljs-keyword">def</span> <span class="hljs-title function_">day</span>(<span class="hljs-params">stamp</span>):
    <span class="hljs-keyword">return</span> stamp.<span class="hljs-title function_ invoke__">astimezone</span>(shift).<span class="hljs-title function_ invoke__">date</span>().<span class="hljs-title function_ invoke__">isoformat</span>()

totals = Counter()
<span class="hljs-keyword">for</span> raw, expected <span class="hljs-keyword">in</span> cases:
    stamp = datetime.<span class="hljs-title function_ invoke__">fromisoformat</span>(raw)
    old = stamp.<span class="hljs-title function_ invoke__">date</span>().<span class="hljs-title function_ invoke__">isoformat</span>()
    local = stamp.<span class="hljs-title function_ invoke__">astimezone</span>(shift)
    <span class="hljs-keyword">assert</span> local == stamp
    <span class="hljs-keyword">assert</span> day(stamp) == expected
    totals[day(stamp)] += <span class="hljs-number">1</span>
    <span class="hljs-built_in">print</span>(stamp.<span class="hljs-title function_ invoke__">strftime</span>(<span class="hljs-string">"%H:%M"</span>), local.<span class="hljs-title function_ invoke__">strftime</span>(<span class="hljs-string">"%H:%M"</span>), old, day(stamp))

<span class="hljs-keyword">assert</span> datetime.<span class="hljs-title function_ invoke__">fromisoformat</span>(cases[<span class="hljs-number">0</span>][<span class="hljs-number">0</span>]).<span class="hljs-title function_ invoke__">date</span>().<span class="hljs-title function_ invoke__">isoformat</span>() != cases[<span class="hljs-number">0</span>][<span class="hljs-number">1</span>]
<span class="hljs-keyword">assert</span> totals == {<span class="hljs-string">"2026-03-02"</span>: <span class="hljs-number">1</span>, <span class="hljs-string">"2026-03-03"</span>: <span class="hljs-number">1</span>}</code></pre><pre><code class="language-text">04:59 23:59 2026-03-03 2026-03-02
05:01 00:01 2026-03-03 2026-03-03</code></pre></details><p>The old code extracted the UTC date too early. The second record appears correct by coincidence. Keeping both cases catches a tempting fix that moves every record back a day.</p>
`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Read the first printed line. Which two values show the same instant, and which date belongs on the shift report?</p>
<details>
<summary>Check your answer</summary><p>04:59 UTC equals 23:59 on the preceding local day. The shift report should use March 2. Seeing different clock readings is expected. The bug is using March 3 for the shift.</p>
</details><h3 id="2-test-the-exact-boundary--5-minutes">2. Test the exact boundary \xB7 5 minutes</h3><ol>
<li>Add a case to <code>cases</code> for <code>2026-03-03T05:00:00+00:00</code>. Predict the local date, then update the final counts.</li>
<li>Run <code>python3 demo.py</code>. Label each row as before, at or after midnight. Explain why both previous cases still matter.</li>
<li>Temporarily move every result back one day by subtracting <code>timedelta(days=1)</code> from the unconverted date in <code>day</code>. Identify which cases disprove that approach. Restore the conversion.</li>
</ol>
<details>
<summary>Check your work</summary><p>Midnight starts March 3. The totals become one on March 2 and two on March 3. A previous-day answer suggests an inclusive end boundary. Treat the next midnight as the start of the next shift. Subtracting one day works only on the early example. The tests at and after midnight catch the regression.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take three minutes. A second office follows daylight saving time. Award one point each for locating the first faulty conversion, requesting the named timezone and proposing transition-day tests with trusted timezone data.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CTwo local dates now reconcile. Reporting operations should confirm each site's calendar rule before refreshing historical counts.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/datetime.rst" target="_blank" rel="noopener noreferrer">Python datetime</a> explains how timezone conversion preserves an instant.</li>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/zoneinfo.rst" target="_blank" rel="noopener noreferrer">Python zoneinfo</a> shows regional rules and the timezone database dependency for changing offsets.</li>
</ul>
`}]},{id:"ENG-07",topic:"ENG",title:"Concurrency and bounded work",minutes:35,level:"Intermediate",goal:"Limit simultaneous requests, recover permits after a timeout and show which depot failed without hiding successful readings.",needs:["ENG-05"],questions:[{prompt:"A task waits two seconds for a permit, starts a timeout and spends one second fetching. What time does the timeout cover?",choices:["All three seconds","The second spent fetching","Only the two seconds in line"],correct:1,explanation:"The timeout begins inside the semaphore context, after a permit is available."},{prompt:"Why acquire all permits again at the end?",choices:["To confirm every permit was returned, including the timed-out one","To measure actual remote service latency","To retry every missing depot"],correct:0,explanation:"A leaked permit can leave a smaller effective capacity even if all tasks have finished."},{prompt:"A million jobs are created while the cap remains three. Which resource could still run out?",choices:["Permits because a semaphore permits more than its limit","Memory for waiting tasks","Storage for the three active connection IDs alone"],correct:1,explanation:"The cap limits active work. A bounded input queue and a fixed worker pool also limit waiting tasks."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use Python 3.10+ with <code>asyncio</code>. All eight endpoints are simulated locally.</p>
<p>Five callers share two phone lines. Two can be speaking while the others wait. If one call stalls, a deadline frees the line for the next person. The total number of callers and the number of active conversations are different quantities.</p>
<p><strong>Concurrency</strong> lets several tasks make progress during overlapping periods. A cap on active work protects a shared resource. It does not automatically limit how many people can join the waiting line.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A logistics dashboard polls eight depots. The gateway supports three active requests. One depot never responds, yet operators must still see the seven fresh readings with the missing one clearly marked.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/ENG-07-12.svg" title="Open full-size diagram"><img width="710" height="154" loading="lazy" alt="ENG-07 diagram. Open full size in a new tab." src="diagrams/ENG-07-12.svg" /></a><p>A <strong>semaphore</strong> hands out a limited number of permits. A task holds one while awaiting its response. In Python, <code>await</code> lets other tasks run while this one waits. A timeout ends that attempt and leaving the context returns the permit. Keep the timeout inside the permit scope so waiting in line and servicing a request remain separate budgets.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Start polls for depots 0 through 7. At most three can hold permits at a time. Depot 0 never responds, so its request occupies one permit until the deadline. The other two permits let healthy calls finish and pass their slots to waiting requests.</p>
<p>The peak reaches three active requests. The final list is <code>["timeout", 10, 20, 30, 40, 50, 60, 70]</code>. Each healthy depot returns its number times ten. Python\u2019s <code>gather</code> keeps results in input order, so the missing reading stays in depot 0\u2019s position even if other calls finish first.</p>
<p>To try a variation, expand the example, save the Python block as <code>demo.py</code> in an empty scratch directory and run <code>python3 demo.py</code> there.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py ENG-07</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">import</span> asyncio

<span class="hljs-keyword">async</span> <span class="hljs-keyword">def</span> <span class="hljs-title function_">main</span>():
    gate = asyncio.<span class="hljs-title function_ invoke__">Semaphore</span>(<span class="hljs-number">3</span>)
    active = peak = <span class="hljs-number">0</span>

    <span class="hljs-keyword">async</span> <span class="hljs-keyword">def</span> <span class="hljs-title function_">fetch</span>(<span class="hljs-params">i</span>):
        <span class="hljs-keyword">if</span> i == <span class="hljs-number">0</span>:
            <span class="hljs-keyword">await</span> asyncio.<span class="hljs-title function_ invoke__">Event</span>().<span class="hljs-title function_ invoke__">wait</span>()
        <span class="hljs-keyword">await</span> asyncio.<span class="hljs-title function_ invoke__">sleep</span>(<span class="hljs-number">0</span>)
        <span class="hljs-keyword">return</span> i * <span class="hljs-number">10</span>

    <span class="hljs-keyword">async</span> <span class="hljs-keyword">def</span> <span class="hljs-title function_">poll</span>(<span class="hljs-params">i</span>):
        <span class="hljs-keyword">nonlocal</span> active, peak
        <span class="hljs-keyword">async</span> <span class="hljs-keyword">with</span> gate:
            active += <span class="hljs-number">1</span>
            peak = <span class="hljs-built_in">max</span>(peak, active)
            <span class="hljs-keyword">try</span>:
                <span class="hljs-keyword">if</span> i == <span class="hljs-number">0</span>:
                    <span class="hljs-keyword">return</span> <span class="hljs-keyword">await</span> asyncio.<span class="hljs-title function_ invoke__">wait_for</span>(fetch(i), timeout=<span class="hljs-number">0.01</span>)
                <span class="hljs-keyword">return</span> <span class="hljs-keyword">await</span> asyncio.<span class="hljs-title function_ invoke__">wait_for</span>(fetch(i), timeout=<span class="hljs-number">5</span>)
            <span class="hljs-keyword">except</span> asyncio.<span class="hljs-property">TimeoutError</span>:
                <span class="hljs-keyword">return</span> <span class="hljs-string">"timeout"</span>
            <span class="hljs-keyword">finally</span>:
                active -= <span class="hljs-number">1</span>

    results = <span class="hljs-keyword">await</span> asyncio.<span class="hljs-title function_ invoke__">gather</span>(*(poll(i) <span class="hljs-keyword">for</span> i <span class="hljs-keyword">in</span> <span class="hljs-built_in">range</span>(<span class="hljs-number">8</span>)))
    <span class="hljs-keyword">assert</span> results == [<span class="hljs-string">"timeout"</span>, <span class="hljs-number">10</span>, <span class="hljs-number">20</span>, <span class="hljs-number">30</span>, <span class="hljs-number">40</span>, <span class="hljs-number">50</span>, <span class="hljs-number">60</span>, <span class="hljs-number">70</span>]
    <span class="hljs-keyword">assert</span> active == <span class="hljs-number">0</span> <span class="hljs-keyword">and</span> peak == <span class="hljs-number">3</span>
    <span class="hljs-keyword">for</span> _ <span class="hljs-keyword">in</span> <span class="hljs-built_in">range</span>(<span class="hljs-number">3</span>):
        <span class="hljs-keyword">await</span> asyncio.<span class="hljs-title function_ invoke__">wait_for</span>(gate.<span class="hljs-title function_ invoke__">acquire</span>(), timeout=<span class="hljs-number">1</span>)
    <span class="hljs-keyword">for</span> _ <span class="hljs-keyword">in</span> <span class="hljs-built_in">range</span>(<span class="hljs-number">3</span>):
        gate.<span class="hljs-title function_ invoke__">release</span>()
    <span class="hljs-built_in">print</span>(<span class="hljs-string">"peak"</span>, peak, <span class="hljs-string">"readings"</span>, results)

asyncio.<span class="hljs-title function_ invoke__">run</span>(main())</code></pre><pre><code class="language-text">peak 3 readings ['timeout', 10, 20, 30, 40, 50, 60, 70]</code></pre></details><p>Acquiring all three permits again checks for a leak. The short deadline on the stuck endpoint keeps the demonstration fast. A production deadline needs measurements.</p>
`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>With three permits, one request is stuck and seven others want to run. How many other requests can run before the stuck request times out?</p>
<details>
<summary>Check your answer</summary><p>At most two others run at the same instant. More than two may finish in total because each successful request returns its permit.</p>
</details><h3 id="2-reduce-the-gateway-allowance--7-minutes">2. Reduce the gateway allowance \xB7 7 minutes</h3><ol>
<li>Change <code>asyncio.Semaphore(3)</code> to use two permits. Predict which readings should change.</li>
<li>Adjust the peak assertion and both <code>range(3)</code> loops that check permit recovery. Keep the expected results list intact.</li>
<li>Run the script. Then try a one-permit version and record the peak and number of successes. Restore capacity two.</li>
</ol>
<details>
<summary>Check your work</summary><p>Expect peak 2 and seven successes. If verification times out, check for an attempt to acquire a third permit while still holding both. If the dashboard shows a zero, preserve the distinct timeout status. A single permit gives a peak of one with the same seven successful readings. This demonstrates a cap on overlap. It does not guarantee how quickly the full set returns.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take four minutes. The fleet grows to a million depots. Score one each for distinguishing active work from queued tasks, suggesting a bounded queue with fixed workers and defining a dashboard-wide deadline.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CSeven test readings arrived. Dispatch must flag depot 0 as unavailable and verify freshness before routing trucks.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/asyncio-sync.rst" target="_blank" rel="noopener noreferrer">Python synchronization primitives</a> explain permit counting and automatic release.</li>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/asyncio-task.rst" target="_blank" rel="noopener noreferrer">Python task documentation</a> describes gathering results and cancellation on timeout.</li>
</ul>
`}]},{id:"ENG-08",topic:"ENG",title:"Code review and coding assistants",minutes:25,level:"Beginner",goal:"Evaluate a suggested code change against a written rule and supply a small test that exposes unintended changes.",needs:["ENG-05"],questions:[{prompt:"Which test most directly checks the danger of silently converting identifiers to integers?",choices:["Use a code containing only letters","Verify that a string with outer spaces loses them","Compare two codes that differ only in leading zeros"],correct:2,explanation:"Numeric conversion can collapse two distinct identifiers while passing simpler whitespace tests."},{prompt:"What must be checked before accepting the short diff?",choices:["How many lines the assistant generated","Whether a larger library also supports sorting","Whether the existing validator rejects nonstrings and blank strings"],correct:2,explanation:"The patch delegates these checks to a helper. The behavior of that helper determines whether the contract holds."},{prompt:"How can a reviewer share a reproducible customer-data bug with an external coding assistant safely in this exercise?",choices:["Remove the customer name but keep actual ticket identifiers","Supply invented codes that preserve the relevant pattern","Include a complete original record for context"],correct:1,explanation:"The leading-zero pattern alone reproduces the issue. The real records add exposure without improving this test."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use Python 3.10+ and a local diff. Treat every suggested change as a hypothesis. The examples use fictional data.</p>
<p>A customer asks you to remove spaces at the edges of printed product labels. One proposed edit also removes internal spaces. That turns both \u201CA B\u201D and \u201CAB\u201D into \u201CAB\u201D. A tidy-looking label now identifies two different products.</p>
<p>A reviewer can turn that risk into a <strong>counterexample</strong>, a specific input showing why a proposed rule fails. It is often more useful than a long debate about style.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A coding assistant suggests replacing a one-line parser with an automatic type conversion. The customer reported just one issue. Padding around a ticket code prevents lookups. Can you resolve that without changing the codes themselves?</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/ENG-08-13.svg" title="Open full-size diagram"><img width="836" height="89" loading="lazy" alt="ENG-08 diagram. Open full size in a new tab." src="diagrams/ENG-08-13.svg" /></a><p>Start with a testable agreement. Accept strings, strip surrounding whitespace and preserve everything inside. Blank strings and nonstrings must produce a validation error. A <strong>patch</strong> is a proposed change. A <strong>diff</strong> shows removed lines with <code>-</code> and added ones with <code>+</code>. The suggested patch converts digit strings to integers to make sorting easier. That extra behavior creates a risk for padded identifiers.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Review the input <code>" 007 "</code>. The suggested change strips the outer spaces and converts the remaining digits to an integer. Converting back to text yields <code>"7"</code>, making the original code indistinguishable from ticket 7.</p>
<p>Keep the existing validation and return the trimmed text directly. The result is <code>"007"</code>. Test <code>" a B "</code> as well. Its expected value, <code>"a B"</code>, checks that the internal space and letter case survive. The resulting diff changes just the return line. Use only synthetic values when discussing this change with a tool.</p>
<p>To try a variation, expand the example, save the Python block as <code>demo.py</code> in an empty scratch directory and run <code>python3 demo.py</code> there.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py ENG-08</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">from</span> difflib <span class="hljs-keyword">import</span> unified_diff

<span class="hljs-keyword">def</span> <span class="hljs-title function_">suggested</span>(<span class="hljs-params">value</span>):
    code = <span class="hljs-built_in">str</span>(value).<span class="hljs-title function_ invoke__">strip</span>()
    <span class="hljs-keyword">return</span> <span class="hljs-built_in">str</span>(<span class="hljs-built_in">int</span>(code)) <span class="hljs-keyword">if</span> code.<span class="hljs-title function_ invoke__">isdigit</span>() <span class="hljs-keyword">else</span> code

<span class="hljs-keyword">def</span> <span class="hljs-title function_">checked</span>(<span class="hljs-params">value</span>):
    <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> <span class="hljs-built_in">isinstance</span>(value, <span class="hljs-built_in">str</span>) <span class="hljs-keyword">or</span> <span class="hljs-keyword">not</span> value.<span class="hljs-title function_ invoke__">strip</span>():
        <span class="hljs-keyword">raise</span> ValueError(<span class="hljs-string">"ticket code"</span>)
    <span class="hljs-keyword">return</span> value.<span class="hljs-title function_ invoke__">strip</span>()

<span class="hljs-keyword">assert</span> suggested(<span class="hljs-string">" 007 "</span>) == <span class="hljs-string">"7"</span>
<span class="hljs-keyword">assert</span> suggested(<span class="hljs-literal">None</span>) == <span class="hljs-string">"None"</span>
<span class="hljs-keyword">for</span> value, expected <span class="hljs-keyword">in</span> [(<span class="hljs-string">" 007 "</span>, <span class="hljs-string">"007"</span>), (<span class="hljs-string">" a B "</span>, <span class="hljs-string">"a B"</span>), (<span class="hljs-string">"\xC91"</span>, <span class="hljs-string">"\xC91"</span>)]:
    <span class="hljs-keyword">assert</span> checked(value) == expected
<span class="hljs-keyword">for</span> bad <span class="hljs-keyword">in</span> [<span class="hljs-literal">None</span>, <span class="hljs-number">7</span>, <span class="hljs-string">"  "</span>]:
    <span class="hljs-keyword">try</span>:
        checked(bad)
    <span class="hljs-keyword">except</span> ValueError:
        <span class="hljs-keyword">continue</span>
    <span class="hljs-keyword">raise</span> AssertionError(bad)

before = [<span class="hljs-string">"validate(value)"</span>, <span class="hljs-string">"return value"</span>]
after = [<span class="hljs-string">"validate(value)"</span>, <span class="hljs-string">"return value.strip()"</span>]
<span class="hljs-built_in">print</span>(<span class="hljs-string">"\\n"</span>.<span class="hljs-title function_ invoke__">join</span>(unified_diff(before, after, <span class="hljs-string">"old"</span>, <span class="hljs-string">"new"</span>, lineterm=<span class="hljs-string">""</span>)))</code></pre><pre><code class="language-text">--- old
+++ new
@@ -1,2 +1,2 @@
 validate(value)
-return value
+return value.strip()</code></pre></details><p>The printed diff is a proposal, so the script never calls <code>validate</code>. This short change assumes the existing <code>validate</code> already enforces the same type and blank checks as <code>checked</code>. Read that helper before approving. If whitespace passes validation, include the missing check in your patch.</p>
`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Which characters must survive when the input is <code>"  a B  "</code>? Would changing every letter to uppercase be safe under this contract?</p>
<details>
<summary>Check your answer</summary><p>The correct value is <code>"a B"</code>. The internal space and original case are part of the code. Only the surrounding whitespace is removable.</p>
</details><h3 id="2-write-a-review-another-engineer-can-verify--6-minutes">2. Write a review another engineer can verify \xB7 6 minutes</h3><ol>
<li>In your scratch script, print the results of calling <code>suggested</code> on <code>" 0 "</code> and <code>" 00 "</code>. Repeat using <code>checked</code>.</li>
<li>Write an assertion that would fail if the two distinct codes became equal. Run the script and save the observed results.</li>
<li>Write a three-sentence review comment describing the customer impact, the smaller change and a repeatable test.</li>
</ol>
<details>
<summary>Check your work</summary><p>\u201CThe proposed conversion maps two distinct customer codes to <code>0</code>. Keep IDs as text. Trim only the ends and assert <code>checked(' 0 ') != checked(' 00 ')</code>.\u201D A test with only alphabetic IDs would miss the collision. Include the observed pair <code>"0"</code> and <code>"00"</code> in the comment so a teammate can check it without guessing the contract.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take three minutes. The assistant claims its patch passes all tests. Award one point each for checking the contract independently, supplying a counterexample and limiting what data the tool receives.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CReview found a code collision before release. The application owner should confirm blank-code handling and replay the synthetic checks before merging.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/google/eng-practices/blob/master/review/reviewer/looking-for.md" target="_blank" rel="noopener noreferrer">Google's code review guidance</a> asks reviewers to inspect complexity and test coverage.</li>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/unittest.rst" target="_blank" rel="noopener noreferrer">Python unittest examples</a> demonstrate checking exact values and expected errors.</li>
</ul>
`}]},{id:"DAT-01",topic:"DAT",title:"Relational models and business objects",minutes:25,level:"Beginner",goal:"Sketch a small database that keeps separate customers\u2019 tickets distinct and tells you who should act next.",needs:[],questions:[{prompt:"Why use account and ticket number together?",choices:["To distinguish equal numbers issued by different accounts","To make every ticket number globally unique","To force a ticket to have at least one owner"],correct:0,explanation:"Neither account nor number alone identifies a ticket across this service."},{prompt:"A ticket gets a new owner. Which action keeps a history of the handoff?",choices:["Append an assignment with the next step for that ticket","Replace the previous owner in the existing assignment","Add another ticket row with the same account and number"],correct:0,explanation:"A new step captures the transfer and leaves earlier assignments available for review."},{prompt:"An assignment references Birch 43, but only Alder 43 exists. What prevents the mistake?",choices:["Uniqueness of the step number alone","Alphabetical sorting of account names","A foreign key referencing both ticket fields"],correct:2,explanation:"The assignment needs an exact match on the account and number together."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use paper and a pen. An optional Python check runs offline.</p>
<p>Imagine a hotel key marked 203. Two hotels can each have a room 203. The hotel name plus room number identifies the room, while each stay has its own check-in record. A new guest changes who is in the room without creating another room.</p>
<p>Before drawing tables, complete the sentence \u201COne row means one \u2026\u201D for every list you keep. This makes it easier to tell which changes deserve their own rows.</p>
`},{id:"scenario",title:"Scenario",html:`<p>The support lead asks, \u201CWho should call back about ticket 42?\u201D Ask which customer called. Alder and Birch both number their own tickets, so each has a ticket 42. And when a shift ends, a ticket can change hands.</p>
<p>Your job is to show the current owner while keeping the history of each handoff.</p>
`},{id:"worked-example",title:"Worked example",html:`<p><strong>Draw the model \xB7 5 minutes.</strong></p>
<p>A <strong>business object</strong> is something the team works with, like a ticket. A relational model organizes facts about these objects in linked tables. Imagine three spreadsheet tabs.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/DAT-01-14.svg" title="Open full-size diagram"><img width="949" height="136" loading="lazy" alt="DAT-01 diagram. Open full size in a new tab." src="diagrams/DAT-01-14.svg" /></a><p>An account can have zero or many tickets. Each ticket belongs to one account. A ticket can have zero or many assignment events. Each event belongs to one ticket.</p>
<table>
<thead>
<tr>
<th>Table</th>
<th>One row represents</th>
<th>Primary key</th>
</tr>
</thead>
<tbody><tr>
<td>Accounts</td>
<td>One customer</td>
<td>Account</td>
</tr>
<tr>
<td>Tickets</td>
<td>One support request</td>
<td>Account + ticket number</td>
</tr>
<tr>
<td>Assignments</td>
<td>One change of owner</td>
<td>Account + ticket number + step</td>
</tr>
</tbody></table>
<p>A <strong>primary key</strong> identifies one row. A key with several parts is called a <strong>composite key</strong>. A <strong>foreign key</strong> connects a row to an existing row in another table. Each assignment must match both parts of an existing ticket key.</p>
<p>Use the fictional account names as stable IDs here. Real customers can rename their businesses, so ask for permanent IDs. Assume the help desk numbers each ticket's handoffs in order.</p>
<p>Trace one example before the exercise. Cedar opens request 8. Add one ticket for Cedar 8. Nina accepts it at step 1, then Kai takes over at step 2. You still have one ticket. You have two assignment rows and Kai is the current owner because step 2 comes last.</p>
`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>A new account joins the support desk but has never called. Which of the three tables must gain a row today?</p>
<details>
<summary>Check your answer</summary><p>Only Accounts. An account can exist with zero tickets. Adding an invented ticket or owner would make the callback list misleading.</p>
</details><h3 id="2-model-a-shift-change">2. Model a shift change</h3><p><strong>Build the callback list \xB7 15 minutes.</strong> Draw the three tables. Add an owner column to Assignments. Start with accounts Alder and Birch.</p>
<ol>
<li>Open Alder 42, Birch 42 and Alder 43. Add one ticket row for each.</li>
<li>Assign Alder 42 to Mei and Birch 42 to Sam. Each ticket starts its own assignment history at step 1.</li>
<li>Transfer Alder 42 to Inez. Add step 2 and keep step 1.</li>
<li>For each ticket, circle the owner at the highest step. If there are no events, write \u201Cunassigned.\u201D Predict what happens if Jo takes Birch 43 or claims step 2 on Alder 42.</li>
</ol>
<details>
<summary>Check your work</summary><p>You should have two account rows, three ticket rows and three assignment rows.</p>
<table>
<thead>
<tr>
<th>Account</th>
<th>Ticket</th>
<th>Step</th>
<th>Owner</th>
</tr>
</thead>
<tbody><tr>
<td>Alder</td>
<td>42</td>
<td>1</td>
<td>Mei</td>
</tr>
<tr>
<td>Birch</td>
<td>42</td>
<td>1</td>
<td>Sam</td>
</tr>
<tr>
<td>Alder</td>
<td>42</td>
<td>2</td>
<td>Inez</td>
</tr>
</tbody></table>
<p>Inez handles Alder 42. Sam handles Birch 42. Alder 43 still needs an owner. Birch 43 does not exist, so its assignment fails the foreign key check. Alder 42 already has a step 2, so assigning Jo at that step would break the primary key rule. A new transfer would use step 3.</p>
<p><strong>Optional code check.</strong> With Python 3.10+ and its built-in SQLite module, run these commands from the repository root. <a href="https://github.com/anandtopu/guide-to-be-a-forward-deployed-engineer/blob/main/lessons/DAT-01/tickets.py" target="_blank" rel="noopener noreferrer">The demo</a> uses a fresh in-memory database. <a href="https://github.com/anandtopu/guide-to-be-a-forward-deployed-engineer/blob/main/lessons/DAT-01/test_tickets.py" target="_blank" rel="noopener noreferrer">Four tests</a> check the history and invalid actions.</p>
<pre><code class="language-sh">python3 <span class="hljs-attr">-B</span> lessons/DAT-01/tickets.py
python3 <span class="hljs-attr">-B</span> <span class="hljs-attr">-m</span> unittest discover <span class="hljs-attr">-s</span> lessons/DAT-01 <span class="hljs-attr">-v</span></code></pre><p>Find <code>ORDER BY step DESC LIMIT 1</code> in the demo. It sorts handoffs by step from highest to lowest and takes the first row. Expect this list followed by four passing tests and <code>OK</code>.</p>
<pre><code class="language-text">Alder #42 -&gt; Inez
Alder #43 -&gt; unassigned
Birch #42 -&gt; Sam</code></pre></details>`},{id:"interview",title:"Interview",html:`<p><strong>Take 5 minutes.</strong> \u201CWhy did the callback list change after a shift handoff, even though the number of tickets stayed the same?\u201D Award one point for each idea you can explain aloud.</p>
<ul>
<li>The account and number together identify a ticket.</li>
<li>A transfer adds an event and preserves the earlier owner.</li>
<li>The highest step picks one owner per ticket. A ticket without events stays visible.</li>
</ul>
`},{id:"handoff",title:"Customer handoff",html:`<p>Tell the lead who calls whom and flag the open decision. \u201CInez will call Alder about 42, and Sam will call Birch about 42. Alder 43 has no owner yet. Who handles unassigned tickets at shift change?\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/postgres/postgres/blob/master/doc/src/sgml/ddl.sgml#L1003-L1166" target="_blank" rel="noopener noreferrer">PostgreSQL's primary and foreign key examples</a> show how several columns can identify a row together and how another table can reference them.</li>
<li><a href="https://github.com/sqlite/sqlite/blob/master/test/e_fkey.test#L1132-L1225" target="_blank" rel="noopener noreferrer">SQLite's composite foreign key tests</a> use an artist and album name together to link songs to albums. Try matching those fields to account and ticket number.</li>
</ul>
`}]},{id:"DAT-02",topic:"DAT",title:"SQL joins, aggregation and nulls",minutes:25,level:"Beginner",goal:"Count open tickets and assignments separately while keeping customers with zero open tickets in the report.",needs:["DAT-01"],questions:[{prompt:"What does one row in per_ticket represent?",choices:["One event","One customer\u2019s total open workload","One account and ticket number with its assignment count"],correct:2,explanation:"Grouping by both parts of the ticket key combines only events for that ticket."},{prompt:"Which expression returns zero when a left join preserves an account with no matching ticket?",choices:["COUNT(t.number)","COUNT(*)","COUNT(a.name)"],correct:0,explanation:"The unmatched account row has a null ticket number. Counting that column skips the missing value."},{prompt:"Why can a filter on ticket state in WHERE remove empty accounts?",choices:["It runs on joined rows and the missing ticket cannot satisfy the condition","It automatically groups customers by ticket state","It turns closed tickets into open ones"],correct:0,explanation:"A filter in the join limits matches while preserving the account. A later filter can remove the entire row."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>You know how a ticket relates to its assignments. Use Python 3.10+ with built-in SQLite to run SQL offline.</p>
<p>A caf\xE9 has one order with three drinks and another with one drink. The drinks list has four rows, but the till should still report two orders. Count the drinks for each order first. Now each order has a single row containing its drink count.</p>
<p><strong>Aggregation</strong> turns several rows into a summary such as a count or total. Always decide whether your question is about orders, drinks or customers before counting.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A shift lead asks for open tickets and total handoffs per account, including customers who have no tickets. After one transfer the old report says two tickets are open. Did anyone create a new one?</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/DAT-02-15.svg" title="Open full-size diagram"><img width="654" height="219" loading="lazy" alt="DAT-02 diagram. Open full size in a new tab." src="diagrams/DAT-02-15.svg" /></a><p>A <strong>join</strong> pairs rows with matching keys. Joining one ticket to two assignments produces two rows. First group the assignments using <code>GROUP BY account, number</code> so each ticket with activity has one summary row. A <strong>left join</strong> preserves every row on the left, here every account. SQL <code>NULL</code> marks a missing value on the right. Count a ticket column, since <code>COUNT(*)</code> also counts an unmatched account row.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Account A has one open ticket, 42. B\u2019s ticket 42 is closed. C has no tickets. The shift lead wants one output row per account, with the open count and total assignments on open tickets. This report counts the initial assignment as a handoff.</p>
<table>
<thead>
<tr>
<th>Account</th>
<th>Before the transfer</th>
<th>After a second assignment on A\u2019s ticket</th>
</tr>
</thead>
<tbody><tr>
<td>A</td>
<td>1 open, 1 handoff</td>
<td>1 open, 2 handoffs</td>
</tr>
<tr>
<td>B</td>
<td>0 open, 0 handoffs</td>
<td>0 open, 0 handoffs</td>
</tr>
<tr>
<td>C</td>
<td>0 open, 0 handoffs</td>
<td>0 open, 0 handoffs</td>
</tr>
</tbody></table>
<p>Summarizing assignments first keeps A\u2019s ticket count at one. Starting the report from accounts keeps B and C visible. In the SQL, <code>a</code>, <code>t</code> and <code>e</code> stand for accounts, tickets and event summaries.</p>
<p>To try a variation, expand the example, save the Python block as <code>demo.py</code> in an empty scratch directory and run <code>python3 demo.py</code> there.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py DAT-02</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">import</span> sqlite3

db = sqlite3.<span class="hljs-title function_ invoke__">connect</span>(<span class="hljs-string">":memory:"</span>)
db.<span class="hljs-title function_ invoke__">executescript</span>(<span class="hljs-string">"""
CREATE TABLE accounts(name TEXT);
CREATE TABLE tickets(account TEXT, number INTEGER, state TEXT);
CREATE TABLE events(account TEXT, number INTEGER);
INSERT INTO accounts VALUES ('A'), ('B'), ('C');
INSERT INTO tickets VALUES ('A', 42, 'open'), ('B', 42, 'closed');
INSERT INTO events VALUES ('A', 42);
"""</span>)

<span class="hljs-keyword">def</span> <span class="hljs-title function_">report</span>():
    <span class="hljs-keyword">return</span> db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"""
        WITH per_ticket AS (
            SELECT account, number, COUNT(*) AS n
            FROM events GROUP BY account, number
        )
        SELECT a.name, COUNT(t.number), COALESCE(SUM(e.n), 0)
        FROM accounts a
        LEFT JOIN tickets t ON t.account = a.name AND t.state = 'open'
        LEFT JOIN per_ticket e ON e.account = t.account AND e.number = t.number
        GROUP BY a.name ORDER BY a.name
    """</span>).<span class="hljs-title function_ invoke__">fetchall</span>()

<span class="hljs-keyword">assert</span> report() == [(<span class="hljs-string">"A"</span>, <span class="hljs-number">1</span>, <span class="hljs-number">1</span>), (<span class="hljs-string">"B"</span>, <span class="hljs-number">0</span>, <span class="hljs-number">0</span>), (<span class="hljs-string">"C"</span>, <span class="hljs-number">0</span>, <span class="hljs-number">0</span>)]
db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"INSERT INTO events VALUES ('A', 42)"</span>)
<span class="hljs-keyword">assert</span> report() == [(<span class="hljs-string">"A"</span>, <span class="hljs-number">1</span>, <span class="hljs-number">2</span>), (<span class="hljs-string">"B"</span>, <span class="hljs-number">0</span>, <span class="hljs-number">0</span>), (<span class="hljs-string">"C"</span>, <span class="hljs-number">0</span>, <span class="hljs-number">0</span>)]
<span class="hljs-built_in">print</span>(report())
db.<span class="hljs-title function_ invoke__">close</span>()</code></pre><pre><code class="language-text">[('A', 1, 2), ('B', 0, 0), ('C', 0, 0)]</code></pre></details><p><code>COALESCE</code> replaces an absent sum with zero. The open filter belongs inside the join so customers with only closed tickets survive.</p>
`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Account B has a closed ticket. C has never opened one. Why do these two accounts show the same result?</p>
<details>
<summary>Check your answer</summary><p>This report measures open work. Both accounts have zero open tickets and zero assignments on open tickets. A report on total historical volume would distinguish them.</p>
</details><h3 id="2-keep-the-empty-accounts--6-minutes">2. Keep the empty accounts \xB7 6 minutes</h3><ol>
<li>In <code>demo.py</code> insert <code>db.execute("INSERT INTO tickets VALUES ('A', 43, 'open')")</code> between the last assertion and <code>print(report())</code>. Predict A\u2019s row, then add a new assertion for it.</li>
<li>Run the script once. Then delete <code>AND t.state = 'open'</code> from the first join and insert <code>WHERE t.state = 'open'</code> just before <code>GROUP BY a.name</code>.</li>
<li>Print <code>report()</code> before the first assertion to see the changed rows. Identify why the original assertion fails, restore the filter to the join and rerun.</li>
</ol>
<details>
<summary>Check your work</summary><p>A becomes <code>('A', 2, 2)</code>. The new ticket adds no handoffs. Moving the filter drops B and C. Restore it to <code>ON</code>. The extra assertion can read <code>assert report()[0] == ("A", 2, 2)</code>. Restoring the filter allows the original tests and the new one to pass together.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take three minutes. Score one each for naming the unit of a row before and after grouping, explaining the zero rows and proving an extra transfer cannot inflate ticket count.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201COnly assignments increased. The shift lead should confirm whether first assignment belongs in the transfer metric.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/postgres/postgres/blob/master/doc/src/sgml/queries.sgml" target="_blank" rel="noopener noreferrer">PostgreSQL join guide</a> explains the difference between filtering before and after an outer join.</li>
<li><a href="https://github.com/postgres/postgres/blob/REL_16_STABLE/doc/src/sgml/func.sgml" target="_blank" rel="noopener noreferrer">PostgreSQL 16 aggregate definitions</a> distinguish counting rows from counting non-null expressions.</li>
</ul>
`}]},{id:"DAT-03",topic:"DAT",title:"Transactions, constraints and isolation",minutes:35,level:"Intermediate",goal:"Make an assignment and its audit entry succeed or fail together, then distinguish a busy database from a duplicate assignment.",needs:["DAT-02"],questions:[{prompt:"The audit statement fails. Why let the exception leave the transaction block?",choices:["To ensure the transaction manager rolls back the preceding assignment","To make Python commit only the earlier statement","To close every connection to the database"],correct:0,explanation:"In this example the connection context manager rolls back when the block exits with an exception."},{prompt:"Why does connection B immediately receive a lock error during A\u2019s write?",choices:["The ticket number is too large for SQLite","The zero timeout prevents waiting for another writer","The supplied reason is invalid"],correct:1,explanation:"A holds the write lock. B is configured to report contention immediately."},{prompt:"What does the primary key prevent once Mei\u2019s assignment is committed?",choices:["Adding a second audit message in every case","Inserting another initial assignment for ticket 42","Reading the ticket through another connection"],correct:1,explanation:"The assignment table permits only one row per ticket. A transfer needs an intentional change to the existing state."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use Python 3.10+ with SQLite and a disposable local file. You should recognize a primary key and a query result.</p>
<p>A ticket office has one seat left. A booking removes it from inventory and adds a passenger to the list. If the passenger record fails, the seat should become available again. That all-or-nothing rule is called <strong>atomicity</strong>.</p>
<p>A <strong>commit</strong> makes the changes permanent. A <strong>rollback</strong> undoes unfinished changes. Group the steps that must stay consistent so the database can make that decision once.</p>
`},{id:"scenario",title:"Scenario",html:`<p>Two dispatchers try to assign the same pickup. Compliance requires an audit reason with every assignment. A phone disconnect between writes must never leave an unexplained owner.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/DAT-03-16.svg" title="Open full-size diagram"><img width="620" height="165" loading="lazy" alt="DAT-03 diagram. Open full size in a new tab." src="diagrams/DAT-03-16.svg" /></a><p>A <strong>transaction</strong> groups changes into one decision. A <strong>constraint</strong> is a rule the database enforces. Here <code>NOT NULL</code> rejects the missing reason represented by Python\u2019s <code>None</code>. A blank string would need an additional check. Propagate that error out of the transaction so both writes roll back. <strong>Isolation</strong> controls what other connections see during the decision. This lab uses SQLite's single-writer behavior.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Two database connections, A and B, try to assign ticket 42.</p>
<ol>
<li>A assigns Sam without an audit reason. The second insert violates the rule requiring a reason. SQLite rolls back both changes when the error leaves the transaction block.</li>
<li>A tries again with Mei and the reason \u201Cshift start\u201D. Before A commits, B sees no assignment and tries to assign Sam. With a zero lock timeout, B immediately reports that another writer is busy.</li>
<li>A commits. B can now read the assignment and its matching audit entry.</li>
</ol>
<p>The stored result is one owner, Mei, with one reason, \u201Cshift start\u201D. No partial record from Sam\u2019s failed attempt remains.</p>
<p>To try a variation, expand the example, save the Python block as <code>demo.py</code> in an empty scratch directory and run <code>python3 demo.py</code> there.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py DAT-03</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">import</span> sqlite3
<span class="hljs-keyword">from</span> tempfile <span class="hljs-keyword">import</span> TemporaryDirectory
<span class="hljs-keyword">from</span> pathlib <span class="hljs-keyword">import</span> Path
<span class="hljs-keyword">from</span> contextlib <span class="hljs-keyword">import</span> closing

<span class="hljs-keyword">def</span> <span class="hljs-title function_">record</span>(<span class="hljs-params">db, owner, reason</span>):
    db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"INSERT INTO assignment VALUES (42, ?)"</span>, (owner,))
    db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"INSERT INTO audit VALUES (42, ?)"</span>, (reason,))

<span class="hljs-keyword">with</span> TemporaryDirectory() <span class="hljs-keyword">as</span> folder:
    path = Path(folder) / <span class="hljs-string">"shift.db"</span>
    <span class="hljs-keyword">with</span> closing(sqlite3.<span class="hljs-title function_ invoke__">connect</span>(path)) <span class="hljs-keyword">as</span> a, closing(sqlite3.<span class="hljs-title function_ invoke__">connect</span>(path, timeout=<span class="hljs-number">0</span>)) <span class="hljs-keyword">as</span> b:
        a.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"CREATE TABLE assignment(ticket INTEGER PRIMARY KEY, owner TEXT)"</span>)
        a.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"CREATE TABLE audit(ticket INTEGER, reason TEXT NOT NULL)"</span>)
        <span class="hljs-keyword">try</span>:
            <span class="hljs-keyword">with</span> a:
                record(a, <span class="hljs-string">"Sam"</span>, <span class="hljs-literal">None</span>)
        <span class="hljs-keyword">except</span> sqlite3.<span class="hljs-property">IntegrityError</span>:
            <span class="hljs-built_in">print</span>(<span class="hljs-string">"Invalid audit rolled back"</span>)
        <span class="hljs-keyword">assert</span> <span class="hljs-keyword">not</span> a.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT * FROM assignment"</span>).<span class="hljs-title function_ invoke__">fetchall</span>()
        <span class="hljs-keyword">assert</span> <span class="hljs-keyword">not</span> a.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT * FROM audit"</span>).<span class="hljs-title function_ invoke__">fetchall</span>()

        <span class="hljs-keyword">with</span> a:
            record(a, <span class="hljs-string">"Mei"</span>, <span class="hljs-string">"shift start"</span>)
            <span class="hljs-keyword">assert</span> <span class="hljs-keyword">not</span> b.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT * FROM assignment"</span>).<span class="hljs-title function_ invoke__">fetchall</span>()
            <span class="hljs-keyword">try</span>:
                <span class="hljs-keyword">with</span> b:
                    record(b, <span class="hljs-string">"Sam"</span>, <span class="hljs-string">"backup"</span>)
            <span class="hljs-keyword">except</span> sqlite3.<span class="hljs-property">OperationalError</span> <span class="hljs-keyword">as</span> error:
                <span class="hljs-keyword">assert</span> <span class="hljs-string">"locked"</span> <span class="hljs-keyword">in</span> <span class="hljs-built_in">str</span>(error)
                <span class="hljs-built_in">print</span>(<span class="hljs-string">"Second writer busy"</span>)
            <span class="hljs-keyword">else</span>:
                <span class="hljs-keyword">raise</span> AssertionError(<span class="hljs-string">"unexpected second write"</span>)
        <span class="hljs-keyword">assert</span> b.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT * FROM audit"</span>).<span class="hljs-title function_ invoke__">fetchall</span>() == [(<span class="hljs-number">42</span>, <span class="hljs-string">"shift start"</span>)]
        <span class="hljs-keyword">assert</span> b.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT * FROM assignment"</span>).<span class="hljs-title function_ invoke__">fetchall</span>() == [(<span class="hljs-number">42</span>, <span class="hljs-string">"Mei"</span>)]
        <span class="hljs-built_in">print</span>(<span class="hljs-string">"Committed owner Mei"</span>)</code></pre><pre><code class="language-text">Invalid audit rolled back
Second writer busy
Committed owner Mei</code></pre></details><p>Connection B sees the committed pair only after A exits the successful block. The primary key also prevents a second initial assignment later.</p>
`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Sam\u2019s first write has a valid ticket and owner but no audit reason. What should the next dispatcher see immediately after the attempt fails?</p>
<details>
<summary>Check your answer</summary><p>Neither table should have a row. If the assignment survived, the next dispatcher would see an owner without the required explanation.</p>
</details><h3 id="2-repeat-the-competing-write-after-commit--8-minutes">2. Repeat the competing write after commit \xB7 8 minutes</h3><ol>
<li>Find the final two assertions that use connection B. Immediately before them, after the <code>with a</code> block ends, insert a second attempt by B. Keep it inside the outer block that holds both connections open.</li>
<li>Use <code>try</code> around <code>with b:</code> and call <code>record(b, "Sam", "backup")</code> inside that transaction. Catch <code>sqlite3.IntegrityError</code> outside it and print the error. Add an <code>else</code> branch that fails if Sam unexpectedly wins.</li>
<li>Run the script. Compare this error with the earlier lock error. Verify the existing assertions on both tables still pass.</li>
</ol>
<details>
<summary>Check your work</summary><p>Expect a duplicate ticket error and one unchanged audit row. A busy writer might become available. A committed owner requires a decision about reassignment. Reread the record before retrying. If the second attempt still reports \u201Clocked\u201D, check that the new <code>try</code> lines up with <code>with a</code> rather than its contents.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take four minutes. A colleague wants to catch the audit exception inside the transaction. Award one point each for identifying the accidental commit risk, demonstrating rollback and distinguishing lock contention from a duplicate.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CThe test preserved one owner and reason. Dispatch should review conflicting requests. Production locking behavior needs validation on the actual database.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst" target="_blank" rel="noopener noreferrer">Python SQLite guide</a> documents connection context commit and rollback and the lock timeout.</li>
<li><a href="https://github.com/sqlite/sqlite/blob/master/test/lock.test" target="_blank" rel="noopener noreferrer">SQLite lock tests</a> demonstrate readers and competing writes on separate connections.</li>
</ul>
`}]},{id:"DAT-04",topic:"DAT",title:"Windows, time series and cohorts",minutes:30,level:"Intermediate",goal:"Identify the first owner of each ticket, resolve tied event times and calculate wait time for the day a request opened.",needs:["DAT-02"],questions:[{prompt:"How does PARTITION BY ticket affect row numbers?",choices:["The count restarts at midnight","It removes all events except the first","The count restarts for each ticket"],correct:2,explanation:"The window defines separate groups. Filtering later keeps the first assignment from each."},{prompt:"A request opens at 23:59 and gets an owner at 00:02. Which result fits this report?",choices:["One minute in the opening day and two in the next day","Three minutes in the day it was assigned","Three minutes in the day it opened"],correct:2,explanation:"The entire wait belongs to the cohort defined by the opening date."},{prompt:"Two records have equal times and no reliable ordering field. What can an alphabetical tie rule establish?",choices:["That both events belong to one person","The earliest event in historical time","A repeatable choice with uncertainty about the actual first owner"],correct:2,explanation:"A tie rule makes the result reproducible. It cannot replace evidence about the event sequence."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use Python 3.10+ with SQLite 3.25+ for window functions. You should know how a left join keeps unmatched rows.</p>
<p>A hospital tracks how long patients wait after check-in. A patient arrives just before midnight and sees a doctor a few minutes later. When comparing arrival days, include that patient with the earlier day. The date of the consultation answers a different question.</p>
<p>A <strong>cohort</strong> is a group with a shared starting condition. A <strong>time series</strong> puts measurements for successive periods in order. Record whose wait is still unknown alongside each period\u2019s average.</p>
`},{id:"scenario",title:"Scenario",html:`<p>The service lead wants to compare how quickly each day's new tickets find an owner. A report based on the latest owner misses early responders. Two agents can also claim a ticket during the same recorded minute.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/DAT-04-17.svg" title="Open full-size diagram"><img width="995" height="154" loading="lazy" alt="DAT-04 diagram. Open full size in a new tab." src="diagrams/DAT-04-17.svg" /></a><p>A <strong>window</strong> calculates a value across related rows while keeping each row visible. <code>PARTITION BY</code> starts the numbering again for each ticket. The provider gives an increasing event sequence per ticket. Use it to break ties when timestamps match. Our cohort contains tickets opened on one UTC date. <code>ROW_NUMBER()</code> labels the earliest record 1. The left join selects that record while retaining tickets that have none.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Count minutes from March 1 at 00:00 UTC. Each day has 1,440 minutes, so <code>opened // 1440</code> identifies the opening day, starting at zero.</p>
<table>
<thead>
<tr>
<th>Ticket</th>
<th>Opened</th>
<th>First assignment</th>
<th>Wait</th>
</tr>
</thead>
<tbody><tr>
<td>1</td>
<td>Minute 1439</td>
<td>Kim and Lee both appear at 1442. Kim has the earlier sequence.</td>
<td>3 minutes</td>
</tr>
<tr>
<td>2</td>
<td>Minute 1400</td>
<td>No event</td>
<td>Unknown</td>
</tr>
<tr>
<td>3</td>
<td>Minute 1500</td>
<td>Jo at 1510</td>
<td>10 minutes</td>
</tr>
</tbody></table>
<p>Ticket 1 opens at 23:59 and gets an owner at 00:02 the next day. It stays with the group that opened on March 1. The query ranks events within each ticket, keeps the first and preserves tickets lacking a match.</p>
<p>To try a variation, expand the example, save the Python block as <code>demo.py</code> in an empty scratch directory and run <code>python3 demo.py</code> there.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py DAT-04</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">import</span> sqlite3
<span class="hljs-keyword">from</span> collections <span class="hljs-keyword">import</span> defaultdict

db = sqlite3.<span class="hljs-title function_ invoke__">connect</span>(<span class="hljs-string">":memory:"</span>)
db.<span class="hljs-title function_ invoke__">executescript</span>(<span class="hljs-string">"""
CREATE TABLE tickets(id INTEGER PRIMARY KEY, opened INTEGER);
CREATE TABLE events(ticket INTEGER, minute INTEGER, seq INTEGER, owner TEXT);
INSERT INTO tickets VALUES (1, 1439), (2, 1400), (3, 1500);
INSERT INTO events VALUES (1, 1442, 2, 'Lee'), (1, 1442, 1, 'Kim'),
                          (3, 1510, 1, 'Jo');
"""</span>)
rows = db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"""
    WITH ranked AS (
        SELECT *, ROW_NUMBER() OVER (
            PARTITION BY ticket ORDER BY minute, seq
        ) AS position FROM events
    )
    SELECT t.id, t.opened, r.owner, r.minute - t.opened
    FROM tickets t LEFT JOIN ranked r
    ON t.id = r.ticket AND r.position = 1 ORDER BY t.id
"""</span>).<span class="hljs-title function_ invoke__">fetchall</span>()
<span class="hljs-keyword">assert</span> rows[<span class="hljs-number">0</span>] == (<span class="hljs-number">1</span>, <span class="hljs-number">1439</span>, <span class="hljs-string">"Kim"</span>, <span class="hljs-number">3</span>)
<span class="hljs-keyword">assert</span> rows[<span class="hljs-number">1</span>] == (<span class="hljs-number">2</span>, <span class="hljs-number">1400</span>, <span class="hljs-literal">None</span>, <span class="hljs-literal">None</span>)
groups = defaultdict(<span class="hljs-built_in">list</span>)
<span class="hljs-keyword">for</span> ticket, opened, owner, wait <span class="hljs-keyword">in</span> rows:
    groups[opened // <span class="hljs-number">1440</span>].<span class="hljs-title function_ invoke__">append</span>(wait)
<span class="hljs-keyword">assert</span> <span class="hljs-built_in">dict</span>(groups) == {<span class="hljs-number">0</span>: [<span class="hljs-number">3</span>, <span class="hljs-literal">None</span>], <span class="hljs-number">1</span>: [<span class="hljs-number">10</span>]}
<span class="hljs-built_in">print</span>(<span class="hljs-built_in">dict</span>(groups))
db.<span class="hljs-title function_ invoke__">close</span>()</code></pre><pre><code class="language-text">{0: [3, None], 1: [10]}</code></pre></details><p>Day zero has one three-minute wait and one unassigned ticket. Treating the missing wait as zero falsely rewards an unanswered ticket.</p>
`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Ticket 1\u2019s two events have the same minute. Lee\u2019s row appears first in the input. Which person should count as first owner under the agreed rule?</p>
<details>
<summary>Check your answer</summary><p>Kim. The source supplied sequence 1 for Kim and 2 for Lee. Insertion order can change when the same file is reloaded.</p>
</details><h3 id="2-complete-a-late-assignment--6-minutes">2. Complete a late assignment \xB7 6 minutes</h3><ol>
<li>Before the query beginning <code>rows = db.execute</code>, insert <code>db.execute("INSERT INTO events VALUES (2, 1460, 1, 'Ali')")</code>.</li>
<li>Work out how many minutes ticket 2 waited and which opening day it belongs to. Update the assertion about <code>rows[1]</code> and the expected dictionary of waits.</li>
<li>Run the script. Calculate the mean for day zero. Compare the number of tickets included in the mean before and after adding the event.</li>
</ol>
<details>
<summary>Check your work</summary><p>Ticket 2 waited 60 minutes. Both tickets remain in day zero. Their mean is 31.5 minutes. If the original unassigned ticket vanished, inspect whether a rank filter moved into <code>WHERE</code>. The row is <code>(2, 1400, "Ali", 60)</code> and day zero\u2019s waits are <code>[3, 60]</code>. Previously only one of those two requests had a known wait.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In three minutes explain what happens if two event times tie and no sequence exists. Score one each for asking about ordering guarantees, separating a deterministic fallback from historical certainty and reporting cohort coverage.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CDay zero has one unanswered request. Analytics should show assignment coverage beside average wait and confirm the tie rule.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/postgres/postgres/blob/master/doc/src/sgml/advanced.sgml" target="_blank" rel="noopener noreferrer">PostgreSQL window tutorial</a> shows row numbering within ordered partitions.</li>
<li><a href="https://github.com/sqlite/sqlite/blob/master/test/window1.test" target="_blank" rel="noopener noreferrer">SQLite window tests</a> illustrate partitioned calculations and row-number syntax.</li>
</ul>
`}]},{id:"DAT-05",topic:"DAT",title:"Indexes and query plans",minutes:30,level:"Intermediate",goal:"Compare two database access plans and decide whether an index suits the actual filter and sort order.",needs:["DAT-02"],questions:[{prompt:"For a single-depot timeline, why put the depot first in the index?",choices:["It places matching depot records together in time order","It guarantees each depot has the same ticket count","It avoids all future maintenance work"],correct:0,explanation:"The database can seek the selected depot\u2019s part of the index and read the newest times there."},{prompt:"What can a changed query plan establish on its own?",choices:["Which access strategy the optimizer chose","The exact production response time","How many milliseconds each insert will cost"],correct:0,explanation:"Plans describe intended work. Actual performance depends on load, storage and data distribution."},{prompt:"The dashboard must also return a ticket description. What should you revisit?",choices:["Whether SQL can still order by opening time","Whether the depot number should become a string","Whether extra table lookups are worth the cost of a larger index"],correct:2,explanation:"The existing keys omit descriptions. Fetching the extra field can add reads, while storing more index data can add maintenance cost."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use Python 3.10+ with SQLite 3.24+. You should know how SQL filters and orders rows. The sample runs in memory.</p>
<p>A directory groups addresses by town, then street. Finding all streets beginning with P in one town is straightforward. Finding every street beginning with P across the country may mean opening each town\u2019s section.</p>
<p>An <strong>index</strong> arranges database keys in a chosen order. The best order depends on the question. A <strong>query plan</strong> describes how the database intends to retrieve and arrange the matching rows.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A dispatcher opens the latest five tickets for one depot. The screen stalls as other depots add millions of records. Before buying more capacity, investigate which rows the database must visit.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/DAT-05-18.svg" title="Open full-size diagram"><img width="661" height="154" loading="lazy" alt="DAT-05 diagram. Open full size in a new tab." src="diagrams/DAT-05-18.svg" /></a><p>Here the first key groups one depot\u2019s entries together. The second keeps recent times first within that group. The query only requests timestamps, so the index can supply the result directly.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Number 50,000 opening times from 0 to 49,999. Assign each to a depot using its final two digits. Depot 7 therefore has openings at 7, 107, 207 and so on.</p>
<p>Ask for the newest five openings at depot 7 with times of at least 49,000. Ten rows qualify, from 49,007 through 49,907 in steps of 100. Reading the newest first returns <strong>49,907, 49,807, 49,707, 49,607 and 49,507</strong>.</p>
<p>Before indexing, <code>SCAN</code> means walking the table. After indexing, <code>SEARCH</code> narrows the search to that depot and time range. The <code>DESC</code> ordering places the newest entries first. The program checks that both plans return identical results.</p>
<p>To try a variation, expand the example, save the Python block as <code>demo.py</code> in an empty scratch directory and run <code>python3 demo.py</code> there.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py DAT-05</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">import</span> sqlite3

db = sqlite3.<span class="hljs-title function_ invoke__">connect</span>(<span class="hljs-string">":memory:"</span>)
db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"CREATE TABLE tickets(depot INTEGER, opened INTEGER)"</span>)
db.<span class="hljs-title function_ invoke__">executemany</span>(<span class="hljs-string">"INSERT INTO tickets VALUES (?, ?)"</span>, ((n % <span class="hljs-number">100</span>, n) <span class="hljs-keyword">for</span> n <span class="hljs-keyword">in</span> <span class="hljs-built_in">range</span>(<span class="hljs-number">50000</span>)))
query = <span class="hljs-string">"SELECT opened FROM tickets WHERE depot=? AND opened&gt;=? ORDER BY opened DESC LIMIT 5"</span>
args = (<span class="hljs-number">7</span>, <span class="hljs-number">49000</span>)

<span class="hljs-keyword">def</span> <span class="hljs-title function_">capture</span>():
    details = [r[-<span class="hljs-number">1</span>] <span class="hljs-keyword">for</span> r <span class="hljs-keyword">in</span> db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"EXPLAIN QUERY PLAN "</span> + query, args)]
    <span class="hljs-keyword">return</span> <span class="hljs-string">" "</span>.<span class="hljs-title function_ invoke__">join</span>(details), db.<span class="hljs-title function_ invoke__">execute</span>(query, args).<span class="hljs-title function_ invoke__">fetchall</span>()

before, baseline = capture()
db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"CREATE INDEX recent ON tickets(depot, opened DESC)"</span>)
after, indexed = capture()
<span class="hljs-keyword">assert</span> <span class="hljs-string">"SCAN"</span> <span class="hljs-keyword">in</span> before <span class="hljs-keyword">and</span> <span class="hljs-string">"SEARCH"</span> <span class="hljs-keyword">in</span> after <span class="hljs-keyword">and</span> <span class="hljs-string">"recent"</span> <span class="hljs-keyword">in</span> after
<span class="hljs-keyword">assert</span> indexed == baseline == [(<span class="hljs-number">49907</span>,), (<span class="hljs-number">49807</span>,), (<span class="hljs-number">49707</span>,), (<span class="hljs-number">49607</span>,), (<span class="hljs-number">49507</span>,)]
<span class="hljs-keyword">assert</span> <span class="hljs-keyword">not</span> db.<span class="hljs-title function_ invoke__">execute</span>(query, (<span class="hljs-number">107</span>, <span class="hljs-number">49000</span>)).<span class="hljs-title function_ invoke__">fetchall</span>()
<span class="hljs-built_in">print</span>(<span class="hljs-string">"SCAN -&gt; SEARCH using recent"</span>)
<span class="hljs-built_in">print</span>([row[<span class="hljs-number">0</span>] <span class="hljs-keyword">for</span> row <span class="hljs-keyword">in</span> indexed])
db.<span class="hljs-title function_ invoke__">close</span>()</code></pre><pre><code class="language-text">SCAN -&gt; SEARCH using recent
[49907, 49807, 49707, 49607, 49507]</code></pre></details><p>Ten rows match both conditions. The index lets SQLite stop after five. The plan identifies the strategy. Measure elapsed time separately. Each future insert also maintains an index entry.</p>
`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>This report asks only for opening times. Why might the database answer from the index without reading each full ticket?</p>
<details>
<summary>Check your answer</summary><p>The index already stores both depot and opening time. They supply the filter, ordering and all requested output. This is called a covering index for this query.</p>
</details><h3 id="2-try-an-all-depot-timeline--7-minutes">2. Try an all-depot timeline \xB7 7 minutes</h3><ol>
<li>In a scratch copy insert <code>print(before, after)</code> immediately after <code>after, indexed = capture()</code>. Run the original script and note where it searches or sorts.</li>
<li>In the same copy, just before <code>db.close()</code>, add <code>query = "SELECT opened FROM tickets WHERE opened&gt;=? ORDER BY opened DESC LIMIT 5"</code> and then <code>args = (49000,)</code> on its own line.</li>
<li>Add <code>print(capture())</code> after those two lines. Run again and compare the all-depot plan with the first two. Write down which timestamps you expect when you drop the depot filter.</li>
</ol>
<details>
<summary>Check your work</summary><p>The all-depot result starts at 49999 and ends at 49995. Each depot has its own time order. A global timeline can require a separate sort. Inspect the local plan for a temporary sorting structure. Plan wording varies across SQLite versions. On SQLite, <code>USE TEMP B-TREE FOR ORDER BY</code> indicates an extra sorting step. Keep the comma in <code>(49000,)</code> so Python passes one parameter as a tuple.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take three minutes. Award one point each for explaining the column order, comparing results on identical data and proposing a benchmark covering both read latency and insert cost.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CThe local plan switched to indexed search. The database owner should measure real traffic and disk growth before approving rollout.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/sqlite/sqlite/blob/master/test/eqp.test" target="_blank" rel="noopener noreferrer">SQLite query plan tests</a> show scan, search and covering-index output.</li>
<li><a href="https://github.com/postgres/postgres/blob/master/doc/src/sgml/indices.sgml" target="_blank" rel="noopener noreferrer">PostgreSQL index guidance</a> explains leading equality keys, range searches and maintenance overhead for B-tree indexes.</li>
</ul>
`}]},{id:"DAT-06",topic:"DAT",title:"Data quality and schema evolution",minutes:30,level:"Intermediate",goal:"Convert records from two vendor formats, hold uncertain data for review and reconcile the outcome with the input count.",needs:["DAT-02","ENG-02"],questions:[{prompt:"Which rule makes it safe to convert a value of 2 into 2,000 grams?",choices:["The documented version and unit identify kilograms","All new files look like version 2","Earlier shipments were heavy"],correct:0,explanation:"The format must establish what the number measures before conversion."},{prompt:"Why count rejected rows by one primary reason in this exercise?",choices:["It eliminates the need to log a source row position","It proves rows cannot contain more than one error","It lets accepted and held totals add up to exactly the number received"],correct:2,explanation:"Counting one outcome per input makes missing or double-counted records easier to detect."},{prompt:"A timestamp is valid except for a missing offset. What should this importer do?",choices:["Remove the time and keep the date","Assume the server\u2019s local timezone","Hold it for confirmation of the source timezone"],correct:2,explanation:"A local clock reading without the source offset cannot identify the correct UTC instant under this contract."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use Python 3.10+ dictionaries, exceptions and counters. All vendor records are synthetic.</p>
<p>A grocery supplier formerly reported each price in cents. Its new file says \u201Cprice 300\u201D and omits the currency unit. The same digits could represent three dollars or three hundred. A guess can create a costly billing error.</p>
<p>A <strong>schema</strong> describes what fields mean and which values they accept. A version identifies a specific agreement. Preserve ambiguous records in a separate review area, often called <strong>quarantine</strong>, so someone can correct and replay them.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A courier upgrades its export from grams to a weight field with a separate unit. The shipping team spots a thousandfold jump in recorded weight. Decide which rows are safe to invoice while keeping the original feed for correction.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/DAT-06-19.svg" title="Open full-size diagram"><img width="735" height="154" loading="lazy" alt="DAT-06 diagram. Open full size in a new tab." src="diagrams/DAT-06-19.svg" /></a><p><strong>Profiling</strong> means checking a batch for patterns such as repeated IDs before transforming it. Without a trusted revision number, two rows sharing one ID could disagree. Hold both. Map only documented schemas. Here version 1 names grams explicitly and version 2 requires a unit. Require a timezone offset in both.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Profile a seven-row shipment file before adding anything to billing. Each rejected row contributes one reason.</p>
<table>
<thead>
<tr>
<th>IDs</th>
<th>Observation</th>
<th>Decision</th>
</tr>
</thead>
<tbody><tr>
<td>A and B</td>
<td>A reports 500 grams. B reports 2 kilograms.</td>
<td>Accept both as 500 and 2,000 grams.</td>
</tr>
<tr>
<td>C appears twice</td>
<td>The rows disagree, giving 500 and 700 grams.</td>
<td>Hold both until the sender confirms the correct weight.</td>
</tr>
<tr>
<td>D</td>
<td>Unknown weight unit</td>
<td>Hold for a unit.</td>
</tr>
<tr>
<td>E</td>
<td>Local timestamp without an offset</td>
<td>Hold for a timezone.</td>
</tr>
<tr>
<td>F</td>
<td>No weight</td>
<td>Hold for a measurement.</td>
</tr>
</tbody></table>
<p>Two accepted plus five held accounts for all seven rows. The sample assumes IDs and versions exist and requires positive integer amounts. A real review queue should also retain a restricted reference to each original row.</p>
<p>To try a variation, expand the example, save the Python block as <code>demo.py</code> in an empty scratch directory and run <code>python3 demo.py</code> there.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py DAT-06</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">from</span> collections <span class="hljs-keyword">import</span> Counter
<span class="hljs-keyword">from</span> datetime <span class="hljs-keyword">import</span> datetime, timezone

stamp = <span class="hljs-string">"2026-02-10T11:00:00+01:00"</span>
v1 = <span class="hljs-built_in">dict</span>(<span class="hljs-built_in">id</span>=<span class="hljs-string">"A"</span>, v=<span class="hljs-number">1</span>, grams=<span class="hljs-number">500</span>, at=stamp)
v2 = <span class="hljs-built_in">dict</span>(<span class="hljs-built_in">id</span>=<span class="hljs-string">"B"</span>, v=<span class="hljs-number">2</span>, weight=<span class="hljs-number">2</span>, unit=<span class="hljs-string">"kg"</span>, at=stamp)
rows = [v1, v2, <span class="hljs-built_in">dict</span>(v1, <span class="hljs-built_in">id</span>=<span class="hljs-string">"C"</span>), <span class="hljs-built_in">dict</span>(v1, <span class="hljs-built_in">id</span>=<span class="hljs-string">"C"</span>, grams=<span class="hljs-number">700</span>),
        <span class="hljs-built_in">dict</span>(v2, <span class="hljs-built_in">id</span>=<span class="hljs-string">"D"</span>, unit=<span class="hljs-string">"?"</span>), <span class="hljs-built_in">dict</span>(v2, <span class="hljs-built_in">id</span>=<span class="hljs-string">"E"</span>, at=stamp[:<span class="hljs-number">19</span>]),
        <span class="hljs-built_in">dict</span>(v1, <span class="hljs-built_in">id</span>=<span class="hljs-string">"F"</span>, grams=<span class="hljs-literal">None</span>)]
ids = Counter(r[<span class="hljs-string">"id"</span>] <span class="hljs-keyword">for</span> r <span class="hljs-keyword">in</span> rows)
accepted, held = {}, Counter()
<span class="hljs-keyword">for</span> r <span class="hljs-keyword">in</span> rows:
    key = r[<span class="hljs-string">"id"</span>]
    <span class="hljs-keyword">if</span> ids[key] &gt; <span class="hljs-number">1</span>:
        held[<span class="hljs-string">"duplicate"</span>] += <span class="hljs-number">1</span>
        <span class="hljs-keyword">continue</span>
    <span class="hljs-keyword">if</span> r[<span class="hljs-string">"v"</span>] == <span class="hljs-number">1</span>:
        amount, unit = r.<span class="hljs-title function_ invoke__">get</span>(<span class="hljs-string">"grams"</span>), <span class="hljs-string">"g"</span>
    <span class="hljs-keyword">elif</span> r[<span class="hljs-string">"v"</span>] == <span class="hljs-number">2</span>:
        amount, unit = r.<span class="hljs-title function_ invoke__">get</span>(<span class="hljs-string">"weight"</span>), r.<span class="hljs-title function_ invoke__">get</span>(<span class="hljs-string">"unit"</span>)
    <span class="hljs-keyword">else</span>:
        held[<span class="hljs-string">"version"</span>] += <span class="hljs-number">1</span>
        <span class="hljs-keyword">continue</span>
    <span class="hljs-keyword">if</span> <span class="hljs-built_in">type</span>(amount) <span class="hljs-keyword">is</span> <span class="hljs-keyword">not</span> <span class="hljs-built_in">int</span> <span class="hljs-keyword">or</span> amount &lt;= <span class="hljs-number">0</span>:
        held[<span class="hljs-string">"amount"</span>] += <span class="hljs-number">1</span>
    <span class="hljs-keyword">elif</span> unit <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> (<span class="hljs-string">"g"</span>, <span class="hljs-string">"kg"</span>):
        held[<span class="hljs-string">"unit"</span>] += <span class="hljs-number">1</span>
    <span class="hljs-keyword">else</span>:
        dt = datetime.<span class="hljs-title function_ invoke__">fromisoformat</span>(r[<span class="hljs-string">"at"</span>])
        <span class="hljs-keyword">if</span> dt.<span class="hljs-property">tzinfo</span> <span class="hljs-keyword">is</span> <span class="hljs-literal">None</span>:
            held[<span class="hljs-string">"offset"</span>] += <span class="hljs-number">1</span>
        <span class="hljs-keyword">else</span>:
            accepted[key] = amount * (<span class="hljs-number">1000</span> <span class="hljs-keyword">if</span> unit == <span class="hljs-string">"kg"</span> <span class="hljs-keyword">else</span> <span class="hljs-number">1</span>), dt.<span class="hljs-title function_ invoke__">astimezone</span>(timezone.<span class="hljs-property">utc</span>)

<span class="hljs-keyword">assert</span> accepted[<span class="hljs-string">"B"</span>][<span class="hljs-number">0</span>] == <span class="hljs-number">2000</span> <span class="hljs-keyword">and</span> accepted[<span class="hljs-string">"A"</span>][<span class="hljs-number">1</span>].<span class="hljs-property">hour</span> == <span class="hljs-number">10</span>
<span class="hljs-keyword">assert</span> held == {<span class="hljs-string">"duplicate"</span>: <span class="hljs-number">2</span>, <span class="hljs-string">"unit"</span>: <span class="hljs-number">1</span>, <span class="hljs-string">"offset"</span>: <span class="hljs-number">1</span>, <span class="hljs-string">"amount"</span>: <span class="hljs-number">1</span>}
<span class="hljs-keyword">assert</span> <span class="hljs-built_in">len</span>(accepted) + <span class="hljs-built_in">sum</span>(held.<span class="hljs-title function_ invoke__">values</span>()) == <span class="hljs-built_in">len</span>(rows)
<span class="hljs-built_in">print</span>(<span class="hljs-built_in">len</span>(accepted), <span class="hljs-string">"accepted"</span>, <span class="hljs-built_in">dict</span>(held))</code></pre><pre><code class="language-text">2 accepted {'duplicate': 2, 'unit': 1, 'offset': 1, 'amount': 1}</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Two rows share ID C but disagree on weight. How many rows belong in review, and why would keeping the last one be risky?</p>
<details>
<summary>Check your answer</summary><p>Both rows belong in review. File order does not establish which record is newer or correct. Keeping only the last one would hide the disagreement.</p>
</details><h3 id="2-guard-the-importer-against-two-changes--8-minutes">2. Guard the importer against two changes \xB7 8 minutes</h3><ol>
<li>Before <code>ids = Counter(...)</code> append a copy of <code>v2</code> with ID G and version 3. Predict the new reason and extend the expected <code>held</code> dictionary. Run once.</li>
<li>Next add <code>rows.append(dict(v2, id="H", at="unknown"))</code> before counting. Observe the parsing error. Think about how a missing <code>at</code> field differs from a malformed one.</li>
<li>Wrap only timestamp parsing in a <code>try</code> block. For missing or malformed timestamps, increment <code>held["timestamp"]</code> once and continue. Update the expected reasons and check that every row is accounted for.</li>
</ol>
<details>
<summary>Check your work</summary><p>Add <code>rows.append(dict(v2, id="G", v=3))</code> before profiling. Expect two accepted, six held and <code>"version": 1</code>. Missing or malformed dates currently stop this simplified example. Catch parsing errors per row before using a real export.</p>
<p>For H, catch <code>(KeyError, TypeError, ValueError)</code> around <code>datetime.fromisoformat(r["at"])</code>. After the fix, two accepted plus seven held equals nine rows. Preserve the separate offset check for valid dates missing their timezone.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take three minutes. Score one each for avoiding guessed units, holding both duplicates and reconciling every received row.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CBilling can verify two normalized weights. The vendor owner should resolve five held rows. Store their source positions and reasons in restricted storage.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/json-schema-org/json-schema-spec/blob/main/specs/jsonschema-validation.md" target="_blank" rel="noopener noreferrer">JSON Schema validation vocabulary</a> defines required properties for versioned contracts.</li>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/datetime.rst" target="_blank" rel="noopener noreferrer">Python datetime</a> explains how offset-aware timestamps convert to UTC.</li>
</ul>
`}]},{id:"DAT-07",topic:"DAT",title:"Pipelines, backfills and change capture",minutes:35,level:"Intermediate",goal:"Replay historical shipments without undoing later corrections or bringing canceled shipments back.",needs:["DAT-06","DAT-03"],questions:[{prompt:"A newer correction has already been stored. Which field should decide whether to apply a late edit?",choices:["Its source revision for that shipment","The time the import job restarted","Its position in the latest input file"],correct:0,explanation:"The source\u2019s ordering belongs to each shipment independently of transfer delays."},{prompt:"What does comparing complete stored rows after replay reveal that comparing counts could miss?",choices:["The time needed to open the next connection","The number of workers used by the vendor","A stale destination replacing a corrected one"],correct:2,explanation:"One row can replace another while leaving the total unchanged."},{prompt:"When could it be safe to discard deletion markers under this design?",choices:["Once the active report contains no canceled shipments","After verifying that older revisions can no longer return through any supported replay path","After the next successful batch"],correct:1,explanation:"An old backup or backfill can revive a deleted shipment while stale records can still arrive."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use Python 3.10+ and SQLite 3.24+. You should understand transactions and how source records can change.</p>
<p>A school posts three versions of a bus route. A parent downloads version 3 today, then finds an older email with version 2 tomorrow. The later arrival is still an older instruction.</p>
<p>A <strong>revision</strong> is the source\u2019s ordering of changes for one record. Even a cancellation needs a revision. Saving that marker gives the next import enough information to recognize an outdated instruction.</p>
`},{id:"scenario",title:"Scenario",html:`<p>After a weekend outage, yesterday's corrected shipment arrives alongside a cancellation. The team must rerun a historical batch afterward. A canceled shipment must never return to the packing list.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/DAT-07-20.svg" title="Open full-size diagram"><img width="880" height="208" loading="lazy" alt="DAT-07 diagram. Open full size in a new tab." src="diagrams/DAT-07-20.svg" /></a><p>A <strong>backfill</strong> reloads historical data. A <strong>change feed</strong> records individual inserts, updates and deletes. Give each shipment a source revision that increases whenever the shipment changes. Compare revisions per shipment instead of relying on arrival order. Keep the revision of a deleted row so stale history cannot recreate it.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>The first file puts shipment A at North and B at East, both at revision 1. Process the second file in arrival order.</p>
<table>
<thead>
<tr>
<th>Change received</th>
<th>Decision</th>
</tr>
</thead>
<tbody><tr>
<td>A, revision 3, West</td>
<td>Replace North because revision 3 is newer.</td>
</tr>
<tr>
<td>B, revision 2, <code>None</code></td>
<td>Retain the deletion marker and hide B from the packing list.</td>
</tr>
<tr>
<td>A, revision 2, South</td>
<td>Ignore this late update because A is already at revision 3.</td>
</tr>
</tbody></table>
<p>Replay both files. The only active shipment remains A at West. B\u2019s revision 2 still protects against the original East row. Here <code>None</code> explicitly means canceled. Merely omitting a shipment from a file makes no claim about its status.</p>
<p>To try a variation, expand the example, save the Python block as <code>demo.py</code> in an empty scratch directory and run <code>python3 demo.py</code> there.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py DAT-07</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">import</span> sqlite3

first = [(<span class="hljs-string">"A"</span>, <span class="hljs-number">1</span>, <span class="hljs-string">"North"</span>), (<span class="hljs-string">"B"</span>, <span class="hljs-number">1</span>, <span class="hljs-string">"East"</span>)]
second = [(<span class="hljs-string">"A"</span>, <span class="hljs-number">3</span>, <span class="hljs-string">"West"</span>), (<span class="hljs-string">"B"</span>, <span class="hljs-number">2</span>, <span class="hljs-literal">None</span>), (<span class="hljs-string">"A"</span>, <span class="hljs-number">2</span>, <span class="hljs-string">"South"</span>)]

<span class="hljs-keyword">def</span> <span class="hljs-title function_">replay</span>(<span class="hljs-params">batches</span>):
    db = sqlite3.<span class="hljs-title function_ invoke__">connect</span>(<span class="hljs-string">":memory:"</span>)
    db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"CREATE TABLE shipments(id TEXT PRIMARY KEY, rev INTEGER, dest TEXT)"</span>)
    <span class="hljs-keyword">for</span> batch <span class="hljs-keyword">in</span> batches:
        <span class="hljs-keyword">with</span> db:
            db.<span class="hljs-title function_ invoke__">executemany</span>(<span class="hljs-string">"""
                INSERT INTO shipments VALUES (?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET rev=excluded.rev, dest=excluded.dest
                WHERE excluded.rev &gt; shipments.rev
            """</span>, batch)
    rows = db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT * FROM shipments ORDER BY id"</span>).<span class="hljs-title function_ invoke__">fetchall</span>()
    db.<span class="hljs-title function_ invoke__">close</span>()
    <span class="hljs-keyword">return</span> rows

clean = replay([first, second])
retried = replay([first, second, second, first])
<span class="hljs-keyword">assert</span> retried == clean == [(<span class="hljs-string">"A"</span>, <span class="hljs-number">3</span>, <span class="hljs-string">"West"</span>), (<span class="hljs-string">"B"</span>, <span class="hljs-number">2</span>, <span class="hljs-literal">None</span>)]
active = [row <span class="hljs-keyword">for</span> row <span class="hljs-keyword">in</span> retried <span class="hljs-keyword">if</span> row[<span class="hljs-number">2</span>] <span class="hljs-keyword">is</span> <span class="hljs-keyword">not</span> <span class="hljs-literal">None</span>]
<span class="hljs-keyword">assert</span> active == [(<span class="hljs-string">"A"</span>, <span class="hljs-number">3</span>, <span class="hljs-string">"West"</span>)]
<span class="hljs-built_in">print</span>(<span class="hljs-string">"Ship"</span>, active)
<span class="hljs-built_in">print</span>(<span class="hljs-string">"Retained deletion"</span>, retried[<span class="hljs-number">1</span>][:<span class="hljs-number">2</span>])</code></pre><pre><code class="language-text">Ship [('A', 3, 'West')]
Retained deletion ('B', 2)</code></pre></details><p>The SQL <strong>upsert</strong> inserts an unknown shipment and conditionally updates an existing one. <code>excluded.rev</code> is the incoming revision. The update condition rejects revision 2 for A after revision 3 arrives. Commit each batch before recording its completion.</p>
`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>After the cancellation of B at revision 2, the original revision 1 arrives again. What would happen if the importer had completely removed B\u2019s row?</p>
<details>
<summary>Check your answer</summary><p>With no retained revision to compare against, the old row could look new and reappear as active. Keeping the cancellation protects against that replay.</p>
</details><h3 id="2-restore-a-shipment-deliberately--8-minutes">2. Restore a shipment deliberately \xB7 8 minutes</h3><ol>
<li>Leave the original assertions in place. At the end of <code>demo.py</code> define <code>restore = [("B", 3, "Dock")]</code> and call <code>print(replay([first, second, restore, second]))</code>.</li>
<li>Record B\u2019s destination and revision. Compare the second batch\u2019s cancellation with B\u2019s restoration.</li>
<li>Append a final batch <code>[("A", 3, "North")]</code> to that replay call. Run the script again and explain why A\u2019s stored value did or did not change.</li>
</ol>
<details>
<summary>Check your work</summary><p>Append <code>[("B", 3, "Dock")]</code> and then <code>second</code>. B remains active at Dock. A conflicting revision 3 is silently ignored here. Quarantine equal revisions with different payloads if the source cannot guarantee immutable revisions. The final rows should be <code>[("A", 3, "West"), ("B", 3, "Dock")]</code>. Report different content at the same revision to the source owner.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take four minutes. Score one each for explaining stale deletes, comparing full state on replay and defining how long historical files can return before deletion markers expire.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201COnly A is ready to ship. Data operations should verify the source revision guarantee and retention window before scheduling backfills.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/debezium/debezium/blob/main/documentation/modules/ROOT/pages/connectors/postgresql.adoc" target="_blank" rel="noopener noreferrer">Debezium PostgreSQL connector</a> describes row changes and Kafka tombstone events. The retained SQL marker here is a local application choice.</li>
<li><a href="https://github.com/sqlite/sqlite/blob/master/test/upsert1.test" target="_blank" rel="noopener noreferrer">SQLite UPSERT tests</a> demonstrate updating a row on a key conflict.</li>
</ul>
`}]},{id:"DAT-08",topic:"DAT",title:"Warehouses, lineage and operational analytics",minutes:30,level:"Intermediate",goal:"Trace a dashboard total to its source records and repair the exact dates affected by a correction.",needs:["DAT-04","DAT-07"],questions:[{prompt:"What does one row of the current fact table represent?",choices:["A day\u2019s total across depots","One dispatched shipment at its selected revision","One revision, including all previous edits"],correct:1,explanation:"The fact key points to one current source revision per shipment."},{prompt:"A dispatch moves from Monday to Wednesday. Which daily totals must be refreshed in this model?",choices:["Only Wednesday","Every date between Monday and Wednesday inclusive","Monday and Wednesday"],correct:2,explanation:"Each total groups independent dispatches by day. The shipment leaves one group and enters the other."},{prompt:"A total matches the expected number of shipments. Why compare each day too?",choices:["The sum cannot include revisions","A full comparison prevents future source edits","Two incorrect daily values could cancel each other out"],correct:2,explanation:"One day could have an extra shipment while another lacks one. The grand total would conceal both errors."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use Python 3.10+ and dictionary lookups. Model an offline warehouse as three in-memory tables.</p>
<p>A teacher records attendance per student per day. A corrected entry moves one visit from Monday to Tuesday. Tuesday must gain a visit and Monday must lose one. Updating only Tuesday counts the same visit twice.</p>
<p><strong>Lineage</strong> is the trail from a displayed number to the source records and calculations that produced it. Following that trail tells you which old totals to revisit when a fact changes.</p>
`},{id:"scenario",title:"Scenario",html:`<p>Finance asks why Monday's dispatch dashboard lost a shipment after a timestamp correction. The nightly job usually rebuilds only yesterday. Show where each number came from and repair both dates without reprocessing the whole year.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/DAT-08-21.svg" title="Open full-size diagram"><img width="828" height="89" loading="lazy" alt="DAT-08 diagram. Open full size in a new tab." src="diagrams/DAT-08-21.svg" /></a><p>A <strong>fact table</strong> records measurable activity at a declared level of detail. Here one row represents one dispatched shipment. A <strong>partition</strong> groups rows by UTC dispatch date. Here the trail runs from the dashboard through the affected partitions to exact source revisions. Store the source key with the fact so an analyst can follow the chain.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Monday starts with shipments A and B. Tuesday has none. C shipped on Wednesday. A correction moves A from Monday to Tuesday.</p>
<table>
<thead>
<tr>
<th>Day</th>
<th>Original total</th>
<th>Corrected total</th>
<th>Current source records</th>
</tr>
</thead>
<tbody><tr>
<td>Monday, March 2</td>
<td>2</td>
<td>1</td>
<td>B, revision 1</td>
</tr>
<tr>
<td>Tuesday, March 3</td>
<td>0</td>
<td>1</td>
<td>A, revision 2</td>
</tr>
<tr>
<td>Wednesday, March 4</td>
<td>1</td>
<td>1</td>
<td>C, revision 1</td>
</tr>
</tbody></table>
<p>Save A\u2019s previous date before replacing its current revision. Refresh both the old and new dates. The resulting dashboard shows one shipment per day and still three overall. Verify those daily values against a full recalculation.</p>
<p>To try a variation, expand the example, save the Python block as <code>demo.py</code> in an empty scratch directory and run <code>python3 demo.py</code> there.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py DAT-08</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">from</span> collections <span class="hljs-keyword">import</span> Counter

raw = {(<span class="hljs-string">"A"</span>, <span class="hljs-number">1</span>): <span class="hljs-string">"03-02"</span>, (<span class="hljs-string">"B"</span>, <span class="hljs-number">1</span>): <span class="hljs-string">"03-02"</span>, (<span class="hljs-string">"C"</span>, <span class="hljs-number">1</span>): <span class="hljs-string">"03-04"</span>}
facts = {key[<span class="hljs-number">0</span>]: key <span class="hljs-keyword">for</span> key <span class="hljs-keyword">in</span> raw}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">rebuild</span>():
    <span class="hljs-keyword">return</span> Counter(raw[key] <span class="hljs-keyword">for</span> key <span class="hljs-keyword">in</span> facts.<span class="hljs-title function_ invoke__">values</span>())

daily = rebuild()
<span class="hljs-keyword">assert</span> daily[<span class="hljs-string">"03-02"</span>] == <span class="hljs-number">2</span> <span class="hljs-keyword">and</span> daily[<span class="hljs-string">"03-03"</span>] == <span class="hljs-number">0</span>
previous = facts[<span class="hljs-string">"A"</span>]
raw[<span class="hljs-string">"A"</span>, <span class="hljs-number">2</span>] = <span class="hljs-string">"03-03"</span>
facts[<span class="hljs-string">"A"</span>] = (<span class="hljs-string">"A"</span>, <span class="hljs-number">2</span>)
affected = {raw[previous], raw[facts[<span class="hljs-string">"A"</span>]]}
<span class="hljs-keyword">assert</span> daily != rebuild()
<span class="hljs-keyword">for</span> day <span class="hljs-keyword">in</span> affected:
    daily[day] = <span class="hljs-built_in">sum</span>(raw[key] == day <span class="hljs-keyword">for</span> key <span class="hljs-keyword">in</span> facts.<span class="hljs-title function_ invoke__">values</span>())

<span class="hljs-keyword">assert</span> daily == rebuild() <span class="hljs-keyword">and</span> <span class="hljs-built_in">sum</span>(daily.<span class="hljs-title function_ invoke__">values</span>()) == <span class="hljs-number">3</span>
<span class="hljs-keyword">assert</span> daily[<span class="hljs-string">"03-04"</span>] == <span class="hljs-number">1</span>
<span class="hljs-built_in">print</span>(<span class="hljs-string">"Rebuild"</span>, <span class="hljs-built_in">sorted</span>(affected))
<span class="hljs-built_in">print</span>(<span class="hljs-string">"Totals"</span>, <span class="hljs-built_in">sorted</span>(daily.<span class="hljs-title function_ invoke__">items</span>()))
<span class="hljs-built_in">print</span>(<span class="hljs-string">"Monday sources"</span>, <span class="hljs-built_in">sorted</span>(key <span class="hljs-keyword">for</span> key <span class="hljs-keyword">in</span> facts.<span class="hljs-title function_ invoke__">values</span>() <span class="hljs-keyword">if</span> raw[key] == <span class="hljs-string">"03-02"</span>))</code></pre><pre><code class="language-text">Rebuild ['03-02', '03-03']
Totals [('03-02', 1), ('03-03', 1), ('03-04', 1)]
Monday sources [('B', 1)]</code></pre></details><p>The fixture scans all facts to demonstrate the rule. A large warehouse can restrict reads to affected partitions when the storage layout supports it. Use a full rebuild as an independent check on the incremental calculation. In a large system, run that comparison on a sample or a planned schedule.</p>
`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>After A moves to Tuesday, which shipment supplies Monday\u2019s total? Which source revision should an analyst inspect?</p>
<details>
<summary>Check your answer</summary><p>B is the only remaining Monday shipment. The current fact for B points to revision 1. A\u2019s original Monday record remains available for history but no longer contributes to Monday\u2019s total.</p>
</details><h3 id="2-move-mondays-last-shipment--7-minutes">2. Move Monday\u2019s last shipment \xB7 7 minutes</h3><ol>
<li>Append a second correction after the worked example. Save <code>previous = facts["B"]</code>. Add <code>raw["B", 2] = "03-03"</code> and update <code>facts["B"] = ("B", 2)</code>.</li>
<li>Refresh Tuesday only using <code>daily["03-03"] = rebuild()["03-03"]</code>. Print the sum of <code>daily.values()</code> and compare it with the number of current shipments.</li>
<li>Recompute <code>affected</code> using B\u2019s previous and new raw dates. Repeat the example\u2019s refresh loop for both dates. Check <code>daily == rebuild()</code> and print the Monday count explicitly.</li>
</ol>
<details>
<summary>Check your work</summary><p>Monday becomes zero, Tuesday two and Wednesday one. A Tuesday-only refresh leaves Monday at one, inflating the total to four. Explicitly clear empty partitions. If a rebuild produces no Monday row, looking up the missing date in a Python <code>Counter</code> gives zero. In a stored summary table, remove or overwrite the stale Monday row yourself.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In three minutes score one each for explaining what one fact row represents, tracing Monday to B revision 1 and explaining when missing history forces a wider rebuild.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CThe corrected total remains three. Finance can verify B against Monday's source. The warehouse owner should refresh dependent dashboard caches after validation.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/OpenLineage/OpenLineage/blob/main/spec/OpenLineage.md" target="_blank" rel="noopener noreferrer">OpenLineage specification</a> describes jobs, input datasets and outputs as lineage entities.</li>
<li><a href="https://github.com/dbt-labs/docs.getdbt.com/blob/current/website/docs/docs/build/incremental-models.md" target="_blank" rel="noopener noreferrer">dbt incremental models</a> explain updating by unique key and the distinction between incremental and full refreshes.</li>
</ul>
`}]},{id:"INT-01",topic:"INT",title:"HTTP, REST and API contracts",minutes:25,level:"Beginner",goal:"Specify the request and response for creating a ticket, and test how two client versions behave on invalid input.",needs:["ENG-02"],questions:[{prompt:"When should this API return 201?",choices:["When the service has created the ticket and assigned its ID","When JSON parsing succeeds, before validation","When the path exists but input is missing"],correct:0,explanation:"A creation response promises that the resource now exists. Parsing alone cannot establish that."},{prompt:"Which response field should determine the client\u2019s behavior when the English wording changes?",choices:["The length of the message","The first word of the error message","A documented machine-readable code"],correct:2,explanation:"Stable codes let clients respond predictably across wording changes and translations."},{prompt:"How can the team rename the input while supporting existing phones?",choices:["Send 201 for old requests even if no ticket is stored","Continue accepting the established version 1 shape on its existing path","Replace the old field on version 1 immediately"],correct:1,explanation:"Keeping the existing contract available gives older clients a working migration path."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use Python 3.10+ strings, dictionaries and JSON. Simulate a service boundary without opening a port.</p>
<p>At a parcel counter, the correct form plus a destination earns a receipt number. An incomplete form earns a request to fix a specific box. Moving that box on tomorrow\u2019s form could confuse anyone still using yesterday\u2019s instructions.</p>
<p>An <strong>API</strong> is an agreed way for programs to communicate. In a REST-style API, a path identifies a resource or collection and an HTTP method expresses the action. The contract also tells the caller how to recognize success and what to fix after a failure.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A mobile team wants to create support tickets. Its app must highlight missing fields even if the server team rewrites every English error message. Older devices will continue using version 1 during rollout.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/INT-01-22.svg" title="Open full-size diagram"><img width="841" height="249" loading="lazy" alt="INT-01 diagram. Open full size in a new tab." src="diagrams/INT-01-22.svg" /></a><p>The app and server agree to exchange JSON. The HTTP status is a number describing the outcome. Here 201 means created, 400 means invalid input and 404 means the requested path is missing. The app sends <code>POST /v1/tickets</code> with <code>Content-Type: application/json</code>. Require one nonblank string called <code>title</code>. Return a new integer ID on creation. Clients branch on the status and machine-readable error code. Version 2 explicitly renames the input to <code>subject</code>.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Try creating \u201CGate stuck\u201D with the document <code>{"title":"Gate stuck"}</code>. The same document can produce two different outcomes depending on the path.</p>
<table>
<thead>
<tr>
<th>Request</th>
<th>Field the server checks</th>
<th>Result</th>
</tr>
</thead>
<tbody><tr>
<td>Send the document to <code>/v1/tickets</code></td>
<td><code>title</code></td>
<td>201, ticket 1 created</td>
</tr>
<tr>
<td>Send it unchanged to <code>/v2/tickets</code></td>
<td><code>subject</code></td>
<td>400, <code>required_text</code> for <code>subject</code></td>
</tr>
<tr>
<td>Send <code>{"subject":"Lift jam"}</code> to <code>/v2/tickets</code></td>
<td><code>subject</code></td>
<td>201, ticket 2 created</td>
</tr>
</tbody></table>
<p>Only the two valid requests add records. The gateway has already checked that each request uses POST and carries JSON.</p>
<p>To try a variation, expand the example, save the Python block as <code>demo.py</code> in an empty scratch directory and run <code>python3 demo.py</code> there.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py INT-01</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">import</span> json

tickets = []

<span class="hljs-keyword">def</span> <span class="hljs-title function_">post</span>(<span class="hljs-params">path, raw</span>):
    <span class="hljs-keyword">def</span> <span class="hljs-title function_">error</span>(<span class="hljs-params">status, code, field=<span class="hljs-literal">None</span></span>):
        <span class="hljs-keyword">return</span> status, {<span class="hljs-string">"error"</span>: {<span class="hljs-string">"code"</span>: code, <span class="hljs-string">"field"</span>: field}}

    field = {<span class="hljs-string">"/v1/tickets"</span>: <span class="hljs-string">"title"</span>, <span class="hljs-string">"/v2/tickets"</span>: <span class="hljs-string">"subject"</span>}.<span class="hljs-title function_ invoke__">get</span>(path)
    <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> field:
        <span class="hljs-keyword">return</span> error(<span class="hljs-number">404</span>, <span class="hljs-string">"unknown_route"</span>)
    <span class="hljs-keyword">try</span>:
        payload = json.<span class="hljs-title function_ invoke__">loads</span>(raw)
    <span class="hljs-keyword">except</span> json.<span class="hljs-property">JSONDecodeError</span>:
        <span class="hljs-keyword">return</span> error(<span class="hljs-number">400</span>, <span class="hljs-string">"invalid_json"</span>)
    value = payload.<span class="hljs-title function_ invoke__">get</span>(field) <span class="hljs-keyword">if</span> <span class="hljs-built_in">isinstance</span>(payload, <span class="hljs-built_in">dict</span>) <span class="hljs-keyword">else</span> <span class="hljs-literal">None</span>
    <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> <span class="hljs-built_in">isinstance</span>(value, <span class="hljs-built_in">str</span>) <span class="hljs-keyword">or</span> <span class="hljs-keyword">not</span> value.<span class="hljs-title function_ invoke__">strip</span>():
        <span class="hljs-keyword">return</span> error(<span class="hljs-number">400</span>, <span class="hljs-string">"required_text"</span>, field)
    tickets.<span class="hljs-title function_ invoke__">append</span>(value.<span class="hljs-title function_ invoke__">strip</span>())
    <span class="hljs-keyword">return</span> <span class="hljs-number">201</span>, {<span class="hljs-string">"id"</span>: <span class="hljs-built_in">len</span>(tickets)}

old = <span class="hljs-string">'{"title":"Gate stuck"}'</span>
<span class="hljs-keyword">assert</span> post(<span class="hljs-string">"/v1/tickets"</span>, old) == (<span class="hljs-number">201</span>, {<span class="hljs-string">"id"</span>: <span class="hljs-number">1</span>})
<span class="hljs-keyword">assert</span> post(<span class="hljs-string">"/v1/tickets"</span>, <span class="hljs-string">"{}"</span>)[<span class="hljs-number">1</span>][<span class="hljs-string">"error"</span>][<span class="hljs-string">"field"</span>] == <span class="hljs-string">"title"</span>
<span class="hljs-keyword">assert</span> post(<span class="hljs-string">"/v1/tickets"</span>, <span class="hljs-string">'{"title":7}'</span>)[<span class="hljs-number">0</span>] == <span class="hljs-number">400</span>
<span class="hljs-keyword">assert</span> post(<span class="hljs-string">"/v1/tickets"</span>, <span class="hljs-string">"{"</span>)[<span class="hljs-number">1</span>][<span class="hljs-string">"error"</span>][<span class="hljs-string">"code"</span>] == <span class="hljs-string">"invalid_json"</span>
<span class="hljs-built_in">print</span>(post(<span class="hljs-string">"/v2/tickets"</span>, old))
<span class="hljs-built_in">print</span>(post(<span class="hljs-string">"/v2/tickets"</span>, <span class="hljs-string">'{"subject":"Lift jam"}'</span>))
<span class="hljs-keyword">assert</span> tickets == [<span class="hljs-string">"Gate stuck"</span>, <span class="hljs-string">"Lift jam"</span>]</code></pre><pre><code class="language-text">(400, {'error': {'code': 'required_text', 'field': 'subject'}})
(201, {'id': 2})</code></pre></details><p>The printed pairs show the HTTP status and the response object before conversion to JSON text. In these Python examples, <code>None</code> becomes JSON <code>null</code>. This temporary list forgets records on exit.</p>
`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>An older phone sends a valid title to the version 2 route. The request reaches the server, so why does it still fail? Which part of the response tells the phone where to look?</p>
<details>
<summary>Check your answer</summary><p>Version 2 expects <code>subject</code>. Its response includes <code>error.field</code> set to <code>subject</code> and <code>error.code</code> set to <code>required_text</code>. A retry with the same document would fail again.</p>
</details><h3 id="2-compare-invalid-input-with-a-missing-endpoint--5-minutes">2. Compare invalid input with a missing endpoint \xB7 5 minutes</h3><ol>
<li>Write down the status, error code and field you expect for a whitespace-only title on version 1. Predict the same three values for an unknown version.</li>
<li>At the end of <code>demo.py</code>, print <code>post("/v1/tickets", '{"title":"   "}')</code> and <code>post("/v3/tickets", old)</code>.</li>
<li>Print <code>len(tickets)</code> before and after those calls. Explain what a mobile client should change in each case.</li>
</ol>
<details>
<summary>Check your work</summary><p>Expect 400 with <code>required_text</code> and 404 with <code>unknown_route</code>. Neither call should grow the list. A third stored ticket suggests validation ran too late. The first error identifies <code>title</code>, so request text from the user. The unknown route has no field to edit. The client needs a supported path.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take three minutes. Score one each for specifying field types, separating client-readable errors from stable codes and explaining how old devices remain supported.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CBoth versions pass the local examples. The mobile owner should confirm old-client usage before retiring version 1.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/httpwg/http-core/blob/main/rfc9110.xml" target="_blank" rel="noopener noreferrer">HTTP semantics</a> defines creation and client-error status codes.</li>
<li><a href="https://github.com/OAI/OpenAPI-Specification/blob/main/versions/3.1.1.md" target="_blank" rel="noopener noreferrer">OpenAPI 3.1.1</a> maps response codes to expected success and error descriptions.</li>
</ul>
`}]},{id:"INT-02",topic:"INT",title:"Pagination, rate limits and retry budgets",minutes:30,level:"Intermediate",goal:"Fetch every page without skipping IDs, waiting too long or following the same cursor forever.",needs:["INT-01","ENG-05"],questions:[{prompt:"A page is empty but contains an unseen next cursor. What does this client do?",choices:["Stop because the result list is empty","Repeat the current cursor until it returns data","Continue with the provided cursor"],correct:2,explanation:"This contract uses an absent next cursor, represented by None, as its end signal."},{prompt:"After waiting three seconds out of five, the next response requests another three. What should happen?",choices:["Stop and report that the requested delay exceeds the budget","Restart the five-second budget on this response","Wait only the remaining two seconds, then retry"],correct:0,explanation:"Retrying early would disregard the server\u2019s delay. Resetting the budget could exceed the client\u2019s allowed wait."},{prompt:"Every request gets a 429 with a delay of zero. Which limit stops this demonstration?",choices:["The six-call limit","Daily storage allowance","Wait budget alone"],correct:0,explanation:"Zero-second waits never reduce the remaining time. Counting attempts still guarantees a stop."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use Python 3.10+ functions and test doubles. The provider is a local script with a simulated clock.</p>
<p>A records clerk gives you a numbered slip for the next box of files. You arrive at the counter and hear \u201Ccome back in five minutes\u201D. You still need the same box. Keep the slip until you actually collect the records.</p>
<p><strong>Pagination</strong> divides a large result into smaller pages. <strong>Rate limiting</strong> restricts how often a client may ask for work. A wait budget limits the total time spent obeying delays. A call limit protects against rapid repeated requests even when each delay is zero.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A ticket export sometimes stops halfway and sometimes runs forever. The provider returns only two IDs per page. It can throttle requests, meaning it temporarily asks the client to slow down. You have a five-second waiting budget and a separate cap on calls.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/INT-02-23.svg" title="Open full-size diagram"><img width="698" height="202" loading="lazy" alt="INT-02 diagram. Open full size in a new tab." src="diagrams/INT-02-23.svg" /></a><p>A <strong>cursor</strong> is a provider-issued bookmark. Send the supplied value unchanged. Guessing the next value can skip records. A successful page advances the bookmark. A 429 asks you to slow down. This fake provider sends <code>Retry-After</code> as nonnegative whole seconds, so wait the indicated time before requesting the same page again.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Export three tickets from a provider that returns up to two IDs at a time. Start with a five-second wait budget and a maximum of six calls.</p>
<table>
<thead>
<tr>
<th>Call</th>
<th>Cursor sent</th>
<th>Provider reply</th>
<th>Client action</th>
</tr>
</thead>
<tbody><tr>
<td>1</td>
<td><code>start</code></td>
<td>200, IDs 7 and 8, next cursor <code>b</code></td>
<td>Save both IDs. Request <code>b</code>.</td>
</tr>
<tr>
<td>2</td>
<td><code>b</code></td>
<td>429, <code>Retry-After: 2</code></td>
<td>Keep <code>b</code>. Wait two seconds, leaving three seconds available.</td>
</tr>
<tr>
<td>3</td>
<td><code>b</code></td>
<td>200, ID 9, no next cursor</td>
<td>Save 9 and stop.</td>
</tr>
</tbody></table>
<p><strong>Result.</strong> Two pages took three calls. Each ticket appears once in the export <code>[7, 8, 9]</code>. The simulated client records <code>[2]</code> as its wait history so you can test the delay instantly.</p>
<p>If the final page had pointed back to <code>start</code>, the client would stop with a cursor-loop error. It already collected that page. Retrying <code>b</code> is safe because the 429 supplied no ticket data.</p>
<p>To try a variation, expand the example, save the Python block as <code>demo.py</code> in an empty scratch directory and run <code>python3 demo.py</code> there.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py INT-02</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">export</span>(<span class="hljs-params">fetch, wait, budget=<span class="hljs-number">5</span></span>):
    cursor, used, ids = <span class="hljs-string">"start"</span>, <span class="hljs-built_in">set</span>(), []
    <span class="hljs-keyword">for</span> _ <span class="hljs-keyword">in</span> <span class="hljs-built_in">range</span>(<span class="hljs-number">6</span>):
        status, payload = fetch(cursor)
        <span class="hljs-keyword">if</span> status == <span class="hljs-number">429</span>:
            delay = payload[<span class="hljs-string">"Retry-After"</span>]
            <span class="hljs-keyword">if</span> <span class="hljs-built_in">type</span>(delay) <span class="hljs-keyword">is</span> <span class="hljs-keyword">not</span> <span class="hljs-built_in">int</span> <span class="hljs-keyword">or</span> <span class="hljs-keyword">not</span> <span class="hljs-number">0</span> &lt;= delay &lt;= budget:
                <span class="hljs-keyword">raise</span> RuntimeError(<span class="hljs-string">"delay budget"</span>)
            wait(delay)
            budget -= delay
            <span class="hljs-keyword">continue</span>
        <span class="hljs-keyword">if</span> status != <span class="hljs-number">200</span>:
            <span class="hljs-keyword">raise</span> RuntimeError(<span class="hljs-string">"provider error"</span>)
        used.<span class="hljs-title function_ invoke__">add</span>(cursor)
        ids.<span class="hljs-title function_ invoke__">extend</span>(payload[<span class="hljs-string">"ids"</span>])
        cursor = payload[<span class="hljs-string">"next"</span>]
        <span class="hljs-keyword">if</span> cursor <span class="hljs-keyword">is</span> <span class="hljs-literal">None</span>:
            <span class="hljs-keyword">return</span> ids
        <span class="hljs-keyword">if</span> cursor <span class="hljs-keyword">in</span> used:
            <span class="hljs-keyword">raise</span> RuntimeError(<span class="hljs-string">"cursor loop"</span>)
    <span class="hljs-keyword">raise</span> RuntimeError(<span class="hljs-string">"call limit"</span>)

calls, waits = [], []
pages = <span class="hljs-built_in">iter</span>([(<span class="hljs-number">200</span>, {<span class="hljs-string">"ids"</span>: [<span class="hljs-number">7</span>, <span class="hljs-number">8</span>], <span class="hljs-string">"next"</span>: <span class="hljs-string">"b"</span>}),
              (<span class="hljs-number">429</span>, {<span class="hljs-string">"Retry-After"</span>: <span class="hljs-number">2</span>}),
              (<span class="hljs-number">200</span>, {<span class="hljs-string">"ids"</span>: [<span class="hljs-number">9</span>], <span class="hljs-string">"next"</span>: <span class="hljs-literal">None</span>})])

<span class="hljs-keyword">def</span> <span class="hljs-title function_">fetch</span>(<span class="hljs-params">key</span>):
    calls.<span class="hljs-title function_ invoke__">append</span>(key)
    <span class="hljs-keyword">return</span> <span class="hljs-built_in">next</span>(pages)

ids = export(fetch, waits.<span class="hljs-property">append</span>)
<span class="hljs-keyword">assert</span> calls == [<span class="hljs-string">"start"</span>, <span class="hljs-string">"b"</span>, <span class="hljs-string">"b"</span>] <span class="hljs-keyword">and</span> waits == [<span class="hljs-number">2</span>] <span class="hljs-keyword">and</span> ids == [<span class="hljs-number">7</span>, <span class="hljs-number">8</span>, <span class="hljs-number">9</span>]
<span class="hljs-built_in">print</span>(ids, calls, waits)
<span class="hljs-keyword">for</span> reply, reason <span class="hljs-keyword">in</span> [
    ((<span class="hljs-number">200</span>, {<span class="hljs-string">"ids"</span>: [], <span class="hljs-string">"next"</span>: <span class="hljs-string">"start"</span>}), <span class="hljs-string">"cursor loop"</span>),
    ((<span class="hljs-number">429</span>, {<span class="hljs-string">"Retry-After"</span>: <span class="hljs-number">3</span>}), <span class="hljs-string">"delay budget"</span>),
    ((<span class="hljs-number">429</span>, {<span class="hljs-string">"Retry-After"</span>: <span class="hljs-number">0</span>}), <span class="hljs-string">"call limit"</span>),
]:
    <span class="hljs-keyword">try</span>:
        export(<span class="hljs-keyword">lambda</span> cursor: reply, <span class="hljs-keyword">lambda</span> seconds: <span class="hljs-literal">None</span>)
    <span class="hljs-keyword">except</span> RuntimeError <span class="hljs-keyword">as</span> error:
        <span class="hljs-keyword">assert</span> <span class="hljs-built_in">str</span>(error) == reason
    <span class="hljs-keyword">else</span>:
        <span class="hljs-keyword">raise</span> AssertionError(reason)</code></pre><pre><code class="language-text">[7, 8, 9] ['start', 'b', 'b'] [2]</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>The trace shows <code>["start", "b", "b"]</code>. Why does the repeated bookmark represent a legitimate retry here, while a successful response pointing back to the same bookmark would be a problem?</p>
<details>
<summary>Check your answer</summary><p>The first request for b was throttled, so no page was collected for that bookmark. A successful page pointing to itself would ask the client to fetch a page it already collected.</p>
</details><h3 id="2-test-the-exact-delay-budget--6-minutes">2. Test the exact delay budget \xB7 6 minutes</h3><ol>
<li>In the successful <code>pages</code> fixture change the delay from two to five seconds. Update the expected <code>waits</code> list to <code>[5]</code> and rerun.</li>
<li>Change the same delay to six. Wrap the call assigning <code>ids</code> in <code>try</code> and catch <code>RuntimeError</code>. In that handler print the error, <code>calls</code> and <code>waits</code>, then stop with <code>raise SystemExit</code> so the later success assertion cannot read an undefined result.</li>
<li>Run the script from the beginning each time to reset the page iterator. Compare how many requests and waits occurred in each case.</li>
</ol>
<details>
<summary>Check your work</summary><p>Five fits. Six raises <code>delay budget</code> after two calls without waiting. If the cursor changes on a throttle, the export can skip tickets. For five seconds the trace still has three calls. For six seconds it stops at <code>["start", "b"]</code> and the waits list stays empty.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In three minutes explain why two limits matter. Score one each for identifying zero-delay loops, preserving the cursor and adding a real network deadline.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CThe simulated export returned three IDs. Operations should hold partial files when the budget expires.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/github/docs/blob/main/content/rest/using-the-rest-api/using-pagination-in-the-rest-api.md" target="_blank" rel="noopener noreferrer">GitHub pagination</a> shows following the provider's next link. This exercise uses a token instead.</li>
<li><a href="https://github.com/github/docs/blob/main/content/rest/using-the-rest-api/rate-limits-for-the-rest-api.md" target="_blank" rel="noopener noreferrer">GitHub rate limits</a> documents throttling and waiting for the indicated retry delay.</li>
</ul>
`}]},{id:"INT-03",topic:"INT",title:"Retry a support ticket import safely",minutes:45,level:"Intermediate",goal:"Handle a lost response by retrying safely, preserving one ticket per event and limiting repeated attempts.",needs:["INT-02","DAT-03"],questions:[{prompt:"What does a timeout tell the sender about the ticket?",choices:["The database must have rolled back","The sender lacks a confirmed outcome","The attempt must already have succeeded"],correct:1,explanation:"The reply can disappear before or after the database commit. Reusing the event key lets the receiver settle that uncertainty."},{prompt:"Which event should trigger an investigation under this exercise\u2019s contract?",choices:["Same subject, new event ID","Different account, same event ID","Same account and ID, different subject"],correct:2,explanation:"Each creation event is immutable within an account. Changed content under its key conflicts with the stored event."},{prompt:"The third attempt times out. What should the sender do?",choices:["Return the timeout to the caller without waiting again","Generate a new event ID and start again","Wait four seconds before reporting the failure"],correct:0,explanation:"The allowed attempts are exhausted. Another delay serves no retry, and a fresh ID risks a duplicate."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>You should be comfortable with Python functions, exceptions and SQL <code>INSERT</code> and <code>SELECT</code>. Use Python 3.10+ with SQLite 3.24+ in the standard library. This lab runs offline with fictional data.</p>
<p>You submit a reservation form and the confirmation screen goes blank. The desk may already have booked your seat. Supplying the same booking reference lets staff find the existing reservation instead of creating a second one.</p>
<p>For software, <strong>idempotency</strong> means that repeating the same operation has the same intended effect as doing it once. An <strong>idempotency key</strong> is a stable reference that tells the receiver which attempts belong together.</p>
`},{id:"scenario",title:"Scenario",html:`<p>\u201CWhen our warehouse printer breaks, two agents sometimes call us about the same ticket. Can you stop the double calls without dropping new requests?\u201D</p>
<p>A help desk sends a <strong>webhook</strong>, an HTTP message announcing an event. Your importer creates a ticket, but the reply gets lost. The sender sees a timeout. It cannot tell whether the importer saved the ticket.</p>
<p><strong>Ask before coding.</strong> Which ID survives a retry? Can two customers use the same ID? Can a subject change during redelivery? For this exercise, the provider sends one immutable <code>ticket.created</code> event per request. Immutable means the creation event\u2019s fields cannot change. Its ID survives retries and is unique within one customer account. Edits arrive as separate events outside this lab. Assume the importer has already verified the sender and identified the account.</p>
<p><strong>Success means</strong> one local ticket for any number of deliveries of the same event, with the same ticket ID on every successful response. This property is called <strong>idempotency</strong>. Two customers reporting the same issue must still get separate tickets.</p>
<h3 id="trace-the-failure--5-minutes">Trace the failure \xB7 5 minutes</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/INT-03-24.svg" title="Open full-size diagram"><img width="427" height="440" loading="lazy" alt="INT-03 diagram. Open full size in a new tab." src="diagrams/INT-03-24.svg" /></a><p>Cover the bottom half of the diagram. If the importer blindly inserted a row on every delivery, how many tickets would the warehouse see? The first commit survives the lost reply, so the second delivery would create a second ticket.</p>
`},{id:"worked-example",title:"Worked example",html:`<p><strong>Run the importer \xB7 10 minutes.</strong></p>
<p><strong>1.</strong> Run these commands from the repository root. The demo simulates a lost reply inside Python so you can repeat the failure without a network.</p>
<pre><code class="language-sh">python3 <span class="hljs-attr">-B</span> lessons/INT-03/lab.py</code></pre><pre><code class="language-text">Attempt 1: response lost after commit
Attempt 2: received ticket 1
Stored tickets: 1</code></pre><p><strong>2.</strong> Open <a href="https://github.com/anandtopu/guide-to-be-a-forward-deployed-engineer/blob/main/lessons/INT-03/lab.py" target="_blank" rel="noopener noreferrer">lab.py</a>. Find the <code>UNIQUE (account, event_id)</code> constraint, then read the two statements in <code>receive</code>.</p>
<pre><code class="language-sql"><span class="hljs-keyword">INSERT INTO</span> tickets (account, event_id, subject) <span class="hljs-keyword">VALUES</span> (?, ?, ?)
<span class="hljs-keyword">ON</span> CONFLICT (account, event_id) DO NOTHING</code></pre><p>The database enforces the key even if two workers try to insert at once. A separate \u201Ccheck first, insert later\u201D in application code alone could let both workers conclude that the ticket is missing. The next <code>SELECT</code> reads the winning row. If the subject changed, the importer flags a conflict and preserves the original. On success the transaction commits as Python exits <code>with db</code>. Find where the timeout happens relative to that line.</p>
<p><strong>3.</strong> Predict these outcomes after the first commit, then check <a href="https://github.com/anandtopu/guide-to-be-a-forward-deployed-engineer/blob/main/lessons/INT-03/test_lab.py" target="_blank" rel="noopener noreferrer">the tests</a>.</p>
<table>
<thead>
<tr>
<th>New delivery</th>
<th>Expected result</th>
<th>Why</th>
</tr>
</thead>
<tbody><tr>
<td>alder, evt-731, same subject</td>
<td>Return ticket 1</td>
<td>Redelivery</td>
</tr>
<tr>
<td>birch, evt-731, same subject</td>
<td>New ticket</td>
<td>Different account</td>
</tr>
<tr>
<td>alder, evt-732, same subject</td>
<td>New ticket</td>
<td>Another incident</td>
</tr>
<tr>
<td>alder, evt-731, different subject</td>
<td>Reject and investigate</td>
<td>Provider contract violated</td>
</tr>
<tr>
<td>alder, blank ID, same subject</td>
<td>Reject before writing</td>
<td>No reliable key</td>
</tr>
</tbody></table>
<pre><code class="language-sh">python3 <span class="hljs-attr">-B</span> <span class="hljs-attr">-m</span> unittest discover <span class="hljs-attr">-s</span> lessons/INT-03 <span class="hljs-attr">-v</span></code></pre><p>Expect <strong>9 tests</strong> and <code>OK</code>. Five check the receiver, including a replay after closing and reopening a temporary database. Four check the reference sender. The demo itself starts with an empty in-memory database on every run.</p>
`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>The sender times out once and the next attempt returns ticket 1. How many calls to <code>send</code> and <code>wait</code> should the sender have made? Which reference should remain the same?</p>
<details>
<summary>Check your answer</summary><p>Two sends and one wait of one second. Both sends must carry the same account and event ID. A fresh ID could create an additional ticket for the same incident.</p>
</details><h3 id="2-implement-a-bounded-retry-policy">2. Implement a bounded retry policy</h3><p><strong>Build the sender \xB7 20 minutes.</strong> Your customer also owns the system sending these events. They want a retry policy with a hard limit so an outage will not trigger an endless stream of requests.</p>
<ol>
<li><p>Create <code>lessons/INT-03/my_retry.py</code> with this starter. The caller supplies <code>send()</code>, which resends the same event, and <code>wait(seconds)</code>, which records delays in tests.</p>
<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">send_with_retry</span>(<span class="hljs-params">send, wait</span>):
    <span class="hljs-keyword">return</span> send()</code></pre></li>
<li><p>Run the practice check below. The starter passes the immediate success case but fails when a timeout occurs.</p>
<pre><code class="language-sh">python3 <span class="hljs-attr">-B</span> lessons/INT-03/test_lab.py <span class="hljs-attr">--practice</span> RetryTests</code></pre></li>
<li><p>Implement <strong>three total attempts</strong>. Return the first successful result immediately. After the first timeout, call <code>wait(1)</code>. After the second, call <code>wait(2)</code>. Let the third timeout reach the caller. Let any other exception reach the caller immediately, even if an earlier attempt timed out. Catching only <code>TimeoutError</code> keeps validation failures from triggering retries.</p>
</li>
<li><p>Repeat the practice check. Look for <strong>4 tests</strong> and <code>OK</code>. This command imports your file. Default test discovery always checks the reference solution.</p>
</li>
</ol>
<details>
<summary>Check your work</summary><p>Compare your code with <a href="https://github.com/anandtopu/guide-to-be-a-forward-deployed-engineer/blob/main/lessons/INT-03/retry_solution.py" target="_blank" rel="noopener noreferrer">one worked answer</a>. The loop handles the first two attempts and delays. The third call can sit outside the loop because there is no later attempt to schedule. If it fails, the exception reaches the caller.</p>
<table>
<thead>
<tr>
<th>Symptom</th>
<th>Check</th>
</tr>
</thead>
<tbody><tr>
<td><code>No module named 'my_retry'</code></td>
<td>Save your file alongside <code>test_lab.py</code>.</td>
</tr>
<tr>
<td>Two tickets appear for one event</td>
<td>Check whether the sender generated a fresh event ID on retry.</td>
</tr>
<tr>
<td>Another customer's ticket disappears</td>
<td>Check whether the constraint and lookup both include the account.</td>
</tr>
<tr>
<td>The final timeout test fails</td>
<td>Trace the calls. The last send should end the sequence without a wait.</td>
</tr>
</tbody></table>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Take 5 minutes.</strong> A second worker receives the same event. Later, someone adds a call to an email service after each commit. Can you promise customers exactly one email? Draw the failure window and explain your response to both an engineer and a support manager.</p>
<p>Score one point per item. Repeat the drill until you can give all four answers without notes.</p>
<ul>
<li>Explain how a lost response can hide a successful commit.</li>
<li>Justify the account and event key, including the case of two different tickets with the same subject.</li>
<li>Separate a temporary timeout from a conflicting payload. Bound retries and explain why adding random variation to delays can spread retry traffic.</li>
<li>Identify that SQLite protects only the local write. Propose saving a pending email in the same transaction, then having a worker send it with a stable key honored by the email provider. If the provider cannot deduplicate, a lost email acknowledgement still leaves uncertainty.</li>
</ul>
`},{id:"handoff",title:"Handoff \xB7 5 minutes",html:`<p>Write three sentences to the support manager. State the verified result, one limitation and a rollout check. For example, \u201CIn our replay test, two deliveries produced one ticket. We have only tested the ticket import, so follow-up emails need a separate check. During a one-account pilot, support operations will reconcile distinct event IDs with ticket counts and pause the rollout if they differ.\u201D</p>
<p>In a real deployment, use durable storage shared by the workers, retain keys throughout the provider's replay window, and investigate rejected events. Avoid logging ticket text. The fixed delays here make tests predictable. Set real timeouts and retry limits against the customer's latency budget.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/github/docs/blob/main/content/webhooks/using-webhooks/best-practices-for-using-webhooks.md" target="_blank" rel="noopener noreferrer">GitHub webhook guidance</a> gives a concrete example of a delivery ID that survives redelivery. Check each provider's contract separately.</li>
<li><a href="https://github.com/sqlite/sqlite/blob/master/test/upsert1.test" target="_blank" rel="noopener noreferrer">SQLite UPSERT tests</a> demonstrate targeted conflict handling in cases 101 and 102.</li>
<li><a href="https://github.com/python/cpython/blob/3.10/Doc/library/sqlite3.rst#how-to-use-the-connection-context-manager" target="_blank" rel="noopener noreferrer">CPython's SQLite documentation</a> explains when a transaction commits or rolls back.</li>
<li><a href="https://github.com/aws-powertools/powertools-lambda-python/blob/develop/docs/utilities/idempotency.md#payload-validation" target="_blank" rel="noopener noreferrer">AWS Lambda Powertools</a> covers key selection, expiration and changed payloads.</li>
<li><a href="https://github.com/stripe/stripe-node#network-retries" target="_blank" rel="noopener noreferrer">Stripe's Node SDK</a> shows how an API client combines bounded retries, increasing delays and idempotency keys.</li>
</ul>
`}]},{id:"INT-04",topic:"INT",title:"Webhooks and message queues",minutes:35,level:"Intermediate",goal:"Acknowledge a saved delivery, prevent older snapshots from undoing newer ones and isolate invalid messages for review.",needs:["INT-03"],questions:[{prompt:"When should the receiver acknowledge a new arrival?",choices:["After committing it to the inbox","After reading it into memory","Only after every item in the inbox has been processed"],correct:0,explanation:"A committed inbox row survives the simulated restart and can be processed later."},{prompt:"Why can the worker ignore revision 1 after revision 2 here?",choices:["Each revision contains the complete state","All updates arrive in source order","The delivery ID automatically sorts by time"],correct:0,explanation:"A newer whole snapshot supersedes the earlier one. A sequence of partial edits might require every step."},{prompt:"A message contains a state outside the allowed set. What should this worker do?",choices:["Apply the state because its revision is high","Keep replaying it until queues empty","Record it for review and keep the current valid ticket state"],correct:2,explanation:"Retrying identical invalid content cannot resolve the bad value. Review keeps the problem visible."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use Python 3.10+ and SQLite. You know why the same event may arrive twice. Simulate one verified webhook sender, one ticket and one worker.</p>
<p>A parcel desk scans a delivery before sending a receipt. Sorting can wait until the next shift because the parcel and its reference are already stored. If the desk sent a receipt before keeping the parcel, a shift change could lose it.</p>
<p>A <strong>queue</strong> holds tasks for later processing. A <strong>worker</strong> takes a saved task, performs the work and records the outcome. The sender and the customer may care about different milestones, so explain exactly what your receipt guarantees.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A parts supplier sends whole-ticket snapshots. A receiver once acknowledged a message before saving it, then restarted. Another time, an older delivery reopened a closed ticket. Prevent both outcomes without endlessly retrying malformed records.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/INT-04-25.svg" title="Open full-size diagram"><img width="601" height="219" loading="lazy" alt="INT-04 diagram. Open full size in a new tab." src="diagrams/INT-04-25.svg" /></a><p>The webhook is the supplier\u2019s HTTP notification. A <strong>snapshot</strong> contains the entire ticket state at a particular revision. The receiver acknowledges <strong>durable receipt</strong>, meaning it saved the notification before sending a successful reply. A worker later records the business outcome. Use immutable delivery IDs to recognize repeats and revision numbers to order distinct snapshots. Invalid data goes to a review queue, sometimes called a dead-letter queue.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Start with an open ticket at revision 0. The receiver saves each new delivery before replying. Close and reopen the database to represent a restart between receiving and processing.</p>
<table>
<thead>
<tr>
<th>Delivery</th>
<th>Worker\u2019s decision</th>
<th>Ticket afterward</th>
</tr>
</thead>
<tbody><tr>
<td>a, revision 2, closed</td>
<td>Apply the newer snapshot</td>
<td>Closed, revision 2</td>
</tr>
<tr>
<td>a again</td>
<td>The inbox already has a, so the worker gets no second job</td>
<td>Closed, revision 2</td>
</tr>
<tr>
<td>b, revision 1, open</td>
<td>Mark stale because 1 is older than 2</td>
<td>Closed, revision 2</td>
</tr>
<tr>
<td>c, revision 3, unknown state</td>
<td>Send to review because the state is invalid</td>
<td>Closed, revision 2</td>
</tr>
</tbody></table>
<p>Four arrivals leave three inbox rows. Run with assertions enabled as shown, since the two calls for delivery a occur inside assertions.</p>
<p>To try a variation, expand the example, save the Python block as <code>demo.py</code> in an empty scratch directory and run <code>python3 demo.py</code> there.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py INT-04</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">from</span> contextlib <span class="hljs-keyword">import</span> closing
<span class="hljs-keyword">from</span> pathlib <span class="hljs-keyword">import</span> Path
<span class="hljs-keyword">from</span> tempfile <span class="hljs-keyword">import</span> TemporaryDirectory
<span class="hljs-keyword">import</span> sqlite3

<span class="hljs-keyword">def</span> <span class="hljs-title function_">receive</span>(<span class="hljs-params">db, event</span>):
    <span class="hljs-keyword">with</span> db:
        result = db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"""
            INSERT INTO inbox VALUES (?, ?, ?, 'pending')
            ON CONFLICT(id) DO NOTHING
        """</span>, event)
    <span class="hljs-keyword">return</span> <span class="hljs-string">"accepted"</span> <span class="hljs-keyword">if</span> result.<span class="hljs-property">rowcount</span> <span class="hljs-keyword">else</span> <span class="hljs-string">"duplicate"</span>

<span class="hljs-keyword">with</span> TemporaryDirectory() <span class="hljs-keyword">as</span> tmp:
    path = Path(tmp) / <span class="hljs-string">"inbox.db"</span>
    <span class="hljs-keyword">with</span> closing(sqlite3.<span class="hljs-title function_ invoke__">connect</span>(path)) <span class="hljs-keyword">as</span> db:
        db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"CREATE TABLE inbox(id TEXT PRIMARY KEY, rev INTEGER, state TEXT, outcome TEXT)"</span>)
        db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"CREATE TABLE ticket(rev INTEGER, state TEXT)"</span>)
        db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"INSERT INTO ticket VALUES (0, 'open')"</span>)
        event = (<span class="hljs-string">"a"</span>, <span class="hljs-number">2</span>, <span class="hljs-string">"closed"</span>)
        <span class="hljs-keyword">assert</span> receive(db, event) == <span class="hljs-string">"accepted"</span>
        <span class="hljs-keyword">assert</span> receive(db, event) == <span class="hljs-string">"duplicate"</span>
        receive(db, (<span class="hljs-string">"b"</span>, <span class="hljs-number">1</span>, <span class="hljs-string">"open"</span>))
        receive(db, (<span class="hljs-string">"c"</span>, <span class="hljs-number">3</span>, <span class="hljs-string">"???"</span>))

    <span class="hljs-keyword">with</span> closing(sqlite3.<span class="hljs-title function_ invoke__">connect</span>(path)) <span class="hljs-keyword">as</span> db:
        pending = db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT id,rev,state FROM inbox WHERE outcome='pending' ORDER BY rowid"</span>)
        <span class="hljs-keyword">for</span> key, rev, state <span class="hljs-keyword">in</span> pending.<span class="hljs-title function_ invoke__">fetchall</span>():
            <span class="hljs-keyword">with</span> db:
                <span class="hljs-keyword">if</span> state <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> (<span class="hljs-string">"open"</span>, <span class="hljs-string">"closed"</span>):
                    outcome = <span class="hljs-string">"review"</span>
                <span class="hljs-keyword">else</span>:
                    changed = db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"UPDATE ticket SET rev=?,state=? WHERE rev&lt;?"</span>, (rev,state,rev))
                    outcome = <span class="hljs-string">"applied"</span> <span class="hljs-keyword">if</span> changed.<span class="hljs-property">rowcount</span> <span class="hljs-keyword">else</span> <span class="hljs-string">"stale"</span>
                db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"UPDATE inbox SET outcome=? WHERE id=?"</span>, (outcome,key))
        rows = db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT id,outcome FROM inbox ORDER BY id"</span>).<span class="hljs-title function_ invoke__">fetchall</span>()
        <span class="hljs-keyword">assert</span> rows == [(<span class="hljs-string">"a"</span>,<span class="hljs-string">"applied"</span>), (<span class="hljs-string">"b"</span>,<span class="hljs-string">"stale"</span>), (<span class="hljs-string">"c"</span>,<span class="hljs-string">"review"</span>)]
        <span class="hljs-keyword">assert</span> db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT * FROM ticket"</span>).<span class="hljs-title function_ invoke__">fetchone</span>() == (<span class="hljs-number">2</span>, <span class="hljs-string">"closed"</span>)
        <span class="hljs-built_in">print</span>(rows)</code></pre><pre><code class="language-text">[('a', 'applied'), ('b', 'stale'), ('c', 'review')]</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>The sender receives an \u201Caccepted\u201D response, then the service restarts before a worker runs. What should another worker be able to find?</p>
<details>
<summary>Check your answer</summary><p>A pending inbox row with the original ID, revision and state. The sender knows the service took responsibility. The ticket may still show the previous state until processing completes.</p>
</details><h3 id="2-reopen-a-closed-ticket-with-a-newer-event--7-minutes">2. Reopen a closed ticket with a newer event \xB7 7 minutes</h3><ol>
<li>In <code>demo.py</code>, inside the first database connection, add <code>receive(db, ("d", 4, "open"))</code> immediately after delivery c.</li>
<li>Predict the outcome for each delivery. Add the expected pair for d to the <code>rows</code> assertion and update the final ticket assertion. Run the script and inspect the printed list.</li>
<li>Call <code>receive</code> a second time with the same d before closing the connection. Print its result. Verify that the expected row list stays unchanged.</li>
</ol>
<details>
<summary>Check your work</summary><p>Expect one new applied row and <code>(4, "open")</code>. If the row is missing, check whether you reused an immutable delivery ID. Delivery c remains in review even after d arrives. The repeated d returns <code>"duplicate"</code>. The sample assumes a delivery ID always has identical content.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In four minutes score one each for placing the acknowledgement after commit, preserving the newest snapshot and explaining why partial updates might instead require missing revisions first.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CThe ticket stayed closed. Supplier operations should correct delivery c and issue a new event.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/github/docs/blob/main/content/webhooks/using-webhooks/best-practices-for-using-webhooks.md" target="_blank" rel="noopener noreferrer">GitHub webhook guidance</a> covers asynchronous work and IDs that survive redelivery.</li>
<li><a href="https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/dlx.md" target="_blank" rel="noopener noreferrer">RabbitMQ dead letters</a> describes routing rejected messages away from the normal queue.</li>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst" target="_blank" rel="noopener noreferrer">Python SQLite</a> explains the commit boundary used here.</li>
</ul>
`}]},{id:"INT-05",topic:"INT",title:"Synchronization and reconciliation",minutes:30,level:"Intermediate",goal:"Compare a baseline with two edited copies, recover missing records and protect changes made by both sides.",needs:["INT-03","DAT-07"],questions:[{prompt:"Which title wins automatically if both sides independently changed a record to the same new value?",choices:["The matching value stays in place","The older baseline is restored","Both values are sent for conflict review"],correct:0,explanation:"Both sides already agree. The equality check skips work."},{prompt:"A source export stops after page one. Can absent records now be removed locally?",choices:["Yes, if the records were present in the previous snapshot","No, the unseen pages could still contain them","Only for IDs in alphabetical order"],correct:1,explanation:"Deletion by absence requires reliable evidence of a complete export for the same scope."},{prompt:"Which result after a second complete run supports safe reconciliation?",choices:["All actions repeat and update every row","The baseline automatically overwrites local changes","No additional repairs, with unresolved edits still visible"],correct:2,explanation:"The known repairs have already been applied. Pending edits and unresolved conflicts still need attention."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use Python 3.10+ dictionaries and sets. You know how to apply changes by key. This offline exercise compares one account at one agreed snapshot time.</p>
<p>You and a colleague both start with a meeting at 10. You move it to 11 and your colleague moves it to 12. Neither new time matches the original, so choosing one automatically loses someone\u2019s edit. If your colleague left it at 10, your 11 o\u2019clock change would be the only edit to consider.</p>
<p>The baseline represents the last version both sides accepted. It lets you distinguish a one-sided edit from a conflict.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A help desk missed a webhook during maintenance. A manager also edited a local title while the source team changed it remotely. Repair the missing row without erasing either person's work.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/INT-05-26.svg" title="Open full-size diagram"><img width="442" height="219" loading="lazy" alt="INT-05 diagram. Open full size in a new tab." src="diagrams/INT-05-26.svg" /></a><p><strong>Reconciliation</strong> compares the current stores against their last agreed values. When local still matches the baseline, apply the source change. If only local changed, keep it pending publication. If both changed differently, record a conflict. Absence here is meaningful only because the source export is complete and scoped to the same account.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Each letter below identifies a ticket. Compare the last agreed title with today\u2019s local and source copies. A dash means the ticket is absent. The example assumes the export is complete.</p>
<table>
<thead>
<tr>
<th>Ticket</th>
<th>Last agreed</th>
<th>Local</th>
<th>Source</th>
<th>Action and reason</th>
</tr>
</thead>
<tbody><tr>
<td>A</td>
<td>Door</td>
<td>Door</td>
<td>Hinge</td>
<td>Copy Hinge. Only the source changed.</td>
</tr>
<tr>
<td>B</td>
<td>Fan</td>
<td>Fan</td>
<td>\u2014</td>
<td>Remove B. The source deleted it and local has no edits.</td>
</tr>
<tr>
<td>C</td>
<td>Lamp</td>
<td>Bulb</td>
<td>Switch</td>
<td>Keep Bulb for review. Both sides edited the title.</td>
</tr>
<tr>
<td>D</td>
<td>Gate</td>
<td>Ramp</td>
<td>Gate</td>
<td>Keep Ramp pending publication. Only local changed.</td>
</tr>
<tr>
<td>E</td>
<td>\u2014</td>
<td>\u2014</td>
<td>Desk</td>
<td>Copy the new ticket.</td>
</tr>
</tbody></table>
<p>Run the comparison again. Only C and D still need decisions. The source owns the shared title field. A local operator note would stay outside this comparison. In the program <code>None</code> represents an absent ID because all titles are text.</p>
<p>To try a variation, expand the example, save the Python block as <code>demo.py</code> in an empty scratch directory and run <code>python3 demo.py</code> there.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py INT-05</code>.</p>

<pre><code class="language-python">base = {<span class="hljs-string">"A"</span>: <span class="hljs-string">"Door"</span>, <span class="hljs-string">"B"</span>: <span class="hljs-string">"Fan"</span>, <span class="hljs-string">"C"</span>: <span class="hljs-string">"Lamp"</span>, <span class="hljs-string">"D"</span>: <span class="hljs-string">"Gate"</span>}
local = {<span class="hljs-string">"A"</span>: <span class="hljs-string">"Door"</span>, <span class="hljs-string">"B"</span>: <span class="hljs-string">"Fan"</span>, <span class="hljs-string">"C"</span>: <span class="hljs-string">"Bulb"</span>, <span class="hljs-string">"D"</span>: <span class="hljs-string">"Ramp"</span>}
source = {<span class="hljs-string">"A"</span>: <span class="hljs-string">"Hinge"</span>, <span class="hljs-string">"C"</span>: <span class="hljs-string">"Switch"</span>, <span class="hljs-string">"D"</span>: <span class="hljs-string">"Gate"</span>, <span class="hljs-string">"E"</span>: <span class="hljs-string">"Desk"</span>}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">reconcile</span>(<span class="hljs-params">base, local, source</span>):
    result = local.<span class="hljs-title function_ invoke__">copy</span>()
    actions = {}
    <span class="hljs-keyword">for</span> key <span class="hljs-keyword">in</span> <span class="hljs-built_in">sorted</span>(base.<span class="hljs-title function_ invoke__">keys</span>() | local.<span class="hljs-title function_ invoke__">keys</span>() | source.<span class="hljs-title function_ invoke__">keys</span>()):
        old, here, there = base.<span class="hljs-title function_ invoke__">get</span>(key), local.<span class="hljs-title function_ invoke__">get</span>(key), source.<span class="hljs-title function_ invoke__">get</span>(key)
        <span class="hljs-keyword">if</span> here == there:
            <span class="hljs-keyword">continue</span>
        <span class="hljs-keyword">if</span> here != old:
            actions[key] = <span class="hljs-string">"pending"</span> <span class="hljs-keyword">if</span> there == old <span class="hljs-keyword">else</span> <span class="hljs-string">"review"</span>
        <span class="hljs-keyword">elif</span> there <span class="hljs-keyword">is</span> <span class="hljs-literal">None</span>:
            <span class="hljs-keyword">del</span> result[key]
            actions[key] = <span class="hljs-string">"remove"</span>
        <span class="hljs-keyword">else</span>:
            result[key] = there
            actions[key] = <span class="hljs-string">"copy"</span>
    <span class="hljs-keyword">return</span> result, actions

fixed, actions = reconcile(base, local, source)
<span class="hljs-keyword">assert</span> fixed == {<span class="hljs-string">"A"</span>: <span class="hljs-string">"Hinge"</span>, <span class="hljs-string">"C"</span>: <span class="hljs-string">"Bulb"</span>, <span class="hljs-string">"D"</span>: <span class="hljs-string">"Ramp"</span>, <span class="hljs-string">"E"</span>: <span class="hljs-string">"Desk"</span>}
<span class="hljs-keyword">assert</span> actions[<span class="hljs-string">"C"</span>] == <span class="hljs-string">"review"</span> <span class="hljs-keyword">and</span> actions[<span class="hljs-string">"E"</span>] == <span class="hljs-string">"copy"</span>
again, pending = reconcile(base, fixed, source)
<span class="hljs-keyword">assert</span> again == fixed <span class="hljs-keyword">and</span> pending == {<span class="hljs-string">"C"</span>: <span class="hljs-string">"review"</span>, <span class="hljs-string">"D"</span>: <span class="hljs-string">"pending"</span>}
<span class="hljs-built_in">print</span>(actions)</code></pre><pre><code class="language-text">{'A': 'copy', 'B': 'remove', 'C': 'review', 'D': 'pending', 'E': 'copy'}</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Look at C and D in the sample. Both local titles changed. Why does only one need a conflict review?</p>
<details>
<summary>Check your answer</summary><p>For C the source also changed, choosing Switch while local chose Bulb. For D the source is still Gate. Only the local copy changed to Ramp, so it stays pending publication.</p>
</details><h3 id="2-detect-an-incomplete-export--7-minutes">2. Detect an incomplete export \xB7 7 minutes</h3><ol>
<li>At the end of your script create <code>partial = source.copy()</code> and remove E using <code>partial.pop("E")</code>. Leave the real source intact.</li>
<li>Run <code>candidate, proposed = reconcile(base, local, partial)</code> and print the proposed changes. Compare them with the complete run. Identify the removal you can no longer justify.</li>
<li>Add a condition before reconciliation that requires a confirmed final page. Test both the incomplete and complete cases, preserving the original local dictionary on the incomplete path.</li>
</ol>
<details>
<summary>Check your work</summary><p>E cannot be repaired. Even B's deletion becomes uncertain. Stop before reconciliation until all pages arrive or require explicit deletion markers. Never advance a shared checkpoint over unresolved edits. For example, set <code>complete = False</code> and use <code>candidate, proposed = reconcile(base, local, source) if complete else (local.copy(), {})</code>. A real connector needs completion evidence from the provider and must pass the corresponding assembled export.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take four minutes. Award one point each for preserving C, identifying the missing baseline risk and proving repeat runs leave repaired rows unchanged.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CE is restored in the simulation. Support should review C and approve D's local edit before sync resumes.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/concepts/delta-query-overview.md" target="_blank" rel="noopener noreferrer">Microsoft Graph delta overview</a> distinguishes page continuation, completion and resynchronization.</li>
<li><a href="https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/concepts/delta-query-users.md" target="_blank" rel="noopener noreferrer">Microsoft Graph user examples</a> show explicit removal markers.</li>
<li><a href="https://github.com/dbt-labs/docs.getdbt.com/blob/current/website/docs/docs/build/incremental-models.md" target="_blank" rel="noopener noreferrer">dbt incremental guidance</a> explains updating records with a stable unique key.</li>
</ul>
`}]},{id:"INT-06",topic:"INT",title:"Legacy connectors and offline transfer",minutes:30,level:"Intermediate",goal:"Validate an offline file before accepting it, recognize a repeated delivery and flag a changed batch for investigation.",needs:["DAT-06","INT-03"],questions:[{prompt:"What distinguishes a harmless repeat in this example?",choices:["A verified file matching the existing batch ID and digest","The same filename and directory","The same row count and date"],correct:0,explanation:"Two different exports can have the same filename and number of rows."},{prompt:"Why put the receipt and invoice writes in one transaction?",choices:["To prevent a success receipt from persisting without its invoices","To let every batch reuse the same invoice ID","To guarantee the removable drive remains connected"],correct:0,explanation:"The transaction groups the ledger entries and their completion record into a single commit."},{prompt:"Why does the manifest need its own trusted source?",choices:["The digest can only be read by the original sender","The Python reader cannot compare values on one disk","An untrusted replacement could change both the file and the expected value"],correct:2,explanation:"A comparison is useful only if the expected value itself is trustworthy."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use Python 3.10+, local files and SQLite. All files live in a temporary directory. No transfer service or customer data is needed.</p>
<p>A bookshop expects two invoices totaling 800 cents. A replacement file also contains two invoices but changes one line by 100 cents. A row count alone cannot tell whether the agreed file arrived.</p>
<p>A <strong>digest</strong> is a value computed from the file\u2019s bytes. Comparing it with a trusted expected value helps detect a changed or truncated file. A receipt records which version the importer already processed, so it can distinguish a repeat from a replacement.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A branch office sends a nightly CSV by removable drive. Yesterday the connection failed halfway through copying. Today someone submitted the same export twice. The billing clerk needs a trustworthy receipt for each batch.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/INT-06-27.svg" title="Open full-size diagram"><img width="847" height="165" loading="lazy" alt="INT-06 diagram. Open full size in a new tab." src="diagrams/INT-06-27.svg" /></a><p>A <strong>manifest</strong> is a separate record listing the expected batch ID, digest and row count. Get it through a separately trusted channel. A checksum detects changed bytes. Someone who can replace both the file and its manifest could make them agree. Keep the last accepted digest per batch to distinguish repeats from conflicting replacements.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Batch <code>night-7</code> contains invoice A for 300 cents and B for 500 cents. The sender records the expected digest and a count of two before transfer.</p>
<ol>
<li>Copy all but the final three bytes. The digest fails verification, so the importer returns <code>incomplete</code> and stores no rows.</li>
<li>Copy the whole file. The digest and count match. The importer saves the two invoices and their receipt together.</li>
<li>Submit the file again. The receipt matches both the batch ID and digest, so the importer returns <code>repeat</code>.</li>
</ol>
<p>The invoice total stays at 800 cents. Here <code>incomplete</code> signals any digest mismatch. Truncation is only one possible cause.</p>
<p>To try a variation, expand the example, save the Python block as <code>demo.py</code> in an empty scratch directory and run <code>python3 demo.py</code> there.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py INT-06</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">import</span> csv, io, sqlite3
<span class="hljs-keyword">from</span> hashlib <span class="hljs-keyword">import</span> sha256
<span class="hljs-keyword">from</span> pathlib <span class="hljs-keyword">import</span> Path
<span class="hljs-keyword">from</span> tempfile <span class="hljs-keyword">import</span> TemporaryDirectory

payload = <span class="hljs-string">b"id,cents\\nA,300\\nB,500\\n"</span>
manifest = (<span class="hljs-string">"night-7"</span>, sha256(payload).<span class="hljs-title function_ invoke__">hexdigest</span>(), <span class="hljs-number">2</span>)
db = sqlite3.<span class="hljs-title function_ invoke__">connect</span>(<span class="hljs-string">":memory:"</span>)
db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"CREATE TABLE receipt(batch TEXT PRIMARY KEY, digest TEXT)"</span>)
db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"CREATE TABLE invoice(id TEXT PRIMARY KEY, cents INTEGER)"</span>)

<span class="hljs-keyword">def</span> <span class="hljs-title function_">load</span>(<span class="hljs-params">path, manifest</span>):
    batch, digest, expected = manifest
    raw = path.<span class="hljs-title function_ invoke__">read_bytes</span>()
    <span class="hljs-keyword">if</span> sha256(raw).<span class="hljs-title function_ invoke__">hexdigest</span>() != digest:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"incomplete"</span>
    seen = db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT digest FROM receipt WHERE batch=?"</span>, (batch,)).<span class="hljs-title function_ invoke__">fetchone</span>()
    <span class="hljs-keyword">if</span> seen:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"repeat"</span> <span class="hljs-keyword">if</span> seen[<span class="hljs-number">0</span>] == digest <span class="hljs-keyword">else</span> <span class="hljs-string">"conflict"</span>
    rows = <span class="hljs-built_in">list</span>(csv.<span class="hljs-title function_ invoke__">DictReader</span>(io.<span class="hljs-title function_ invoke__">StringIO</span>(raw.<span class="hljs-title function_ invoke__">decode</span>(<span class="hljs-string">"utf-8"</span>))))
    <span class="hljs-keyword">if</span> <span class="hljs-built_in">len</span>(rows) != expected:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"count mismatch"</span>
    <span class="hljs-keyword">with</span> db:
        db.<span class="hljs-title function_ invoke__">executemany</span>(<span class="hljs-string">"INSERT INTO invoice VALUES (?,?)"</span>, [(r[<span class="hljs-string">"id"</span>], <span class="hljs-built_in">int</span>(r[<span class="hljs-string">"cents"</span>])) <span class="hljs-keyword">for</span> r <span class="hljs-keyword">in</span> rows])
        db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"INSERT INTO receipt VALUES (?,?)"</span>, (batch, digest))
    <span class="hljs-keyword">return</span> <span class="hljs-string">"loaded"</span>

<span class="hljs-keyword">with</span> TemporaryDirectory() <span class="hljs-keyword">as</span> tmp:
    path = Path(tmp) / <span class="hljs-string">"night.csv"</span>
    path.<span class="hljs-title function_ invoke__">write_bytes</span>(payload[:-<span class="hljs-number">3</span>])
    first = load(path, manifest)
    <span class="hljs-keyword">assert</span> first == <span class="hljs-string">"incomplete"</span> <span class="hljs-keyword">and</span> <span class="hljs-keyword">not</span> db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT * FROM invoice"</span>).<span class="hljs-title function_ invoke__">fetchall</span>()
    <span class="hljs-keyword">assert</span> <span class="hljs-keyword">not</span> db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT * FROM receipt"</span>).<span class="hljs-title function_ invoke__">fetchall</span>()
    path.<span class="hljs-title function_ invoke__">write_bytes</span>(payload)
    outcomes = [first, load(path, manifest), load(path, manifest)]
    <span class="hljs-keyword">assert</span> outcomes == [<span class="hljs-string">"incomplete"</span>, <span class="hljs-string">"loaded"</span>, <span class="hljs-string">"repeat"</span>]
    <span class="hljs-keyword">assert</span> db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT SUM(cents) FROM invoice"</span>).<span class="hljs-title function_ invoke__">fetchone</span>() == (<span class="hljs-number">800</span>,)
    <span class="hljs-built_in">print</span>(outcomes)
db.<span class="hljs-title function_ invoke__">close</span>()</code></pre><pre><code class="language-text">['incomplete', 'loaded', 'repeat']</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Why does the first load need to leave both tables empty? What would happen if the program recorded success after receiving only the first invoice?</p>
<details>
<summary>Check your answer</summary><p>A partial load cannot justify a receipt for the whole batch. If accepted prematurely, the receipt might cause the complete file to be skipped on replay, leaving a missing invoice.</p>
</details><h3 id="2-challenge-a-conflicting-replacement--7-minutes">2. Challenge a conflicting replacement \xB7 7 minutes</h3><ol>
<li>In the scratch script, after <code>print(outcomes)</code> but still inside the temporary-directory block, create <code>changed = payload.replace(b"500", b"600")</code> and call <code>path.write_bytes(changed)</code>.</li>
<li>Construct a replacement manifest with the original batch ID, <code>sha256(changed).hexdigest()</code> and a count of two. Predict how <code>load</code> handles the changed file with each manifest.</li>
<li>Print both results. Repeat the assertion on total invoice cents. Explain why correcting an accepted batch needs an explicit process.</li>
</ol>
<details>
<summary>Check your work</summary><p>Expect <code>conflict</code> with the new digest, <code>incomplete</code> with the old digest and 800 cents retained. Obtain an approved correction batch before adjusting billing. The digest comparison runs first. With the replacement manifest the file passes that check, then conflicts with the existing receipt. With the original manifest the changed bytes fail verification immediately.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take three minutes. Score one each for verifying before parsing, distinguishing repeat from replacement and explaining why the in-memory ledger must become persistent.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CTwo invoices passed locally. Billing should archive the approved manifest and hold mismatches for branch review.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/hashlib.rst" target="_blank" rel="noopener noreferrer">Python hashlib</a> shows how to compute a digest over bytes.</li>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst" target="_blank" rel="noopener noreferrer">Python SQLite guide</a> documents transactional writes on one connection.</li>
</ul>
`}]},{id:"INT-07",topic:"INT",title:"Long-running jobs and compensation",minutes:35,level:"Intermediate",goal:"Resume a job after an uncertain response and compensate a confirmed refusal without duplicating an earlier reservation.",needs:["INT-04"],questions:[{prompt:"Which action is a compensation in the modeled repair workflow?",choices:["Recording the original request time","Releasing the reserved part after a definite refusal","Repeating a booking lookup"],correct:1,explanation:"A compensation offsets a business effect that was already completed."},{prompt:"The appointment service saved a booking but the response was lost. Which recovery protects against duplicates?",choices:["Start a separate job using a new ID","Look up the booking under the original job ID","Release the part and mark the job refused"],correct:1,explanation:"A stable reference lets the worker discover an existing booking before making another request."},{prompt:"What risk remains if a worker crashes between a remote reservation and saving the held state?",choices:["A new worker may attempt the same reservation again","The remote service automatically reverts its completed work","A local set guarantees the real service cannot apply any duplicate"],correct:0,explanation:"Persistent state, a provider-supported key and reconciliation help close the gap between systems."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use Python 3.10+ and dictionaries to simulate two independent systems. You should understand retry safety and durable receipt.</p>
<p>A conference organizer reserves a room and then requests a projector. The equipment office can decline, confirm or fail to reply. A refusal may justify releasing the room. Silence warrants a lookup first because the projector might already be on its way.</p>
<p>A workflow needs a separate state for work that has started but whose outcome remains uncertain. Save enough information to ask the right follow-up question when another worker resumes the job.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A repair visit needs a reserved part and a technician appointment. The stock service accepts the reservation, but scheduling is unavailable. A new worker picks up the job. It must avoid reserving another part or telling the customer the visit is confirmed too early.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/INT-07-28.svg" title="Open full-size diagram"><img width="510" height="165" loading="lazy" alt="INT-07 diagram. Open full size in a new tab." src="diagrams/INT-07-28.svg" /></a><p>Each step updates a <strong>checkpoint</strong> describing what the workflow has confirmed. A <strong>compensation</strong> is a separate business action that offsets earlier work. Releasing stock makes sense after a definite rejection. A timeout leaves the schedule uncertain. Check the existing booking or retry with a provider-supported stable key.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Trace two visits, each with a stable job ID.</p>
<ol>
<li><strong>Job A.</strong> Reserve the part once. The first scheduling request times out, so A remains <code>held</code>. A retry confirms the appointment. Another confirmation leaves A <code>booked</code> without requesting another part.</li>
<li><strong>Job B.</strong> Reserve a different part. Scheduling explicitly refuses. Release that part and record <code>released</code>. Replaying the refusal has no further effect.</li>
</ol>
<p>The final stock and appointment records both contain only A. A dictionary stores each job\u2019s last confirmed state, and two sets represent stock reservations and appointments. They survive repeated calls within this process.</p>
<p>To try a variation, expand the example, save the Python block as <code>demo.py</code> in an empty scratch directory and run <code>python3 demo.py</code> there.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py INT-07</code>.</p>

<pre><code class="language-python">states, stock, appointments = {}, <span class="hljs-built_in">set</span>(), <span class="hljs-built_in">set</span>()
reserve_calls = []

<span class="hljs-keyword">def</span> <span class="hljs-title function_">run</span>(<span class="hljs-params">job, outcome</span>):
    state = states.<span class="hljs-title function_ invoke__">get</span>(job, <span class="hljs-string">"new"</span>)
    <span class="hljs-keyword">if</span> state == <span class="hljs-string">"new"</span>:
        reserve_calls.<span class="hljs-title function_ invoke__">append</span>(job)
        stock.<span class="hljs-title function_ invoke__">add</span>(job)
        states[job] = <span class="hljs-string">"held"</span>
    <span class="hljs-keyword">if</span> states[job] == <span class="hljs-string">"held"</span>:
        <span class="hljs-keyword">if</span> outcome == <span class="hljs-string">"timeout"</span>:
            <span class="hljs-keyword">return</span> <span class="hljs-string">"held"</span>
        <span class="hljs-keyword">if</span> outcome == <span class="hljs-string">"accepted"</span>:
            appointments.<span class="hljs-title function_ invoke__">add</span>(job)
            states[job] = <span class="hljs-string">"booked"</span>
        <span class="hljs-keyword">elif</span> outcome == <span class="hljs-string">"refused"</span>:
            stock.<span class="hljs-title function_ invoke__">discard</span>(job)
            states[job] = <span class="hljs-string">"released"</span>
        <span class="hljs-keyword">else</span>:
            <span class="hljs-keyword">raise</span> ValueError(<span class="hljs-string">"unknown response"</span>)
    <span class="hljs-keyword">return</span> states[job]

history = [run(<span class="hljs-string">"A"</span>, <span class="hljs-string">"timeout"</span>), run(<span class="hljs-string">"A"</span>, <span class="hljs-string">"accepted"</span>), run(<span class="hljs-string">"A"</span>, <span class="hljs-string">"accepted"</span>)]
<span class="hljs-keyword">assert</span> history == [<span class="hljs-string">"held"</span>, <span class="hljs-string">"booked"</span>, <span class="hljs-string">"booked"</span>]
<span class="hljs-keyword">assert</span> reserve_calls == [<span class="hljs-string">"A"</span>] <span class="hljs-keyword">and</span> stock == appointments == {<span class="hljs-string">"A"</span>}
rejected = [run(<span class="hljs-string">"B"</span>, <span class="hljs-string">"refused"</span>), run(<span class="hljs-string">"B"</span>, <span class="hljs-string">"refused"</span>)]
<span class="hljs-keyword">assert</span> rejected == [<span class="hljs-string">"released"</span>, <span class="hljs-string">"released"</span>] <span class="hljs-keyword">and</span> <span class="hljs-string">"B"</span> <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> stock
<span class="hljs-keyword">assert</span> <span class="hljs-string">"B"</span> <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> appointments
<span class="hljs-built_in">print</span>(history)
<span class="hljs-built_in">print</span>(states)</code></pre><pre><code class="language-text">['held', 'booked', 'booked']
{'A': 'booked', 'B': 'released'}</code></pre></details><p>Real workers need persistent checkpoints and recovery for a crash between a remote call and saving its result. This simulation assumes one worker per job.</p>
`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Job A times out once. Which fact does the worker know for sure, and which claim would be unsafe to make to the customer?</p>
<details>
<summary>Check your answer</summary><p>The part is held. The booking is unconfirmed. Claiming that an appointment definitely failed or succeeded would go beyond the available evidence.</p>
</details><h3 id="2-escalate-without-losing-the-reservation--8-minutes">2. Escalate without losing the reservation \xB7 8 minutes</h3><ol>
<li>Append two calls to <code>run("C", "timeout")</code> in <code>demo.py</code>. Save their returned states in a list. Print that list and <code>reserve_calls.count("C")</code>.</li>
<li>Assume that two consecutive timeouts require a person to check the appointment by job ID. Write a one-sentence escalation note stating what is known and what remains uncertain.</li>
<li>Simulate the lookup confirming the booking with <code>run("C", "accepted")</code>. Check the state, the membership of C in both sets and the reservation call count again.</li>
</ol>
<details>
<summary>Check your work</summary><p>Both attempts leave C held with one reservation call. After the second timeout, pause automatic work and request a lookup by job key. Releasing stock prematurely can leave a confirmed technician without a part. An escalation could read \u201CPart C is held. Scheduling, check whether job C already has an appointment before we submit anything again.\u201D After confirmation, C should be booked, present in both sets and still have only one reservation call.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take four minutes. Score one each for naming the uncertain state, preventing duplicate reservations and explaining what to do if the release itself fails.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CA is booked. B's part was released. The scheduling lead should reconcile timed-out jobs before confirming further visits.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/temporalio/samples-java/blob/main/core/src/main/java/io/temporal/samples/bookingsaga/TripBookingWorkflowImpl.java" target="_blank" rel="noopener noreferrer">Temporal booking example</a> shows registration of compensating actions around service calls.</li>
<li><a href="https://github.com/aws-powertools/powertools-lambda-python/blob/develop/docs/utilities/idempotency.md" target="_blank" rel="noopener noreferrer">AWS Lambda Powertools</a> documents saved results and validation for repeated request keys.</li>
</ul>
`}]},{id:"APP-01",topic:"APP",title:"Backend service and persistence",minutes:35,level:"Intermediate",goal:"Prove that a newly started service can retrieve a record it previously acknowledged.",needs:["INT-01","DAT-03"],questions:[{prompt:"Which result should the test client receive when it submits a blank title?",choices:["400 with a validation error","201 with an empty title","404 because no record was stored"],correct:0,explanation:"The request reached the correct route but failed validation."},{prompt:"When can this service safely tell the client that a new ticket was stored?",choices:["As soon as it allocates a number","Once JSON parsing succeeds","After the database commit succeeds"],correct:2,explanation:"An allocated number can still belong to a transaction that rolls back."},{prompt:"The lab passes, but replacing a host loses tickets. What should you check first?",choices:["Whether it uses the same HTTP client","Whether the new host mounts the same persistent volume","Whether the service process has the same process ID"],correct:1,explanation:"This test reopens one file. Host replacement also requires storage to remain accessible."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use Python 3.10+ and SQLite. You know HTTP responses and database commits. The test calls the service inside Python, so you won\u2019t need a running web server.</p>
<p>A backend receives requests and manages stored data. <strong>Persistence</strong> means the data survives the lifetime of the program that wrote it. A commit is the point at which the database accepts the change as a completed transaction.</p>
<p>Imagine a caf\xE9 order shown on a cashier\u2019s screen. The screen can go blank without losing the order if the kitchen can still retrieve it by number. To test that promise, open a fresh screen and look up the number without re-entering the order.</p>
`},{id:"scenario",title:"Scenario",html:`<p>Field technicians log repairs from a kiosk. Tickets disappear whenever the service restarts. A technician needs to create a ticket, keep its ID and read the same record after a restart.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/APP-01-29.svg" title="Open full-size diagram"><img width="468" height="186" loading="lazy" alt="APP-01 diagram. Open full size in a new tab." src="diagrams/APP-01-29.svg" /></a><p>A request handler can be replaced while the database survives. Use a file on persistent storage, commit before reporting success and return a stable ID. The Web Server Gateway Interface (WSGI) is a convention for passing web requests to Python applications. Here <code>call</code> plays the server. It passes a dictionary to <code>app</code> and collects the HTTP status and response bytes in memory. This tests the request logic without a network.</p>
`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>Send <code>POST /tickets</code> with an empty object <code>{}</code>. The kiosk gets <code>400 Bad Request</code> because there is no title. No ticket was created.</li>
<li>Send <code>{"title": "Door"}</code> to the same address. The service writes to <code>jobs.db</code> and returns <code>201 Created</code> with ticket ID 1.</li>
<li>Start a fresh service using that file. Ask for <code>GET /tickets/1</code>. Receiving <code>200 OK</code> with ID 1 and title \u201CDoor\u201D confirms the record survived the restart.</li>
</ol>
<p>For practice, save the Python block as <code>demo.py</code> in a fresh scratch directory and run <code>python3 demo.py</code> there. The test gateway sends complete, small JSON bodies. The temporary file survives both service instances and disappears when the script finishes.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py APP-01</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">import</span> io, json, sqlite3
<span class="hljs-keyword">from</span> contextlib <span class="hljs-keyword">import</span> closing
<span class="hljs-keyword">from</span> pathlib <span class="hljs-keyword">import</span> Path
<span class="hljs-keyword">from</span> tempfile <span class="hljs-keyword">import</span> TemporaryDirectory
<span class="hljs-keyword">from</span> wsgiref.util <span class="hljs-keyword">import</span> setup_testing_defaults

<span class="hljs-keyword">def</span> <span class="hljs-title function_">service</span>(<span class="hljs-params">path</span>):
    <span class="hljs-keyword">def</span> <span class="hljs-title function_">app</span>(<span class="hljs-params">env, start</span>):
        route = env[<span class="hljs-string">"PATH_INFO"</span>].<span class="hljs-title function_ invoke__">split</span>(<span class="hljs-string">"/"</span>)
        method = env[<span class="hljs-string">"REQUEST_METHOD"</span>]
        status, data = <span class="hljs-string">"404 Not Found"</span>, {<span class="hljs-string">"error"</span>: <span class="hljs-string">"missing"</span>}
        <span class="hljs-keyword">with</span> closing(sqlite3.<span class="hljs-title function_ invoke__">connect</span>(path)) <span class="hljs-keyword">as</span> db:
            db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"CREATE TABLE IF NOT EXISTS tickets(id INTEGER PRIMARY KEY, title TEXT)"</span>)
            <span class="hljs-keyword">if</span> method == <span class="hljs-string">"POST"</span> <span class="hljs-keyword">and</span> route == [<span class="hljs-string">""</span>, <span class="hljs-string">"tickets"</span>]:
                <span class="hljs-keyword">try</span>:
                    body = json.<span class="hljs-title function_ invoke__">loads</span>(env[<span class="hljs-string">"wsgi.input"</span>].<span class="hljs-title function_ invoke__">read</span>(<span class="hljs-built_in">int</span>(env[<span class="hljs-string">"CONTENT_LENGTH"</span>])))
                    title = body.<span class="hljs-title function_ invoke__">get</span>(<span class="hljs-string">"title"</span>) <span class="hljs-keyword">if</span> <span class="hljs-built_in">isinstance</span>(body, <span class="hljs-built_in">dict</span>) <span class="hljs-keyword">else</span> <span class="hljs-literal">None</span>
                <span class="hljs-keyword">except</span> ValueError:
                    title = <span class="hljs-literal">None</span>
                <span class="hljs-keyword">if</span> <span class="hljs-built_in">isinstance</span>(title, <span class="hljs-built_in">str</span>) <span class="hljs-keyword">and</span> title.<span class="hljs-title function_ invoke__">strip</span>():
                    <span class="hljs-keyword">with</span> db:
                        row = db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"INSERT INTO tickets(title) VALUES (?)"</span>, (title.<span class="hljs-title function_ invoke__">strip</span>(),))
                    status, data = <span class="hljs-string">"201 Created"</span>, {<span class="hljs-string">"id"</span>: row.<span class="hljs-property">lastrowid</span>}
                <span class="hljs-keyword">else</span>:
                    status, data = <span class="hljs-string">"400 Bad Request"</span>, {<span class="hljs-string">"error"</span>: <span class="hljs-string">"title"</span>}
            <span class="hljs-keyword">elif</span> method == <span class="hljs-string">"GET"</span> <span class="hljs-keyword">and</span> route[:<span class="hljs-number">2</span>] == [<span class="hljs-string">""</span>, <span class="hljs-string">"tickets"</span>] <span class="hljs-keyword">and</span> <span class="hljs-built_in">len</span>(route) == <span class="hljs-number">3</span>:
                row = db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT id,title FROM tickets WHERE id=?"</span>, (route[<span class="hljs-number">2</span>],)).<span class="hljs-title function_ invoke__">fetchone</span>()
                <span class="hljs-keyword">if</span> row:
                    status, data = <span class="hljs-string">"200 OK"</span>, {<span class="hljs-string">"id"</span>: row[<span class="hljs-number">0</span>], <span class="hljs-string">"title"</span>: row[<span class="hljs-number">1</span>]}
        start(status, [(<span class="hljs-string">"Content-Type"</span>, <span class="hljs-string">"application/json"</span>)])
        <span class="hljs-keyword">return</span> [json.<span class="hljs-title function_ invoke__">dumps</span>(data).<span class="hljs-title function_ invoke__">encode</span>()]
    <span class="hljs-keyword">return</span> app

<span class="hljs-keyword">def</span> <span class="hljs-title function_">call</span>(<span class="hljs-params">app, method, path, data=<span class="hljs-literal">None</span></span>):
    raw = json.<span class="hljs-title function_ invoke__">dumps</span>(data).<span class="hljs-title function_ invoke__">encode</span>()
    env = {<span class="hljs-string">"PATH_INFO"</span>: path, <span class="hljs-string">"REQUEST_METHOD"</span>: method, <span class="hljs-string">"wsgi.input"</span>: io.<span class="hljs-title function_ invoke__">BytesIO</span>(raw),
           <span class="hljs-string">"CONTENT_LENGTH"</span>: <span class="hljs-built_in">str</span>(<span class="hljs-built_in">len</span>(raw)), <span class="hljs-string">"CONTENT_TYPE"</span>: <span class="hljs-string">"application/json"</span>}
    setup_testing_defaults(env)
    statuses = []
    result = app(env, <span class="hljs-keyword">lambda</span> status, headers: statuses.<span class="hljs-title function_ invoke__">append</span>(status))
    <span class="hljs-keyword">return</span> statuses[<span class="hljs-number">0</span>], json.<span class="hljs-title function_ invoke__">loads</span>(<span class="hljs-string">b""</span>.<span class="hljs-title function_ invoke__">join</span>(result))

<span class="hljs-keyword">with</span> TemporaryDirectory() <span class="hljs-keyword">as</span> tmp:
    path = Path(tmp) / <span class="hljs-string">"jobs.db"</span>
    app = service(path)
    <span class="hljs-keyword">assert</span> call(app, <span class="hljs-string">"POST"</span>, <span class="hljs-string">"/tickets"</span>, {})[<span class="hljs-number">0</span>] == <span class="hljs-string">"400 Bad Request"</span>
    created = call(app, <span class="hljs-string">"POST"</span>, <span class="hljs-string">"/tickets"</span>, {<span class="hljs-string">"title"</span>: <span class="hljs-string">"Door"</span>})
    <span class="hljs-keyword">assert</span> created == (<span class="hljs-string">"201 Created"</span>, {<span class="hljs-string">"id"</span>: <span class="hljs-number">1</span>})
    app = service(path)
    found = call(app, <span class="hljs-string">"GET"</span>, <span class="hljs-string">"/tickets/1"</span>)
    <span class="hljs-keyword">assert</span> found == (<span class="hljs-string">"200 OK"</span>, {<span class="hljs-string">"id"</span>: <span class="hljs-number">1</span>, <span class="hljs-string">"title"</span>: <span class="hljs-string">"Door"</span>})
    <span class="hljs-keyword">assert</span> call(app, <span class="hljs-string">"GET"</span>, <span class="hljs-string">"/tickets/2"</span>)[<span class="hljs-number">0</span>] == <span class="hljs-string">"404 Not Found"</span>
    <span class="hljs-built_in">print</span>(found)</code></pre><pre><code class="language-text">('200 OK', {'id': 1, 'title': 'Door'})</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>A POST request returns 201. What evidence would make you confident the record survives a restart?</p>
<details>
<summary>Check your reasoning</summary><p>Keep the returned ID. Start a fresh service against the same persistent storage and read the record by ID. Compare the saved contents with the original request.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Test a mistaken storage setting in five minutes.</p>
<ol>
<li>In your copy of <code>demo.py</code>, leave the first <code>app = service(path)</code> alone. Change only the second one to <code>app = service(Path(tmp) / "empty.db")</code>.</li>
<li>Predict the status and response body for ticket 1. Run the file and inspect the failing check. Temporarily print <code>found</code> above its assertion if needed.</li>
<li>Update the expected <code>found</code> tuple and rerun. Then restore the original path and assertion together. Explain why the two results differ.</li>
</ol>
<details>
<summary>Check your work</summary><p>Expect 404. Verify the configured storage location before declaring data loss. Reopening the original file restores the ticket.</p>
<p>With the empty file, <code>found</code> is <code>("404 Not Found", {"error": "missing"})</code>. The temporary directory lasts only for one run. Test both service instances inside that run.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take three minutes. Score one each for identifying the commit boundary, testing a fresh instance and naming a missing production control such as authenticated account scoping.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CThe same file preserved ticket 1. Platform operations should test volume retention during an actual host replacement.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/python/peps/blob/main/peps/pep-3333.rst" target="_blank" rel="noopener noreferrer">PEP 3333</a> defines the WSGI application interface.</li>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/wsgiref.rst" target="_blank" rel="noopener noreferrer">Python wsgiref</a> documents default values for test requests.</li>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst" target="_blank" rel="noopener noreferrer">Python SQLite</a> covers file-backed connections and transaction handling.</li>
</ul>
`}]},{id:"APP-02",topic:"APP",title:"Frontend state and accessible interaction",minutes:30,level:"Beginner",goal:"Test whether a keyboard user can recover from an error, complete an assignment and receive confirmation.",needs:["APP-01"],questions:[{prompt:"What does the keyboard focus indicator identify?",choices:["The control that will receive the next keypress","The last request that completed","The message a screen reader most recently announced"],correct:0,explanation:"A visual focus indicator lets keyboard users predict which action they will activate."},{prompt:"The expected text appears, but a screen reader stays silent. What should you inspect first?",choices:["Whether a longer loading delay changes the HTTP status","Whether the button label uses title case","Whether the status region existed before the text update"],correct:2,explanation:"Assistive software needs to observe updates to a region it can already recognize."},{prompt:"Which claim does the successful Python run support?",choices:["The simulated transitions match the checked cases","The assignment survives a service restart","The browser preserves focus after every transition"],correct:0,explanation:"The Python checks exercise a state table. Browser behavior and persistence require separate tests."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Use Python 3.10+ and a browser. This exercise simulates the service locally. No internet or browser packages are required.</p>
<p>An interface communicates through text, available controls and keyboard focus. Focus identifies which control will receive the next keystroke. A live region is a part of the page whose changes assistive software can announce without moving focus.</p>
<p>Consider a search for a library book. \u201CNo copies available\u201D can make a reader choose another title. \u201CCatalog unavailable\u201D gives them a reason to retry. An empty list alone leaves them guessing.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A dispatcher uses only a keyboard. A failed request currently leaves a blank screen that looks identical to an empty queue. Help the dispatcher recover, assign ticket 42 and hear confirmation through assistive technology.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/APP-02-30.svg" title="Open full-size diagram"><img width="782" height="89" loading="lazy" alt="APP-02 diagram. Open full size in a new tab." src="diagrams/APP-02-30.svg" /></a><p>A <strong>state</strong> describes what the user sees and which action is allowed next. Keep the status region present from page load so updates can be announced. A native button supports Enter and Space. The same button stays in focus when its label changes from Retry to Assign. In the final state the button is hidden. A production queue with more work should provide a sensible next focus target.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>The dispatcher sees \u201CLoading queue\u201D and then \u201CQueue unavailable\u201D. At this point the dispatcher has no way to tell whether anyone needs help.</p>
<table>
<thead>
<tr>
<th>Keyboard action</th>
<th>What changes on screen</th>
</tr>
</thead>
<tbody><tr>
<td>Tab to Retry, then press Enter</td>
<td>\u201CTicket 42 needs an owner\u201D appears. The focused button now says \u201CAssign to me\u201D.</td>
</tr>
<tr>
<td>Press Space on that button</td>
<td>\u201CTicket 42 assigned to you. Queue empty.\u201D appears and the button disappears.</td>
</tr>
</tbody></table>
<p>The final message confirms both who took the ticket and how much work remains. To try it, save the Python block as <code>demo.py</code> in a fresh scratch directory and run <code>python3 demo.py</code> there. It creates a local page called <code>queue.html</code>.</p>
<details>
<summary>View the Python example and expected output</summary><p>For a quick self-test only, <code>python3 tools/example.py APP-02</code> runs in a temporary folder and discards the generated page. Save and run the block as described above to keep <code>queue.html</code> for practice.</p>

<pre><code class="language-python"><span class="hljs-keyword">import</span> json
<span class="hljs-keyword">from</span> pathlib <span class="hljs-keyword">import</span> Path

states = {
    <span class="hljs-string">"loading"</span>: [<span class="hljs-string">"Loading queue"</span>, <span class="hljs-string">""</span>, <span class="hljs-literal">None</span>],
    <span class="hljs-string">"error"</span>: [<span class="hljs-string">"Queue unavailable"</span>, <span class="hljs-string">"Retry"</span>, <span class="hljs-string">"ready"</span>],
    <span class="hljs-string">"ready"</span>: [<span class="hljs-string">"Ticket 42 needs an owner"</span>, <span class="hljs-string">"Assign to me"</span>, <span class="hljs-string">"empty"</span>],
    <span class="hljs-string">"empty"</span>: [<span class="hljs-string">"Ticket 42 assigned to you. Queue empty."</span>, <span class="hljs-string">""</span>, <span class="hljs-literal">None</span>],
}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">advance</span>(<span class="hljs-params">state</span>):
    <span class="hljs-keyword">return</span> states[state][<span class="hljs-number">2</span>] <span class="hljs-keyword">or</span> state

<span class="hljs-keyword">assert</span> advance(<span class="hljs-string">"loading"</span>) == <span class="hljs-string">"loading"</span>
<span class="hljs-keyword">assert</span> advance(<span class="hljs-string">"error"</span>) == <span class="hljs-string">"ready"</span>
<span class="hljs-keyword">assert</span> advance(<span class="hljs-string">"ready"</span>) == <span class="hljs-string">"empty"</span> <span class="hljs-keyword">and</span> advance(<span class="hljs-string">"empty"</span>) == <span class="hljs-string">"empty"</span>
page = <span class="hljs-string">"""&lt;!doctype html&gt;&lt;html lang="en"&gt;&lt;meta charset="utf-8"&gt;
&lt;title&gt;Dispatch&lt;/title&gt;&lt;h1&gt;Review queue&lt;/h1&gt;
&lt;p id="message" role="status" aria-atomic="true"&gt;Loading queue&lt;/p&gt;
&lt;button type="button" hidden&gt;&lt;/button&gt;
&lt;script&gt;
const states = DATA;
const action = document.querySelector("button");
function show(state) {
  const [message, label, next] = states[state];
  document.querySelector("#message").textContent = message;
  action.hidden = !label;
  action.textContent = label;
  action.onclick = () =&gt; { if (next) show(next); };
}
setTimeout(() =&gt; show("error"), 800);
&lt;/script&gt;&lt;/html&gt;"""</span>.<span class="hljs-title function_ invoke__">replace</span>(<span class="hljs-string">"DATA"</span>, json.<span class="hljs-title function_ invoke__">dumps</span>(states))
<span class="hljs-keyword">with</span> Path(<span class="hljs-string">"queue.html"</span>).<span class="hljs-title function_ invoke__">open</span>(<span class="hljs-string">"x"</span>, encoding=<span class="hljs-string">"utf-8"</span>) <span class="hljs-keyword">as</span> out:
    out.<span class="hljs-title function_ invoke__">write</span>(page)
<span class="hljs-built_in">print</span>(<span class="hljs-string">"Open queue.html"</span>)</code></pre><pre><code class="language-text">Open queue.html</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>What action should the screen offer if loading fails before it knows how many tickets exist?</p>
<details>
<summary>Check your reasoning</summary><p>Offer Retry and explain that loading failed. Reserve \u201CQueue empty\u201D for a successful response with no remaining work.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Test the page without a mouse. Allow eight minutes.</p>
<ol>
<li>Open <code>queue.html</code> directly in a browser. If the file already exists when you run the script, use a fresh scratch directory. The script protects previous files.</li>
<li>If your managed browser requires HTTP, serve only the scratch directory containing this exercise with <code>python3 -m http.server 8096 --bind 127.0.0.1</code>. Visit <code>http://127.0.0.1:8096/queue.html</code> and stop the server with Ctrl+C afterward.</li>
<li>Wait for the error. Press Tab until Retry has focus. Press Enter and note where focus lands. Press Space once.</li>
<li>Record the visible message. With a screen reader enabled, listen for the final announcement. Without one, mark the audio check untested. Reload the page to repeat.</li>
</ol>
<details>
<summary>Check your work</summary><p>The same button becomes \u201CAssign to me.\u201D Space completes one assignment and removes the action. Expect \u201CTicket 42 assigned to you. Queue empty.\u201D If silent, check the live region existed before the text changed. Python only checks the state transitions.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take three minutes. Score one each for separating empty from failed, demonstrating keyboard activation and testing announcements with an actual screen reader.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CRetry and assignment are simulated. The accessibility lead should verify announcements and the service owner should connect real persistence before rollout.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/w3c/aria-practices/blob/main/content/patterns/button/button-pattern.html" target="_blank" rel="noopener noreferrer">W3C button pattern</a> describes activation keys and focus expectations.</li>
<li><a href="https://github.com/w3c/wcag/blob/main/techniques/aria/ARIA22.html" target="_blank" rel="noopener noreferrer">W3C ARIA22</a> explains announcing updates through an existing status region.</li>
</ul>
`}]},{id:"APP-03",topic:"APP",title:"Concurrent edits and optimistic UI",minutes:35,level:"Intermediate",goal:"Reject an edit based on an old version and let the operator recover their work.",needs:["APP-02"],questions:[{prompt:"What must a tab send with its proposed edit?",choices:["The number of times Save was pressed","The version it originally read","The newest version it can fetch without showing the user"],correct:1,explanation:"The server needs to know which confirmed state the operator used when drafting the edit."},{prompt:"Why put the version check inside the SQL update?",choices:["It removes the need to read the updated record","It avoids checking permissions","It prevents another writer slipping in between the check and the change"],correct:2,explanation:"One conditional write succeeds only if the stored version still matches."},{prompt:"Another edit arrives while Sam reviews the conflict. What should a resubmission do?",choices:["Apply the same check against the version Sam reviewed","Use an unconditional write because Sam already confirmed","Overwrite the latest record after one warning"],correct:0,explanation:"Reviewing one revision cannot confirm a later change the operator never saw."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ with SQLite</p>
<p>When two people read the same record, the second person to save may be unaware of the first edit. A version check lets the service spot this conflict before it writes.</p>
<p>Two planners open a rota at revision 6. One changes Tuesday and saves revision 7. The second edits Friday. Saving the entire old rota would undo Tuesday. Reapplying the Friday change after reviewing revision 7 can preserve both decisions.</p>
`},{id:"scenario",title:"Scenario",html:`<p>Mei and Sam both open ticket 42. Mei assigns it to Shipping. Sam, looking at an older copy, selects Refunds. Silent overwrites make ownership unpredictable. Protect the confirmed owner and preserve Sam\u2019s draft for review.</p>
<h3 id="separate-draft-from-confirmation">Separate draft from confirmation</h3><p>An <strong>optimistic interface</strong> immediately shows a proposed edit while the server decides. Give it a visible \u201CSaving\u201D status. Each tab keeps the version it actually read. With HTTP, a strong <code>ETag</code> is a server-issued label for a particular representation. The client sends that label back in <code>If-Match</code>. A mismatch produces HTTP 412, meaning the required condition failed.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/APP-03-31.svg" title="Open full-size diagram"><img width="420" height="360" loading="lazy" alt="APP-03 diagram. Open full size in a new tab." src="diagrams/APP-03-31.svg" /></a><p>The second tab learns of the conflict because the server checks and changes the version in one operation. Checking first and writing later leaves room for another write in between.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Both tabs show <strong>Intake</strong> as the owner of ticket 42 at version 1. The service has already checked both operators\u2019 access.</p>
<table>
<thead>
<tr>
<th>Save attempt</th>
<th>Version the tab sends</th>
<th>What the database does</th>
</tr>
</thead>
<tbody><tr>
<td>Mei chooses Shipping</td>
<td>1</td>
<td>Finds version 1, saves Shipping and advances to version 2. The service returns 200.</td>
</tr>
<tr>
<td>Sam chooses Refunds</td>
<td>1</td>
<td>Finds no row for ticket 42 at version 1. Nothing changes and the service returns 412.</td>
</tr>
</tbody></table>
<p>A single SQL statement checks the version and changes the row together. Sam\u2019s tab can now show <strong>Shipping</strong> as the current owner and <strong>Refunds</strong> as the unsaved draft.</p>
<p>Save this offline simulation as <code>tabs.py</code> and run <code>python3 tabs.py</code>.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py APP-03</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">import</span> sqlite3

db = sqlite3.<span class="hljs-title function_ invoke__">connect</span>(<span class="hljs-string">":memory:"</span>)
db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"CREATE TABLE tickets(id INTEGER PRIMARY KEY, team TEXT, version INTEGER)"</span>)
db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"INSERT INTO tickets VALUES(42, 'Intake', 1)"</span>)

<span class="hljs-keyword">def</span> <span class="hljs-title function_">read</span>():
    <span class="hljs-keyword">return</span> db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT team, version FROM tickets WHERE id=42"</span>).<span class="hljs-title function_ invoke__">fetchone</span>()

<span class="hljs-keyword">def</span> <span class="hljs-title function_">save</span>(<span class="hljs-params">team, version</span>):
    <span class="hljs-keyword">with</span> db:
        result = db.<span class="hljs-title function_ invoke__">execute</span>(
            <span class="hljs-string">"UPDATE tickets SET team=?, version=version+1 WHERE id=42 AND version=?"</span>,
            (team, version))
        <span class="hljs-keyword">return</span> <span class="hljs-number">200</span> <span class="hljs-keyword">if</span> result.<span class="hljs-property">rowcount</span> <span class="hljs-keyword">else</span> <span class="hljs-number">412</span>

mei, sam = read(), read()
draft = <span class="hljs-string">"Refunds"</span>
<span class="hljs-keyword">assert</span> save(<span class="hljs-string">"Shipping"</span>, mei[<span class="hljs-number">1</span>]) == <span class="hljs-number">200</span>
status = save(draft, sam[<span class="hljs-number">1</span>])
<span class="hljs-keyword">assert</span> status == <span class="hljs-number">412</span> <span class="hljs-keyword">and</span> read() == (<span class="hljs-string">"Shipping"</span>, <span class="hljs-number">2</span>)
<span class="hljs-built_in">print</span>(status, <span class="hljs-string">"current:"</span>, read()[<span class="hljs-number">0</span>], <span class="hljs-string">"draft:"</span>, draft)
db.<span class="hljs-title function_ invoke__">close</span>()</code></pre><pre><code class="language-text">412 current: Shipping draft: Refunds</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>If the service reports 412 for Sam, which team owns the ticket and what should remain on Sam\u2019s screen?</p>
<details>
<summary>Check your reasoning</summary><p>Shipping is confirmed. Show Refunds as an unsaved draft beside the newer assignment so Sam can compare them.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Reverse the race in ten minutes.</p>
<ol>
<li>In <code>tabs.py</code>, keep both initial reads. Save Refunds using Sam\u2019s original version first. Check the returned status.</li>
<li>Store Mei\u2019s Shipping proposal in <code>draft</code>. Attempt to save it with her original version. Predict the returned status and the result of <code>read()</code>.</li>
<li>Update the assertions and run the file. Sketch Mei\u2019s conflict screen with separate actions for accepting or revising the current assignment.</li>
</ol>
<details>
<summary>Expected state</summary><p>Sam saves Refunds at version 2. Mei sees 412, confirmed Refunds and draft Shipping. Offer \u201CDiscard draft\u201D or \u201CReview changes.\u201D Require explicit confirmation before resubmitting against version 2. If both writes succeed, inspect the version predicate and increment.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes, defend retaining a stale draft. Score one point each for the atomic check, distinct pending state, explicit review and a test with reversed arrival order.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Ask support to verify both tab orders and confirm that a rejected edit never displays \u201CSaved.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/mdn/content/blob/main/files/en-us/web/http/reference/headers/etag/index.md" target="_blank" rel="noopener noreferrer">MDN on ETag</a> explains resource version identifiers.</li>
<li><a href="https://github.com/mdn/content/blob/main/files/en-us/web/http/reference/headers/if-match/index.md" target="_blank" rel="noopener noreferrer">MDN on If-Match</a> describes strong comparisons and failed preconditions.</li>
</ul>
`}]},{id:"APP-04",topic:"APP",title:"Streaming and cancellation",minutes:30,level:"Intermediate",goal:"Prevent late text and completion events from a cancelled request from changing the next answer.",needs:["APP-02","ENG-07"],questions:[{prompt:"Why check the run number after requesting cancellation?",choices:["Cancellation always deletes previous output","The browser may already have queued a callback","The second response must reuse the first request"],correct:1,explanation:"Stopping the transport cannot guarantee every pending handler has disappeared."},{prompt:"Which events need the run check?",choices:["Only the last text chunk","Only chunks containing customer information","Text, errors and completion events"],correct:2,explanation:"Any event that changes visible state can accidentally affect the next run."},{prompt:"What evidence shows whether cancelling the browser request saves server costs?",choices:["The next answer displayed correctly","The server recorded the job stopping and its actual usage","The spinner stopped immediately"],correct:1,explanation:"Local display behavior cannot measure remote work or its billing."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+</p>
<p>Streaming lets a user see the first pieces of a response while the rest is still being produced. A callback is code that runs when a piece, error or completion signal arrives.</p>
<p>Suppose you switch live captions from a French channel to a Spanish one. A French caption already queued for display can still arrive. Labeling each caption with its channel lets the viewer ignore the old caption even if switching takes time.</p>
`},{id:"scenario",title:"Scenario",html:`<p>An agent starts streaming a summary of a delayed shipment, stops it, then asks for a refund summary. A late chunk from the shipment request appears inside the new answer. The operator could send a customer the wrong information.</p>
<h3 id="own-the-display">Own the display</h3><p>A stream delivers pieces over time. A cancellation request asks the producer or transport to stop. A callback already waiting to run may still touch the interface. Assign each run a fresh number. Let only the active run change visible text, errors or completion status.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/APP-04-32.svg" title="Open full-size diagram"><img width="520" height="443" loading="lazy" alt="APP-04 diagram. Open full size in a new tab." src="diagrams/APP-04-32.svg" /></a><p>Retire the number as soon as Stop is clicked. In a browser, pass an <code>AbortController</code> object\u2019s signal to the fetch request. Calling <code>abort()</code> on the controller asks the browser to stop the transfer. Allocate a fresh controller on retry. A cancelled fetch alone cannot confirm that a remote job stopped billing.</p>
`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>Run 1 displays \u201CDelivery\u201D. The operator clicks Stop. The next piece, \u201Cdelayed\u201D, arrives after the stop and the screen ignores it.</li>
<li>Run 2 clears the partial answer and displays \u201CRefund\u201D. A late piece from run 1 says \u201Ccancelled\u201D. Its number differs from the active number, so the display still says \u201CRefund\u201D.</li>
<li>Run 2 sends \u201Cpending\u201D. The operator now sees <strong>Refund pending</strong>. Without the number check, the word \u201Ccancelled\u201D would have appeared inside the refund message.</li>
</ol>
<p>Save as <code>stream.py</code> and run <code>python3 stream.py</code>. The simulation delivers already decoded text in this exact order so you can reproduce the timing problem offline.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py APP-04</code>.</p>

<pre><code class="language-python">active = <span class="hljs-number">1</span>
answer = <span class="hljs-string">""</span>

<span class="hljs-keyword">def</span> <span class="hljs-title function_">deliver</span>(<span class="hljs-params">run, chunk</span>):
    <span class="hljs-keyword">global</span> answer
    <span class="hljs-keyword">if</span> run != active:
        <span class="hljs-keyword">return</span> <span class="hljs-literal">False</span>
    answer += chunk
    <span class="hljs-keyword">return</span> <span class="hljs-literal">True</span>

<span class="hljs-keyword">assert</span> deliver(<span class="hljs-number">1</span>, <span class="hljs-string">"Delivery "</span>)
active = <span class="hljs-literal">None</span>
<span class="hljs-keyword">assert</span> <span class="hljs-keyword">not</span> deliver(<span class="hljs-number">1</span>, <span class="hljs-string">"delayed"</span>)
active, answer = <span class="hljs-number">2</span>, <span class="hljs-string">""</span>
<span class="hljs-keyword">assert</span> deliver(<span class="hljs-number">2</span>, <span class="hljs-string">"Refund "</span>)
<span class="hljs-keyword">assert</span> <span class="hljs-keyword">not</span> deliver(<span class="hljs-number">1</span>, <span class="hljs-string">"cancelled"</span>)
<span class="hljs-keyword">assert</span> deliver(<span class="hljs-number">2</span>, <span class="hljs-string">"pending"</span>)
<span class="hljs-keyword">assert</span> answer == <span class="hljs-string">"Refund pending"</span>
<span class="hljs-built_in">print</span>(answer)</code></pre><pre><code class="language-text">Refund pending</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>The first request reports an error after the second has started. Should the new answer turn red?</p>
<details>
<summary>Check your reasoning</summary><p>No. The error belongs to a retired run. Check the run number before displaying errors as well as before appending text.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Extend <code>stream.py</code> to handle completion. Allow ten minutes.</p>
<ol>
<li>After the existing example, set <code>status</code> to <code>"streaming"</code>. Write <code>finish(run)</code> to update the global <code>status</code> and <code>active</code> variables only for the current run.</li>
<li>Call <code>finish(1)</code> while run 2 is active. Record the status and the displayed text.</li>
<li>Call <code>finish(2)</code> and try <code>deliver(2, " late")</code>. Add assertions for the status after each completion and the final text. Rerun the file.</li>
</ol>
<details>
<summary>Check the race</summary><p>Keep <code>status</code> at <code>streaming</code> when the old completion arrives. Only matching completion may set <code>done</code> and retire the active number. Assert a later chunk for run 2 is ignored. If the spinner disappears early, check whether an unconditional cleanup handler changes state for every request.</p>
<p>One final check is <code>assert (active, status, answer) == (None, "done", "Refund pending")</code>. Inside <code>finish</code>, declare <code>global active, status</code> before assigning either variable.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes, explain why Stop and retry need separate checks. Give one point each for transport cancellation, stale callback protection, cleanup behavior and an explicit server-side limit.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Ask agents to discard incomplete text. Have engineering inspect server job duration after cancellation before promising lower costs.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/mdn/content/blob/main/files/en-us/web/api/streams_api/using_readable_streams/index.md" target="_blank" rel="noopener noreferrer">MDN readable streams</a> demonstrates incremental consumption and cancellation.</li>
<li><a href="https://github.com/mdn/content/blob/main/files/en-us/web/api/abortcontroller/abort/index.md" target="_blank" rel="noopener noreferrer">MDN AbortController</a> explains what aborting a fetch can interrupt.</li>
</ul>
`}]},{id:"SYS-01",topic:"SYS",title:"Requirements and capacity estimates",minutes:20,level:"Beginner",goal:"Estimate peak request rate and storage from a workload, then identify which promises need a load test.",needs:["DSC-01"],questions:[{prompt:"A source sends 3,600 events evenly over an hour. What average rate belongs in the estimate?",choices:["60 events per second","3,600 events per second","1 event per second"],correct:2,explanation:"An hour contains 3,600 seconds."},{prompt:"What do you need to convert peak event rate into peak request rate?",choices:["How events are batched during the peak","How many replicas store each event","How long backups are kept"],correct:0,explanation:"One request may carry several events, and the batch size may change during a rush."},{prompt:"Which check best supports a response-time promise at opening time?",choices:["Check the average rate on a quiet day","Divide daily storage by network speed","Replay realistic bursts and measure slow responses and errors"],correct:2,explanation:"A timed replay tests behavior when requests compete for service."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Calculator or Python 3.10+</p>
<p>Processing capacity depends on how quickly work arrives. Storage depends on how much data accumulates and how long it stays. Always put units beside your estimates.</p>
<p>A school collects 600 forms in ten minutes. That averages one form per second. If 120 arrive in the last ten seconds, that burst averages twelve per second. The school still stores 600 forms. To check speed during the rush, measure even the slower responses, often called tail latency.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A retailer plans to send 86,400 inventory events every day. Its manager wants a storage quote and a guarantee that the service will survive opening time. Before naming a machine, ask for the size of an event, the busiest interval, the retention period and whether several events travel in one request.</p>
<h3 id="size-two-different-things">Size two different things</h3><p>Assume one event per request, a peak twenty times the daily average and a fixed payload (the data carried by each event) of 2 KB. Use decimal units here, so 1 KB is 1,000 bytes. The fictional contract keeps events for 30 days.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/SYS-01-33.svg" title="Open full-size diagram"><img width="517" height="251" loading="lazy" alt="SYS-01 diagram. Open full size in a new tab." src="diagrams/SYS-01-33.svg" /></a><p>The upper calculation estimates the rate the service must handle. The lower one counts bytes kept over time. A brief rush changes peak demand without necessarily changing the day\u2019s total.</p>
`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>Multiply 24 by 60 by 60. That gives 86,400 seconds per day.</li>
<li>Divide the daily count by that number. At one request per second on average, the peak is twenty.</li>
<li>Multiply 86,400 by 2,000 by 30. Expect 5,184,000,000 bytes before indexes, replicas and backups.</li>
</ol>
<p>Check by hand or save as <code>size.py</code> and run <code>python3 size.py</code>.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py SYS-01</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">estimate</span>(<span class="hljs-params">daily, days</span>):
    peak = daily / <span class="hljs-number">86400</span> * <span class="hljs-number">20</span>
    <span class="hljs-keyword">return</span> peak, daily * <span class="hljs-number">2000</span> * days

<span class="hljs-keyword">assert</span> estimate(<span class="hljs-number">86400</span>, <span class="hljs-number">30</span>) == (<span class="hljs-number">20</span>, <span class="hljs-number">5184000000</span>)
<span class="hljs-keyword">assert</span> estimate(<span class="hljs-number">0</span>, <span class="hljs-number">30</span>) == (<span class="hljs-number">0</span>, <span class="hljs-number">0</span>)
<span class="hljs-keyword">assert</span> estimate(<span class="hljs-number">86400</span>, <span class="hljs-number">0</span>) == (<span class="hljs-number">20</span>, <span class="hljs-number">0</span>)
rate, size = estimate(<span class="hljs-number">86400</span>, <span class="hljs-number">30</span>)
<span class="hljs-built_in">print</span>(<span class="hljs-string">f"<span class="hljs-subst">{rate:g}</span> requests/s, <span class="hljs-subst">{size / <span class="hljs-number">1e9</span>:<span class="hljs-number">.3</span>f}</span> GB"</span>)</code></pre><pre><code class="language-text">20 requests/s, 5.184 GB</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>If retention doubles from 30 to 60 days, does the service need twice as many requests per second?</p>
<details>
<summary>Check your reasoning</summary><p>The arrival pattern stays fixed. Retained bytes double once the full 60 days have accumulated. Longer retention could affect later read performance, which needs separate measurement.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Size a batched delivery in five minutes.</p>
<ol>
<li>Keep the same event pattern. Group exactly five events per request. Write the peak in both events per second and requests per second.</li>
<li>Keep 30 days of data with two total copies. Calculate physical payload storage before overhead. In <code>size.py</code> you can divide <code>rate</code> by five and multiply <code>size</code> by two to check your result.</li>
<li>Write one sentence explaining why a smaller request count need not reduce the bytes stored.</li>
</ol>
<details>
<summary>Check the units</summary><p>Expect four requests per second at twenty events per second, assuming evenly filled batches. The two copies together require 10.368 GB. If your estimate multiplies storage by twenty, check whether the peak lasts all day.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In 90 seconds, answer \u201CWill one server handle this?\u201D Give one point each for units, peak duration, storage overhead and a proposed load test measuring tail latency.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Ask the customer to share the busiest minute\u2019s count and payload distribution before operations commits capacity.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/donnemartin/system-design-primer/blob/master/README.md" target="_blank" rel="noopener noreferrer">System Design Primer</a> frames request rates and rough estimates in design interviews.</li>
<li><a href="https://github.com/usds/playbook/blob/gh-pages/_plays/09.md" target="_blank" rel="noopener noreferrer">Digital Services Playbook, Play 9</a> asks how hosting adapts to demand spikes.</li>
</ul>
`}]},{id:"SYS-02",topic:"SYS",title:"Service boundaries and storage choices",minutes:30,level:"Intermediate",goal:"Choose when to acknowledge a request and show how the customer can check what happened next.",needs:["SYS-01","DAT-01","INT-01"],questions:[{prompt:"If review takes 350 ms and other steps cost 150 ms, which statement holds?",choices:["The total exceeds 500 ms","The total meets the 500 ms limit exactly","The total is 350 ms"],correct:1,explanation:"The synchronous path adds all three sequential durations."},{prompt:"Which records must commit together in this design?",choices:["Claim and pending review job","Review result and customer login","Claim and final approval"],correct:0,explanation:"Committing the claim alone could leave it with no scheduled work."},{prompt:"Which observation best detects a review worker that stopped picking up jobs?",choices:["The oldest unprocessed claim keeps getting older","The median request size is unchanged","The API still returns receipts"],correct:0,explanation:"The age of outstanding work tracks the delay behind a healthy intake service."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+</p>
<p>In a synchronous operation, the caller waits for the requested work to finish. In an asynchronous one, the service can accept responsibility now and finish later. The response needs to say exactly which step succeeded.</p>
<p>A print shop gives you a job number as soon as it stores your file. The printer can run out of paper afterward. You still have a valid receipt, and the shop needs a separate way to tell you when the prints are ready.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A store files a damaged delivery claim. The clerk needs a receipt within 500 milliseconds. A separate fraud review sometimes takes two seconds. Ask exactly what the receipt promises. A claim number proves the store filed a report. It cannot promise that finance approved a refund.</p>
<h3 id="draw-two-designs">Draw two designs</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/SYS-02-34.svg" title="Open full-size diagram"><img width="490" height="534" loading="lazy" alt="SYS-02 diagram. Open full size in a new tab." src="diagrams/SYS-02-34.svg" /></a><p>The untrusted device crosses into the service at the API. Check identity and store membership there. Both designs keep the authoritative claim in the database. The review service should accept calls only from authorized applications. In the asynchronous path, a worker (a background process) picks up each pending job.</p>
`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>In the synchronous design, budget 60 ms for validation and 90 ms for persistence. The slow review pushes the total past the target. If review fails before persistence, there may be no claim to look up.</li>
<li>In the asynchronous design, commit a pending claim and its job together. Return a receipt and status URL only after commit. A database outage still blocks acceptance. A worker outage leaves accepted claims waiting.</li>
<li>Let the clerk check status. Use a stable client reference so a lost reply cannot create a second claim.</li>
</ol>
<p>Check the fictional timings with <code>python3 claims.py</code> after copying this code into <code>claims.py</code>.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py SYS-02</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">receipt</span>(<span class="hljs-params">review_ms, asynchronous, database_up=<span class="hljs-literal">True</span></span>):
    <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> database_up:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"unavailable"</span>, <span class="hljs-literal">None</span>
    <span class="hljs-keyword">if</span> asynchronous:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"pending"</span>, <span class="hljs-number">60</span> + <span class="hljs-number">90</span>
    <span class="hljs-keyword">return</span> <span class="hljs-string">"reviewed"</span>, <span class="hljs-number">60</span> + review_ms + <span class="hljs-number">90</span>

<span class="hljs-keyword">assert</span> receipt(<span class="hljs-number">100</span>, <span class="hljs-literal">False</span>) == (<span class="hljs-string">"reviewed"</span>, <span class="hljs-number">250</span>)
<span class="hljs-keyword">assert</span> receipt(<span class="hljs-number">2000</span>, <span class="hljs-literal">True</span>, <span class="hljs-literal">False</span>) == (<span class="hljs-string">"unavailable"</span>, <span class="hljs-literal">None</span>)
<span class="hljs-keyword">for</span> mode <span class="hljs-keyword">in</span> (<span class="hljs-literal">False</span>, <span class="hljs-literal">True</span>):
    status, latency = receipt(<span class="hljs-number">2000</span>, mode)
    <span class="hljs-built_in">print</span>(status, latency, latency &lt;= <span class="hljs-number">500</span>)</code></pre><pre><code class="language-text">reviewed 2150 False
pending 150 True</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>The database is unavailable, but the background worker is healthy. Can the service issue its normal receipt?</p>
<details>
<summary>Check your reasoning</summary><p>No. The system has nowhere durable to store the claim and its pending job. Confirming acceptance would leave the clerk with a receipt that might never resolve.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Rehearse a ten-minute worker outage. Allow eight minutes.</p>
<ol>
<li>Draw the asynchronous path. Mark which steps still run while the review worker is stopped.</li>
<li>For a claim arriving one minute into the outage, write what the clerk sees immediately and how long that claim will have waited when service resumes.</li>
<li>Add one alert, name the operator\u2019s response and describe what to compare after recovery.</li>
</ol>
<details>
<summary>Review your design</summary><p>Track the oldest pending claim. On alert, restore worker processing and compare pending and completed counts. Show \u201CReceived, awaiting review.\u201D If a record says approved during the outage, inspect whether acceptance and completion share one state.</p>
<p>The clerk\u2019s claim waits nine minutes before the worker resumes. Actual completion can take longer if earlier claims must be served first.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes, score one point each for explaining the promise, failure boundary, durable handoff and independent completion target.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Finance must agree on a review deadline before the store prints these receipts.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md" target="_blank" rel="noopener noreferrer">Azure API guidelines</a> describe accepted requests and status monitors for long operations.</li>
<li><a href="https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/queues.md" target="_blank" rel="noopener noreferrer">RabbitMQ queue guidance</a> explains durability and redelivery when choosing a separate broker.</li>
</ul>
`}]},{id:"SYS-03",topic:"SYS",title:"DNS, TCP, TLS and load balancing",minutes:25,level:"Intermediate",goal:"Read a failed web request one stage at a time and choose a next check supported by the evidence.",needs:["INT-01"],questions:[{prompt:"Which record gives the strongest evidence that name resolution itself failed?",choices:["TCP connection refused","NXDOMAIN from the resolver","HTTP 503 from a gateway"],correct:1,explanation:"NXDOMAIN means the resolver reported that the queried name does not exist."},{prompt:"A client reaches an endpoint but rejects the certificate name. What should you compare?",choices:["The requested hostname and certificate names at that endpoint","The gateway\u2019s worker queue and daily throughput","The request payload and database schema"],correct:0,explanation:"TLS verifies the endpoint for the name the client requested."},{prompt:"A connection times out before TCP completes. What is the most useful next check?",choices:["Retry the stock update with a new ID","Verify the destination address, route, permitted port and listener","Inspect the application\u2019s SQL query"],correct:1,explanation:"The client has yet to establish the connection needed to send this HTTP request."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+</p>
<p>A network request crosses several boundaries. Finding the last stage that definitely succeeded helps you decide which team to call and what information to give them.</p>
<p>Imagine sending a parcel. If the courier cannot find the street, checking the recipient\u2019s office hours is premature. If a receptionist signed for delivery, you can focus on the handoff inside the building. A gateway plays a similar role when forwarding web requests.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A warehouse can open its dashboard but cannot submit a stock adjustment. The mobile team says \u201Cthe API is down.\u201D Trace the adjustment request using the records below. A working dashboard may use a different hostname, certificate or backend.</p>
<h3 id="find-the-last-confirmed-step">Find the last confirmed step</h3><p>Assume a fresh HTTPS connection using HTTP/1.1 over TCP. A load balancer accepts the secure connection on behalf of the service and routes requests to healthy workers. A worker is a program that handles the request. This exercise uses invented client and gateway logs.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/SYS-03-35.svg" title="Open full-size diagram"><img width="267" height="421" loading="lazy" alt="SYS-03 diagram. Open full size in a new tab." src="diagrams/SYS-03-35.svg" /></a><p>The Domain Name System (DNS) looks up an address. Transmission Control Protocol (TCP) establishes a connection. Transport Layer Security (TLS) verifies the server\u2019s identity and protects the exchange. Only after these succeed does this client send its application request. A gateway can generate an HTTP response even when it never reaches a worker.</p>
`},{id:"worked-example",title:"Worked example",html:`<table>
<thead>
<tr>
<th>Evidence</th>
<th>First check</th>
</tr>
</thead>
<tbody><tr>
<td>Resolver returns NXDOMAIN</td>
<td>Verify the name and customer DNS view</td>
</tr>
<tr>
<td>Name resolves, TCP connect times out</td>
<td>Check route, allowed port and listener with network operations</td>
</tr>
<tr>
<td>TLS certificate name mismatch</td>
<td>Compare the requested hostname with the configured certificate</td>
</tr>
<tr>
<td>Gateway returns HTTP 503</td>
<td>Inspect backend health and deployment events</td>
</tr>
</tbody></table>
<p>Copy the full Python block into <code>stages.py</code> and run <code>python3 stages.py</code>. The lookup deliberately preserves uncertainty for a generic timeout.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py SYS-03</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">stage</span>(<span class="hljs-params">log</span>):
    <span class="hljs-keyword">return</span> {
        <span class="hljs-string">"NXDOMAIN"</span>: <span class="hljs-string">"DNS"</span>,
        <span class="hljs-string">"connect timed out"</span>: <span class="hljs-string">"TCP"</span>,
        <span class="hljs-string">"certificate name mismatch"</span>: <span class="hljs-string">"TLS"</span>,
        <span class="hljs-string">"HTTP 503"</span>: <span class="hljs-string">"HTTP"</span>,
    }.<span class="hljs-title function_ invoke__">get</span>(log, <span class="hljs-string">"need phase timings"</span>)

<span class="hljs-keyword">assert</span> stage(<span class="hljs-string">"HTTP 503"</span>) == <span class="hljs-string">"HTTP"</span>
<span class="hljs-keyword">assert</span> stage(<span class="hljs-string">"timeout"</span>) == <span class="hljs-string">"need phase timings"</span>
<span class="hljs-keyword">for</span> line <span class="hljs-keyword">in</span> (<span class="hljs-string">"NXDOMAIN"</span>, <span class="hljs-string">"connect timed out"</span>, <span class="hljs-string">"certificate name mismatch"</span>, <span class="hljs-string">"HTTP 503"</span>):
    <span class="hljs-built_in">print</span>(stage(line))</code></pre><pre><code class="language-text">DNS
TCP
TLS
HTTP</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>A fresh HTTPS request received an HTTP 503 reply. Did the client complete the secure connection to the gateway?</p>
<details>
<summary>Check your reasoning</summary><p>Yes, under this exercise\u2019s assumptions. A readable HTTP error came back through that connection. It does not establish that the gateway reached a worker.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Write a two-site diagnostic note in eight minutes.</p>
<ol>
<li>Yesterday both locations succeeded. Today one reports a certificate name mismatch and the other receives HTTP 503. Record the last successful stage at each site.</li>
<li>Use the table to choose one independent check for each. Add <code>print(stage("timeout"))</code> to the end of your copy and note why a generic timeout needs more evidence.</li>
<li>List a conclusion neither report establishes and how to avoid duplicating a stock adjustment while investigating.</li>
</ol>
<details>
<summary>Diagnostic notes</summary><p>Compare the first site\u2019s resolved gateway and certificate names with the intended environment. Keep verification enabled. For the second, use a request ID to check gateway routing and worker health. Neither report proves a particular worker crashed. Repeating a write blindly could duplicate a successful adjustment.</p>
<p>At the first site, TCP succeeded but TLS verification failed. At the second, HTTP succeeded in returning an error. The generic timeout result is <code>need phase timings</code>.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In 90 seconds, award one point each for tracing the layers, identifying missing evidence, distinguishing gateway from worker and proposing a safe read-only check.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Give network operations the failing site, hostname, timestamp and last confirmed stage. Keep adjustment data out of the report.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/mdn/content/blob/main/files/en-us/learn_web_development/getting_started/web_standards/how_the_web_works/index.md" target="_blank" rel="noopener noreferrer">MDN on web requests</a> connects DNS resolution with HTTP.</li>
<li><a href="https://github.com/curl/curl/blob/master/docs/libcurl/libcurl-errors.md" target="_blank" rel="noopener noreferrer">libcurl error reference</a> distinguishes connection, timeout and verification errors.</li>
<li><a href="https://github.com/mdn/content/blob/main/files/en-us/web/http/reference/status/503/index.md" target="_blank" rel="noopener noreferrer">MDN on 503</a> explains temporary service unavailability.</li>
</ul>
`}]},{id:"SYS-04",topic:"SYS",title:"Caching and consistency",minutes:30,level:"Intermediate",goal:"Show when a cached answer becomes stale and refresh one customer\u2019s data without disturbing another\u2019s.",needs:["SYS-02"],questions:[{prompt:"What makes a cache key safe for these two stores with ticket 42?",choices:["The verified account and ticket together, with access checked separately","A ticket number and the operator\u2019s job title","A longer expiry time"],correct:0,explanation:"The same number identifies different tickets across stores."},{prompt:"A read at second 2 reloads the entry with a five-second lifetime. When does it expire?",choices:["Second 7","Second 10","Second 5"],correct:0,explanation:"The new deadline starts at the reload."},{prompt:"What could break the five-second bound even when the cache expires on time?",choices:["Checking permissions on every request","Using an account-specific key","Reloading from a replica that still has old data"],correct:2,explanation:"A stale source can refill the cache with an already outdated answer."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+</p>
<p>A cache is a fast place to keep a copy of information. A copy becomes stale when the original changes. You can set a deadline for rechecking it, or remove the copy when a change happens. Removing a saved entry so it must be fetched again is called invalidation.</p>
<p>A cinema saves a seating map for a minute. If someone books the last seat ten seconds later, the map could still show it for another fifty seconds. Before confirming payment, check the actual booking record.</p>
`},{id:"scenario",title:"Scenario",html:`<p>Two stores both call their service desk ticket 42. Operators refresh the ticket view every few seconds. The database is busy, so the team proposes caching. Can you cut reads without showing another store\u2019s ticket or hiding a reassignment indefinitely?</p>
<h3 id="put-a-deadline-on-a-copy">Put a deadline on a copy</h3><p>A <strong>read-through cache</strong> handles lookup for its caller. A miss triggers a read from the authoritative store and fills the cache. A hit returns the saved copy until its time to live (TTL) expires.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/SYS-04-36.svg" title="Open full-size diagram"><img width="296" height="674" loading="lazy" alt="SYS-04 diagram. Open full size in a new tab." src="diagrams/SYS-04-36.svg" /></a><p>Assume each operator may see all owners in their own store. The service checks access before every lookup. Account identity comes from the verified session. Use direct reads when a decision requires the latest owner.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>At second 0, an operator opens Alder\u2019s ticket 42. The cache stores Mei as the owner until second 5. At second 1 the database changes Alder\u2019s owner to Jo. Birch\u2019s ticket 42 still belongs to Sam. The two tickets have separate cache entries because their account names differ.</p>
<table>
<thead>
<tr>
<th>Time</th>
<th>Read of Alder\u2019s ticket 42</th>
<th>Why</th>
</tr>
</thead>
<tbody><tr>
<td>Second 2</td>
<td>A direct read shows Jo. A cached read shows Mei.</td>
<td>The original copy still has three seconds left.</td>
</tr>
<tr>
<td>Second 5</td>
<td>The cached read shows Jo.</td>
<td>The deadline has arrived. The cache reads the database again.</td>
</tr>
</tbody></table>
<p>Save as <code>cache.py</code> and run <code>python3 cache.py</code>. The clock is simulated in seconds.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py SYS-04</code>.</p>

<pre><code class="language-python">a, b = (<span class="hljs-string">"alder"</span>, <span class="hljs-number">42</span>), (<span class="hljs-string">"birch"</span>, <span class="hljs-number">42</span>)
store = {a: <span class="hljs-string">"Mei"</span>, b: <span class="hljs-string">"Sam"</span>}
cache = {}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">read</span>(<span class="hljs-params">key, now</span>):
    <span class="hljs-keyword">if</span> key <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> cache <span class="hljs-keyword">or</span> now &gt;= cache[key][<span class="hljs-number">1</span>]:
        cache[key] = (store[key], now + <span class="hljs-number">5</span>)
    <span class="hljs-keyword">return</span> cache[key][<span class="hljs-number">0</span>]

<span class="hljs-keyword">assert</span> read(a, <span class="hljs-number">0</span>) == <span class="hljs-string">"Mei"</span>
store[a] = <span class="hljs-string">"Jo"</span>
<span class="hljs-keyword">assert</span> read(b, <span class="hljs-number">1</span>) == <span class="hljs-string">"Sam"</span>
<span class="hljs-keyword">assert</span> read(a, <span class="hljs-number">2</span>) != store[a]
<span class="hljs-built_in">print</span>(<span class="hljs-string">"direct"</span>, store[a], <span class="hljs-string">"cached"</span>, read(a, <span class="hljs-number">2</span>))
<span class="hljs-built_in">print</span>(<span class="hljs-string">"at expiry"</span>, read(a, <span class="hljs-number">5</span>))
<span class="hljs-keyword">assert</span> read(a, <span class="hljs-number">5</span>) == <span class="hljs-string">"Jo"</span></code></pre><pre><code class="language-text">direct Jo cached Mei
at expiry Jo</code></pre></details><p>The cached owner can lag for up to five seconds here. That bound assumes a fresh source, immediate reads, no concurrent refills and no stale fallback during failure.</p>
`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>A cache entry was saved at second 0 with a five-second lifetime. Should a read at exactly second 5 return the old copy?</p>
<details>
<summary>Check your reasoning</summary><p>The example checks <code>now &gt;= deadline</code>, so it refreshes the entry at second 5. Reads before that deadline may return stale data.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>In eight minutes, add targeted invalidation to <code>cache.py</code>.</p>
<ol>
<li>Before the edit, load Birch at second 0 and assert its owner is Sam. This puts both keys in the cache.</li>
<li>After saving Jo, remove just Alder\u2019s key. Assert <code>b in cache</code> immediately, before reading Birch again.</li>
<li>Update the stale-read assertion at second 2 to expect the current owner. Trace the new expiry time and adjust the last print label to match the new timeline.</li>
</ol>
<details>
<summary>Check the change</summary><p>Use <code>cache.pop(a, None)</code> after saving Jo. At second 2 the next read returns Jo. Birch remains Sam. If repeated reads delay expiry, check whether every hit accidentally resets the deadline.</p>
<p>The reload at second 2 sets a new deadline at second 7. The previous <code>at expiry</code> label for second 5 would now be misleading. Use <code>before expiry</code> or move that check to second 7.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes, score one point each for key choice, authorization, visibility delay and a reason to bypass the cache.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Show the refresh interval in the view. Require a fresh version check before reassignment.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/redis/docs/blob/main/content/commands/expire.md" target="_blank" rel="noopener noreferrer">Redis EXPIRE</a> documents key lifetimes and refreshing deadlines.</li>
<li><a href="https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md" target="_blank" rel="noopener noreferrer">OWASP tenant isolation</a> separates access checks from cache namespacing.</li>
</ul>
`}]},{id:"SYS-05",topic:"SYS",title:"Replication, partitioning and availability",minutes:30,level:"Intermediate",goal:"Locate an overloaded database partition and explain which updates could be missing after switching to a replica.",needs:["SYS-02","DAT-03"],questions:[{prompt:"A dashboard shows 170 writes per second against 200 total capacity. Why might clients queue?",choices:["The total must include all reads","One writer may exceed its own limit","The peak rate must equal the average"],correct:1,explanation:"The placement of writes determines each writer\u2019s load."},{prompt:"Which change helps a buyer see an order immediately after submitting it?",choices:["Read from the writer that committed it while it remains healthy","Read from any replica chosen at random","Add another asynchronous replica and always read from it"],correct:0,explanation:"An asynchronous copy might still be missing the committed order."},{prompt:"What is risky about promoting a lagging replica?",choices:["Every account automatically moves to it","Customers can lose sight of acknowledged changes","The replica will necessarily recover every recent change"],correct:1,explanation:"An update confirmed by the old writer may never have reached the promoted copy."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+</p>
<p>Partitioning divides records between storage locations. Replication makes additional copies. These solve different problems. One spreads work across locations, while the other gives you another place to read or recover data.</p>
<p>Imagine two service counters divided by surname. When most visitors have names starting with A, the second counter can sit idle. Printing a second copy of the first counter\u2019s register helps recover it if damaged. It does nothing by itself to redistribute visitors.</p>
`},{id:"scenario",title:"Scenario",html:`<p>Three customers share an order database. A promotion doubles Alder\u2019s writes. Overall traffic stays below the published capacity, but Birch sees timeouts. How can both statements be true?</p>
<p>A <strong>shard</strong> stores part of the data. A <strong>replica</strong> stores another copy of one part. Routing multiple customers to the same shard ties their performance together. A writer handles changes. An asynchronous replica receives copies later, which can help with reads but introduces a delay called replication lag. If a writer fails, switching service to a replacement is called failover.</p>
<h3 id="draw-the-placement">Draw the placement</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/SYS-05-37.svg" title="Open full-size diagram"><img width="324" height="319" loading="lazy" alt="SYS-05 diagram. Open full size in a new tab." src="diagrams/SYS-05-37.svg" /></a><p>Assume each writer can handle 100 changes per second. Alder sends 50, Birch 30 and Cedar 40. Writer X starts at 80. When Alder doubles, X receives 130 while Y still receives 40. Unused capacity on Y cannot automatically accept writes belonging to X.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>At the peak, writer X receives 100 changes per second from Alder and 30 from Birch. Writer Y receives 40 from Cedar. The combined rate is 170 out of 200, yet X receives 30 more changes per second than it can process. Birch shares that wait even though its own traffic stayed steady.</p>
<p>Now follow a single order. The writer has saved version 8 while its replica still holds version 7. A customer reading the replica sees the previous version. The gap of one tells you how many versions behind the copy is. You would need timestamps to measure the delay in seconds.</p>
<p>Copy the example into <code>placement.py</code> and run <code>python3 placement.py</code>. The routing table stays fixed while traffic changes.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py SYS-05</code>.</p>

<pre><code class="language-python">route = {<span class="hljs-string">"Alder"</span>: <span class="hljs-string">"X"</span>, <span class="hljs-string">"Birch"</span>: <span class="hljs-string">"X"</span>, <span class="hljs-string">"Cedar"</span>: <span class="hljs-string">"Y"</span>}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">load</span>(<span class="hljs-params">alder</span>):
    totals = {<span class="hljs-string">"X"</span>: <span class="hljs-number">0</span>, <span class="hljs-string">"Y"</span>: <span class="hljs-number">0</span>}
    <span class="hljs-keyword">for</span> name, rate <span class="hljs-keyword">in</span> [(<span class="hljs-string">"Alder"</span>, alder), (<span class="hljs-string">"Birch"</span>, <span class="hljs-number">30</span>), (<span class="hljs-string">"Cedar"</span>, <span class="hljs-number">40</span>)]:
        totals[route[name]] += rate
    <span class="hljs-keyword">return</span> totals

<span class="hljs-keyword">assert</span> load(<span class="hljs-number">50</span>) == {<span class="hljs-string">"X"</span>: <span class="hljs-number">80</span>, <span class="hljs-string">"Y"</span>: <span class="hljs-number">40</span>}
peak = load(<span class="hljs-number">100</span>)
<span class="hljs-keyword">assert</span> <span class="hljs-built_in">sum</span>(peak.<span class="hljs-title function_ invoke__">values</span>()) &lt; <span class="hljs-number">200</span> <span class="hljs-keyword">and</span> <span class="hljs-built_in">max</span>(peak.<span class="hljs-title function_ invoke__">values</span>()) &gt; <span class="hljs-number">100</span>
primary, replica = <span class="hljs-number">8</span>, <span class="hljs-number">7</span>
<span class="hljs-keyword">assert</span> replica &lt; primary
<span class="hljs-built_in">print</span>(<span class="hljs-string">"writes/s"</span>, peak[<span class="hljs-string">"X"</span>], peak[<span class="hljs-string">"Y"</span>])
<span class="hljs-built_in">print</span>(<span class="hljs-string">"version gap"</span>, primary - replica)</code></pre><pre><code class="language-text">writes/s 130 40
version gap 1</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Alder and Birch together send 130 changes per second to a writer that can handle 100. How quickly does unfinished work grow?</p>
<details>
<summary>Check your reasoning</summary><p>If the writer accepts every request, unfinished work grows by 30 changes per second. Free capacity at writer Y cannot process those changes under the current routing rules.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Test a new assignment and a failure. Allow ten minutes.</p>
<ol>
<li>After the existing checks in <code>placement.py</code>, move Birch to Y with <code>route["Birch"] = "Y"</code>. Predict each writer\u2019s rate and print <code>load(100)</code>.</li>
<li>Subtract each new load from its capacity. Identify which writer has the smallest safety margin.</li>
<li>Sketch the sequence when X accepts version 8, its copy holds version 7 and X stops. Describe what a customer could read if the copy becomes the writer.</li>
</ol>
<details>
<summary>Check the proposal</summary><p>X receives 100 and Y receives 70. X has no spare capacity. If 100 concerns you, plan additional headroom. Changing a routing map alone would strand rows in production. Copy, reconcile and coordinate cutover first. Promoting version 7 can lose a previously acknowledged change. Prevent competing writers and reconcile recent orders before reopening writes.</p>
<p>A safe move also needs an ownership handoff. Keep the old routing until copied rows and recent changes reconcile, then ensure only the designated writer accepts new updates.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes, score one point each for locating the overloaded shard, explaining read lag, describing failover risk and proposing a verification step.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Ask operations to chart writes and replication lag per shard during the promotion. Route order confirmations to an up-to-date source.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/donnemartin/system-design-primer/blob/master/README.md#sharding" target="_blank" rel="noopener noreferrer">System Design Primer on sharding</a> describes placement across databases.</li>
<li><a href="https://github.com/postgres/postgres/blob/master/doc/src/sgml/high-availability.sgml" target="_blank" rel="noopener noreferrer">PostgreSQL high availability</a> explains standby reads and asynchronous replication trade-offs.</li>
</ul>
`}]},{id:"SYS-06",topic:"SYS",title:"Backpressure and graceful degradation",minutes:25,level:"Intermediate",goal:"Predict how long a queue takes to clear and protect urgent work when arrivals exceed capacity.",needs:["SYS-02","INT-04"],questions:[{prompt:"Which rate determines how fast an existing queue shrinks?",choices:["Completions minus new arrivals, when positive","All completions regardless of new arrivals","New arrivals plus completed jobs"],correct:0,explanation:"New work consumes capacity before the total number waiting can fall."},{prompt:"A rate-limited client retries immediately on every refusal. What is the likely effect?",choices:["More worker capacity per second","Lower peak arrival rate","Higher attempted load during the busy period"],correct:2,explanation:"Immediate retries add requests while the original bottleneck remains."},{prompt:"Which observation helps detect deferred summaries being neglected?",choices:["The age of the oldest deferred summary","The number of label workers","The number of active API servers"],correct:0,explanation:"Age reveals prolonged delay even when the server queue looks empty."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+</p>
<p>A queue stores work that has arrived but has yet to finish. The amount waiting is the backlog. Every new arrival uses some of the capacity you hoped to spend clearing it.</p>
<p>A kitchen can finish six lunches per minute. With ten lunches already waiting and four new orders each minute, only two slots remain for old orders. It takes five minutes to clear the backlog even though the kitchen is working at full speed.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A warehouse queues shipping labels and optional inventory summaries. During each shift change, workers fall behind. Adding retries immediately makes the delay worse. Determine when the queue will recover and decide which requests to slow first.</p>
<p><strong>Backpressure</strong> means signaling producers to send less work when consumers cannot keep up. <strong>Load shedding</strong> means intentionally refusing or deferring some new work to protect the rest. Preserve work the system has already accepted.</p>
<h3 id="account-for-every-job">Account for every job</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/SYS-06-38.svg" title="Open full-size diagram"><img width="452" height="560" loading="lazy" alt="SYS-06 diagram. Open full size in a new tab." src="diagrams/SYS-06-38.svg" /></a>`},{id:"worked-example",title:"Worked example",html:`<p>First measure the queue without limits. Start empty. Assume constant rates, interchangeable jobs and no failures. Every second, add arrivals and subtract completed jobs. Never let the result drop below zero.</p>
<ol>
<li>For 60 seconds, 50 jobs arrive each second and 40 leave. Ten accumulate each second, leaving 600 waiting.</li>
<li>Arrivals fall to 30 per second. Only ten worker slots per second are available to clear the backlog.</li>
<li>Divide 600 by ten. Recovery takes another 60 seconds. Dividing by 40 incorrectly assumes all producers stopped.</li>
</ol>
<p>Save as <code>backlog.py</code> and run <code>python3 backlog.py</code>. The simulation advances by whole seconds.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py SYS-06</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">run</span>(<span class="hljs-params">waiting, arrivals, seconds</span>):
    <span class="hljs-keyword">for</span> _ <span class="hljs-keyword">in</span> <span class="hljs-built_in">range</span>(seconds):
        waiting = <span class="hljs-built_in">max</span>(<span class="hljs-number">0</span>, waiting + arrivals - <span class="hljs-number">40</span>)
    <span class="hljs-keyword">return</span> waiting

peak = run(<span class="hljs-number">0</span>, <span class="hljs-number">50</span>, <span class="hljs-number">60</span>)
<span class="hljs-keyword">assert</span> peak == <span class="hljs-number">600</span>
<span class="hljs-keyword">assert</span> run(peak, <span class="hljs-number">40</span>, <span class="hljs-number">60</span>) == <span class="hljs-number">600</span>
<span class="hljs-keyword">assert</span> run(<span class="hljs-number">0</span>, <span class="hljs-number">10</span>, <span class="hljs-number">60</span>) == <span class="hljs-number">0</span>
<span class="hljs-built_in">print</span>(<span class="hljs-string">"peak"</span>, peak)
<span class="hljs-built_in">print</span>(<span class="hljs-string">"left after 59s"</span>, run(peak, <span class="hljs-number">30</span>, <span class="hljs-number">59</span>))
<span class="hljs-built_in">print</span>(<span class="hljs-string">"left after 60s"</span>, run(peak, <span class="hljs-number">30</span>, <span class="hljs-number">60</span>))</code></pre><pre><code class="language-text">peak 600
left after 59s 10
left after 60s 0</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>If a queue starts with 600 jobs and both arrivals and completions hold steady at 40 per second, how many jobs remain after one minute?</p>
<details>
<summary>Check your reasoning</summary><p>There are still 600 waiting. Workers are finishing jobs, but each finished job is replaced by an arrival. Clearing the backlog requires some spare capacity.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Spend seven minutes setting limits on incoming jobs. Use the one-minute burst from the example.</p>
<ol>
<li>Of the 50 jobs arriving each second, 35 are labels. Reserve space for every label and calculate how many summaries can enter without growing the queue.</li>
<li>Compute total deferred summaries over the burst. In <code>backlog.py</code>, use <code>run(0, accepted_per_second, 60)</code> to verify the limit you chose.</li>
<li>Once fresh arrivals fall to 30 per second, choose a retry rate that clears deferred work without rebuilding the queue. Explain how you would notice summaries waiting indefinitely.</li>
</ol>
<details>
<summary>Check the policy</summary><p>Reserve 35 slots per second for labels. Accept five summaries and defer ten each second, or 600 total. Ask rate-limited clients to delay and stagger retries. Count deferred requests separately. An empty queue can hide an expanding backlog at clients.</p>
<p>For example, retry five deferred summaries per second alongside 30 new arrivals. The combined rate of 35 leaves five spare slots and clears 600 deferred summaries in 120 seconds. Track how long the oldest deferred summary has waited.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes, earn one point each for correct growth, recovery time, protected work and a way to detect starvation.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Show supervisors the oldest label age and deferred summary count. Agree when to resume summaries.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/flow-control.md" target="_blank" rel="noopener noreferrer">RabbitMQ flow control</a> explains slowing publishers when queues fall behind.</li>
<li><a href="https://github.com/mdn/content/blob/main/files/en-us/web/http/reference/status/429/index.md" target="_blank" rel="noopener noreferrer">MDN on HTTP 429</a> illustrates signaling a retry delay to rate-limited clients.</li>
</ul>
`}]},{id:"SEC-01",topic:"SEC",title:"Data classification and trust boundaries",minutes:25,level:"Beginner",goal:"Trace sensitive data into every copy and choose the smallest set of fields each recipient needs.",needs:["DSC-01"],questions:[{prompt:"Which question best decides whether to collect free-text notes?",choices:["What approved task needs their contents?","How much space is available?","Can the field be made optional?"],correct:0,explanation:"Defining a use first helps avoid collecting sensitive information by default."},{prompt:"Which change crosses a trust boundary even if the application stays in one region?",choices:["Changing the color of an internal status indicator","Sorting the same local records by date","Sending operational events to an external monitoring provider"],correct:2,explanation:"The external provider gains control over a copy of the data."},{prompt:"A live row has been removed. Which item still matters to the deletion plan?",choices:["Whether recovery from a backup could restore that row","The original field order","The interface\u2019s default sort"],correct:0,explanation:"Backup expiry and restoration procedures affect how long old information can reappear."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Paper or Python 3.10+</p>
<p>Data classification means deciding how carefully to handle information based on what it reveals. Two destinations can legitimately need different details about the same transaction.</p>
<p>A courier needs a street address to deliver a parcel. The team measuring daily delivery volume needs a count. If one household is the only delivery on a small street, even a count by street can reveal who received a parcel. Combining streets into a larger area can reduce that risk.</p>
`},{id:"scenario",title:"Scenario",html:`<p>During a callback pilot a store supplies a contact address, free-text notes and a ticket number. Engineering wants to copy all three fields into logs to troubleshoot missed calls. The analyst only needs a daily count. Which copies should exist when a store requests deletion?</p>
<p>A <strong>trust boundary</strong> is where control over information changes. Treat a monitoring vendor and a downloadable report as separate destinations even if both are reached through your application.</p>
<h3 id="inventory-the-copies">Inventory the copies</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/SEC-01-39.svg" title="Open full-size diagram"><img width="548" height="336" loading="lazy" alt="SEC-01 diagram. Open full size in a new tab." src="diagrams/SEC-01-39.svg" /></a><p>Start with a fictional policy. Ask the customer to confirm it before implementation. The policy is a teaching assumption, not legal guidance.</p>
<table>
<thead>
<tr>
<th>Destination</th>
<th>Minimum fields or content</th>
<th>Owner and lifetime</th>
</tr>
</thead>
<tbody><tr>
<td>Form and service</td>
<td>Ticket ID and email for contact. Remove unused notes from collection.</td>
<td>Support, through submission</td>
</tr>
<tr>
<td>Database</td>
<td>Ticket ID and email</td>
<td>Support, until seven days after closure</td>
</tr>
<tr>
<td>Backup</td>
<td>Protected snapshot</td>
<td>Operations, expire each copy after 14 days</td>
</tr>
<tr>
<td>Event log</td>
<td>Random request reference and status</td>
<td>Operations, seven days</td>
</tr>
<tr>
<td>Export</td>
<td>Reviewed daily totals</td>
<td>Analyst, thirty days</td>
</tr>
</tbody></table>
<p>Keep all copies in the approved region. Review small totals for possible identification. On deletion, remove live records and prevent old backups from restoring deleted data. Agree how to document outstanding backup expiry.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>A proposed callback event has four fields, <code>request_ref</code>, <code>email</code>, <code>notes</code> and <code>status</code>. Compare them with the event log row in the policy table. Operations can find a request by its reference and count failures by status. Cross out <code>email</code> and <code>notes</code>. Those are the two names the checker flags for removal.</p>
<p>To check the field names in Python, save the example as <code>fields.py</code> and run <code>python3 fields.py</code>. This checks field names only.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py SEC-01</code>.</p>

<pre><code class="language-python">allowed = {<span class="hljs-string">"request_ref"</span>, <span class="hljs-string">"status"</span>}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">unexpected</span>(<span class="hljs-params">fields</span>):
    <span class="hljs-keyword">return</span> <span class="hljs-built_in">sorted</span>(<span class="hljs-built_in">set</span>(fields) - allowed)

<span class="hljs-keyword">assert</span> unexpected([<span class="hljs-string">"request_ref"</span>, <span class="hljs-string">"status"</span>]) == []
<span class="hljs-keyword">assert</span> unexpected([<span class="hljs-string">"new_field"</span>]) == [<span class="hljs-string">"new_field"</span>]
<span class="hljs-built_in">print</span>(unexpected([<span class="hljs-string">"request_ref"</span>, <span class="hljs-string">"email"</span>, <span class="hljs-string">"notes"</span>, <span class="hljs-string">"status"</span>]))</code></pre><pre><code class="language-text">['email', 'notes']</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>A callback failed. Does the analyst responsible for daily counts need the customer\u2019s email to record that failure?</p>
<details>
<summary>Check your reasoning</summary><p>A count of failures can be computed from the outcome code. The support team may need contact details for the callback, but that is a separate purpose.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Check for sensitive information inside otherwise permitted fields. Allow seven minutes.</p>
<ol>
<li>On paper or in <code>fields.py</code>, compare two events with the same <code>request_ref</code> and <code>status</code> fields. One status is <code>FAILED</code>. The other is <code>FAILED for test@example.org</code>. Predict the result of checking the field names.</li>
<li>Design a second check that admits only <code>OK</code> and <code>FAILED</code> as status values. Try both events and a third event with no status.</li>
<li>Trace the error path through the diagram. List each destination that might receive a copy and name someone who could verify its cleanup.</li>
</ol>
<details>
<summary>Verify the boundary</summary><p>The field check passes. Restrict status to approved codes and test that unexpected text is rejected before logging. Inspect error reporting and exports too. Record the owner of each cleanup task.</p>
<p>For example, test <code>event.get("status") in {"OK", "FAILED"}</code> for these strings. The plain code passes. The code with an address and the missing value both fail. On rejection, record a fixed error code without copying the raw value.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes, score one point each for a purpose, minimum fields, a secondary copy and a deletion constraint.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Ask the data owner to approve retention and region details before enabling exports. Keep diagnostics limited to approved codes.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Logging_Cheat_Sheet.md" target="_blank" rel="noopener noreferrer">OWASP logging guidance</a> identifies sensitive fields to exclude from logs.</li>
<li><a href="https://github.com/usds/playbook/blob/gh-pages/_plays/11.md" target="_blank" rel="noopener noreferrer">Digital Services Playbook, Play 11</a> asks who collects, shares and deletes personal information.</li>
</ul>
`}]},{id:"SEC-02",topic:"SEC",title:"Authentication, SSO and delegation",minutes:35,level:"Intermediate",goal:"Distinguish a sign-in problem from an access problem by checking who issued a token, who should accept it and what it permits.",needs:["INT-01","SEC-01"],questions:[{prompt:"Which credential belongs in the authenticated shipment API request?",choices:["An ID token issued to the order app","An access token issued for the shipment API","The clerk\u2019s portal password"],correct:1,explanation:"The API checks an access token intended for its own service."},{prompt:"The access token permits shipment reads. What remains to be checked?",choices:["Whether the app has displayed the order page","Whether the clerk may access the requested order","Whether the token has unrelated write access"],correct:1,explanation:"An operation-level grant does not establish rights to every record."},{prompt:"How should unattended nightly reconciliation identify itself?",choices:["Use whichever clerk logged in most recently","Reuse the oldest still-valid user session","Use its own service identity with explicit permissions"],correct:2,explanation:"A separate identity gives the job limited access and makes its actions attributable."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+</p>
<p>An identity provider is the service that verifies someone\u2019s identity. A token is a credential a system can check. Its audience names the intended recipient. Its scope describes the permitted operations.</p>
<p>A university recognizes a student\u2019s campus login. A library app might receive permission to read that student\u2019s loans. The same grant cannot be used to change a course registration because it targets a different service and operation.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A clerk signs in through the company portal. The order screen opens, but the shipment API refuses a lookup. The clerk assumes login is broken. Decide which component should verify identity and which should grant access.</p>
<h3 id="trace-two-different-checks">Trace two different checks</h3><p><strong>Single sign-on</strong> lets applications rely on an existing identity provider session. OpenID Connect (OIDC) describes how an application verifies the user\u2019s identity. OAuth allows an application to receive limited access to another service.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/SEC-02-40.svg" title="Open full-size diagram"><img width="607" height="360" loading="lazy" alt="SEC-02 diagram. Open full size in a new tab." src="diagrams/SEC-02-40.svg" /></a><ol>
<li>The app uses a maintained OIDC library. It checks the ID token for this client and binds the login to the initiating session. Proof Key for Code Exchange (PKCE) lets the app prove it started the exchange when it redeems the code.</li>
<li>The API accepts an access token intended for the shipment service. Check the granted scope and then the clerk\u2019s rights to this order.</li>
<li>A nightly reconciliation service uses a workload identity, an account for a program with its own permissions. Record the service as the actor for those jobs.</li>
</ol>
`},{id:"worked-example",title:"Worked example",html:`<p>At second 100, consider a token for <code>shipments</code> that allows <code>read</code> and expires at second 101. All three checks pass. Keep the same permission and expiry but change the audience to <code>orders</code>. The shipment API must refuse that token because it was issued for another service. Restore the correct audience and set expiry to 100. Access now fails because the cutoff has arrived.</p>
<p>Save the Python example as <code>claims.py</code> and run <code>python3 claims.py</code>. These fictional records illustrate policy <strong>after</strong> a trusted verifier authenticates issuer, signature and token type. Never accept client-provided dictionaries as proof. This example assumes a single audience and uses a fixed time of 100 seconds.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py SEC-02</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">may_read</span>(<span class="hljs-params">audience, expiry, scopes</span>):
    <span class="hljs-keyword">return</span> audience == <span class="hljs-string">"shipments"</span> <span class="hljs-keyword">and</span> <span class="hljs-number">100</span> &lt; expiry <span class="hljs-keyword">and</span> <span class="hljs-string">"read"</span> <span class="hljs-keyword">in</span> scopes

<span class="hljs-keyword">assert</span> may_read(<span class="hljs-string">"shipments"</span>, <span class="hljs-number">101</span>, {<span class="hljs-string">"read"</span>})
<span class="hljs-keyword">assert</span> <span class="hljs-keyword">not</span> may_read(<span class="hljs-string">"orders"</span>, <span class="hljs-number">101</span>, {<span class="hljs-string">"read"</span>})
<span class="hljs-keyword">assert</span> <span class="hljs-keyword">not</span> may_read(<span class="hljs-string">"shipments"</span>, <span class="hljs-number">99</span>, {<span class="hljs-string">"read"</span>})
<span class="hljs-keyword">assert</span> <span class="hljs-keyword">not</span> may_read(<span class="hljs-string">"shipments"</span>, <span class="hljs-number">101</span>, {<span class="hljs-string">"write"</span>})
<span class="hljs-built_in">print</span>(<span class="hljs-string">"at expiry:"</span>, may_read(<span class="hljs-string">"shipments"</span>, <span class="hljs-number">100</span>, {<span class="hljs-string">"read"</span>}))</code></pre><pre><code class="language-text">at expiry: False</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>The shipment API receives a token intended for the shipment service, with read access, exactly at expiry. Does this exercise allow the lookup?</p>
<details>
<summary>Check your reasoning</summary><p>No. Its clock must be strictly earlier than expiry. In this example a timestamp equal to 100 has already reached the cutoff.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Isolate three reasons a shipment read can fail. Allow eight minutes.</p>
<ol>
<li>On paper, make a table with columns for audience, expiry, scope and predicted result. Predict <code>may_read("orders", 210, {"read"})</code> at time 100.</li>
<li>Change the audience to <code>"shipments"</code>. Keep that audience and try two independent variations, first expiry 99 with read access, then expiry 210 with only write access.</li>
<li>Add <code>print(may_read("orders", 210, {"read"}))</code> to <code>claims.py</code> and repeat for the three variations. Run <code>python3 claims.py</code> and compare the four results with your predictions. Name the change the app should request from the provider for the original failure. Keep real credentials out of the exercise.</li>
</ol>
<details>
<summary>Check your diagnosis</summary><p>The audience is wrong. Request a properly scoped shipment token through the provider. Another successful login could return the same wrong audience. Never forward an ID token as a substitute.</p>
<p>The order token fails. The shipment token with read access and expiry 210 passes. Moving expiry to 99 fails, and granting only write access also fails under this policy.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes, earn one point each for identity, intended recipient, scope and a distinct service identity.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Ask the identity team to verify the configured audience using a request reference. Keep tokens out of support tickets.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Authentication_Cheat_Sheet.md" target="_blank" rel="noopener noreferrer">OWASP authentication guidance</a> describes OIDC client checks.</li>
<li><a href="https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/OAuth2_Cheat_Sheet.md" target="_blank" rel="noopener noreferrer">OWASP OAuth guidance</a> covers PKCE and audience restriction.</li>
<li><a href="https://github.com/jpadilla/pyjwt/blob/master/docs/usage.rst" target="_blank" rel="noopener noreferrer">PyJWT usage</a> illustrates library checks for expiry and audience.</li>
</ul>
`}]},{id:"SEC-03",topic:"SEC",title:"Authorization and tenant isolation",minutes:30,level:"Intermediate",goal:"Build a permission matrix and test that account boundaries hold across database records, cached copies and files.",needs:["SEC-02","DAT-01"],questions:[{prompt:"Why test users with the same role and ticket number in different accounts?",choices:["It removes the need for a file check","It isolates whether membership affects access","It proves all roles can share files"],correct:1,explanation:"Keeping the other inputs fixed makes an account mix-up visible."},{prompt:"The table contains no permission for a newly added export action. What is the safe default?",choices:["Give it to supervisors automatically","Allow it for any user who can read one row","Deny until a specific permission is approved"],correct:2,explanation:"Bulk export is a separate ability with different consequences."},{prompt:"The database enforces membership correctly. Which other path still needs an isolation test?",choices:["Cached responses and downloadable files","Only expired login sessions","Only the login page"],correct:0,explanation:"Both stores can return copies without another database lookup."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+</p>
<p>A role describes a person\u2019s duties. A resource is the specific item they want to access. To grant permission, check both their role and their relationship to the item.</p>
<p>Two teachers may both grade assignments, yet each should see work only from their assigned classes. Checking just the title \u201Cteacher\u201D misses the class boundary. The same check must apply when a teacher downloads a file instead of reading it on screen.</p>
`},{id:"scenario",title:"Scenario",html:`<p>Alder and Birch both have a file named <code>42.pdf</code>. Two support agents have the same job title. They should see different files, even when the second request hits a warm cache.</p>
<p><strong>Authorization</strong> answers whether this actor may perform this action on this particular resource. A <strong>tenant</strong> is a customer organization whose data must remain separate from others. Start with a permission matrix. Every unlisted action is denied.</p>
<table>
<thead>
<tr>
<th>Verified role</th>
<th>Own account\u2019s ticket, cache and file</th>
<th>Other account\u2019s resources</th>
<th>Export all</th>
</tr>
</thead>
<tbody><tr>
<td>Agent</td>
<td>Read</td>
<td>Deny</td>
<td>Deny</td>
</tr>
<tr>
<td>Supervisor</td>
<td>Read</td>
<td>Deny</td>
<td>Deny</td>
</tr>
<tr>
<td>Suspended</td>
<td>Deny</td>
<td>Deny</td>
<td>Deny</td>
</tr>
</tbody></table>
<h3 id="follow-each-read">Follow each read</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/SEC-03-41.svg" title="Open full-size diagram"><img width="438" height="578" loading="lazy" alt="SEC-03 diagram. Open full size in a new tab." src="diagrams/SEC-03-41.svg" /></a><p>The service derives membership from the session and applies the same rule before each lookup. Isolation must continue through storage keys. A shared cache keyed only by number can mix records despite a correct database filter.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Follow an agent signed in to Alder. Reading Alder\u2019s ticket 42 returns <code>Alder-row</code>. Requesting Birch\u2019s ticket 42 with that same session returns no record because the account differs. Repeat the check for the cached copy and the file. An Alder agent should see only <code>Alder-cache</code> and <code>Alder-file</code>. If that agent is suspended, even Alder\u2019s own resources must be denied.</p>
<p>Save the Python example as <code>isolation.py</code> and run <code>python3 isolation.py</code>. The two records and three stores are synthetic. Each result includes its origin so any mix-up is visible.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py SEC-03</code>.</p>

<pre><code class="language-python">stores = {
    kind: {(acct, <span class="hljs-number">42</span>): <span class="hljs-string">f"<span class="hljs-subst">{acct}</span>-<span class="hljs-subst">{kind}</span>"</span> <span class="hljs-keyword">for</span> acct <span class="hljs-keyword">in</span> (<span class="hljs-string">"Alder"</span>, <span class="hljs-string">"Birch"</span>)}
    <span class="hljs-keyword">for</span> kind <span class="hljs-keyword">in</span> (<span class="hljs-string">"row"</span>, <span class="hljs-string">"cache"</span>, <span class="hljs-string">"file"</span>)
}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">read</span>(<span class="hljs-params">session, account, kind</span>):
    member, role = session
    <span class="hljs-keyword">if</span> role <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> {<span class="hljs-string">"agent"</span>, <span class="hljs-string">"supervisor"</span>} <span class="hljs-keyword">or</span> member != account:
        <span class="hljs-keyword">return</span> <span class="hljs-literal">None</span>
    <span class="hljs-keyword">return</span> stores[kind].<span class="hljs-title function_ invoke__">get</span>((member, <span class="hljs-number">42</span>))

<span class="hljs-keyword">for</span> kind <span class="hljs-keyword">in</span> stores:
    <span class="hljs-keyword">for</span> account, other <span class="hljs-keyword">in</span> [(<span class="hljs-string">"Alder"</span>, <span class="hljs-string">"Birch"</span>), (<span class="hljs-string">"Birch"</span>, <span class="hljs-string">"Alder"</span>)]:
        session = (account, <span class="hljs-string">"agent"</span>)
        <span class="hljs-keyword">assert</span> read(session, account, kind) == <span class="hljs-string">f"<span class="hljs-subst">{account}</span>-<span class="hljs-subst">{kind}</span>"</span>
        <span class="hljs-keyword">assert</span> read(session, other, kind) <span class="hljs-keyword">is</span> <span class="hljs-literal">None</span>
        <span class="hljs-keyword">assert</span> read((account, <span class="hljs-string">"suspended"</span>), account, kind) <span class="hljs-keyword">is</span> <span class="hljs-literal">None</span>
    <span class="hljs-built_in">print</span>(kind, <span class="hljs-string">"isolated"</span>)</code></pre><pre><code class="language-text">row isolated
cache isolated
file isolated</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>An agent has already viewed Alder\u2019s ticket 42. Can the next agent from Birch reuse that saved result because the ticket number matches?</p>
<details>
<summary>Check your reasoning</summary><p>No. A warm cache already contains a saved result, but its contents belong to Alder. Verify the second agent\u2019s membership first, then use Birch\u2019s distinct key.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Add a trainee role with access to one kind of resource. Allow eight minutes.</p>
<ol>
<li>Define the rule before editing <code>isolation.py</code>. A trainee may read their own account\u2019s row only. Write expected results for an own-account row, another account\u2019s row and both copies of the file.</li>
<li>Add a session <code>("Alder", "trainee")</code> and assertions covering the row, cache and file. Run these tests before changing <code>read</code>.</li>
<li>Keep the account check independent of role. Update the allowed resource types for trainees and rerun the file, including the original suspended-user checks.</li>
</ol>
<details>
<summary>Check the rule</summary><p>A trainee in Alder may read Alder\u2019s row. Deny Birch\u2019s row and both other stores, even within Alder. If the file opens, check whether a general role list granted access before the resource-specific decision.</p>
<p>For the trainee, <code>read(session, "Alder", "row")</code> should give <code>"Alder-row"</code>. Both file requests and the Alder cache request should return <code>None</code>. Existing agents must retain their original access.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes, score one point each for trusted membership, default denial, separate keys and tests with matching IDs.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Have the customer confirm the matrix. Repeat the tests after changes to membership or storage layout.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Authorization_Cheat_Sheet.md" target="_blank" rel="noopener noreferrer">OWASP authorization guidance</a> recommends checks on every request.</li>
<li><a href="https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md" target="_blank" rel="noopener noreferrer">OWASP tenant isolation</a> covers tenant context across caches, data stores and files.</li>
</ul>
`}]},{id:"SEC-04",topic:"SEC",title:"Service permissions and secret rotation",minutes:30,level:"Intermediate",goal:"Rotate an application credential without missing a scheduled job, then verify that the retired version is denied.",needs:["SEC-02"],questions:[{prompt:"Which permission set best fits a reporting worker?",choices:["Read its own secret and write reports only to its assigned location","Read every secret and delete old regional exports","Rotate the vendor credential and manage all accounts"],correct:0,explanation:"The worker needs enough access to finish its own report without administering other accounts."},{prompt:"The first worker fails its planned migration while version 1 remains safe and valid. What comes next?",choices:["Revoke version 1 immediately to force a retry","Pause migration and restore the worker\u2019s previous configuration","Move all other workers before checking the error"],correct:1,explanation:"A bounded overlap provides a recovery point while the issue is diagnosed."},{prompt:"Which observation verifies retirement?",choices:["The old version is denied and all migrated workers can complete their jobs","The new version exists","One report has finished"],correct:0,explanation:"Both the removal of old access and continuity of service matter."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+</p>
<p>A service identity tells another system which program is calling. A credential proves that identity. Rotation replaces the proof. Least privilege means giving the program only the permissions required for its job.</p>
<p>A campus printer can read incoming print jobs. Replacing its access card should leave that role unchanged. If an older printer still uses the previous card, both printers might appear healthy until the old card is cancelled. Check which card each printer actually used.</p>
`},{id:"scenario",title:"Scenario",html:`<p>Two reporting workers share a scheduled export. Their vendor credential expires Friday. The vendor allows two active credentials during a planned change. How do you rotate without losing scheduled reports or giving the workers access to other accounts?</p>
<h3 id="bound-access-first">Bound access first</h3><p>Use separate workload identities for each environment. In this example, allow production workers to read one secret reference, read Alder\u2019s daily totals and create a file under Alder\u2019s report prefix. Deny listing secrets, deleting reports or reading Birch\u2019s totals. Make the rotation job a separate identity. Prefer short-lived workload access when the vendor offers it.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/SEC-04-42.svg" title="Open full-size diagram"><img width="292" height="506" loading="lazy" alt="SEC-04 diagram. Open full size in a new tab." src="diagrams/SEC-04-42.svg" /></a><p>The overlap keeps workers running during migration. Give it a deadline. If a new worker fails its read check, pause and restore its previous configuration while the old version is valid. A suspected disclosure calls for a separate incident response.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Write the workers\u2019 current versions side by side. They start at <code>[1, 1]</code>. Enable version 2 and move one worker, giving <code>[2, 1]</code>. Both can still work because both versions are active, but removing version 1 now would strand the second worker. Move it too. At <code>[2, 2]</code>, retire version 1 and verify two ready workers and a refusal for the old version.</p>
<p>Save the Python example as <code>rotate.py</code> and run <code>python3 rotate.py</code>. The numbers are public configuration versions. No credential material appears in the model. Use successful worker calls and version counts as evidence.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py SEC-04</code>.</p>

<pre><code class="language-python">valid = {<span class="hljs-number">1</span>}
workers = [<span class="hljs-number">1</span>, <span class="hljs-number">1</span>]

<span class="hljs-keyword">def</span> <span class="hljs-title function_">healthy</span>():
    <span class="hljs-keyword">return</span> <span class="hljs-built_in">all</span>(version <span class="hljs-keyword">in</span> valid <span class="hljs-keyword">for</span> version <span class="hljs-keyword">in</span> workers)

<span class="hljs-keyword">assert</span> healthy()
valid.<span class="hljs-title function_ invoke__">add</span>(<span class="hljs-number">2</span>)
workers[<span class="hljs-number">0</span>] = <span class="hljs-number">2</span>
<span class="hljs-keyword">assert</span> healthy()
<span class="hljs-keyword">assert</span> <span class="hljs-keyword">not</span> <span class="hljs-built_in">all</span>(version == <span class="hljs-number">2</span> <span class="hljs-keyword">for</span> version <span class="hljs-keyword">in</span> workers)
workers[<span class="hljs-number">1</span>] = <span class="hljs-number">2</span>
<span class="hljs-keyword">assert</span> healthy()
valid.<span class="hljs-title function_ invoke__">remove</span>(<span class="hljs-number">1</span>)
<span class="hljs-keyword">assert</span> healthy() <span class="hljs-keyword">and</span> <span class="hljs-number">1</span> <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> valid
<span class="hljs-built_in">print</span>(<span class="hljs-string">"ready workers"</span>, <span class="hljs-built_in">sum</span>(v <span class="hljs-keyword">in</span> valid <span class="hljs-keyword">for</span> v <span class="hljs-keyword">in</span> workers))
<span class="hljs-built_in">print</span>(<span class="hljs-string">"retired version accepted"</span>, <span class="hljs-number">1</span> <span class="hljs-keyword">in</span> valid)</code></pre><pre><code class="language-text">ready workers 2
retired version accepted False</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Both workers returned successful reports while versions 1 and 2 were active. Is that enough evidence to remove version 1?</p>
<details>
<summary>Check your reasoning</summary><p>No. One worker could still be on version 1. Check successful calls with version 2 for every expected worker.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Find a forgotten worker in eight minutes.</p>
<ol>
<li>In <code>rotate.py</code>, change the initial list to <code>workers = [1, 1, 1]</code>. Keep the two existing migrations. Predict whether <code>healthy()</code> will pass during the overlap.</li>
<li>Immediately before removing version 1, add a check requiring every worker to use version 2. Run the file and identify where it stops.</li>
<li>Switch the third worker before that check. Rerun and record worker count and whether the retired version is accepted. Use only version identifiers as evidence.</li>
</ol>
<details>
<summary>Check the rollout</summary><p>For this offline exercise, add <code>assert all(v == 2 for v in workers)</code> before removal. Use an explicit conditional stop in a deployed system because optimized Python can skip assertions. It should fail until the third worker reloads. A successful readiness check during overlap can conceal a stale worker because both versions work. Check the worker inventory against completed reports too.</p>
<p>After <code>workers[2] = 2</code> the report should show three ready workers and <code>False</code> for acceptance of the retired version.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes, earn one point each for minimum permissions, migration evidence, a rollback point and proof of revocation. Explain what changes if the vendor supports one version only.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Operations should verify the next scheduled report, record the cutover time and confirm old access is denied.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Secrets_Management_Cheat_Sheet.md" target="_blank" rel="noopener noreferrer">OWASP secrets management</a> covers phased rotation with overlapping credentials.</li>
<li><a href="https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/security/secrets-good-practices.md" target="_blank" rel="noopener noreferrer">Kubernetes Secrets guidance</a> explains how broad read or list permissions expose unrelated data.</li>
</ul>
`}]},{id:"SEC-05",topic:"SEC",title:"Privacy review and auditability",minutes:30,level:"Intermediate",goal:"Create a useful diagnostic record with approved fields and explain which data copies still need follow-up.",needs:["SEC-01","DAT-06"],questions:[{prompt:"Which field is most appropriate in the restricted audit trail when a reviewer must establish who acted?",choices:["An internal actor reference under controlled access","A full set of request headers","An unfiltered copy of the customer\u2019s note"],correct:0,explanation:"An internal reference can support accountability while limiting unrelated information."},{prompt:"All diagnostic values pass the code checks. What should happen before sharing?",choices:["Assume the recipient has permission for every region","Send the original trace so the partner can compare","Check the destination and purpose with the authorized reviewer"],correct:2,explanation:"Checking data format cannot grant permission to transfer it."},{prompt:"An earlier backup is restored. What preserves an approved deletion?",choices:["Reapplying recorded deletions before restored data becomes available","Marking the backup as previously approved","Deleting only the support ticket that requested removal"],correct:0,explanation:"A restored copy could bring back information removed from the live system."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+</p>
<p>A privacy review asks what information someone could infer from a record and whether they have permission to receive it. Auditability means another reviewer can later verify what the team did and why.</p>
<p>A partner investigating a slow appointment system may need an error code and duration. A patient name adds no diagnostic value. Even a precise time and a rare appointment type together could identify the visitor, so the reviewer may choose a time range instead.</p>
`},{id:"scenario",title:"Scenario",html:`<p>An external support partner wants a trace of a failed address update. The customer's agreement keeps identifiable data inside its home region. A customer also requested deletion. Prepare a diagnostic record, a sharing decision and evidence that deletion reaches each copy.</p>
<p>An <strong>audit trail</strong> records what happened and who acted. A diagnostic trace helps engineers follow one request. Both may contain sensitive information. Treat a replacement reference that can be linked back to a person as sensitive too.</p>
<h3 id="draw-the-review-boundary">Draw the review boundary</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/SEC-05-43.svg" title="Open full-size diagram"><img width="539" height="548" loading="lazy" alt="SEC-05 diagram. Open full size in a new tab." src="diagrams/SEC-05-43.svg" /></a><ol>
<li>Keep the actor\u2019s internal reference, time, action, outcome and case link in restricted storage under the agreed retention policy.</li>
<li>For the partner, start with no fields. Include only approved service, operation and outcome codes. Drop messages, headers and free text even on failure.</li>
<li>Ask the data owner and privacy reviewer whether this combination could still identify someone. Record the permitted destination and purpose before any transfer.</li>
</ol>
`},{id:"worked-example",title:"Worked example",html:`<p>Start with a rejected profile update containing the note \u201CFictional street\u201D and actor <code>agent-7</code>. The three approved values give the diagnostic summary <code>profile update rejected</code>. Both the note and actor stay out of that summary. If the outcome itself reads \u201Crejected at Fictional street\u201D, withhold the whole summary. The extra words would expose the address through an otherwise permitted field.</p>
<p>Save the Python example as <code>review.py</code> and run <code>python3 review.py</code>. The input records are fictional. The function builds a smaller record by selecting only permitted fields. This operation is called a projection. Nothing is sent to the partner.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py SEC-05</code>.</p>

<pre><code class="language-python">allowed = {
    <span class="hljs-string">"service"</span>: {<span class="hljs-string">"profile"</span>},
    <span class="hljs-string">"operation"</span>: {<span class="hljs-string">"update"</span>},
    <span class="hljs-string">"outcome"</span>: {<span class="hljs-string">"rejected"</span>, <span class="hljs-string">"accepted"</span>},
}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">project</span>(<span class="hljs-params">event</span>):
    <span class="hljs-keyword">if</span> <span class="hljs-built_in">any</span>(<span class="hljs-keyword">not</span> <span class="hljs-built_in">isinstance</span>(event.<span class="hljs-title function_ invoke__">get</span>(k), <span class="hljs-built_in">str</span>) <span class="hljs-keyword">or</span> event[k] <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> values
           <span class="hljs-keyword">for</span> k, values <span class="hljs-keyword">in</span> allowed.<span class="hljs-title function_ invoke__">items</span>()):
        <span class="hljs-keyword">return</span> <span class="hljs-literal">None</span>
    <span class="hljs-keyword">return</span> {k: event[k] <span class="hljs-keyword">for</span> k <span class="hljs-keyword">in</span> allowed}

event = <span class="hljs-built_in">dict</span>(service=<span class="hljs-string">"profile"</span>, operation=<span class="hljs-string">"update"</span>, outcome=<span class="hljs-string">"rejected"</span>,
             note=<span class="hljs-string">"Fictional street"</span>, actor=<span class="hljs-string">"agent-7"</span>)
safe = project(event)
<span class="hljs-keyword">assert</span> safe <span class="hljs-keyword">and</span> <span class="hljs-built_in">set</span>(safe) == <span class="hljs-built_in">set</span>(allowed)
<span class="hljs-keyword">assert</span> project({**event, <span class="hljs-string">"outcome"</span>: <span class="hljs-string">"rejected at Fictional street"</span>}) <span class="hljs-keyword">is</span> <span class="hljs-literal">None</span>
<span class="hljs-keyword">assert</span> project({}) <span class="hljs-keyword">is</span> <span class="hljs-literal">None</span>
<span class="hljs-keyword">assert</span> project({**event, <span class="hljs-string">"outcome"</span>: []}) <span class="hljs-keyword">is</span> <span class="hljs-literal">None</span>
<span class="hljs-built_in">print</span>(*safe.<span class="hljs-title function_ invoke__">values</span>())</code></pre><pre><code class="language-text">profile update rejected</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>A partner knows which customer made the only request that morning. Can removing the name alone make a diagnostic event safe to release?</p>
<details>
<summary>Check your reasoning</summary><p>The remaining context may identify the customer. Check the combination of fields, the intended recipient and the approved purpose before sharing.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Prepare a ten-minute privacy review using only fictional records.</p>
<ol>
<li>In <code>review.py</code>, compare <code>project(event)</code> with <code>project({**event, "outcome": "rejected at Fictional street"})</code>. Explain why a field name check alone would miss the difference.</li>
<li>Draw a checklist for a deletion request with one live row, one previously approved export and a backup that cannot be edited before it expires in 14 days.</li>
<li>For each copy, name an owner, the evidence needed and the earliest completion date you can justify. Draft a two-sentence progress update for the customer.</li>
</ol>
<details>
<summary>Check your evidence</summary><p>Verify the request and any retention obligations. Remove eligible live rows, indexes and cached copies. Assign someone to confirm export removal. Track backup expiry and reapply deletions after restoration. Record evidence and unresolved copies without repeating the deleted details. A missing live row alone cannot establish completion.</p>
<p>The first projection contains three approved fields. The second returns <code>None</code>. A progress update after confirmed live deletion might read \u201CSupport has removed the live record. Operations is confirming export removal and will recheck backup expiry in 14 days.\u201D</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes, score one point each for field minimization, destination approval, outstanding copies and verification after restore.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Give the privacy reviewer a redacted status update. Keep the partner request on hold pending approval.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Logging_Cheat_Sheet.md" target="_blank" rel="noopener noreferrer">OWASP logging guidance</a> distinguishes events worth recording from data to exclude.</li>
<li><a href="https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md" target="_blank" rel="noopener noreferrer">OWASP tenant management</a> covers deletion across versions, replicas and backups.</li>
</ul>
`}]},{id:"OPS-01",topic:"OPS",title:"Linux processes and runtime diagnosis",minutes:25,level:"Intermediate",goal:"Separate a startup failure, a wrong port and a storage problem before choosing a repair.",needs:["ENG-01","SYS-03"],questions:[{prompt:"The service exited before accepting requests. What evidence is most useful first?",choices:["The response times of unrelated services","The count of successful responses yesterday","The last startup error and exit status"],correct:2,explanation:"A startup message can identify a missing setting before any network troubleshooting."},{prompt:"A process listens on port 7011 while the client uses 7010. What follows?",choices:["The two configurations disagree about the endpoint","The disk must be full","The process must have crashed"],correct:0,explanation:"A program can run normally on a port the client never contacts."},{prompt:"Free storage bytes remain, yet the service cannot create another file. What else could be exhausted?",choices:["The HTTP status code range","The number of valid hostnames","The supply of filesystem entries called inodes"],correct:2,explanation:"A filesystem may run out of entries for new files before exhausting available data blocks."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+</p>
<p>A service needs a running program, a reachable entry point and working dependencies. A listener is a program waiting for connections on a particular address and port. The port number tells the system which service should receive a connection.</p>
<p>A shop can have its lights on, its door open and a card reader that refuses every sale. Each observation answers a different question. A successful test purchase tells you more than the lights alone.</p>
`},{id:"scenario",title:"Scenario",html:`<p>The dispatch team reports that a local service no longer responds. A supervisor proposes restarting every worker. First establish whether the program started, whether it is listening on the expected port and whether it can finish a write.</p>
<h3 id="locate-the-failing-stage">Locate the failing stage</h3><p>A Linux <strong>process</strong> is a running instance of a program. It can exit before opening a socket or continue running while unable to store data. A listening port alone cannot prove that dispatch works.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/OPS-01-44.svg" title="Open full-size diagram"><img width="609" height="725" loading="lazy" alt="OPS-01 diagram. Open full size in a new tab." src="diagrams/OPS-01-44.svg" /></a><p>Read these synthetic snapshots in order. Each isolates one fault.</p>
<ol>
<li>A process exited with \u201Cmissing REGION.\u201D Check the deployment\u2019s configuration names and the startup message. Avoid printing all environment variables.</li>
<li>The process listens on port 7011 on the loopback address, which accepts local connections. The client expects 7010. Confirm the intended port with the owner before changing either side.</li>
<li>The correct port answers reads. Writes return <code>ENOSPC</code>, meaning no space is available. Inspect free blocks for data and available inodes, the records a filesystem uses to track files. Keep existing records intact.</li>
</ol>
`},{id:"worked-example",title:"Worked example",html:`<p>Trace the last snapshot. The process is running, so skip the startup branch. It listens on 7010, the port the client uses, so the listener matches. The write returns <code>ENOSPC</code>. The result is <code>check storage</code> because the operation reached the service and failed while saving data. Check the filesystem that holds the data before deciding what action to take.</p>
<p>Save the Python example as <code>diagnose.py</code> and run <code>python3 diagnose.py</code>. No disk is filled. The model consumes recorded evidence and returns the first useful check.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py OPS-01</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">check</span>(<span class="hljs-params">running, port, error</span>):
    <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> running:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"startup: "</span> + error
    <span class="hljs-keyword">if</span> port != <span class="hljs-number">7010</span>:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"listener mismatch"</span>
    <span class="hljs-keyword">if</span> error == <span class="hljs-string">"ENOSPC"</span>:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"check storage"</span>
    <span class="hljs-keyword">return</span> <span class="hljs-string">"inspect request"</span> <span class="hljs-keyword">if</span> error <span class="hljs-keyword">else</span> <span class="hljs-string">"test passed"</span>

<span class="hljs-keyword">assert</span> check(<span class="hljs-literal">True</span>, <span class="hljs-number">7010</span>, <span class="hljs-string">""</span>) == <span class="hljs-string">"test passed"</span>
<span class="hljs-keyword">assert</span> check(<span class="hljs-literal">False</span>, <span class="hljs-literal">None</span>, <span class="hljs-string">"missing REGION"</span>) == <span class="hljs-string">"startup: missing REGION"</span>
<span class="hljs-keyword">assert</span> check(<span class="hljs-literal">True</span>, <span class="hljs-number">7011</span>, <span class="hljs-string">""</span>) == <span class="hljs-string">"listener mismatch"</span>
<span class="hljs-built_in">print</span>(check(<span class="hljs-literal">True</span>, <span class="hljs-number">7010</span>, <span class="hljs-string">"ENOSPC"</span>))</code></pre><pre><code class="language-text">check storage</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>A worker is running and its read endpoint answers. The first write fails. What should you inspect before restarting it?</p>
<details>
<summary>Check your reasoning</summary><p>Look for the write error and identify which storage location the application uses. The successful read shows that the service answered at least one request.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Construct a seven-minute inspection plan for an authorized Linux lab. Use the simulated records and leave live services unchanged.</p>
<ol>
<li>Draw three rows headed startup, listener and storage. Put each synthetic fault in its own row.</li>
<li>Match <code>ps -eo pid,stat,comm</code>, <code>ss -ltn</code>, <code>df -h .</code> and <code>df -i .</code> to the rows. Explain which of those checks needs to run from the data directory.</li>
<li>Write one observation that would change your diagnosis and an end-to-end check to verify recovery. If you lack a Linux shell, use the command descriptions in the answer to check your plan on paper.</li>
</ol>
<details>
<summary>One sequence</summary><p>Use <code>ps -eo pid,stat,comm</code> for process IDs, state and command names. Full arguments from <code>ps -ef</code> could expose private settings, so reserve that option for a controlled lab with non-sensitive arguments. Check TCP listeners with <code>ss -ltn</code>. From the data directory use <code>df -h .</code> and <code>df -i .</code>. If space looks plentiful, confirm you inspected the same mount and namespace as the service.</p>
<p>Both <code>df</code> commands use the current directory (the dot) to select a filesystem. The <code>-h</code> flag reports readable storage units and <code>-i</code> checks inodes. If the process is in a container, its view of storage can differ from the host\u2019s.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes, earn one point each for startup evidence, correct endpoint, write failure and a recovery test.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Ask dispatch to confirm a synthetic job can be written and read back before reopening submissions.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/torvalds/linux/blob/master/Documentation/filesystems/proc.rst" target="_blank" rel="noopener noreferrer">Linux proc documentation</a> describes per-process state and mounts.</li>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/errno.rst" target="_blank" rel="noopener noreferrer">Python errno reference</a> distinguishes storage and network errors.</li>
</ul>
`}]},{id:"OPS-02",topic:"OPS",title:"Containers and repeatable environments",minutes:40,level:"Intermediate",goal:"Build a report container twice from the same base and verify that both copies serve the expected result.",needs:["APP-01","OPS-01"],questions:[{prompt:"Why does the Dockerfile give the script read permission for all users in this lab image?",choices:["Docker requires every copied file to be executable","The container runs with a different user ID from the file owner","The server needs to modify the program"],correct:1,explanation:"A private file copied into an image can remain unreadable to an unprivileged process."},{prompt:"The server listens on 8094 inside the container. Which mapping exposes it only on the host\u2019s loopback port 9000?",choices:["127.0.0.1:8094:9000","0.0.0.0:9000:8094","127.0.0.1:9000:8094"],correct:2,explanation:"Docker takes host address, host port and container port in that order."},{prompt:"What best shows that a packaged report works after a fresh start?",choices:["A successful image build","An open port","Two fresh starts that both return the expected report over HTTP"],correct:2,explanation:"An actual response checks the generated file, HTTP server and port mapping together."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ \xB7 Optional Docker Engine and curl</p>
<p>An image packages a program and the files it needs. A container is a running instance of that image. An image tag can refer to newer contents over time. A digest identifies a specific image version, so recording it makes a later build easier to reproduce.</p>
<p>Imagine two training rooms using the same workbook. Asking for \u201Cthe latest edition\u201D on separate days can give each room different exercises. Specifying an exact edition keeps the pages aligned while each room can still choose its own start time.</p>
`},{id:"scenario",title:"Scenario",html:`<p>An operator needs a tiny queue report that behaves identically on two laptops. Package a static report in a disposable container. Keep its listening port configurable and avoid administrator privileges. Use only fictional data and a local test environment.</p>
<h3 id="separate-build-from-startup">Separate build from startup</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/OPS-02-45.svg" title="Open full-size diagram"><img width="312" height="421" loading="lazy" alt="OPS-02 diagram. Open full size in a new tab." src="diagrams/OPS-02-45.svg" /></a><p>The image makes the program readable by the unprivileged user even when the original file was private. The container runs it with the chosen port, writes one report under its temporary directory and serves that directory. Rebuilding checks the packaging. A request checks the actual result.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Read the queue in order, <code>open</code>, <code>closed</code>, <code>open</code>. All three values are recognized. Count the first and third entries to get <code>open=2</code>. This is the exact report the container should serve later. A queue containing only <code>waiting</code> produces <code>invalid state</code> because treating an unfamiliar status as closed could hide work.</p>
<p>Create an empty scratch directory. Save the following as <code>report.py</code> and run <code>python3 report.py</code> there. This offline check uses only the standard library.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py OPS-02</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">pending</span>(<span class="hljs-params">states</span>):
    <span class="hljs-keyword">if</span> <span class="hljs-built_in">any</span>(s <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> {<span class="hljs-string">"open"</span>, <span class="hljs-string">"closed"</span>} <span class="hljs-keyword">for</span> s <span class="hljs-keyword">in</span> states):
        <span class="hljs-keyword">return</span> <span class="hljs-string">"invalid state"</span>
    <span class="hljs-keyword">return</span> <span class="hljs-string">f"open=<span class="hljs-subst">{states.count(<span class="hljs-string">'open'</span>)}</span>"</span>

<span class="hljs-keyword">assert</span> pending([]) == <span class="hljs-string">"open=0"</span>
<span class="hljs-keyword">assert</span> pending([<span class="hljs-string">"waiting"</span>]) == <span class="hljs-string">"invalid state"</span>
<span class="hljs-keyword">assert</span> pending([<span class="hljs-string">"open"</span>, <span class="hljs-string">"closed"</span>]) == <span class="hljs-string">"open=1"</span>
<span class="hljs-built_in">print</span>(pending([<span class="hljs-string">"open"</span>, <span class="hljs-string">"closed"</span>, <span class="hljs-string">"open"</span>]))</code></pre><pre><code class="language-text">open=2</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Two laptops build the same Dockerfile a week apart. Is the base image guaranteed to be identical if they use only a tag?</p>
<details>
<summary>Check your reasoning</summary><p>No. A registry can update the image associated with a tag. Share the resolved digest so both builds use the same base for the same platform.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Compare two clean builds in twenty minutes, or trace the steps on paper without Docker.</p>
<ol>
<li>Save the Dockerfile shown below beside <code>report.py</code>. Identify the user ID and directory the container will serve.</li>
<li>Use the Bash commands below to resolve the base image and start the first build. Record the value of <code>BASE</code> and keep the terminal open.</li>
<li>Check the response from another terminal, stop the container, then repeat with the same base. Compare the two bodies.</li>
</ol>
<p>For the live exercise you need Docker Engine, registry access, Bash and curl. The simple HTTP server is for the lab only. The configured user ID and the contents under <code>/tmp/view</code> belong to the container.</p>
<pre><code class="language-dockerfile"><span class="hljs-keyword">ARG</span> BASE
<span class="hljs-keyword">FROM</span> \${BASE}
<span class="hljs-keyword">WORKDIR</span><span class="language-bash"> /app</span>
<span class="hljs-keyword">COPY</span><span class="language-bash"> <span class="hljs-attr">--chmod</span>=0444 report.py .</span>
<span class="hljs-keyword">USER</span> <span class="hljs-number">10001</span>:<span class="hljs-number">10001</span>
<span class="hljs-keyword">CMD</span><span class="language-bash"> [<span class="hljs-string">"sh"</span>, <span class="hljs-string">"-c"</span>, <span class="hljs-string">"mkdir -p /tmp/view &amp;&amp; python report.py &gt; /tmp/view/count.txt &amp;&amp; exec python -m http.server \\"<span class="hljs-variable">$REPORT_PORT</span>\\" --directory /tmp/view"</span>]</span></code></pre><p>Run these commands in the scratch directory. Confirm local port 8094 is free and the local image tag <code>queue-lab</code> is unused, or choose your own tag in both commands. The first pull needs network access. Use <code>echo "$BASE"</code> after the second command to see the pinned reference.</p>
<pre><code class="language-sh">docker pull python:3.12-slim-bookworm
BASE=$(docker image inspect python:3.12-slim-bookworm | python3 <span class="hljs-attr">-c</span> <span class="hljs-string">'import json, sys; print(json.load(sys.stdin)[0]["RepoDigests"][0])'</span>)
docker build <span class="hljs-attr">--no-cache</span> <span class="hljs-attr">--build-arg</span> BASE=<span class="hljs-string">"<span class="hljs-variable">$BASE</span>"</span> <span class="hljs-attr">-t</span> queue-lab .
docker run <span class="hljs-attr">--rm</span> <span class="hljs-attr">-e</span> REPORT_PORT=8094 <span class="hljs-attr">-p</span> 127.0.0.1:8094:8094 queue-lab</code></pre><p>In a second terminal run <code>curl -fsS http://127.0.0.1:8094/count.txt</code>. Stop your container with Ctrl+C. Repeat the build and run lines with the same <code>BASE</code>. Offline, trace which directory and port the commands expose.</p>
<details>
<summary>Check the result</summary><p>Both requests should return <code>open=2</code>. If a connection fails after changing the internal port, match the last mapping number to <code>REPORT_PORT</code>. A 404 instead means the server answered. Check the filename and served directory.</p>
<p>For the paper version, <code>USER 10001:10001</code> selects a non-root user and group. The process serves <code>/tmp/view/count.txt</code> through container port 8094. The host address restricts the published port to loopback.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes, give one point each for digest pinning, runtime configuration, a non-root user and a content check.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Share the digest and measured response. Offline inspection alone leaves container behavior unverified.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/docker/docs/blob/main/content/manuals/build/building/best-practices.md" target="_blank" rel="noopener noreferrer">Docker build guidance</a> covers digests, clean builds and non-root users.</li>
<li><a href="https://github.com/docker/docs/blob/main/content/manuals/engine/network/port-publishing.md" target="_blank" rel="noopener noreferrer">Docker port publishing</a> describes host and container port mapping.</li>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/http.server.rst" target="_blank" rel="noopener noreferrer">CPython HTTP server</a> documents serving a directory and security limits.</li>
</ul>
`}]},{id:"OPS-03",topic:"OPS",title:"Cloud, private networks and infrastructure as code",minutes:35,level:"Intermediate",goal:"Review a proposed network change for both unintended exposure and lost access to required services.",needs:["SYS-03","SEC-04"],questions:[{prompt:"Which network connection does the authorized reporting worker need?",choices:["Report worker to database on 5432","Report worker to the totals API on 8443","Report worker to the public browser on 443"],correct:1,explanation:"The API supplies the totals under the worker\u2019s approved identity."},{prompt:"The plan contains no unexpected additions. Which failure could remain?",choices:["Every declared path works in production","The reviewer necessarily tested every application","A required route was removed"],correct:2,explanation:"The original check compares only newly introduced connections."},{prompt:"A restored service can reach the backup vault. What else matters before restoring data?",choices:["Whether the report worker can bypass the API","The number of public gateway addresses","Whether the restore identity is permitted to read that backup"],correct:2,explanation:"Reachability does not authorize access to protected snapshots."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+</p>
<p>A network rule describes who may connect to which destination and on which port. A plan previews proposed infrastructure changes. To review it, ask which paths it opens and which working paths it removes.</p>
<p>An office visitor needs directions to reception. Unlocking the records room gives them more access than requested. Closing the staff entrance at the same time would interrupt an existing workflow. A review must catch both mistakes.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A retailer runs order intake in the cloud but keeps its warehouse database on premises, inside its own facilities. A new reporting worker needs order totals. A proposed infrastructure change opens the database to a broad source range. Review the change without deploying resources or spending money.</p>
<p><strong>Infrastructure as code</strong> means keeping desired resource settings in versioned files. Review the proposed plan against a drawing of the intended traffic, identity and storage boundaries. A network path gives connectivity. Application permissions still decide what someone can do.</p>
<h3 id="draw-approved-connections">Draw approved connections</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/OPS-03-46.svg" title="Open full-size diagram"><img width="353" height="694" loading="lazy" alt="OPS-03 diagram. Open full size in a new tab." src="diagrams/OPS-03-46.svg" /></a><p>Trace each arrow. The gateway authenticates stores, and the API limits access to their own orders. A reporting identity may call the totals endpoint. It has no database credentials. Only the backup job writes snapshots, which are saved copies of the database, to the approved regional vault. Keep restore access separate.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Compare the old and proposed plans. Two connections appear for the first time. The reporting worker may call the API on port 8443, so that change passes. The internet may now reach the database on port 5432, but only the private API has permission for that connection. The review therefore reports <code>reject internet database 5432</code>.</p>
<p>Save the Python example as <code>plan.py</code> and run <code>python3 plan.py</code>. These fictional rules stand in for a reviewed plan. Each tuple represents source, destination and TCP port. Compare effective new connections with the approved set.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py OPS-03</code>.</p>

<pre><code class="language-python">approved = {(<span class="hljs-string">"gateway"</span>, <span class="hljs-string">"api"</span>, <span class="hljs-number">8443</span>), (<span class="hljs-string">"api"</span>, <span class="hljs-string">"database"</span>, <span class="hljs-number">5432</span>),
            (<span class="hljs-string">"report"</span>, <span class="hljs-string">"api"</span>, <span class="hljs-number">8443</span>)}
before = approved - {(<span class="hljs-string">"report"</span>, <span class="hljs-string">"api"</span>, <span class="hljs-number">8443</span>)}
after = before | {(<span class="hljs-string">"report"</span>, <span class="hljs-string">"api"</span>, <span class="hljs-number">8443</span>), (<span class="hljs-string">"internet"</span>, <span class="hljs-string">"database"</span>, <span class="hljs-number">5432</span>)}
added = after - before
denied = added - approved
<span class="hljs-keyword">assert</span> (<span class="hljs-string">"report"</span>, <span class="hljs-string">"api"</span>, <span class="hljs-number">8443</span>) <span class="hljs-keyword">in</span> added
<span class="hljs-keyword">assert</span> (<span class="hljs-string">"report"</span>, <span class="hljs-string">"api"</span>, <span class="hljs-number">8443</span>) <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> denied
<span class="hljs-keyword">assert</span> denied == {(<span class="hljs-string">"internet"</span>, <span class="hljs-string">"database"</span>, <span class="hljs-number">5432</span>)}
<span class="hljs-keyword">for</span> src, dst, port <span class="hljs-keyword">in</span> <span class="hljs-built_in">sorted</span>(denied):
    <span class="hljs-built_in">print</span>(<span class="hljs-string">"reject"</span>, src, dst, port)</code></pre><pre><code class="language-text">reject internet database 5432</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>The reporting worker can reach the private API. Does that alone let it read every customer\u2019s order?</p>
<details>
<summary>Check your reasoning</summary><p>No. A successful network connection says the service is reachable. The API still needs to verify the worker\u2019s identity, allowed operations and customer scope.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Test both directions of the proposed change in ten minutes.</p>
<ol>
<li>Run <code>plan.py</code> once to see the unexpected path. Keep the original checks and append your experiment at the end.</li>
<li>Create <code>corrected</code> by subtracting the denied rules from <code>after</code>. Make a second set named <code>revised</code> that also removes the API-to-database rule.</li>
<li>Compare new additions against the approved set and compare required connections against <code>revised</code>. Print both results and decide whether to release.</li>
</ol>
<details>
<summary>Check your review</summary><p>The additions check misses removed access. Compare <code>approved - revised</code> for required missing paths too. Review routes, direction, identity policies and storage changes separately. A clean tuple comparison cannot establish that the private link works or that backups remain protected.</p>
<p>If <code>revised = corrected - {("api", "database", 5432)}</code>, then <code>(revised - before) - approved</code> is empty, yet <code>approved - revised</code> contains the missing API connection. Hold the release until the required path is restored.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes, earn one point each for identifying the public boundary, minimum worker access, a dangerous addition and a dangerous removal.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Ask the platform owner for a corrected plan. Verify a totals request and denied direct database access in an authorized test environment before release.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/hashicorp/terraform/blob/v1.10.0/website/docs/cli/commands/plan.mdx" target="_blank" rel="noopener noreferrer">Terraform plan reference</a> explains previewing changes before applying them.</li>
<li><a href="https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/services-networking/network-policies.md" target="_blank" rel="noopener noreferrer">Kubernetes network policies</a> distinguish inbound and outbound rules for workloads.</li>
</ul>
`}]},{id:"OPS-04",topic:"OPS",title:"Delivery pipelines and rollback",minutes:35,level:"Intermediate",goal:"Limit a release to one account and verify that turning it off leaves both older reads and writes working.",needs:["OPS-02","ENG-05"],questions:[{prompt:"Why promote the same build from testing to the first trial account?",choices:["It makes schema compatibility unnecessary","It avoids changing the program between verification and use","It guarantees business rules are correct"],correct:1,explanation:"Rebuilding between stages can introduce differences from the tested artifact."},{prompt:"Which check distinguishes these two versions immediately after rollout?",choices:["An urgent synthetic ticket reaches the on-call queue","The database accepts read requests","The service process exists"],correct:0,explanation:"The specific failure changes routing while the process and database are still working."},{prompt:"What should happen after the flag is disabled?",choices:["Erase deployment records","Expand immediately to all accounts","Reconcile earlier misroutes and verify current routing"],correct:2,explanation:"Restoring the previous behavior cannot undo actions already taken."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ with SQLite</p>
<p>A delivery pipeline is a repeatable sequence of checks and release steps. A rollback returns the service to a known working behavior. The database may already contain changes from the new release.</p>
<p>A school adds an optional emergency phone field. If an older form still submits a student\u2019s name and class, the database must know which fields those values belong to. Testing only the new form could leave the school unable to switch back.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A new routing rule should prioritize payment outages. A process can start successfully while sending urgent tickets to the wrong queue. Release to one fictional account first, then prove the previous behavior still works after a schema change.</p>
<p>A <strong>feature flag</strong> selects a behavior at runtime. A <strong>canary</strong> exposes a change to a small group before wider release. Reverting the flag can limit harm while the team decides whether to restore an older application build.</p>
<h3 id="rehearse-a-release">Rehearse a release</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/OPS-04-47.svg" title="Open full-size diagram"><img width="466" height="832" loading="lazy" alt="OPS-04 diagram. Open full size in a new tab." src="diagrams/OPS-04-47.svg" /></a><p>The artifact is the packaged program. Build it once and move that same version through testing and deployment. Test both applications against the expanded schema, meaning the new table layout. Keep existing columns available until old applications are retired. A <strong>smoke check</strong> is a short test of an important user action after deployment.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Send the same synthetic urgent ticket, ID 1, through each routing rule. Birch uses the original rule and reaches <code>on-call</code>. Alder has the new rule enabled and reaches <code>normal</code>. That difference fails the release check. Remove Alder from the enabled set and repeat the request. It now reaches <code>on-call</code> even with the new optional column still in the table.</p>
<p>Save the Python example as <code>release.py</code> and run <code>python3 release.py</code>. This simulation intentionally routes an urgent case incorrectly. It uses no live queues.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py OPS-04</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">import</span> sqlite3

db = sqlite3.<span class="hljs-title function_ invoke__">connect</span>(<span class="hljs-string">":memory:"</span>)
db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"CREATE TABLE tickets (id INTEGER PRIMARY KEY, priority TEXT)"</span>)
db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"INSERT INTO tickets VALUES (1, 'urgent')"</span>)
db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"ALTER TABLE tickets ADD COLUMN suggestion TEXT"</span>)
enabled = {<span class="hljs-string">"Alder"</span>}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">route</span>(<span class="hljs-params">account</span>):
    priority, = db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT priority FROM tickets WHERE id=1"</span>).<span class="hljs-title function_ invoke__">fetchone</span>()
    <span class="hljs-keyword">if</span> account <span class="hljs-keyword">in</span> enabled:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"normal"</span>
    <span class="hljs-keyword">return</span> <span class="hljs-string">"on-call"</span> <span class="hljs-keyword">if</span> priority == <span class="hljs-string">"urgent"</span> <span class="hljs-keyword">else</span> <span class="hljs-string">"normal"</span>

<span class="hljs-keyword">assert</span> route(<span class="hljs-string">"Birch"</span>) == <span class="hljs-string">"on-call"</span>
<span class="hljs-keyword">assert</span> route(<span class="hljs-string">"Alder"</span>) != <span class="hljs-string">"on-call"</span>
<span class="hljs-keyword">if</span> route(<span class="hljs-string">"Alder"</span>) != <span class="hljs-string">"on-call"</span>:
    enabled.<span class="hljs-title function_ invoke__">remove</span>(<span class="hljs-string">"Alder"</span>)
<span class="hljs-built_in">print</span>(<span class="hljs-string">"after rollback:"</span>, route(<span class="hljs-string">"Alder"</span>))
<span class="hljs-keyword">assert</span> route(<span class="hljs-string">"Alder"</span>) == <span class="hljs-string">"on-call"</span>
db.<span class="hljs-title function_ invoke__">close</span>()</code></pre><pre><code class="language-text">after rollback: on-call</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>A new build starts normally but sends an urgent case to the normal queue. What should the first release check report?</p>
<details>
<summary>Check your reasoning</summary><p>The business check failed. Disable the new behavior for the trial account and verify the same urgent input reaches the correct queue again.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Test whether an older writer still works. Allow ten minutes.</p>
<ol>
<li>In <code>release.py</code>, locate the last successful check after rollback. Insert the practice statements between it and <code>db.close()</code>.</li>
<li>Write ticket 2 with priority <code>normal</code> using just the two columns the old program knows. Read the new column for ticket 2 and check how SQLite represents an absent value in Python.</li>
<li>Read ticket 1 again. Then try the two-value insert without naming the columns in a separate run. Describe what could block a rollback.</li>
</ol>
<details>
<summary>Check compatibility</summary><p>Use <code>INSERT INTO tickets(id, priority) VALUES (2, 'normal')</code>. Selecting <code>suggestion</code> for ticket 2 should return SQL null. If an old insert supplies two unnamed values, SQLite expects all three columns. Fix the older writer before the migration or postpone the change.</p>
<p>After the named insert, <code>db.execute("SELECT suggestion FROM tickets WHERE id=2").fetchone()</code> returns <code>(None,)</code>. Ticket 1 should still have priority <code>urgent</code>. The two-value insert without a column list should fail with a column-count error.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes, score one point each for limiting exposure, checking behavior, testing old writes and describing how to reconcile earlier misroutes.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Tell support the flag is off. Review affected cases before declaring recovery. Disabling a flag cannot undo pages already sent.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/controllers/deployment.md" target="_blank" rel="noopener noreferrer">Kubernetes deployments</a> describe rollout history and what a rollback restores.</li>
<li><a href="https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/pods/probes.md" target="_blank" rel="noopener noreferrer">Kubernetes probes</a> explain readiness checks that complement a business-level test.</li>
</ul>
`}]},{id:"OPS-05",topic:"OPS",title:"Logs, metrics and distributed traces",minutes:30,level:"Intermediate",goal:"Use a request reference to separate time spent waiting in a queue from time spent doing work.",needs:["SYS-02","SEC-01"],questions:[{prompt:"Why can an API\u2019s 40 ms response coexist with 900 ms until visibility?",choices:["Every measurement must use seconds","The worker can finish long after acknowledgment","The API duration measures only the worker"],correct:1,explanation:"The initial response and the user-visible result mark different milestones."},{prompt:"Which field best connects one request\u2019s queue events to its worker events?",choices:["The customer\u2019s full email address","The total number of active workers","A unique request reference carried between the programs"],correct:2,explanation:"A shared reference links events without copying customer details."},{prompt:"What is the risk of using a different trace ID as a label for every metric sample?",choices:["The monitoring system may need a separate series per request","All measurements get averaged into one series","Logs and traces become impossible to correlate"],correct:0,explanation:"Each distinct label combination can create a series and increase storage or memory costs."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+</p>
<p>A request can trigger work in several programs. Put the same reference on related events so you can reconstruct one timeline even when other requests happen at the same time.</p>
<p>A restaurant accepts an order in two minutes. Food preparation starts at minute one and ends at minute ten. Adding two minutes and nine minutes would give eleven, but the customer waited ten. Part of preparation overlapped the acknowledgment.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A support agent waits nearly a second for a newly filed ticket to appear. The API reports success in 40 milliseconds. Both observations can be true. Find the missing time without logging the ticket subject or contact details.</p>
<h3 id="combine-three-signals">Combine three signals</h3><p>A <strong>metric</strong> summarizes measurements across many requests. A <strong>log</strong> records one event. A <strong>trace</strong> links work belonging to a request, including operations that continue after the caller receives a response.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/OPS-05-48.svg" title="Open full-size diagram"><img width="542" height="310" loading="lazy" alt="OPS-05 diagram. Open full size in a new tab." src="diagrams/OPS-05-48.svg" /></a><ol>
<li>Start with a histogram, a count of observations in each duration range. Use time from submission to visibility and group by service and outcome. Avoid putting a unique trace ID in metric labels. That creates a separate series for each request.</li>
<li>For one slow sample, use a trace ID that reveals no customer details to find related log entries in both services. Carry trace context in message metadata and connect the worker operation to the producer.</li>
<li>Calculate queue wait from enqueue to delivery. The API\u2019s final ten milliseconds overlap this interval. Adding every duration would overcount it.</li>
</ol>
`},{id:"worked-example",title:"Worked example",html:`<p>Follow only request <code>r7</code>. It enters the queue at 30 ms and reaches the worker at 830 ms, a wait of 800 ms. Indexing ends at 900 ms, so the worker spends another 70 ms. The queue accounts for most of the delay. The entry at 31 ms belongs to <code>r8</code> and cannot tell us anything about delivery of <code>r7</code>.</p>
<p>Save the Python example as <code>timeline.py</code> and run <code>python3 timeline.py</code>. The clocks share a simulated time origin. In real services, clock skew (differences between machine clocks) can distort elapsed times. Check that clocks are synchronized.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py OPS-05</code>.</p>

<pre><code class="language-python">events = [(<span class="hljs-string">"r7"</span>, <span class="hljs-string">"enqueue"</span>, <span class="hljs-number">30</span>), (<span class="hljs-string">"r8"</span>, <span class="hljs-string">"enqueue"</span>, <span class="hljs-number">31</span>),
          (<span class="hljs-string">"r7"</span>, <span class="hljs-string">"deliver"</span>, <span class="hljs-number">830</span>), (<span class="hljs-string">"r7"</span>, <span class="hljs-string">"indexed"</span>, <span class="hljs-number">900</span>)]

<span class="hljs-keyword">def</span> <span class="hljs-title function_">durations</span>(<span class="hljs-params">trace</span>):
    t = {stage: ms <span class="hljs-keyword">for</span> ref, stage, ms <span class="hljs-keyword">in</span> events <span class="hljs-keyword">if</span> ref == trace}
    <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> {<span class="hljs-string">"enqueue"</span>, <span class="hljs-string">"deliver"</span>, <span class="hljs-string">"indexed"</span>} &lt;= t.<span class="hljs-title function_ invoke__">keys</span>():
        <span class="hljs-keyword">return</span> <span class="hljs-literal">None</span>
    <span class="hljs-keyword">return</span> t[<span class="hljs-string">"deliver"</span>] - t[<span class="hljs-string">"enqueue"</span>], t[<span class="hljs-string">"indexed"</span>] - t[<span class="hljs-string">"deliver"</span>]

<span class="hljs-keyword">assert</span> durations(<span class="hljs-string">"r7"</span>) == (<span class="hljs-number">800</span>, <span class="hljs-number">70</span>)
<span class="hljs-keyword">assert</span> durations(<span class="hljs-string">"r8"</span>) <span class="hljs-keyword">is</span> <span class="hljs-literal">None</span>
<span class="hljs-built_in">print</span>(<span class="hljs-string">"queue and worker ms:"</span>, durations(<span class="hljs-string">"r7"</span>))</code></pre><pre><code class="language-text">queue and worker ms: (800, 70)</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>The log for <code>r8</code> has an enqueue event and no delivery event. Can you report a zero-millisecond wait?</p>
<details>
<summary>Check your reasoning</summary><p>No. The second timestamp is missing. The request could still be waiting, or its delivery event could have been lost. Mark the duration unknown.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Complete a second timeline in eight minutes.</p>
<ol>
<li>In <code>timeline.py</code>, keep the check that <code>durations("r8")</code> initially returns <code>None</code>. Add the new events after that assertion.</li>
<li>Append delivery for <code>r8</code> at 81 ms and indexing completion at 151 ms. Use the exact event names from <code>r7</code> and print the result of <code>durations("r8")</code>.</li>
<li>Compare wait and processing times across the two requests. Decide which follow-up measurement would help explain the difference.</li>
</ol>
<details>
<summary>Check the diagnosis</summary><p>The second trace waits 50 ms and indexes for 70 ms. Worker duration matches. Inspect queue depth and available workers around each delivery. Missing events previously meant incomplete evidence, never zero latency. Repeated stages from retries would require attempt IDs.</p>
<p>The new tuples are <code>("r8", "deliver", 81)</code> and <code>("r8", "indexed", 151)</code>. Request r7 waits 750 ms longer in the queue. Check pending work and worker availability before assuming the indexer is slow.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes, earn one point each for user-visible latency, trace correlation, avoiding overlap and a privacy-preserving log design.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Share queue wait with operations. Verify the next change against time to visibility across many tickets.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/signals/traces.md" target="_blank" rel="noopener noreferrer">OpenTelemetry traces</a> explains span relationships and trace context.</li>
<li><a href="https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/signals/metrics.md" target="_blank" rel="noopener noreferrer">OpenTelemetry metrics</a> discusses the cost of high-cardinality attributes.</li>
<li><a href="https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Logging_Cheat_Sheet.md" target="_blank" rel="noopener noreferrer">OWASP logging guidance</a> lists sensitive values to exclude.</li>
</ul>
`}]},{id:"OPS-06",topic:"OPS",title:"Reliability targets and incident response",minutes:30,level:"Field exercise",goal:"Calculate a monthly reliability allowance and decide when current customer impact requires an immediate alert.",needs:["OPS-05"],questions:[{prompt:"How many bad checks can a 99.9% target tolerate across 30,000 checks?",choices:["30","300","3"],correct:0,explanation:"The permitted bad fraction is 0.1%, or one per thousand."},{prompt:"The alert requires three consecutive missing or stale positions. Ages from 0 to 60 seconds are fresh. Which sequence triggers it?",choices:["61 seconds, missing, 65 seconds","Missing, 40 seconds, missing","61 seconds, 60 seconds, 65 seconds"],correct:0,explanation:"Ages 61 and 65 both exceed the limit, and the missing reading between them also counts as bad."},{prompt:"The last three checks are fresh again. How does this affect the earlier failures?",choices:["The monthly target is automatically met","The last three failures disappear from the budget","The immediate alert clears while prior bad checks stay counted"],correct:2,explanation:"Short-term alerting and monthly performance cover different time periods."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ for the example</p>
<p>A reliability target should describe something the user depends on. A monthly allowance helps the team evaluate performance over time. An alert tells an operator that a problem needs attention now.</p>
<p>Suppose a bakery promises 99 of every 100 pickups will be ready on time. With 500 pickups it can miss five. Even two delays in a row may justify checking the oven now because every order currently baking could be affected.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A dispatcher sees a green status page while trucks are following old routes. A successful request can return an outdated location. Define <strong>fresh</strong> as a scheduled check that finds a position with an age between 0 and 60 seconds inclusive. Every expected check counts. A missed check is bad too.</p>
<p>The customer\u2019s service level objective (SLO) is at least 99.9% fresh checks per month. The <strong>error budget</strong> is the number of bad checks they can tolerate while still meeting that goal.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/OPS-06-49.svg" title="Open full-size diagram"><img width="380" height="634" loading="lazy" alt="OPS-06 diagram. Open full size in a new tab." src="diagrams/OPS-06-49.svg" /></a>`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>For 30,000 scheduled checks in a fictional month, allow one bad result per thousand. Round down to whole events.</li>
<li>The prior part of the month has 26 bad checks. Read the latest five checks in chronological order. A missing value counts exactly once.</li>
<li>Track budget and paging separately. Paging means sending an urgent notification to the on-call person. Three consecutive bad samples at one site trigger a page even with budget left. An impossible negative age also counts as bad in this example.</li>
</ol>
<p>The five ages are 20 seconds, 60 seconds, 81 seconds, missing and 92 seconds. The first two pass. The final three fail in a row, so page the operator now. The monthly allowance is 30 bad checks. Subtract 26 earlier failures and these three to see why one bad check remains in the budget even as the alert fires.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py OPS-06</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">bad</span>(<span class="hljs-params">age</span>):
    <span class="hljs-keyword">return</span> age <span class="hljs-keyword">is</span> <span class="hljs-literal">None</span> <span class="hljs-keyword">or</span> age &lt; <span class="hljs-number">0</span> <span class="hljs-keyword">or</span> age &gt; <span class="hljs-number">60</span>

<span class="hljs-keyword">def</span> <span class="hljs-title function_">page</span>(<span class="hljs-params">ages</span>):
    <span class="hljs-keyword">return</span> <span class="hljs-built_in">len</span>(ages) &gt;= <span class="hljs-number">3</span> <span class="hljs-keyword">and</span> <span class="hljs-built_in">all</span>(bad(x) <span class="hljs-keyword">for</span> x <span class="hljs-keyword">in</span> ages[-<span class="hljs-number">3</span>:])

<span class="hljs-keyword">assert</span> <span class="hljs-keyword">not</span> bad(<span class="hljs-number">60</span>) <span class="hljs-keyword">and</span> bad(<span class="hljs-number">61</span>) <span class="hljs-keyword">and</span> bad(<span class="hljs-literal">None</span>)
<span class="hljs-keyword">assert</span> <span class="hljs-keyword">not</span> page([<span class="hljs-number">90</span>, <span class="hljs-number">95</span>]) <span class="hljs-keyword">and</span> page([<span class="hljs-number">65</span>, <span class="hljs-literal">None</span>, <span class="hljs-number">70</span>])
ages = [<span class="hljs-number">20</span>, <span class="hljs-number">60</span>, <span class="hljs-number">81</span>, <span class="hljs-literal">None</span>, <span class="hljs-number">92</span>]
remaining = <span class="hljs-number">30_000</span> // <span class="hljs-number">1000</span> - <span class="hljs-number">26</span> - <span class="hljs-built_in">sum</span>(<span class="hljs-built_in">map</span>(bad, ages))
<span class="hljs-built_in">print</span>(<span class="hljs-string">"Budget left"</span>, remaining, <span class="hljs-string">"Page"</span>, page(ages))</code></pre><pre><code class="language-text">Budget left 1 Page True</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>A scheduled check shows an age of exactly 60 seconds. The following check never arrives. How many bad checks should the report count?</p>
<details>
<summary>Check your reasoning</summary><p>One. The first sample meets the inclusive limit. The missing sample still belongs in the total and counts as bad.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Run an incident drill using the sample as the last five checks before 14:00 UTC. The 30,000 checks represent the full month\u2019s planned total.</p>
<ol>
<li>At 14:00 UTC, Depot 6 has failed its last three checks. Write a one-line alert naming the site, symptom, owner and first action.</li>
<li>Take two minutes to draft a customer update. Include what dispatch should do while the location feed is unreliable and when to expect the next update.</li>
<li>At 14:05 the next three ages are 25, 32 and 28. Add <code>print(page([25, 32, 28]))</code> to a scratch copy of the Python block and run it to test the alert condition. Decide which evidence you need before closing the incident.</li>
</ol>
<details>
<summary>Check your work</summary><p>\u201CDepot 6 location feed is stale for three checks. Fleet on-call, inspect the last source timestamp and queue depth.\u201D At 14:00 tell dispatch to verify routes by phone and promise an update at 14:05. The three fresh checks clear this paging condition. Verify a newly sent position on the dispatcher\u2019s screen, check the backlog has drained and ask dispatch to confirm. Fresh readings do not erase earlier failures. If all checks disappear, a separate monitor must detect the absent schedule.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take two minutes. Why page before the budget is spent? Score one point each for quantifying current harm, computing the remaining budget and giving a user-visible recovery check.</p>
`},{id:"handoff",title:"Handoff",html:`<p>The incident lead records the impact interval and gives fleet operations the next update time.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/slok/sloth/blob/main/examples/getting-started.yml" target="_blank" rel="noopener noreferrer">Sloth example</a> defines an event ratio and a 99.9% objective.</li>
<li><a href="https://github.com/prometheus/prometheus/blob/main/docs/configuration/alerting_rules.md" target="_blank" rel="noopener noreferrer">Prometheus alert rules</a> explain pending alerts and runbook annotations. The sample\u2019s consecutive-check rule is local.</li>
</ul>
`}]},{id:"OPS-07",topic:"OPS",title:"Recovery, backups and continuity",minutes:35,level:"Field exercise",goal:"Restore a backup and a sequence of later changes, then test the data-loss and service-restoration targets separately.",needs:["OPS-06","DAT-07"],questions:[{prompt:"Why compare the restored rows with a separate manifest?",choices:["The manifest makes the restore run faster","It removes the need for a backup","It reveals missing or changed records even if the final timestamp looks recent"],correct:2,explanation:"Independent expectations can detect gaps and incorrect values."},{prompt:"A log skips sequence 6 and resumes at 7. What does this exercise require?",choices:["Accept 7 and report its timestamp","Stop and investigate the missing sequence","Invent a replacement for 6"],correct:1,explanation:"Later entries cannot establish the state left by a missing write."},{prompt:"The database finished loading after six minutes but users could only submit jobs after twelve. Which duration matters for this RTO?",choices:["Twelve minutes","Six minutes","The age of the base backup"],correct:0,explanation:"The recovery target measures time until usable service returns."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ for the example</p>
<p>A snapshot records a point in time. A change log records later updates. To rebuild a trustworthy state, start from the snapshot and apply the later changes in order. An independent list of expected entries, called a manifest here, lets you check for gaps and incorrect values.</p>
<p>Suppose a ticket office saves a copy of its seating chart at noon. Seats 5 and 6 sell at 12:01 and 12:02. If the log contains only the second sale, the latest timestamp looks current, yet seat 5 could be sold twice.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A dispatch store fails at 10:15. A <strong>recovery point objective</strong> (RPO) limits how much recent data may be lost, here two minutes. A <strong>recovery time objective</strong> (RTO) limits the time until usable service returns, here ten minutes. An old backup can meet both targets if a separate log contains enough later writes and the restore finishes in time. Keep the replacement store isolated from live traffic until verification passes.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/OPS-07-50.svg" title="Open full-size diagram"><img width="514" height="625" loading="lazy" alt="OPS-07 diagram. Open full size in a new tab." src="diagrams/OPS-07-50.svg" /></a>`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>Use one synthetic write per minute, numbered 0 through 15. The snapshot includes minute zero. The copied log ends at minute 14.</li>
<li>Restore a copy. Replay entries in order and refuse to jump a missing sequence. Compare keys and payloads with the independent manifest.</li>
<li>Count all eight simulated minutes from detection at failure to a successful service check. The timestamps below represent a rehearsal, not a benchmark.</li>
</ol>
<p>The snapshot supplies <code>route-0</code> and the log supplies <code>route-1</code> through <code>route-14</code>. All 15 rows match the manifest. Only <code>route-15</code> is missing, a one-minute gap within the two-minute loss limit. Service returns at 10:23, eight minutes after the 10:15 failure. That also meets the ten-minute recovery limit.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py OPS-07</code>.</p>

<pre><code class="language-python">manifest = {i: <span class="hljs-string">f"route-<span class="hljs-subst">{i}</span>"</span> <span class="hljs-keyword">for</span> i <span class="hljs-keyword">in</span> <span class="hljs-built_in">range</span>(<span class="hljs-number">16</span>)}
snapshot = {<span class="hljs-number">0</span>: <span class="hljs-string">"route-0"</span>}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">restore</span>(<span class="hljs-params">log</span>):
    rows = snapshot.<span class="hljs-title function_ invoke__">copy</span>()
    <span class="hljs-keyword">for</span> seq, value <span class="hljs-keyword">in</span> log:
        <span class="hljs-keyword">if</span> seq != <span class="hljs-built_in">len</span>(rows) <span class="hljs-keyword">or</span> manifest.<span class="hljs-title function_ invoke__">get</span>(seq) != value:
            <span class="hljs-keyword">return</span> <span class="hljs-literal">None</span>
        rows[seq] = value
    <span class="hljs-keyword">return</span> rows

log = [(i, <span class="hljs-string">f"route-<span class="hljs-subst">{i}</span>"</span>) <span class="hljs-keyword">for</span> i <span class="hljs-keyword">in</span> <span class="hljs-built_in">range</span>(<span class="hljs-number">1</span>, <span class="hljs-number">15</span>)]
rows = restore(log)
<span class="hljs-keyword">assert</span> rows == {i: manifest[i] <span class="hljs-keyword">for</span> i <span class="hljs-keyword">in</span> <span class="hljs-built_in">range</span>(<span class="hljs-number">15</span>)}
<span class="hljs-keyword">assert</span> restore(log[<span class="hljs-number">1</span>:]) <span class="hljs-keyword">is</span> <span class="hljs-literal">None</span> <span class="hljs-keyword">and</span> restore([(<span class="hljs-number">1</span>, <span class="hljs-string">"wrong"</span>)]) <span class="hljs-keyword">is</span> <span class="hljs-literal">None</span>
loss, outage = <span class="hljs-number">15</span> - <span class="hljs-built_in">max</span>(rows), <span class="hljs-number">8</span>
<span class="hljs-built_in">print</span>(<span class="hljs-built_in">len</span>(rows), <span class="hljs-string">"rows"</span>, <span class="hljs-string">"lost minutes"</span>, loss, <span class="hljs-string">"meets targets"</span>, loss &lt;= <span class="hljs-number">2</span> <span class="hljs-keyword">and</span> outage &lt;= <span class="hljs-number">10</span>)</code></pre><pre><code class="language-text">15 rows lost minutes 1 meets targets True</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>The store was usable again nine minutes after failure but lost the last four minutes of writes. Which target did it meet?</p>
<details>
<summary>Check your reasoning</summary><p>The nine-minute recovery meets the ten-minute RTO. The four-minute data gap exceeds the two-minute RPO. Passing either check tells you little about the other.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Test a shorter log and slower recovery in a scratch copy of the example.</p>
<ol>
<li>Save the Python block as <code>restore.py</code> in a scratch directory. Keep the full manifest as the independent reference. Remove the last two entries from <code>log</code> before <code>rows = restore(log)</code>. Predict the last restored sequence and list the affected writes.</li>
<li>Adjust only the assertion for the expected restored rows. Keep the tests for a missing first log entry and an incorrect payload. Change the simulated outage from eight to eleven minutes.</li>
<li>Run <code>python3 restore.py</code> there. Record both target results, then draft a decision about when to send traffic to the restored store.</li>
</ol>
<details>
<summary>Check your work</summary><p>The last restored minute is 12. There are 13 rows and three lost writes, 13\u201315. Both targets fail. Keep the restored store isolated, search for another log copy and notify dispatch of the manual fallback. Never use a recent final timestamp as proof of completeness if a middle write is missing.</p>
<p>One edit is <code>log = log[:-2]</code> just before the restore. Use <code>range(13)</code> in the expected-rows assertion only. The final line becomes <code>13 rows lost minutes 3 meets targets False</code>. To repair the store, find the missing entries. Changing the manifest would only hide the gap.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes, justify a restore drill to a sponsor. Award one point each for independent time and data checks, evidence of a complete sequence and an explicit cutover decision.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Ask the recovery owner to attach the manifest comparison and measured duration to the next drill report.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/postgres/postgres/blob/master/doc/src/sgml/backup.sgml" target="_blank" rel="noopener noreferrer">PostgreSQL backup guide</a> explains base backups and continuous log archiving.</li>
<li><a href="https://github.com/etcd-io/website/blob/main/content/en/docs/v3.5/op-guide/recovery.md" target="_blank" rel="noopener noreferrer">etcd recovery</a> shows snapshot and restore mechanics for a different store. Use the actual database\u2019s supported recovery procedure.</li>
</ul>
`}]},{id:"OPS-08",topic:"OPS",title:"Kubernetes rollout and scaling",minutes:35,level:"Field exercise",goal:"Diagnose repeated restarts during startup and calculate how much healthy capacity a queue needs.",needs:["OPS-04","OPS-06"],questions:[{prompt:"With a check every ten seconds starting at second 10, when is a 75-second warmup first observed as complete?",choices:["Second 70","Second 80","Second 75"],correct:1,explanation:"The first check at or after 75 seconds is the eighth one."},{prompt:"What makes a slow shared dependency a poor liveness signal?",choices:["It proves that initialization has finished","It always raises local CPU usage","Every healthy worker might restart against the same unavailable dependency"],correct:2,explanation:"Restarting all workers can remove available capacity without repairing the dependency."},{prompt:"If 301 jobs wait and the target is at most 50 per ready worker, how many ready workers are needed?",choices:["Seven","Five","Six"],correct:0,explanation:"Six can cover only 300 at that target. Round the required count up."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ for the example</p>
<p>Kubernetes runs containers in units called pods. A probe is a repeated health check. Its purpose determines what happens when the check fails. A replica is another copy of a workload, useful only once it can process work.</p>
<p>A kitchen oven takes twenty minutes to warm up. Resetting it for being cold at minute five means it will never be ready. Let it finish heating, keep orders away until then and separately watch for faults once it is running.</p>
`},{id:"scenario",title:"Scenario",html:`<p>After a rollout, a search worker takes 75 seconds to warm its index. The containers in the new pods restart before doing useful work. Probe failures mean different things depending on the question being asked.</p>
<ul>
<li><strong>Startup</strong> asks whether initialization has finished. It delays the other probes until it succeeds.</li>
<li><strong>Liveness</strong> asks whether a running container needs restarting. A slow downstream search service alone is a poor reason to restart every worker.</li>
<li><strong>Readiness</strong> controls whether the pod should receive normal service traffic. A failed check can remove traffic while the process keeps running.</li>
</ul>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/OPS-08-51.svg" title="Open full-size diagram"><img width="436" height="538" loading="lazy" alt="OPS-08 diagram. Open full size in a new tab." src="diagrams/OPS-08-51.svg" /></a>`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>Inspect these fictional observations. At 10, 20 and 30 seconds the application reports \u201Cloading index\u201D and the pod records a failed health check. At 30 seconds the container restarts. The same pattern repeats. Those timings support a short startup allowance as the cause. An out-of-memory termination would call for a different investigation. This exercise needs no cluster.</li>
<li>Model a check every ten seconds, beginning ten seconds after launch. Compare a short liveness-only configuration to a longer startup allowance. The simulator assumes instant probes on a fixed clock. Here <code>ready</code> means warmup was observed. A real pod may still need a separate readiness check.</li>
</ol>
<p>For a 75-second warmup, three failed checks trigger a restart at second 30. With a startup allowance of twelve failed checks, the worker can finish loading. The check at second 70 still fails, but the one at second 80 sees the completed index. The worker can now proceed to its separate readiness check.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py OPS-08</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">warmup</span>(<span class="hljs-params">seconds, max_failures</span>):
    <span class="hljs-keyword">for</span> attempt <span class="hljs-keyword">in</span> <span class="hljs-built_in">range</span>(<span class="hljs-number">1</span>, max_failures + <span class="hljs-number">1</span>):
        <span class="hljs-keyword">if</span> attempt * <span class="hljs-number">10</span> &gt;= seconds:
            <span class="hljs-keyword">return</span> <span class="hljs-string">"ready"</span>, attempt * <span class="hljs-number">10</span>
    <span class="hljs-keyword">return</span> <span class="hljs-string">"restart"</span>, max_failures * <span class="hljs-number">10</span>

<span class="hljs-keyword">assert</span> warmup(<span class="hljs-number">30</span>, <span class="hljs-number">3</span>) == (<span class="hljs-string">"ready"</span>, <span class="hljs-number">30</span>)
<span class="hljs-keyword">assert</span> warmup(<span class="hljs-number">31</span>, <span class="hljs-number">3</span>) == (<span class="hljs-string">"restart"</span>, <span class="hljs-number">30</span>)
<span class="hljs-built_in">print</span>(warmup(<span class="hljs-number">75</span>, <span class="hljs-number">3</span>), warmup(<span class="hljs-number">75</span>, <span class="hljs-number">12</span>))</code></pre><pre><code class="language-text">('restart', 30) ('ready', 80)</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>A pod finishes startup but temporarily cannot serve requests. Its process is still healthy. Which check can keep traffic away while it recovers?</p>
<details>
<summary>Check your reasoning</summary><p>Readiness. A failed readiness check can remove the pod from normal service traffic while leaving the program running.</p>
</details><h3 id="2-hands-on-task">2. Hands-on task</h3><p>Draft a rollout plan for a build that now needs 130 seconds to initialize.</p>
<ol>
<li>In a scratch copy, add <code>print(warmup(130, 12))</code>. Predict the last allowed check time and run it. Try a second threshold that leaves extra time beyond the first successful check.</li>
<li>There are 300 pending jobs and a target of 50 per ready worker. Calculate the required count, assuming one worker per replica. Four replicas exist. List what you need to measure before adding more.</li>
<li>Decide whether to pause, restore an earlier revision or scale now. Include a check that would justify resuming rollout.</li>
</ol>
<details>
<summary>Check your work</summary><p>At 120 seconds the revised check still restarts the container. Pause further expansion, check compatibility with any data migration and restore the previous good revision if safe. Confirm the previous workers process a new search. Choose a startup allowance longer than measured slow starts, then try it on one replica. The simple backlog target suggests six workers. Two more replicas that restart repeatedly cannot clear the queue. First restore readiness, then monitor backlog age and throughput.</p>
<p>For instance, <code>warmup(130, 15)</code> reports <code>('ready', 130)</code> with a 150-second allowance in this simplified model. Check queue age, successful jobs and actual ready count before adding more copies.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In 90 seconds, distinguish three probes and propose a scaling signal. Give one point per correct probe consequence and one for explaining why queue age matters when CPU is low.</p>
`},{id:"handoff",title:"Handoff",html:`<p>The release owner records image version, restart count, ready capacity and one completed search before lifting the pause.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/pods/probes.md" target="_blank" rel="noopener noreferrer">Kubernetes probe concepts</a> distinguish failed readiness from restart conditions.</li>
<li><a href="https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/controllers/deployment.md" target="_blank" rel="noopener noreferrer">Deployment guide</a> covers rollout status and undo.</li>
<li><a href="https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale.md" target="_blank" rel="noopener noreferrer">Horizontal Pod Autoscaling</a> explains metric-based scaling and stabilization.</li>
</ul>
`}]},{id:"AIM-01",topic:"AIM",title:"Machine learning and baselines",minutes:30,level:"Beginner",goal:"Compare two ways to flag urgent messages and spot a test that gives one an unfair advantage.",needs:["DSC-01","ENG-02"],questions:[{prompt:"What split best tests a first deployment at a new branch?",choices:["Randomly reserve requests from every branch.","Reserve an entire unseen branch.","Reserve the last hour of a familiar branch."],correct:1,explanation:"A new branch may have its own language and practices. A group split tests that change."},{prompt:"A rule misses one incident that appears six times. You care about distinct incidents. How many misses should you record?",choices:["One","Five","Six"],correct:0,explanation:"Group by the account and incident identifiers before counting."},{prompt:"You change a rule after seeing every test error. What evidence should you seek next?",choices:["A random reordering of those errors","The revised score on the same errors","A score on previously unseen cases"],correct:2,explanation:"The old test influenced the rule, so the new score on those cases can be optimistic."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know how to read a list of records and define a customer goal. Use Python 3.10+ offline.</p>
<p>A classifier assigns a category using information available when a request arrives. A <strong>label</strong> is the answer a person has checked. Keep some labeled examples out of development so you can see how the classifier handles fresh material.</p>
<p>Imagine sorting damaged parcels by their photos. A bright sticker added after inspection gives away the decision. It would make a training result look impressive but would be missing from every new photo. This is <strong>data leakage</strong>.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A printer service wants an urgent queue for branches that cannot ship. A team offers a trained classifier. Can it beat the current rule on a customer it has never seen? All messages and predictions here are invented.</p>
<h3 id="how-it-works">How it works</h3><p>A <strong>baseline</strong> is the simplest system worth replacing. A trained classifier learns from labeled examples. Give both the same unseen cases and count their errors. A branch name or a copied incident can make memorization look like skill.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/AIM-01-52.svg" title="Open full-size diagram"><img width="732" height="154" loading="lazy" alt="AIM-01 diagram. Open full size in a new tab." src="diagrams/AIM-01-52.svg" /></a><p>Keep Oak out of training and every choice made during development, including how you prepare inputs and which score counts as urgent. Reserve entire accounts because a new customer is the target. A future-week forecast would call for a time split instead. Within a split, count each incident once.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Each row contains an account, incident number, first message and human label. A label of 1 means urgent. Pine incident 1 and Oak incident 2 each appear twice. Keep Pine for development and count each Oak incident only once in the test.</p>
<table>
<thead>
<tr>
<th>Oak incident</th>
<th>Human decision</th>
<th>Rule matching \u201Cdown\u201D</th>
<th>Simulated classifier</th>
</tr>
</thead>
<tbody><tr>
<td>2 \xB7 cannot ship</td>
<td>Urgent</td>
<td>Routine</td>
<td>Urgent</td>
</tr>
<tr>
<td>3 \xB7 download form</td>
<td>Routine</td>
<td>Urgent</td>
<td>Routine</td>
</tr>
<tr>
<td>4 \xB7 ink price</td>
<td>Routine</td>
<td>Routine</td>
<td>Urgent</td>
</tr>
</tbody></table>
<p>The rule misses \u201Ccannot ship\u201D and finds \u201Cdown\u201D inside \u201Cdownload\u201D, so it gets only one of three right. The classifier gets two right but raises a false alarm on ink prices. Its predictions were recorded before scoring. No model training is needed for this comparison.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py AIM-01</code>.</p>

<pre><code class="language-python">rows = [(<span class="hljs-string">"Pine"</span>, <span class="hljs-number">1</span>, <span class="hljs-string">"printer down"</span>, <span class="hljs-number">1</span>),
        (<span class="hljs-string">"Pine"</span>, <span class="hljs-number">1</span>, <span class="hljs-string">"printer down"</span>, <span class="hljs-number">1</span>),
        (<span class="hljs-string">"Oak"</span>, <span class="hljs-number">2</span>, <span class="hljs-string">"cannot ship"</span>, <span class="hljs-number">1</span>),
        (<span class="hljs-string">"Oak"</span>, <span class="hljs-number">2</span>, <span class="hljs-string">"cannot ship"</span>, <span class="hljs-number">1</span>),
        (<span class="hljs-string">"Oak"</span>, <span class="hljs-number">3</span>, <span class="hljs-string">"download form"</span>, <span class="hljs-number">0</span>),
        (<span class="hljs-string">"Oak"</span>, <span class="hljs-number">4</span>, <span class="hljs-string">"ink price"</span>, <span class="hljs-number">0</span>)]
train = {r[:<span class="hljs-number">2</span>] <span class="hljs-keyword">for</span> r <span class="hljs-keyword">in</span> rows <span class="hljs-keyword">if</span> r[<span class="hljs-number">0</span>] == <span class="hljs-string">"Pine"</span>}
test = {r[:<span class="hljs-number">2</span>]: r[<span class="hljs-number">2</span>:] <span class="hljs-keyword">for</span> r <span class="hljs-keyword">in</span> rows <span class="hljs-keyword">if</span> r[<span class="hljs-number">0</span>] == <span class="hljs-string">"Oak"</span>}
<span class="hljs-keyword">assert</span> train.<span class="hljs-title function_ invoke__">isdisjoint</span>(test) <span class="hljs-keyword">and</span> <span class="hljs-built_in">len</span>(test) == <span class="hljs-number">3</span>
model = {(<span class="hljs-string">"Oak"</span>, <span class="hljs-number">2</span>): <span class="hljs-number">1</span>, (<span class="hljs-string">"Oak"</span>, <span class="hljs-number">3</span>): <span class="hljs-number">0</span>, (<span class="hljs-string">"Oak"</span>, <span class="hljs-number">4</span>): <span class="hljs-number">1</span>}
rule = <span class="hljs-keyword">lambda</span> msg: <span class="hljs-built_in">int</span>(<span class="hljs-string">"down"</span> <span class="hljs-keyword">in</span> msg)
<span class="hljs-keyword">assert</span> rule(<span class="hljs-string">"download form"</span>) == <span class="hljs-number">1</span> <span class="hljs-keyword">and</span> rule(<span class="hljs-string">"cannot ship"</span>) == <span class="hljs-number">0</span>
<span class="hljs-built_in">print</span>(<span class="hljs-string">"rule correct"</span>, <span class="hljs-built_in">sum</span>(rule(m) == y <span class="hljs-keyword">for</span> m, y <span class="hljs-keyword">in</span> test.<span class="hljs-title function_ invoke__">values</span>()))
<span class="hljs-built_in">print</span>(<span class="hljs-string">"model correct"</span>, <span class="hljs-built_in">sum</span>(model[k] == test[k][<span class="hljs-number">1</span>] <span class="hljs-keyword">for</span> k <span class="hljs-keyword">in</span> test))</code></pre><pre><code class="language-text">rule correct 1
model correct 2</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Oak sends urgent incident 2 twice, routine incident 3 once and routine incident 4 once. How many distinct urgent Oak incidents need a response?</p>
<details>
<summary>Check your reasoning</summary><p>One. Both \u201Ccannot ship\u201D rows refer to incident 2. Treating them as separate emergencies would count the same mistake twice.</p>
</details><h3 id="2-improve-the-rule-in-five-minutes">2. Improve the rule in five minutes</h3><ol>
<li>In a scratch copy, keep the original rule and write <code>revised(msg)</code>. Match \u201Cdown\u201D as a whole word or \u201Ccannot ship\u201D as a phrase.</li>
<li>Use the existing sum for the rule score with <code>revised(m)</code>. Record the score out of three and one new message the rule could miss.</li>
<li>Mark which input you must exclude from training, the initial message or the eventual escalation queue. Identify where to test your revision next.</li>
</ol>
<details>
<summary>Check your work</summary><p>Try <code>return int("down" in msg.split() or "cannot ship" in msg)</code> inside a new rule function. It scores 3/3. That estimate is optimistic because you saw Oak while revising it. Test on a fresh account. The eventual queue leaks the answer because it is assigned after routing.
For a new failure, try \u201Cnothing prints\u201D. This rule misses it. Keep that example for development and reserve a separate customer for the next comparison.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> Would you deploy the classifier after the comparison? What if one branch supplied most rows? Score one point for each item.</p>
<ul>
<li>Explain the duplicate risk.</li>
<li>Name the downstream field.</li>
<li>Request another held-out account and a count of missed outages.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Tell dispatch that the original rule caught fewer cases correctly here. Have the evaluation owner compare missed outages across fresh branches before changing the queue.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/scikit-learn/scikit-learn/blob/main/doc/common_pitfalls.rst" target="_blank" rel="noopener noreferrer">scikit-learn pitfalls</a> explains how unavailable features and preprocessing can leak test information.</li>
<li><a href="https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/cross_validation.rst" target="_blank" rel="noopener noreferrer">Group cross-validation</a> shows how to reserve all records of a group together.</li>
</ul>
`}]},{id:"AIM-02",topic:"AIM",title:"Tokens, attention and generation",minutes:30,level:"Beginner",goal:"Explain how a model chooses the next piece of text and leave room for its reply.",needs:["AIM-01"],questions:[{prompt:"What does an embedding supply in this example?",choices:["The maximum length of the reply","A numerical representation of a token","The next random draw"],correct:1,explanation:"The table turns each ID into a pair of numbers that the weighted average can combine."},{prompt:"The same prompt produces two different replies. Which observation is consistent with sampling?",choices:["Different draws can select different tokens from unchanged probabilities.","The model must have learned from the first request.","Each reply must have used a different vocabulary."],correct:0,explanation:"Giving several tokens positive probability permits several outcomes."},{prompt:"A window holds 40 tokens. Instructions and framing take 9, the case takes 18 and the reply needs 10. How many remain for examples?",choices:["3","9","13"],correct:0,explanation:"The three commitments total 37, leaving three slots."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know simple averages and the purpose of a baseline. Use Python 3.10+ offline.</p>
<p>A <strong>token</strong> is a piece of text that a particular model recognizes. It can be shorter than a word. A model's <strong>context window</strong> limits how many tokens it can work with at once, including the answer in this exercise.</p>
<p>A meeting summary tool can use 100 units. The notes take 70 and the instructions take 10. If the summary needs 15, there are only 5 left for an example. Adding a second example of 8 units would push the request over budget.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A help desk wants a short shipping update. Long demonstrations sometimes crowd out the actual reply. Trace one generation step and allocate enough room for the answer.</p>
<h3 id="how-it-works">How it works</h3><p>A tokenizer divides text into tokens and looks up a numeric ID for each one. An embedding maps each ID to numbers. Attention assigns weights to earlier or current positions, mixing information relevant to the current prediction. A model converts the result into scores and then a probability distribution for the next token. It repeats with the chosen token appended.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/AIM-02-53.svg" title="Open full-size diagram"><img width="650" height="165" loading="lazy" alt="AIM-02 diagram. Open full size in a new tab." src="diagrams/AIM-02-53.svg" /></a><p>The loop grows the sequence. The relative importance of the earlier tokens can change at each step. Greedy decoding chooses a most likely token. Sampling can select a less likely token from that distribution, so repeated requests can diverge.</p>
`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>Give \u201Cparcel\u201D the pair (1, 0) and \u201Clate\u201D the pair (0, 1). Weight the first by 0.25 and the second by 0.75. Adding the weighted pairs gives (0.25, 0.75), so the second coordinate dominates.</li>
<li>For this illustration only, use those numbers directly as probabilities for \u201Carrived\u201D and \u201Cdelayed\u201D. A draw of 0.10 falls in the first quarter and selects \u201Carrived\u201D. A draw of 0.80 selects \u201Cdelayed\u201D.</li>
<li>Budget the shared window of 16 units. Subtract six for instructions, two for \u201Cparcel late\u201D and four for the reply. Four units remain for examples.</li>
</ol>
<p>This teaching model counts words and leaves out the extra computations that real models use to transform vectors, track word order and format messages.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py AIM-02</code>.</p>

<pre><code class="language-python">words = <span class="hljs-string">"parcel late"</span>.<span class="hljs-title function_ invoke__">split</span>()
ids = [{<span class="hljs-string">"parcel"</span>: <span class="hljs-number">0</span>, <span class="hljs-string">"late"</span>: <span class="hljs-number">1</span>}[w] <span class="hljs-keyword">for</span> w <span class="hljs-keyword">in</span> words]
table = [(<span class="hljs-number">1</span>, <span class="hljs-number">0</span>), (<span class="hljs-number">0</span>, <span class="hljs-number">1</span>)]
vectors = [table[i] <span class="hljs-keyword">for</span> i <span class="hljs-keyword">in</span> ids]
weights = [<span class="hljs-number">0.25</span>, <span class="hljs-number">0.75</span>]
context = [<span class="hljs-built_in">sum</span>(w * v[j] <span class="hljs-keyword">for</span> w, v <span class="hljs-keyword">in</span> <span class="hljs-built_in">zip</span>(weights, vectors))
           <span class="hljs-keyword">for</span> j <span class="hljs-keyword">in</span> <span class="hljs-built_in">range</span>(<span class="hljs-number">2</span>)]
<span class="hljs-keyword">assert</span> context == [<span class="hljs-number">0.25</span>, <span class="hljs-number">0.75</span>]
<span class="hljs-comment"># Treat these normalized coordinates as toy probabilities.</span>
<span class="hljs-keyword">def</span> <span class="hljs-title function_">draw</span>(<span class="hljs-params">u</span>):
    <span class="hljs-keyword">return</span> <span class="hljs-string">"arrived"</span> <span class="hljs-keyword">if</span> u &lt; context[<span class="hljs-number">0</span>] <span class="hljs-keyword">else</span> <span class="hljs-string">"delayed"</span>

<span class="hljs-keyword">def</span> <span class="hljs-title function_">fits</span>(<span class="hljs-params">examples</span>):
    <span class="hljs-keyword">return</span> <span class="hljs-number">6</span> + <span class="hljs-built_in">len</span>(words) + examples + <span class="hljs-number">4</span> &lt;= <span class="hljs-number">16</span>

<span class="hljs-keyword">assert</span> fits(<span class="hljs-number">4</span>) <span class="hljs-keyword">and</span> <span class="hljs-keyword">not</span> fits(<span class="hljs-number">5</span>)
<span class="hljs-built_in">print</span>(ids, context)
<span class="hljs-built_in">print</span>(draw(<span class="hljs-number">0.1</span>), draw(<span class="hljs-number">0.8</span>))
<span class="hljs-built_in">print</span>(<span class="hljs-string">"example allowance"</span>, <span class="hljs-number">16</span> - <span class="hljs-number">6</span> - <span class="hljs-built_in">len</span>(words) - <span class="hljs-number">4</span>)</code></pre><pre><code class="language-text">[0, 1] [0.25, 0.75]
arrived delayed
example allowance 4</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>The rule chooses \u201Carrived\u201D for draws below 0.25 and \u201Cdelayed\u201D otherwise. If a draw is 0.20, which reply does <code>draw</code> choose? What about exactly 0.25?</p>
<details>
<summary>Check your reasoning</summary><p>The first quarter of the interval selects \u201Carrived\u201D. A draw of 0.25 selects \u201Cdelayed\u201D because the comparison is strictly less than 0.25.</p>
</details><h3 id="2-budget-a-longer-reply-in-five-minutes">2. Budget a longer reply in five minutes</h3><ol>
<li>In a copy, increase the output allowance from four to six in both the <code>fits</code> function and the final printed calculation.</li>
<li>Find the largest example size that fits. Change the two checks so the first accepts that size and the second rejects one more.</li>
<li>Rerun the example. Sketch where a real tokenizer would replace the word count and list one more source of overhead.</li>
</ol>
<details>
<summary>Check your work</summary><p>The instruction and case consume eight. Six output units leave two for examples. Check <code>fits(2)</code> and reject three. If an API still truncates, count the actual model's tokens including role labels and tool definitions. Word counts break on punctuation and multilingual input.
The last line should say <code>example allowance 2</code>. The two selected words stay the same because budgeting does not change the supplied draws.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> Why can two replies differ? What changes when the prompt doubles? Score one point for each item.</p>
<ul>
<li>Trace one token through attention.</li>
<li>Contrast fixed selection with sampling.</li>
<li>Reserve generation space before adding examples.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Ask the platform owner to measure real formatted prompt lengths and truncations. These invented probabilities illustrate variability and cannot establish shipping status.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/openai/tiktoken/blob/main/README.md" target="_blank" rel="noopener noreferrer">OpenAI tiktoken</a> documents model-specific encodings and byte-pair tokenization.</li>
<li><a href="https://github.com/huggingface/course/blob/main/chapters/en/chapter1/4.mdx" target="_blank" rel="noopener noreferrer">Hugging Face course</a> introduces attention layers and transformer architectures.</li>
<li><a href="https://github.com/huggingface/transformers/blob/main/docs/source/en/generation_strategies.md" target="_blank" rel="noopener noreferrer">Transformers generation strategies</a> describes greedy selection and sampling.</li>
</ul>
`}]},{id:"AIM-03",topic:"AIM",title:"Model choice and hosting",minutes:30,level:"Intermediate",goal:"Select a hosting option that meets every customer requirement and explain why a cheaper option can fail.",needs:["AIM-02","SEC-01"],questions:[{prompt:"A managed model costs half as much but lacks required residency approval. How should you classify it?",choices:["Pending approval and ineligible for this pilot","Eligible if ten cases pass","Eligible if responses are fast"],correct:0,explanation:"The customer made data location a condition of use."},{prompt:"Why should prediction lists follow the same case order as the labels?",choices:["The fastest responses should appear first.","Sorting predictions by label removes duplicate cases.","Each comparison must pair the prediction with its own case."],correct:2,explanation:"Misaligned rows can reward incorrect answers and punish correct ones."},{prompt:"An eligible device just meets the delay requirement in ten runs. What is the most useful next measurement?",choices:["The mean delay after dropping slow responses","Tail latency under expected simultaneous traffic","License text length"],correct:1,explanation:"Long delays often arise under load. Removing them would hide the risk."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know token budgets and customer data boundaries. Use Python 3.10+ offline.</p>
<p>Hosting determines where software runs and who looks after it. A <strong>managed endpoint</strong> is a service you call while a provider operates it. A model license describes permitted uses. Each needs its own review.</p>
<p>A school may approve a server in its building but download a model licensed only for research. A paid tutoring service still needs permission for commercial use. A server's location cannot answer that licensing question.</p>
`},{id:"scenario",title:"Scenario",html:`<p>An insurer wants to sort incoming claims. Policy text must stay on approved infrastructure. Procurement needs a shortlist by Friday. A managed endpoint, a small laptop model and a larger model on rented private hardware are available for comparison.</p>
<h3 id="how-it-works">How it works</h3><p><strong>Open weights</strong> describe access to model parameters. <strong>Local</strong> describes where computation runs. A model can be both. Check the actual license for commercial use and review retention, logging and network paths separately.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/AIM-03-54.svg" title="Open full-size diagram"><img width="1098" height="89" loading="lazy" alt="AIM-03 diagram. Open full size in a new tab." src="diagrams/AIM-03-54.svg" /></a><p>All entries below are simulated. The managed option lacks residency approval, meaning the customer has yet to approve where its data would be processed or stored. The other two have hypothetical local approvals. Only the laptop and managed licenses have cleared review. Dollar costs include an assumed share of hosting and staff time for ten requests. No benchmark or vendor quote is implied.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Use the same ten claims for every option. The reference labels are <code>1100101010</code>, where 1 means an adjuster must review the claim and 0 means routine handling. The laptop predicts <code>1100101011</code>. Only the last decision differs, so it gets nine right.</p>
<p>Require at least nine correct answers, a maximum observed delay of 800 ms and both approvals.</p>
<table>
<thead>
<tr>
<th>Option</th>
<th>Correct</th>
<th>Slowest reply</th>
<th>Cost per ten</th>
<th>Decision</th>
</tr>
</thead>
<tbody><tr>
<td>Managed</td>
<td>10</td>
<td>350 ms</td>
<td>$0.12</td>
<td>Hold for residency approval</td>
</tr>
<tr>
<td>Laptop</td>
<td>9</td>
<td>720 ms</td>
<td>$0.18</td>
<td>Eligible for pilot</td>
</tr>
<tr>
<td>Private</td>
<td>10</td>
<td>500 ms</td>
<td>$0.31</td>
<td>Hold for license approval</td>
</tr>
</tbody></table>
<p>Only the laptop meets every condition. The managed option costs less, but the customer has yet to approve where its data would go.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py AIM-03</code>.</p>

<pre><code class="language-python">truth = <span class="hljs-string">"1100101010"</span>
<span class="hljs-comment"># predictions, residency, license, worst ms, dollars per ten</span>
options = {
    <span class="hljs-string">"managed"</span>: (<span class="hljs-string">"1100101010"</span>, <span class="hljs-literal">False</span>, <span class="hljs-literal">True</span>, <span class="hljs-number">350</span>, <span class="hljs-number">0.12</span>),
    <span class="hljs-string">"laptop"</span>:  (<span class="hljs-string">"1100101011"</span>, <span class="hljs-literal">True</span>, <span class="hljs-literal">True</span>, <span class="hljs-number">720</span>, <span class="hljs-number">0.18</span>),
    <span class="hljs-string">"private"</span>: (<span class="hljs-string">"1100101010"</span>, <span class="hljs-literal">True</span>, <span class="hljs-literal">False</span>, <span class="hljs-number">500</span>, <span class="hljs-number">0.31</span>),
}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">assess</span>(<span class="hljs-params">pred, resident, licensed, ms, cost</span>):
    correct = <span class="hljs-built_in">sum</span>(a == b <span class="hljs-keyword">for</span> a, b <span class="hljs-keyword">in</span> <span class="hljs-built_in">zip</span>(pred, truth, strict=<span class="hljs-literal">True</span>))
    allowed = resident <span class="hljs-keyword">and</span> licensed <span class="hljs-keyword">and</span> correct &gt;= <span class="hljs-number">9</span> <span class="hljs-keyword">and</span> ms &lt;= <span class="hljs-number">800</span>
    <span class="hljs-keyword">return</span> correct, allowed, cost

<span class="hljs-keyword">for</span> name, row <span class="hljs-keyword">in</span> options.<span class="hljs-title function_ invoke__">items</span>():
    <span class="hljs-built_in">print</span>(name, *assess(*row))
<span class="hljs-keyword">assert</span> assess(*options[<span class="hljs-string">"laptop"</span>])[<span class="hljs-number">1</span>]
<span class="hljs-keyword">assert</span> <span class="hljs-keyword">not</span> assess(*options[<span class="hljs-string">"private"</span>])[<span class="hljs-number">1</span>]</code></pre><pre><code class="language-text">managed 10 False 0.12
laptop 9 True 0.18
private 10 False 0.31</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>The private option gets all ten answers right in the original table. Why does it fail?</p>
<details>
<summary>Check your reasoning</summary><p>Its commercial license has not cleared review. The eligibility calculation requires every condition to hold.</p>
</details><h3 id="2-revisit-the-shortlist-in-five-minutes">2. Revisit the shortlist in five minutes</h3><ol>
<li>Give the private option license approval and change the laptop's worst delay from 720 to 900 ms in a copy of <code>options</code>.</li>
<li>Predict which eligibility flags will change. Adjust the two assertions to check the revised decision, then run the copy.</li>
<li>Recommend one option and name a performance measurement you still need before purchase.</li>
</ol>
<details>
<summary>Check your work</summary><p>Only private hosting passes, at $0.31 per batch. A ranking by accuracy alone would still admit the unapproved endpoint. Investigate slower laptop runs by separating initial loading from repeated requests. Retest with realistic concurrency and input lengths.
The laptop assertion should now check <code>not assess(*options["laptop"])[1]</code>. The private assertion should check <code>assess(*options["private"])[1]</code>.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> An executive wants the cheapest provider. The security reviewer asks where prompts are logged. Respond to both. Score one point for each item.</p>
<ul>
<li>State a measurable quality floor.</li>
<li>Keep the two approval checks separate.</li>
<li>Name missing operational evidence.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Recommend a controlled laptop pilot under the original assumptions. Have procurement verify terms and operations measure real response times and utilization before purchase.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/microsoft/generative-ai-for-beginners/blob/main/02-exploring-and-comparing-different-llms/README.md" target="_blank" rel="noopener noreferrer">Microsoft model comparison</a> distinguishes provider terms, artifact availability and deployment control.</li>
<li><a href="https://github.com/ggml-org/llama.cpp/blob/master/README.md" target="_blank" rel="noopener noreferrer">llama.cpp</a> illustrates how a single inference runtime can support local and cloud hardware.</li>
</ul>
`}]},{id:"AIM-04",topic:"AIM",title:"Prompt design and structured responses",minutes:25,level:"Beginner",goal:"Extract a supported number from a message and route uncertain cases to a person.",needs:["AIM-02","INT-01"],questions:[{prompt:"Why distinguish an unknown count from zero?",choices:["Unknown always means the source is unreadable.","Zero is never valid JSON.","Zero asserts a quantity while unknown marks missing evidence."],correct:2,explanation:"The source can be readable yet omit a quantity."},{prompt:"The response parses and contains a count but no quote key. Which check fails first?",choices:["Shape","Evidence","Syntax"],correct:0,explanation:"Parsing succeeded, but the required two-field object is incomplete."},{prompt:"A quote occurs verbatim but refers to undamaged items. What information is still missing?",choices:["Whether the surrounding sentence supports the requested meaning","Whether the number is an integer","Whether the quote is a string"],correct:0,explanation:"A correct substring can support a different claim once the full sentence is considered."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know JSON objects and API contracts. Use Python 3.10+ offline.</p>
<p>A <strong>schema</strong> describes the fields and value types allowed in a response. A separate evidence check asks whether the source supports the value. With a dedicated unknown value, the system can express uncertainty without guessing.</p>
<p>A receipt says \u201C3 boxes ordered, 2 delivered\u201D. Both numbers have the right type. If the question asks for the delivered count, only the second phrase supports the answer. Without a delivery statement, \u201Cunknown\u201D is safer than recording zero deliveries.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A repair shop asks for a summary of each intake message. Mechanics actually need one field they can sort by, the number of broken screens. An invented count could order the wrong parts.</p>
<h3 id="how-it-works">How it works</h3><p>Give the model a precise instruction. \u201CExtract the number of broken screens. Return only the two fields shown below. If the quantity is unclear, set both fields to null.\u201D Ask for an integer count and the exact supporting phrase. Use two examples in the prompt.</p>
<ul>
<li>\u201C2 screens cracked\u201D \u2192 <code>{"count":2,"quote":"2 screens"}</code></li>
<li>\u201Cscreen damaged\u201D \u2192 <code>{"count":null,"quote":null}</code></li>
</ul>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/AIM-04-55.svg" title="Open full-size diagram"><img width="998" height="89" loading="lazy" alt="AIM-04 diagram. Open full size in a new tab." src="diagrams/AIM-04-55.svg" /></a><p>Parsing checks syntax. A schema checks shape. Evidence checks connect the proposed value to the source. Treat proposed output as untrusted at every stage.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>The customer writes \u201C12 screens cracked\u201D. Compare <code>{"count":12,"quote":"12 screens"}</code> with <code>{"count":2,"quote":"2 screens"}</code>.</p>
<ol>
<li>Both are valid JSON. The first earns <code>accept</code> because it quotes the complete quantity. The second fails the <code>evidence</code> check. A search for the substring \u201C2 screens\u201D would also match the end of \u201C12 screens\u201D, so compare whole numbers.</li>
<li>This narrow grammar recognizes a whole number written in digits followed by \u201Cscreens\u201D. It cannot understand negation or multiple items. A null reply goes to review.</li>
</ol>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py AIM-04</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">import</span> json
<span class="hljs-keyword">import</span> re

<span class="hljs-keyword">def</span> <span class="hljs-title function_">check</span>(<span class="hljs-params">reply, source</span>):
    <span class="hljs-keyword">try</span>:
        row = json.<span class="hljs-title function_ invoke__">loads</span>(reply)
    <span class="hljs-keyword">except</span> json.<span class="hljs-property">JSONDecodeError</span>:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"syntax"</span>
    <span class="hljs-keyword">if</span> <span class="hljs-built_in">type</span>(row) <span class="hljs-keyword">is</span> <span class="hljs-keyword">not</span> <span class="hljs-built_in">dict</span> <span class="hljs-keyword">or</span> <span class="hljs-built_in">set</span>(row) != {<span class="hljs-string">"count"</span>, <span class="hljs-string">"quote"</span>}:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"shape"</span>
    n, quote = row[<span class="hljs-string">"count"</span>], row[<span class="hljs-string">"quote"</span>]
    <span class="hljs-keyword">if</span> n <span class="hljs-keyword">is</span> <span class="hljs-literal">None</span> <span class="hljs-keyword">and</span> quote <span class="hljs-keyword">is</span> <span class="hljs-literal">None</span>:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"review"</span>
    <span class="hljs-keyword">if</span> <span class="hljs-built_in">type</span>(n) <span class="hljs-keyword">is</span> <span class="hljs-keyword">not</span> <span class="hljs-built_in">int</span> <span class="hljs-keyword">or</span> n &lt; <span class="hljs-number">0</span> <span class="hljs-keyword">or</span> <span class="hljs-built_in">type</span>(quote) <span class="hljs-keyword">is</span> <span class="hljs-keyword">not</span> <span class="hljs-built_in">str</span>:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"type"</span>
    matches = re.<span class="hljs-title function_ invoke__">findall</span>(<span class="hljs-string">r"\\b[0-9]+ screens\\b"</span>, source)
    <span class="hljs-keyword">return</span> <span class="hljs-string">"accept"</span> <span class="hljs-keyword">if</span> matches == [quote] <span class="hljs-keyword">and</span> quote == <span class="hljs-string">f"<span class="hljs-subst">{n}</span> screens"</span> <span class="hljs-keyword">else</span> <span class="hljs-string">"evidence"</span>

source = <span class="hljs-string">"12 screens cracked"</span>
<span class="hljs-keyword">for</span> reply <span class="hljs-keyword">in</span> [<span class="hljs-string">'{"count":12,"quote":"12 screens"}'</span>, <span class="hljs-string">'{'</span>,
              <span class="hljs-string">'{"count":2,"quote":"2 screens"}'</span>,
              <span class="hljs-string">'{"count":12,"quote":"12 screens","extra":0}'</span>,
              <span class="hljs-string">'{"count":null,"quote":null}'</span>]:
    <span class="hljs-built_in">print</span>(check(reply, source))
<span class="hljs-keyword">assert</span> check(<span class="hljs-string">'{"count":12,"quote":"12 screens"}'</span>, source) == <span class="hljs-string">"accept"</span>
<span class="hljs-keyword">assert</span> check(<span class="hljs-string">'{"count":12}'</span>, source) == <span class="hljs-string">"shape"</span>
<span class="hljs-keyword">assert</span> check(<span class="hljs-string">'{"count":true,"quote":"1 screen"}'</span>, source) == <span class="hljs-string">"type"</span></code></pre><pre><code class="language-text">accept
syntax
evidence
shape
review</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Why does the proposed quote \u201C2 screens\u201D fail when the message contains \u201C12 screens\u201D?</p>
<details>
<summary>Check your reasoning</summary><p>The first digit of a match must start at a word boundary. The 2 in 12 has a digit immediately before it, so the complete match is \u201C12 screens\u201D.</p>
</details><h3 id="2-test-the-meaning-of-a-quote-in-five-minutes">2. Test the meaning of a quote in five minutes</h3><ol>
<li>Pass <code>'{"count":12,"quote":"12 screens"}'</code> and the source \u201CNo damage to 12 screens\u201D to <code>check</code>. Predict the result and run it.</li>
<li>In a scratch copy, route this particular kind of negative statement to review. Keep the original positive case working.</li>
<li>Add a test for each outcome and write one alternative wording your safeguard might miss.</li>
</ol>
<details>
<summary>Check your work</summary><p>The phrase matches despite negation. For this example, route messages beginning with \u201CNo damage\u201D to review before extraction. Assert the revised check returns review. This phrase rule cannot cover arbitrary negation. Require human confirmation before ordering.
For instance, <code>if source.startswith("No damage"): return "review"</code> at the start of the function handles the example. \u201CAll 12 screens are intact\u201D still slips through. Check for <code>"accept"</code> on the original cracked-screen message.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> What if a model always produces valid JSON? Add a request to order parts automatically. Score one point for each item.</p>
<ul>
<li>Distinguish syntax from evidence.</li>
<li>Show one false acceptance.</li>
<li>Keep ordering behind a separate decision.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Ask the shop lead to review unknowns and contradictory text. The prototype checks a narrow phrase and leaves purchases untouched.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/json.rst" target="_blank" rel="noopener noreferrer">Python JSON guide</a> explains decoding errors and Python value types.</li>
<li><a href="https://github.com/json-schema-org/json-schema-spec/blob/main/specs/jsonschema-validation.md" target="_blank" rel="noopener noreferrer">JSON Schema validation specification</a> defines assertions for required fields and types.</li>
</ul>
`}]},{id:"AIM-05",topic:"AIM",title:"Context management and fallback",minutes:25,level:"Intermediate",goal:"Keep a customer's latest correction in a short prompt and ask for clarification when trusted evidence is missing.",needs:["AIM-04"],questions:[{prompt:"A prompt is too long. What should you trim first?",choices:["The latest user correction","The verified departure time","An unrelated historical exchange"],correct:2,explanation:"The latest correction fixes the destination. The verified time supports the reply. Old unrelated text can go."},{prompt:"The note states a departure time but the verified schedule is empty. What should the assistant do?",choices:["Ask for a verified schedule.","Use the previous destination.","Quote the note as confirmed."],correct:0,explanation:"A spare token budget cannot make a note authoritative."},{prompt:"The required input takes seven units and the output takes four. What happens at a limit of ten with a valid timetable?",choices:["Ask for a shorter request.","Accept the prompt and drop the reserve.","Use the note as the schedule."],correct:0,explanation:"Even without optional content the request needs eleven units."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know extraction contracts and conversation turns. Use Python 3.10+ offline.</p>
<p>Every piece of context uses part of a fixed allowance. Decide which details must survive before trimming a conversation. A <strong>fallback</strong> is the safe action to take if you cannot assemble enough reliable information.</p>
<p>A diner first books for four and then changes to six. A short summary that still says four is dangerous. Keep \u201Csix\u201D and check the reservation system for availability. An old note saying a large table was free yesterday cannot confirm today's booking.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A dispatcher first requests delivery to York, then corrects the destination to Leeds. A pasted note mentions York. The assistant must preserve the correction and avoid guessing a departure time.</p>
<h3 id="how-it-works">How it works</h3><p>Treat context as a limited work surface. Keep authoritative instructions separate from user intent, historical messages and unverified documents. Select the latest correction before optional history. Reserve space for an answer and any formatting overhead.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/AIM-05-56.svg" title="Open full-size diagram"><img width="1126" height="89" loading="lazy" alt="AIM-05 diagram. Open full size in a new tab." src="diagrams/AIM-05-56.svg" /></a><p>The answer uses only a verified timetable. Labels help distinguish sources, but the program enforces which record may supply the time. Pasted content never sets the active route.</p>
`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>Count words as simulated tokens. Reserve four of the 14 units for the reply. That leaves ten for input, ignoring formatting costs.</li>
<li>Keep the rule \u201Cuse timetable\u201D (two words), the correction \u201CChange to Leeds\u201D (three) and the verified entry \u201CLeeds 09:30\u201D (two). Here the last word of the correction always names a city.</li>
<li>Three units remain. The four-word note \u201CYork departs at five\u201D and the longer York history both stay out. The answer is \u201CLeeds 09:30\u201D.</li>
<li>Remove the verified Leeds entry. The assistant now asks to confirm the schedule because it has no trusted time for the requested destination.</li>
</ol>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py AIM-05</code>.</p>

<pre><code class="language-python">history = [<span class="hljs-string">"Arrange delivery to York "</span> * <span class="hljs-number">10</span>, <span class="hljs-string">"Change to Leeds"</span>]
note = <span class="hljs-string">"York departs at five"</span>

<span class="hljs-keyword">def</span> <span class="hljs-title function_">pack</span>(<span class="hljs-params">schedule, limit=<span class="hljs-number">14</span></span>):
    latest = history[-<span class="hljs-number">1</span>]
    city = latest.<span class="hljs-title function_ invoke__">split</span>()[-<span class="hljs-number">1</span>]
    <span class="hljs-keyword">if</span> city <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> schedule:
        <span class="hljs-keyword">return</span> {}, <span class="hljs-string">"confirm schedule"</span>
    keep = {<span class="hljs-string">"rule"</span>: <span class="hljs-string">"use timetable"</span>, <span class="hljs-string">"user"</span>: latest,
            <span class="hljs-string">"verified"</span>: <span class="hljs-string">f"<span class="hljs-subst">{city}</span> <span class="hljs-subst">{schedule[city]}</span>"</span>}
    left = limit - <span class="hljs-number">4</span> - <span class="hljs-built_in">sum</span>(<span class="hljs-built_in">len</span>(x.<span class="hljs-title function_ invoke__">split</span>()) <span class="hljs-keyword">for</span> x <span class="hljs-keyword">in</span> keep.<span class="hljs-title function_ invoke__">values</span>())
    <span class="hljs-keyword">if</span> left &lt; <span class="hljs-number">0</span>:
        <span class="hljs-keyword">return</span> {}, <span class="hljs-string">"shorten request"</span>
    <span class="hljs-keyword">for</span> role, text <span class="hljs-keyword">in</span> [(<span class="hljs-string">"untrusted"</span>, note), (<span class="hljs-string">"past"</span>, history[<span class="hljs-number">0</span>])]:
        size = <span class="hljs-built_in">len</span>(text.<span class="hljs-title function_ invoke__">split</span>())
        <span class="hljs-keyword">if</span> size &lt;= left:
            keep[role] = text
            left -= size
    <span class="hljs-keyword">return</span> keep, keep[<span class="hljs-string">"verified"</span>]

context, answer = pack({<span class="hljs-string">"Leeds"</span>: <span class="hljs-string">"09:30"</span>})
<span class="hljs-built_in">print</span>(<span class="hljs-built_in">list</span>(context), answer)
<span class="hljs-built_in">print</span>(pack({})[<span class="hljs-number">1</span>])
<span class="hljs-keyword">assert</span> answer == <span class="hljs-string">"Leeds 09:30"</span> <span class="hljs-keyword">and</span> <span class="hljs-string">"past"</span> <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> context
<span class="hljs-keyword">assert</span> pack({<span class="hljs-string">"York"</span>: <span class="hljs-string">"05:00"</span>})[<span class="hljs-number">1</span>] == <span class="hljs-string">"confirm schedule"</span>
<span class="hljs-keyword">assert</span> pack({<span class="hljs-string">"Leeds"</span>: <span class="hljs-string">"09:30"</span>}, <span class="hljs-number">10</span>)[<span class="hljs-number">1</span>] == <span class="hljs-string">"shorten request"</span></code></pre><pre><code class="language-text">['rule', 'user', 'verified'] Leeds 09:30
confirm schedule</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>When both York and Leeds have scheduled departures, which city should determine the answer?</p>
<details>
<summary>Check your reasoning</summary><p>Leeds. The latest user correction selects the destination, and the trusted timetable supplies its departure time.</p>
</details><h3 id="2-fit-a-note-without-changing-the-route-in-five-minutes">2. Fit a note without changing the route in five minutes</h3><ol>
<li>Count the words in the rule, correction, verified schedule and optional note. Include the four-unit reply reserve.</li>
<li>In a scratch copy, pass the smallest <code>limit</code> that retains the note to the call assigning <code>context, answer</code>. Check the keys and answer.</li>
<li>Remove the Leeds entry in a separate call. Predict the fallback and explain which update a summary of only the oldest messages would lose.</li>
</ol>
<details>
<summary>Check your work</summary><p>Set the limit to 15. Seven required input units plus four answer units leave four for the note. Verify <code>"untrusted" in context</code> and the same Leeds answer. If York wins, trace the role that supplied the destination.
The oldest message omits the Leeds correction. Without a verified Leeds time, <code>pack({"York": "05:00"})</code> returns an empty context and <code>"confirm schedule"</code>, even if the note fits.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> What if the timetable is stale? Explain which evidence you would discard. Score one point for each item.</p>
<ul>
<li>State who controls the destination.</li>
<li>Account for the reply allowance.</li>
<li>Ask for confirmation on stale evidence.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Dispatch should verify timetable freshness and unresolved destinations. Engineering should measure real token counts on formatted inputs before enabling longer histories.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/openai/openai-agents-python/blob/main/docs/sessions/index.md" target="_blank" rel="noopener noreferrer">OpenAI Agents sessions</a> describes which conversation history survives across turns.</li>
<li><a href="https://github.com/openai/tiktoken/blob/main/README.md" target="_blank" rel="noopener noreferrer">OpenAI tiktoken</a> demonstrates choosing the correct encoding for token counts.</li>
</ul>
`}]},{id:"AIM-06",topic:"AIM",title:"AI serving costs and routing",minutes:30,level:"Intermediate",goal:"Compare routing strategies using the full cost of a resolved case, including retries and staff time.",needs:["AIM-03","SYS-01"],questions:[{prompt:"Which event is an escalation in this example?",choices:["A customer sends a new unrelated request.","A failed call repeats on the same model.","A difficult request goes to the second model."],correct:2,explanation:"Escalation changes the handling path because the case is difficult."},{prompt:"An additional model costs $5 per batch. Each avoided review saves $2. What is the minimum number of reviews it must prevent for a strict saving?",choices:["Five","Two","Three"],correct:2,explanation:"Two save $4. Three save $6, which covers the extra $5 with $1 left."},{prompt:"What could make a cheaper model call increase cost per resolution?",choices:["Shorter outputs with unchanged quality","More retries and human interventions","Lower input rates with unchanged demand"],correct:1,explanation:"Extra attempts and staff time can outweigh the lower unit price."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know cost per request and workload estimates. Use Python 3.10+ offline.</p>
<p>A customer may need several model calls before a problem is solved. Count those calls as expenses. Count the customer's resolved problem only once. Measuring <strong>cost per resolution</strong> makes the comparison meaningful when two routes take different numbers of steps.</p>
<p>A clinic spends $6 handling 12 messages from three patients. If only two patients' requests are resolved, each resolution costs $3. The $0.50 message average answers a different question and conceals the unfinished work.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A membership service closes 100 cases a day. Twenty ambiguous requests require manual review after a small model runs. Finance asks whether a second model can lower the cost per resolved case.</p>
<h3 id="how-it-works">How it works</h3><p>Separate the original request, any retry, escalation and review. A retry repeats an attempt after a temporary failure. Escalation sends a difficult case to a more capable model. Count every billable attempt, then divide by the number of cases actually resolved.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/AIM-06-57.svg" title="Open full-size diagram"><img width="854" height="154" loading="lazy" alt="AIM-06 diagram. Open full size in a new tab." src="diagrams/AIM-06-57.svg" /></a><p>Use fictional prices in dollars per thousand tokens. Each small attempt uses 500 input and 100 output tokens at $0.02 and $0.05 respectively. The second model uses 800 input and 200 output at $0.10 and $0.20. Each human review costs $2.</p>
`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>Divide the token counts by 1,000 to use the quoted rates. A small attempt costs 0.5 \xD7 $0.02 for input plus 0.1 \xD7 $0.05 for output, or $0.015. With 100 initial attempts and five fully billed retries, that costs $1.575.</li>
<li>Send the 20 difficult cases straight to staff. Their reviews add 20 \xD7 $2, bringing the batch to $41.575.</li>
<li>Try the second model on all 20 cases, with two extra attempts. Each attempt costs 0.8 \xD7 $0.10 plus 0.2 \xD7 $0.20, or $0.12. The 22 attempts cost $2.64. If the model resolves 15 cases, five human reviews add $10.</li>
<li>Add $1.575, $2.64 and $10 to get $14.215. Assuming all remaining cases are resolved by staff, the cost per resolution falls from $0.41575 to $0.14215.</li>
</ol>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py AIM-06</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">bill</span>(<span class="hljs-params">attempts, inputs, outputs, in_price, out_price</span>):
    <span class="hljs-keyword">return</span> attempts * (inputs * in_price + outputs * out_price) / <span class="hljs-number">1000</span>

small = bill(<span class="hljs-number">105</span>, <span class="hljs-number">500</span>, <span class="hljs-number">100</span>, <span class="hljs-number">0.02</span>, <span class="hljs-number">0.05</span>)
large = bill(<span class="hljs-number">22</span>, <span class="hljs-number">800</span>, <span class="hljs-number">200</span>, <span class="hljs-number">0.10</span>, <span class="hljs-number">0.20</span>)

<span class="hljs-keyword">def</span> <span class="hljs-title function_">routed</span>(<span class="hljs-params">solved</span>):
    <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> <span class="hljs-number">0</span> &lt;= solved &lt;= <span class="hljs-number">20</span>:
        <span class="hljs-keyword">raise</span> ValueError(<span class="hljs-string">"invalid resolution count"</span>)
    <span class="hljs-keyword">return</span> small + large + (<span class="hljs-number">20</span> - solved) * <span class="hljs-number">2</span>

direct = small + <span class="hljs-number">20</span> * <span class="hljs-number">2</span>
<span class="hljs-keyword">for</span> total <span class="hljs-keyword">in</span> (direct, routed(<span class="hljs-number">15</span>)):
    <span class="hljs-built_in">print</span>(<span class="hljs-string">f"batch $<span class="hljs-subst">{total:<span class="hljs-number">.3</span>f}</span>, per resolution $<span class="hljs-subst">{total/<span class="hljs-number">100</span>:<span class="hljs-number">.5</span>f}</span>"</span>)
<span class="hljs-keyword">assert</span> <span class="hljs-built_in">abs</span>(small - <span class="hljs-number">1.575</span>) &lt; <span class="hljs-number">1e-9</span>
<span class="hljs-keyword">assert</span> routed(<span class="hljs-number">1</span>) &gt; direct <span class="hljs-keyword">and</span> routed(<span class="hljs-number">2</span>) &lt; direct</code></pre><pre><code class="language-text">batch $41.575, per resolution $0.41575
batch $14.215, per resolution $0.14215</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Why does the small model have 105 billed attempts but only 100 incoming cases?</p>
<details>
<summary>Check your reasoning</summary><p>Five retries consume tokens on existing cases. They add cost without creating five new customer problems.</p>
</details><h3 id="2-find-the-break-even-point-in-five-minutes">2. Find the break-even point in five minutes</h3><ol>
<li>Use the second model's token prices and 22 attempts to calculate its total charge.</li>
<li>Compare <code>routed(1)</code> and <code>routed(2)</code> to <code>direct</code>. Write the smallest number of reviews that must be avoided to save money.</li>
<li>Keep the expense of <code>routed(15)</code> fixed but assume ten cases reopen. Divide by the remaining resolutions and explain the change.</li>
</ol>
<details>
<summary>Check your work</summary><p>The second stage costs $2.64. Two avoided reviews save $4 and beat that charge. At 90 resolutions, $14.215 / 90 is about $0.158 per resolution. A surprisingly low figure often means dividing by attempts or omitting staff.
A single small attempt costs $0.015. Counting only the original 100 attempts would omit $0.075. In the reopened-case calculation the work already took place, so its cost stays in the numerator.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> A provider offers free retries. What else could make escalation unattractive? Score one point for each item.</p>
<ul>
<li>Show both token rates.</li>
<li>Name a latency or quality risk.</li>
<li>Specify how reopened cases affect resolution counts.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Ask finance to verify billable usage. Support should track reopens and handling time alongside cost before changing routing.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/openai/openai-python/blob/main/README.md" target="_blank" rel="noopener noreferrer">OpenAI Python client</a> documents automatic retry behavior that can increase attempt counts.</li>
<li><a href="https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/productionizing.md" target="_blank" rel="noopener noreferrer">Azure production guidance</a> relates capacity to token demand and discusses handling short bursts.</li>
</ul>
`}]},{id:"RET-01",topic:"RET",title:"Ingestion, OCR and chunk boundaries",minutes:30,level:"Beginner",goal:"Split a policy into searchable passages without losing the meaning, source or access rules.",needs:["DAT-06","SEC-01"],questions:[{prompt:"A table continues onto a second page without a header. What should happen before indexing that page?",choices:["Confirm the first page's headings still apply and carry them into each passage.","Use only the largest numeric value.","Use a generic heading for the entire page."],correct:0,explanation:"Headers identify the measure and its unit. The page change requires checking that the columns have the same meaning."},{prompt:"Which passage boundary best protects a restricted exception?",choices:["Include the exception in overlapping copies of each staff passage.","Store the general rule and exception separately with their own permissions.","Put both into one staff passage and hide the exception in the interface."],correct:1,explanation:"Each searchable copy needs the access rules for its content."},{prompt:"OCR confidently reads a number that conflicts with the source table. What is the safest next step?",choices:["Index the higher-confidence value.","Average the competing numbers.","Review the image and table before publishing the passage."],correct:2,explanation:"Confidence estimates recognition quality. A conflicting figure needs source verification."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know how to check imported records and document permissions. Use Python 3.10+ offline.</p>
<p>A search engine often returns only a small part of a document. Put enough context in that part to let someone read it safely. <strong>Metadata</strong> records where the passage came from and who may see it.</p>
<p>A timetable cell says \u201C08:15\u201D. By itself that could be the departure or the arrival. \u201CWeekday departure from Central, 08:15\u201D retains the row and column headings. Keeping the timetable date also lets a traveler verify the service is current.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A benefits team needs searchable leave rules. Page one contains a table of allowances. Page two is a scan with an exception for supervisors. A search result that says only \u201C20\u201D could mislead both groups.</p>
<h3 id="how-it-works">How it works</h3><p><strong>Ingestion</strong> converts source files into searchable records. A parser can read structured text. Optical character recognition (OCR) estimates words from pixels and can confuse letters with digits. Capture the page and access rules before dividing the content.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/RET-01-58.svg" title="Open full-size diagram"><img width="813" height="154" loading="lazy" alt="RET-01 diagram. Open full size in a new tab." src="diagrams/RET-01-58.svg" /></a><p>A passage, or chunk, must make sense on its own. Carry the heading and unit into each row. Keep an exception together and preserve its visibility. Mixed permissions require separate chunks.</p>
`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>On page 1 of version 3, the heading is <code>Team,Days</code>. Python\u2019s CSV reader pairs <code>Permanent,20</code> and <code>Seasonal,8</code> with those headings. A seasonal worker should find \u201CSeasonal receives 8 days\u201D with a reference to the Leave section, page 1.</li>
<li>On page 2, a simulated scan reads \u201CApprove 1O extra days\u201D with confidence 0.68. Look closely at the second character in <code>1O</code>. The score falls below the exercise\u2019s 0.90 cutoff, so the passage goes to review.</li>
<li>The corrected scan reads \u201CApprove 10 extra days\u201D with confidence 0.97. Index it as a separate supervisor-only exception. Staff can still find both general allowances. OCR confidence alone cannot certify accuracy.</li>
</ol>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py RET-01</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">import</span> csv

table = [<span class="hljs-string">"Team,Days"</span>, <span class="hljs-string">"Permanent,20"</span>, <span class="hljs-string">"Seasonal,8"</span>]
chunks = []
<span class="hljs-keyword">for</span> row <span class="hljs-keyword">in</span> csv.<span class="hljs-title function_ invoke__">DictReader</span>(table):
    text = <span class="hljs-string">f"<span class="hljs-subst">{row[<span class="hljs-string">'Team'</span>]}</span> receives <span class="hljs-subst">{row[<span class="hljs-string">'Days'</span>]}</span> days"</span>
    chunks.<span class="hljs-title function_ invoke__">append</span>((<span class="hljs-string">"Leave"</span>, <span class="hljs-number">1</span>, <span class="hljs-string">"v3"</span>, <span class="hljs-string">"staff"</span>, text))

<span class="hljs-keyword">def</span> <span class="hljs-title function_">scan</span>(<span class="hljs-params">text, confidence</span>):
    <span class="hljs-keyword">if</span> confidence &lt; <span class="hljs-number">0.90</span>:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"review"</span>
    chunks.<span class="hljs-title function_ invoke__">append</span>((<span class="hljs-string">"Exception"</span>, <span class="hljs-number">2</span>, <span class="hljs-string">"v3"</span>, <span class="hljs-string">"supervisors"</span>, text))
    <span class="hljs-keyword">return</span> <span class="hljs-string">"indexed"</span>

<span class="hljs-built_in">print</span>(scan(<span class="hljs-string">"Approve 1O extra days"</span>, <span class="hljs-number">0.68</span>))
<span class="hljs-keyword">assert</span> <span class="hljs-built_in">len</span>(chunks) == <span class="hljs-number">2</span>
<span class="hljs-keyword">assert</span> scan(<span class="hljs-string">"Approve 10 extra days"</span>, <span class="hljs-number">0.97</span>) == <span class="hljs-string">"indexed"</span>
<span class="hljs-keyword">for</span> passage <span class="hljs-keyword">in</span> chunks:
    <span class="hljs-built_in">print</span>(*passage)
<span class="hljs-keyword">assert</span> chunks[-<span class="hljs-number">1</span>][:<span class="hljs-number">4</span>] == (<span class="hljs-string">"Exception"</span>, <span class="hljs-number">2</span>, <span class="hljs-string">"v3"</span>, <span class="hljs-string">"supervisors"</span>)</code></pre><pre><code class="language-text">review
Leave 1 v3 staff Permanent receives 20 days
Leave 1 v3 staff Seasonal receives 8 days
Exception 2 v3 supervisors Approve 10 extra days</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>The scan says <code>Approve 1O extra days</code>. What makes this wording risky even though you might guess its meaning?</p>
<details>
<summary>Check your reasoning</summary><p>The second character in \u201C1O\u201D is a capital O. Treating a guess as a verified number could change an allowance. Hold it for review.</p>
</details><h3 id="2-add-a-new-row-and-audit-the-evidence-in-five-minutes">2. Add a new row and audit the evidence in five minutes</h3><ol>
<li>Add a temporary team with five leave days to the input table in a copy. Predict the passage count before and after the corrected scan.</li>
<li>Update the first count check and run the copy. Find the new row and the exception. Record the source details an authorized supervisor needs to verify them.</li>
<li>Imagine the exception arrives with its visibility field missing. Write a handling rule and explain why you chose it.</li>
</ol>
<details>
<summary>Check your work</summary><p>Append <code>"Temporary,5"</code> to the table before the loop and change the first count to three. Expect four passages after the corrected scan. A reviewer needs the source document, version, page and section. Reject missing access metadata before indexing. If numbers appear without units, inspect the parser's header mapping.
The new row should read <code>Leave 1 v3 staff Temporary receives 5 days</code>. The exception stays on page 2 and remains restricted to supervisors.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> A table continues on the next page. How would you preserve meaning? Score one point for each item.</p>
<ul>
<li>Retain the validated heading and units.</li>
<li>Preserve page boundaries for citation.</li>
<li>Route uncertain values to review.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Ask benefits operations to compare extracted allowances with both original pages. The simulation exercises ingestion decisions. Real scans need a separate image-quality check.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/data_ingestion.md" target="_blank" rel="noopener noreferrer">Azure document ingestion</a> illustrates structure-preserving table extraction, splitting and page metadata.</li>
<li><a href="https://github.com/tesseract-ocr/tesseract/blob/main/README.md" target="_blank" rel="noopener noreferrer">Tesseract OCR</a> lists supported image inputs, text outputs and image-quality considerations.</li>
</ul>
`}]},{id:"RET-02",topic:"RET",title:"Lexical and vector search",minutes:30,level:"Intermediate",goal:"Rank the same passages by word overlap and vector similarity, then explain when either ranking misleads.",needs:["RET-01","AIM-02"],questions:[{prompt:"Which query offers the strongest reason to use exact term matching?",choices:["A general description of a fault","A part number with a distinctive suffix","A synonym of the manual's heading"],correct:1,explanation:"Changing a single character in an identifier can point to a different part."},{prompt:"How does doubling every component of a nonzero vector affect its cosine similarity to the original?",choices:["It halves the similarity.","The similarity stays at one.","It doubles the similarity."],correct:1,explanation:"Both vectors point in the same direction. Length cancels in the ratio."},{prompt:"An approximate search is fast but drops two of five exact neighbors. What is its neighbor recall at five?",choices:["60%","40%","100%"],correct:0,explanation:"It retained three of the five reference results."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know lists, tokenization and basic arithmetic. Use Python 3.10+ offline.</p>
<p>Matching exact words helps with identifiers. A <strong>vector</strong> is a list of numbers that can represent meaning. If two lists point in similar directions, their cosine similarity is close to one.</p>
<p>A customer searches for \u201Ccannot sign in\u201D. A guide titled \u201CLogin problems\u201D shares no words with the request. A model that learned those phrases together could rank the guide highly. For an exact error code like E42, a direct text match is valuable evidence.</p>
`},{id:"scenario",title:"Scenario",html:`<p>An appliance service has five troubleshooting passages. Technicians search for exact code X7. Customers ask why the freezer feels warm. Choose a search method for each query.</p>
<h3 id="how-it-works">How it works</h3><p>Lexical search looks for shared terms. A vector represents each passage with numbers. Cosine similarity measures how closely two vectors point in the same direction. To find the dot product, multiply matching components and add the products. Divide by the two vector lengths multiplied together. For (1, 0) and (2, 1), the result is 2 divided by the square root of 5, about 0.89. A zero vector has no direction.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/RET-02-59.svg" title="Open full-size diagram"><img width="547" height="154" loading="lazy" alt="RET-02 diagram. Open full size in a new tab." src="diagrams/RET-02-59.svg" /></a><p>Both paths rank the same passages. Real embeddings learn patterns from data. Here the two coordinates are invented scores for cooling issues and administrative questions.</p>
`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>Write the five passages in ID order. A is \u201Cwarranty terms\u201D, B is \u201CX7 reset\u201D, C is \u201Ccooling failure\u201D, D is \u201Cfan noise\u201D and E is \u201Cdelivery status\u201D.</li>
<li>Search for \u201CX7\u201D. Only B shares that term, so B wins. For \u201Cfreezer warm\u201D, no words match. Sorting ties by ID puts A first even though there is no evidence for a warranty answer.</li>
<li>Both queries use the invented vector (1, 0). C has that same vector, giving a cosine similarity of 1. B scores about 0.89 with (2, 1). C wins both vector searches. That helps the customer describing a warm freezer but misses the technician\u2019s exact code.</li>
</ol>
<p>Each output line shows the query, term ranking, vector ranking and largest number of shared terms. The first letter of each ranking is the winner.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py RET-02</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">from</span> math <span class="hljs-keyword">import</span> hypot

docs = {<span class="hljs-string">"A"</span>: (<span class="hljs-string">"warranty terms"</span>, (<span class="hljs-number">0</span>, <span class="hljs-number">1</span>)),
        <span class="hljs-string">"B"</span>: (<span class="hljs-string">"X7 reset"</span>, (<span class="hljs-number">2</span>, <span class="hljs-number">1</span>)),
        <span class="hljs-string">"C"</span>: (<span class="hljs-string">"cooling failure"</span>, (<span class="hljs-number">1</span>, <span class="hljs-number">0</span>)),
        <span class="hljs-string">"D"</span>: (<span class="hljs-string">"fan noise"</span>, (<span class="hljs-number">3</span>, <span class="hljs-number">1</span>)),
        <span class="hljs-string">"E"</span>: (<span class="hljs-string">"delivery status"</span>, (<span class="hljs-number">1</span>, <span class="hljs-number">3</span>))}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">cosine</span>(<span class="hljs-params">a, b</span>):
    scale = hypot(*a) * hypot(*b)
    <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> scale:
        <span class="hljs-keyword">raise</span> ValueError(<span class="hljs-string">"missing direction"</span>)
    <span class="hljs-keyword">return</span> <span class="hljs-built_in">sum</span>(x*y <span class="hljs-keyword">for</span> x, y <span class="hljs-keyword">in</span> <span class="hljs-built_in">zip</span>(a, b)) / scale

<span class="hljs-keyword">def</span> <span class="hljs-title function_">rank</span>(<span class="hljs-params">scores</span>):
    <span class="hljs-keyword">return</span> <span class="hljs-string">""</span>.<span class="hljs-title function_ invoke__">join</span>(<span class="hljs-built_in">sorted</span>(scores, key=<span class="hljs-keyword">lambda</span> k: (-scores[k], k)))

<span class="hljs-keyword">for</span> query, vector <span class="hljs-keyword">in</span> [(<span class="hljs-string">"X7"</span>, (<span class="hljs-number">1</span>, <span class="hljs-number">0</span>)), (<span class="hljs-string">"freezer warm"</span>, (<span class="hljs-number">1</span>, <span class="hljs-number">0</span>))]:
    terms = <span class="hljs-built_in">set</span>(query.<span class="hljs-title function_ invoke__">split</span>())
    lex = {k: <span class="hljs-built_in">len</span>(terms.<span class="hljs-title function_ invoke__">intersection</span>(t.<span class="hljs-title function_ invoke__">split</span>())) <span class="hljs-keyword">for</span> k, (t, v) <span class="hljs-keyword">in</span> docs.<span class="hljs-title function_ invoke__">items</span>()}
    sim = {k: cosine(vector, v) <span class="hljs-keyword">for</span> k, (t, v) <span class="hljs-keyword">in</span> docs.<span class="hljs-title function_ invoke__">items</span>()}
    <span class="hljs-built_in">print</span>(query, rank(lex), rank(sim), <span class="hljs-string">"best overlap"</span>, <span class="hljs-built_in">max</span>(lex.<span class="hljs-title function_ invoke__">values</span>()))
<span class="hljs-keyword">assert</span> <span class="hljs-built_in">max</span>(lex.<span class="hljs-title function_ invoke__">values</span>()) == <span class="hljs-number">0</span>
<span class="hljs-keyword">assert</span> cosine((<span class="hljs-number">1</span>, <span class="hljs-number">0</span>), (<span class="hljs-number">2</span>, <span class="hljs-number">0</span>)) == <span class="hljs-number">1</span></code></pre><pre><code class="language-text">X7 BACDE CDBEA best overlap 1
freezer warm ABCDE CDBEA best overlap 0</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Why does A appear first in the word ranking for \u201Cfreezer warm\u201D when it discusses warranties?</p>
<details>
<summary>Check your reasoning</summary><p>Every passage has zero matching words, so the alphabetical tie-break puts A first. There is no lexical evidence for choosing it.</p>
</details><h3 id="2-change-one-query-vector-in-five-minutes">2. Change one query vector in five minutes</h3><ol>
<li>Find the pair containing the X7 query in the loop. In a scratch copy, change its vector to <code>(2, 1)</code>. Keep the freezer query unchanged.</li>
<li>Predict both winners for X7. Rerun and compare the first letter of each ranking with your predictions.</li>
<li>Design a timing check for an approximate index, which skips some comparisons to answer faster. State what results you would treat as the reference.</li>
</ol>
<details>
<summary>Check your work</summary><p>B wins both rankings for X7. If the result never changes, check which query vector you replaced. Compare approximate top results with an exhaustive reference on the same corpus. Searching fewer candidates can reduce latency while losing true neighbors.
For example, if a fast search returns three of the five neighbors found by exact search, its neighbor recall at five is 3/5. Compare timings over the same query set.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> Why keep exact search after adding embeddings? The catalog grows tenfold. Score one point for each item.</p>
<ul>
<li>Use the X7 result.</li>
<li>Diagnose the zero-overlap tie.</li>
<li>Measure neighbor recall and latency together.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Ask support to label a sample of codes and paraphrases. The toy vectors demonstrate ranking arithmetic and provide no estimate of production quality.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/feature_extraction.rst" target="_blank" rel="noopener noreferrer">scikit-learn feature extraction</a> explains bag-of-words features and their limitations.</li>
<li><a href="https://github.com/pgvector/pgvector/blob/master/README.md" target="_blank" rel="noopener noreferrer">pgvector search</a> covers cosine distance and the speed versus recall tradeoff in approximate search.</li>
</ul>
`}]},{id:"RET-03",topic:"RET",title:"Hybrid search and reranking",minutes:35,level:"Intermediate",goal:"Calculate how many required pages reach the screen after combining and reordering search results.",needs:["RET-02"],questions:[{prompt:"Why combine ranks when search engines report scores on different scales?",choices:["Rank one always means a perfect match.","Ranks encode equal probability differences.","Positions can be combined without treating the raw scores as comparable."],correct:2,explanation:"A rank describes order even when one engine reports a distance and another reports a term score."},{prompt:"The question needs four documents. Three fit on the screen and two of those are required. What is recall at three?",choices:["2/3","2/4","3/4"],correct:1,explanation:"Recall divides the recovered required documents by all required documents."},{prompt:"A relevant page never reaches the second scorer. Which change could restore it?",choices:["Move the current top result to the end.","Increase the final scorer's confidence threshold.","Improve candidate retrieval or expand the shortlist."],correct:2,explanation:"The page needs to enter the candidate set before any final reordering can help."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know how term search and vector similarity produce ranked lists. Use Python 3.10+ offline.</p>
<p><strong>Fusion</strong> combines several ordered lists into one. <strong>Reranking</strong> evaluates the strongest candidates again, usually with a more expensive comparison. The number of candidates allowed into the second step limits what it can fix.</p>
<p>Imagine two librarians each suggesting three books. A reviewer can choose the best two from a pile of four finalists. If a necessary atlas was left out of that pile, even a perfect reviewer cannot select it.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A parts supplier gets recurring questions about seal replacement and motor resets. Each question needs two manual pages. The interface can display only three results. Determine whether combining search methods helps.</p>
<h3 id="how-it-works">How it works</h3><p><strong>Reciprocal rank fusion</strong> awards a page <code>1 / (k + rank)</code> for each list containing it. Ranks start at one. A constant softens the advantage of high ranks. This avoids adding scores from incompatible scales.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/RET-03-60.svg" title="Open full-size diagram"><img width="853" height="154" loading="lazy" alt="RET-03 diagram. Open full size in a new tab." src="diagrams/RET-03-60.svg" /></a><p>The second scorer reads a question and passage together. It can improve ordering within its shortlist. Pages absent from that shortlist cannot be recovered. Recall at three is the fraction of all required pages found in the first three results.</p>
`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>For seals, term search returns ACDE and vector search BCDE. Pages A and B are required. With k equal to two, C earns 1/4 from each list for a total of 1/2. D earns 2/5. A, B and E each earn 1/3.</li>
<li>Break ties by page ID. The fused order is CDABE. The first three pages include only A from the required pair, so recall at three is 1/2.</li>
<li>Give the second scorer the top four, CDAB. Its simulated preference puts them in order ABCD. A and B now both reach the screen, raising recall to 2/2.</li>
</ol>
<p>The example repeats the comparison for a motor reset. Keep the required-page labels separate from the simulated scoring preferences. Read the four mean scores in order as term search, vector search, fused results and reranked results.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py RET-03</code>.</p>

<pre><code class="language-python">cases = [
    (<span class="hljs-string">"seals"</span>, <span class="hljs-string">"ACDE"</span>, <span class="hljs-string">"BCDE"</span>, {<span class="hljs-string">"A"</span>, <span class="hljs-string">"B"</span>}, <span class="hljs-string">"ABCDE"</span>),
    (<span class="hljs-string">"motor"</span>, <span class="hljs-string">"EGHI"</span>, <span class="hljs-string">"FGHI"</span>, {<span class="hljs-string">"E"</span>, <span class="hljs-string">"F"</span>}, <span class="hljs-string">"FEHGI"</span>),
]

<span class="hljs-keyword">def</span> <span class="hljs-title function_">fuse</span>(<span class="hljs-params">left, right</span>):
    points = {}
    <span class="hljs-keyword">for</span> order <span class="hljs-keyword">in</span> (left, right):
        <span class="hljs-keyword">for</span> r, page <span class="hljs-keyword">in</span> <span class="hljs-built_in">enumerate</span>(order, <span class="hljs-number">1</span>):
            points[page] = points.<span class="hljs-title function_ invoke__">get</span>(page, <span class="hljs-number">0</span>) + <span class="hljs-number">1</span> / (<span class="hljs-number">2</span> + r)
    <span class="hljs-keyword">return</span> <span class="hljs-built_in">sorted</span>(points, key=<span class="hljs-keyword">lambda</span> p: (-points[p], p))

totals = [<span class="hljs-number">0.0</span>] * <span class="hljs-number">4</span>
<span class="hljs-keyword">for</span> name, terms, vector, gold, preference <span class="hljs-keyword">in</span> cases:
    merged = fuse(terms, vector)
    final = <span class="hljs-built_in">sorted</span>(merged[:<span class="hljs-number">4</span>], key=preference.<span class="hljs-property">index</span>)
    <span class="hljs-built_in">print</span>(name, <span class="hljs-string">""</span>.<span class="hljs-title function_ invoke__">join</span>(merged), <span class="hljs-string">""</span>.<span class="hljs-title function_ invoke__">join</span>(final))
    <span class="hljs-keyword">for</span> i, order <span class="hljs-keyword">in</span> <span class="hljs-built_in">enumerate</span>((terms, vector, merged, final)):
        totals[i] += <span class="hljs-built_in">len</span>(gold.<span class="hljs-title function_ invoke__">intersection</span>(order[:<span class="hljs-number">3</span>])) / <span class="hljs-built_in">len</span>(gold)
<span class="hljs-built_in">print</span>(<span class="hljs-string">"mean recall"</span>, [v / <span class="hljs-built_in">len</span>(cases) <span class="hljs-keyword">for</span> v <span class="hljs-keyword">in</span> totals])
<span class="hljs-keyword">assert</span> totals[-<span class="hljs-number">1</span>] == <span class="hljs-number">2</span> <span class="hljs-keyword">and</span> totals[<span class="hljs-number">0</span>] == <span class="hljs-number">1</span>
<span class="hljs-keyword">assert</span> <span class="hljs-string">"B"</span> <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> fuse(<span class="hljs-string">"ACDE"</span>, <span class="hljs-string">"BCDE"</span>)[:<span class="hljs-number">3</span>]</code></pre><pre><code class="language-text">seals CDABE ABCD
motor GHEFI FEHG
mean recall [0.5, 0.5, 0.5, 1.0]</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Page C ranks second in both seal lists. With k equal to two, what score does it earn?</p>
<details>
<summary>Check your reasoning</summary><p>Each appearance adds 1 / (2 + 2). Together they contribute 0.5, more than A gets from first place in just one list.</p>
</details><h3 id="2-shrink-the-shortlist-in-five-minutes">2. Shrink the shortlist in five minutes</h3><ol>
<li>Write down the first three letters of each fused ranking. Compare them with the required pages in <code>gold</code> and circle each missing page.</li>
<li>In a copy, change <code>merged[:4]</code> to <code>merged[:3]</code>. Predict the sum of final recall across both queries and adjust the first assertion.</li>
<li>Run the copy. Compare the new mean with the original and explain whether a more accurate second scorer could restore the missing pages.</li>
</ol>
<details>
<summary>Check your work</summary><p>B and F disappear. Each final list contains one required page, so the recall sum falls to one and the mean to 0.5. If the final score stays perfect, confirm the scorer uses only the shortlist.
The first assertion should now require <code>totals[-1] == 1</code>. The four mean scores all become 0.5.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> Should we rerank every result? The latency budget drops by half. Score one point for each item.</p>
<ul>
<li>Compute one fusion score.</li>
<li>Explain the shortlist ceiling.</li>
<li>Propose measuring latency and recall at several pool sizes.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Ask search operations to time both phases. These simulated preferences favor the required pages. Validate an actual reranker on unseen queries before adoption.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/pgvector/pgvector-python/blob/master/examples/hybrid_search/rrf.py" target="_blank" rel="noopener noreferrer">pgvector fusion example</a> combines lexical and semantic rank contributions in SQL.</li>
<li><a href="https://github.com/pgvector/pgvector-python/blob/master/examples/hybrid_search/cross_encoder.py" target="_blank" rel="noopener noreferrer">pgvector cross-encoder example</a> scores query and document pairs before sorting.</li>
</ul>
`}]},{id:"RET-04",topic:"RET",title:"Citations, abstention and permissions",minutes:30,level:"Intermediate",goal:"Give a supported answer using only the reader's authorized sources and recognize when to ask for help.",needs:["RET-02","AIM-04","SEC-03"],questions:[{prompt:"When should document permission checks first run?",choices:["After the model's response is formatted","Before any retrieved text goes to the model","When a reader follows a citation"],correct:1,explanation:"Restricting the input prevents private text from influencing the generated reply."},{prompt:"A cited passage covers rail but a sentence claims a taxi limit. What is missing?",choices:["A clickable citation","An additional copy of the rail rule","Support for that specific claim"],correct:2,explanation:"A real source can be irrelevant to the claim."},{prompt:"An auditor can see two valid limits for different travelers. What should happen first?",choices:["Ask which traveler type applies.","Always use the larger limit.","Choose the first document by ID."],correct:0,explanation:"Clarifying the applicable policy resolves the ambiguity without guessing."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know document permissions, retrieval and typed output. Use Python 3.10+ offline.</p>
<p>Permission and evidence answer separate questions. May this reader see the passage? Does it support this particular claim? If either check fails, <strong>abstain</strong> by withholding the claim and offering a safe next step.</p>
<p>A visitor handbook confirms that a museum opens at ten. It says nothing about free entry. A sentence giving the opening time can cite the handbook. The admission question still needs an authorized source.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A university wants an assistant to explain travel allowances. A separate staff policy doubles the limit. Staff, students and auditors see different documents. Can the assistant answer a student's question without revealing the private staff policy?</p>
<h3 id="how-it-works">How it works</h3><p>A citation identifies a source. <strong>Support</strong> means that the source actually justifies the sentence. Apply permission checks before passing text to a model. Check the answer against those same permitted passages before display.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/RET-04-61.svg" title="Open full-size diagram"><img width="1046" height="89" loading="lazy" alt="RET-04 diagram. Open full size in a new tab." src="diagrams/RET-04-61.svg" /></a><p>Auditors can see both policies. Without a traveler type the question is ambiguous, so ask which policy applies before quoting a limit. Missing and restricted information receive the same response so the reply does not reveal whether a private policy exists.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>P1 sets a student rail limit of $40 per trip. P2 sets a staff limit of $80. An auditor has access to both documents. The amounts are fictional.</p>
<ol>
<li>A student asking about rail receives the $40 limit and the P1 citation. An auditor asking simply \u201Crail\u201D has two possible answers. Ask which traveler type applies.</li>
<li>A student asking about a taxi gets \u201Cask travel office\u201D. Only staff can read the taxi policy P3, so the student\u2019s permitted sources cannot justify a fare.</li>
<li>Use a template that emits one sentence per fact. Require an exact pair of sentence and document ID. This checks the narrow template only. An arbitrary paraphrase needs a separate review.</li>
</ol>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py RET-04</code>.</p>

<pre><code class="language-python">docs = [
    (<span class="hljs-string">"P1"</span>, {<span class="hljs-string">"student"</span>, <span class="hljs-string">"auditor"</span>}, <span class="hljs-string">"rail"</span>, <span class="hljs-number">40</span>),
    (<span class="hljs-string">"P2"</span>, {<span class="hljs-string">"staff"</span>, <span class="hljs-string">"auditor"</span>}, <span class="hljs-string">"rail"</span>, <span class="hljs-number">80</span>),
    (<span class="hljs-string">"P3"</span>, {<span class="hljs-string">"staff"</span>}, <span class="hljs-string">"taxi"</span>, <span class="hljs-number">20</span>),
]

<span class="hljs-keyword">def</span> <span class="hljs-title function_">evidence</span>(<span class="hljs-params">role, topic</span>):
    <span class="hljs-keyword">return</span> {key: <span class="hljs-string">f"<span class="hljs-subst">{name}</span> limit is <span class="hljs-subst">{value}</span> dollars."</span>
            <span class="hljs-keyword">for</span> key, roles, name, value <span class="hljs-keyword">in</span> docs
            <span class="hljs-keyword">if</span> role <span class="hljs-keyword">in</span> roles <span class="hljs-keyword">and</span> name == topic}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">answer</span>(<span class="hljs-params">role, topic</span>):
    allowed = evidence(role, topic)
    <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> allowed:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"ask travel office"</span>
    <span class="hljs-keyword">if</span> <span class="hljs-built_in">len</span>(<span class="hljs-built_in">set</span>(allowed.<span class="hljs-title function_ invoke__">values</span>())) &gt; <span class="hljs-number">1</span>:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"conflict"</span>
    key = <span class="hljs-built_in">sorted</span>(allowed)[<span class="hljs-number">0</span>]
    <span class="hljs-keyword">return</span> <span class="hljs-string">f"<span class="hljs-subst">{allowed[key]}</span> [<span class="hljs-subst">{key}</span>]"</span>

<span class="hljs-built_in">print</span>(answer(<span class="hljs-string">"student"</span>, <span class="hljs-string">"rail"</span>))
<span class="hljs-built_in">print</span>(answer(<span class="hljs-string">"auditor"</span>, <span class="hljs-string">"rail"</span>))
<span class="hljs-built_in">print</span>(answer(<span class="hljs-string">"student"</span>, <span class="hljs-string">"taxi"</span>))
proof = evidence(<span class="hljs-string">"student"</span>, <span class="hljs-string">"rail"</span>)
<span class="hljs-keyword">assert</span> proof[<span class="hljs-string">"P1"</span>] == <span class="hljs-string">"rail limit is 40 dollars."</span>
<span class="hljs-keyword">assert</span> proof[<span class="hljs-string">"P1"</span>] != <span class="hljs-string">"rail limit is 80 dollars."</span>
<span class="hljs-keyword">assert</span> <span class="hljs-string">"P2"</span> <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> proof <span class="hljs-keyword">and</span> answer(<span class="hljs-string">"auditor"</span>, <span class="hljs-string">"rail"</span>) == <span class="hljs-string">"conflict"</span>
<span class="hljs-keyword">assert</span> answer(<span class="hljs-string">"student"</span>, <span class="hljs-string">"taxi"</span>) == answer(<span class="hljs-string">"student"</span>, <span class="hljs-string">"boat"</span>)</code></pre><pre><code class="language-text">rail limit is 40 dollars. [P1]
conflict
ask travel office</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Why should a student's taxi request and a request about an undocumented boat route get the same reply?</p>
<details>
<summary>Check your reasoning</summary><p>Distinguishing them could reveal that a restricted taxi document exists. Both lack usable evidence for the student.</p>
</details><h3 id="2-verify-two-claims-in-five-minutes">2. Verify two claims in five minutes</h3><ol>
<li>Run <code>answer("student", "rail")</code> and <code>answer("student", "taxi")</code> in a copy. Draft a two-sentence reply using only those results.</li>
<li>Match each factual sentence to an entry in <code>evidence</code> for the same role and topic. Remove any unsupported charge or limit.</li>
<li>Repeat the rail question as an auditor. Write the smallest follow-up question that resolves the ambiguity without quoting either limit.</li>
</ol>
<details>
<summary>Check your work</summary><p>Quote P1 for rail and refer the taxi question to the office. A taxi amount would require evidence absent from the student's permitted set. If P3 appears, inspect the identity used before retrieval.
One possible reply is \u201Crail limit is 40 dollars. [P1] Please ask the travel office about taxi coverage.\u201D For the auditor, ask \u201CWhich type of traveler is this for?\u201D</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> A supervisor asks why you cannot resolve the disagreement by picking the larger number. What changes if dates are available? Score one point for each item.</p>
<ul>
<li>Explain access filtering.</li>
<li>Check every sentence.</li>
<li>Request the authoritative effective-date rule.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Ask the travel office to confirm which policy applies to each traveler type. Pause ambiguous answers until the traveler type is verified.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/login_and_acl.md" target="_blank" rel="noopener noreferrer">Azure search permissions</a> shows how document access changes with user identity.</li>
<li><a href="https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/evaluation.md" target="_blank" rel="noopener noreferrer">Azure answer evaluation</a> discusses citation matching and the limits of automated evidence grading.</li>
</ul>
`}]},{id:"RET-05",topic:"RET",title:"Index freshness and invalidation",minutes:35,level:"Intermediate",goal:"Test whether a withdrawn page disappears from every copy on time and whether revoked users lose access immediately.",needs:["RET-04","DAT-07"],questions:[{prompt:"A new price is authoritative but an old reply is cached. Which read is safe?",choices:["Return the old reply until its timer expires.","Verify the current version before using the cached reply.","Read any copy with the right user ID."],correct:1,explanation:"Access alone cannot prove that a price is current."},{prompt:"What does the simulation do when a change takes exactly 60 seconds?",choices:["It accepts the change.","It updates the cache only.","It marks the change late."],correct:0,explanation:"The late condition is strictly greater than 60."},{prompt:"Search and cache checks pass after deletion. Which test remains essential?",choices:["Recount only search records.","Increase the cache size.","Try opening a previously issued citation."],correct:2,explanation:"An independent citation service could still serve a withdrawn page."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know incremental ingestion and document authorization. Use Python 3.10+ offline.</p>
<p><strong>Invalidation</strong> marks a saved result as unusable. Removing every stored copy can take longer. While cleanup runs, the service needs an independent way to reject any read that is no longer allowed.</p>
<p>A library withdraws a book at noon. The catalog might still list it at 12:01. A checkout clerk consulting the current withdrawal list can block a loan even before the listing disappears. Verify both the refusal and the eventual removal.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A weekend fare changes from $9 to $12. A contractor loses access. Later, the page is withdrawn. A help center promises that stale search hits, cached answers and clickable citations disappear within 60 seconds of each change.</p>
<h3 id="how-it-works">How it works</h3><p>An index serves search. A cache stores prior replies. A citation resolver maps a link back to the source. Treat each as a copy that can go stale. Check current access on every read even while copies are being cleaned.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/RET-05-62.svg" title="Open full-size diagram"><img width="663" height="219" loading="lazy" alt="RET-05 diagram. Open full size in a new tab." src="diagrams/RET-05-62.svg" /></a><p>Simulate one page with a versioned key per user. A production index often stores one shared copy with access filters. A permission change must still prevent every unauthorized read immediately.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Each saved key contains a user, page version and price. Follow one fare through search, the answer cache and the citation service. Each delay is measured from its own event.</p>
<table>
<thead>
<tr>
<th>Event</th>
<th>What the reader can see immediately</th>
<th>Keys left in each store after cleanup</th>
</tr>
</thead>
<tbody><tr>
<td>Fare rises from $9 to $12</td>
<td>The $9 copy fails the version check.</td>
<td>After 30 seconds, both the agent and contractor have a $12 entry for version 2.</td>
</tr>
<tr>
<td>Contractor loses access</td>
<td>Only the agent can read the $12 fare.</td>
<td>After 45 seconds, only the agent\u2019s entry remains.</td>
</tr>
<tr>
<td>Page is withdrawn</td>
<td>Neither user can read the fare.</td>
<td>After 60 seconds, all three stores are empty.</td>
</tr>
</tbody></table>
<p>The simulation accepts updates that finish by the 60-second deadline and leaves late copies untouched for inspection. Probe both during and after cleanup. Existing screenshots or downloaded files are outside this contract.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py RET-05</code>.</p>

<pre><code class="language-python">users = {<span class="hljs-string">"agent"</span>, <span class="hljs-string">"contractor"</span>}
old = {(u, <span class="hljs-string">"v1"</span>, <span class="hljs-number">9</span>) <span class="hljs-keyword">for</span> u <span class="hljs-keyword">in</span> users}
copies = [old.<span class="hljs-title function_ invoke__">copy</span>() <span class="hljs-keyword">for</span> _ <span class="hljs-keyword">in</span> (<span class="hljs-string">"search"</span>, <span class="hljs-string">"cache"</span>, <span class="hljs-string">"citation"</span>)]

<span class="hljs-keyword">def</span> <span class="hljs-title function_">read</span>(<span class="hljs-params">store, user, current</span>):
    <span class="hljs-keyword">return</span> {k <span class="hljs-keyword">for</span> k <span class="hljs-keyword">in</span> store <span class="hljs-keyword">if</span> k[<span class="hljs-number">0</span>] == user <span class="hljs-keyword">and</span> k <span class="hljs-keyword">in</span> current}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">apply</span>(<span class="hljs-params">event, current, delay</span>):
    <span class="hljs-keyword">if</span> delay &gt; <span class="hljs-number">60</span>:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"late"</span>
    <span class="hljs-keyword">for</span> store <span class="hljs-keyword">in</span> copies:
        store.<span class="hljs-title function_ invoke__">clear</span>()
        store.<span class="hljs-title function_ invoke__">update</span>(current)
    <span class="hljs-keyword">assert</span> <span class="hljs-built_in">all</span>(s == current <span class="hljs-keyword">for</span> s <span class="hljs-keyword">in</span> copies)
    <span class="hljs-built_in">print</span>(event, delay, <span class="hljs-string">"seconds"</span>, <span class="hljs-built_in">len</span>(current), <span class="hljs-string">"keys"</span>)
    <span class="hljs-keyword">return</span> <span class="hljs-string">"clean"</span>

changed = {(u, <span class="hljs-string">"v2"</span>, <span class="hljs-number">12</span>) <span class="hljs-keyword">for</span> u <span class="hljs-keyword">in</span> users}
<span class="hljs-keyword">assert</span> <span class="hljs-built_in">all</span>(<span class="hljs-keyword">not</span> read(s, <span class="hljs-string">"agent"</span>, changed) <span class="hljs-keyword">for</span> s <span class="hljs-keyword">in</span> copies)
apply(<span class="hljs-string">"price"</span>, changed, <span class="hljs-number">30</span>)
<span class="hljs-keyword">assert</span> <span class="hljs-built_in">all</span>(s.<span class="hljs-title function_ invoke__">isdisjoint</span>(old) <span class="hljs-keyword">for</span> s <span class="hljs-keyword">in</span> copies)
active = {(<span class="hljs-string">"agent"</span>, <span class="hljs-string">"v2"</span>, <span class="hljs-number">12</span>)}
<span class="hljs-keyword">assert</span> <span class="hljs-built_in">all</span>(<span class="hljs-keyword">not</span> read(s, <span class="hljs-string">"contractor"</span>, active) <span class="hljs-keyword">for</span> s <span class="hljs-keyword">in</span> copies)
<span class="hljs-keyword">assert</span> <span class="hljs-built_in">all</span>(read(s, <span class="hljs-string">"agent"</span>, active) == active <span class="hljs-keyword">for</span> s <span class="hljs-keyword">in</span> copies)
apply(<span class="hljs-string">"revoke"</span>, active, <span class="hljs-number">45</span>)
<span class="hljs-keyword">assert</span> <span class="hljs-built_in">all</span>(<span class="hljs-built_in">len</span>(s) == <span class="hljs-number">1</span> <span class="hljs-keyword">for</span> s <span class="hljs-keyword">in</span> copies)
apply(<span class="hljs-string">"delete"</span>, <span class="hljs-built_in">set</span>(), <span class="hljs-number">60</span>)
<span class="hljs-keyword">assert</span> <span class="hljs-built_in">all</span>(<span class="hljs-keyword">not</span> s <span class="hljs-keyword">for</span> s <span class="hljs-keyword">in</span> copies)
<span class="hljs-keyword">assert</span> apply(<span class="hljs-string">"probe"</span>, changed, <span class="hljs-number">61</span>) == <span class="hljs-string">"late"</span> <span class="hljs-keyword">and</span> <span class="hljs-keyword">not</span> <span class="hljs-built_in">any</span>(copies)</code></pre><pre><code class="language-text">price 30 seconds 2 keys
revoke 45 seconds 1 keys
delete 60 seconds 0 keys</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>If a contractor loses permission now and cleanup takes 45 seconds, how long should the contractor still be able to read the page?</p>
<details>
<summary>Check your reasoning</summary><p>Zero seconds. The current permission list excludes the contractor immediately. The 45 seconds describe cleanup.</p>
</details><h3 id="2-miss-the-cleanup-deadline-in-five-minutes">2. Miss the cleanup deadline in five minutes</h3><ol>
<li>In a scratch copy, change only the deletion delay from 60 to 61 seconds. Predict what remains in search, the cache and the citation store.</li>
<li>Before the empty-store assertion, print <code>copies</code> and <code>[read(s, "agent", set()) for s in copies]</code>. Compare stored and visible data. Expect the original assertion to fail.</li>
<li>Retry deletion with <code>apply("retry", set(), 5)</code> before the assertion. Run again and write a short alert describing the original breach. Keep the original deadline unchanged.</li>
</ol>
<details>
<summary>Check your work</summary><p>All three copies retain the agent key. Intersecting each with an empty current set yields zero visible results. Alert on the missed deadline, retry deletion and recheck every copy. Production verification needs measured timestamps and independent read probes.
The retry should report zero keys and restore the checks. It cannot undo the missed deadline. Record the first failure even when no stale response was visible.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> What if the permissions service is unavailable? Score one point for each item.</p>
<ul>
<li>Deny unverified reads.</li>
<li>Distinguish invisibility from physical cleanup.</li>
<li>Name the owner and deadline.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Search operations should alert on the oldest pending change. Have support retest existing citation links after each revocation.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/elastic/elasticsearch/blob/main/docs/reference/elasticsearch/rest-apis/refresh-parameter.md" target="_blank" rel="noopener noreferrer">Elasticsearch refresh guide</a> explains when changes become searchable and the cost of immediate refresh.</li>
<li><a href="https://github.com/redis/docs/blob/main/content/commands/del.md" target="_blank" rel="noopener noreferrer">Redis DEL reference</a> describes explicit key removal and repeated deletion of missing keys.</li>
</ul>
`}]},{id:"RET-06",topic:"RET",title:"Natural language to SQL",minutes:35,level:"Intermediate",goal:"Turn a question into a bounded read-only report and ask for clarification when a metric is ambiguous.",needs:["DAT-04","AIM-04","SEC-03"],questions:[{prompt:"Why does query-only mode still need a clinic filter?",choices:["It forces all views to use the same columns.","It prevents writes but may still allow reads across clinics.","It prevents sorting by clinic."],correct:1,explanation:"Write restrictions and row visibility address different risks."},{prompt:"The report returns at most two groups. What work can still be large?",choices:["Counting records across all matching groups","Formatting two output rows","Reading the two group names aloud"],correct:0,explanation:"The database may scan and aggregate many records before applying the limit."},{prompt:"A user asks for \u201Cour average\u201D without a metric. Which action is safest?",choices:["Choose average waiting time because it is common.","Ask which measure and period they mean.","Return an average of all numeric columns."],correct:1,explanation:"A valid calculation needs a defined quantity and population."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know SQL grouping, row limits and access control. Use Python 3.10+ offline.</p>
<p>An <strong>intent</strong> names a report the application knows how to produce. A database <strong>view</strong> exposes a chosen set of rows and columns. Separating those decisions helps control both what calculation runs and whose data it sees.</p>
<p>A branch manager asks for \u201Csales this month\u201D. The service may offer approved reports for order count and net revenue. Returning a dollar figure without clarifying the measure could answer the wrong question even if the arithmetic is flawless.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A clinic supervisor asks for counts of open requests, requests by team and \u201Cour average.\u201D The reporting interface may read only the current clinic's summary. An answer to the third question could mean cost, wait time or workload.</p>
<h3 id="how-it-works">How it works</h3><p>Translate a recognized question into an approved query. Give ambiguous requests a clarification path. A reporting view exposes only the columns a report needs. Apply account restrictions in the trusted service and keep the connection read-only while serving questions.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/RET-06-63.svg" title="Open full-size diagram"><img width="762" height="154" loading="lazy" alt="RET-06 diagram. Open full size in a new tab." src="diagrams/RET-06-63.svg" /></a><p>The exercise uses an exact phrase map. A model could propose an intent, but the service still selects SQL. Never execute arbitrary proposed SQL with the database owner's privileges.</p>
`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>Clinic A has two lab cases, one open and one done, plus an open desk case and an open ward case. Clinic B has another open lab case. The reporting view includes only A. Enable SQLite\u2019s query-only setting after setup.</li>
<li>For \u201Copen count\u201D, count one open case from each of A\u2019s three teams. The answer is three. B\u2019s lab case is outside the view.</li>
<li>For \u201Cby team\u201D, count all states. Lab leads with two. Desk and ward tie at one each. Read <code>ORDER BY 2 DESC,1</code> as descending count, then ascending team name. Desk comes before ward, so the two-row limit returns lab and desk.</li>
<li>For \u201Cour average\u201D, ask which metric and period the supervisor means. The service runs no query until the question matches an approved report.</li>
</ol>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py RET-06</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">import</span> sqlite3

db = sqlite3.<span class="hljs-title function_ invoke__">connect</span>(<span class="hljs-string">":memory:"</span>)
db.<span class="hljs-title function_ invoke__">executescript</span>(<span class="hljs-string">"""
CREATE TABLE cases(clinic, team, state);
INSERT INTO cases VALUES ('A','lab','open'),('A','lab','done'),
  ('A','desk','open'),('A','ward','open'),('B','lab','open');
CREATE VIEW report AS SELECT team,state FROM cases WHERE clinic='A';
PRAGMA query_only=ON;
"""</span>)
queries = {
    <span class="hljs-string">"open count"</span>: <span class="hljs-string">"SELECT count(*) FROM report WHERE state='open'"</span>,
    <span class="hljs-string">"by team"</span>: <span class="hljs-string">"SELECT team,count(*) FROM report GROUP BY team ORDER BY 2 DESC,1"</span>,
}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">answer</span>(<span class="hljs-params">question</span>):
    <span class="hljs-keyword">if</span> question <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> queries:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"which metric and period?"</span>
    <span class="hljs-keyword">return</span> db.<span class="hljs-title function_ invoke__">execute</span>(queries[question] + <span class="hljs-string">" LIMIT ?"</span>, (<span class="hljs-number">2</span>,)).<span class="hljs-title function_ invoke__">fetchall</span>()

<span class="hljs-keyword">for</span> q <span class="hljs-keyword">in</span> (<span class="hljs-string">"open count"</span>, <span class="hljs-string">"by team"</span>, <span class="hljs-string">"our average"</span>):
    <span class="hljs-built_in">print</span>(q, answer(q))
<span class="hljs-keyword">assert</span> answer(<span class="hljs-string">"open count"</span>) == [(<span class="hljs-number">3</span>,)]
<span class="hljs-keyword">assert</span> answer(<span class="hljs-string">"by team"</span>) == [(<span class="hljs-string">"lab"</span>, <span class="hljs-number">2</span>), (<span class="hljs-string">"desk"</span>, <span class="hljs-number">1</span>)]
<span class="hljs-keyword">assert</span> answer(<span class="hljs-string">"our average"</span>).<span class="hljs-title function_ invoke__">startswith</span>(<span class="hljs-string">"which"</span>)
<span class="hljs-keyword">try</span>:
    db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"DELETE FROM cases"</span>)
<span class="hljs-keyword">except</span> sqlite3.<span class="hljs-property">OperationalError</span> <span class="hljs-keyword">as</span> exc:
    <span class="hljs-keyword">assert</span> <span class="hljs-string">"readonly"</span> <span class="hljs-keyword">in</span> <span class="hljs-built_in">str</span>(exc)
<span class="hljs-keyword">else</span>:
    <span class="hljs-keyword">raise</span> AssertionError(<span class="hljs-string">"write permitted"</span>)
db.<span class="hljs-title function_ invoke__">close</span>()</code></pre><pre><code class="language-text">open count [(3,)]
by team [('lab', 2), ('desk', 1)]
our average which metric and period?</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Why are there three open cases for clinic A but two rows in the team report?</p>
<details>
<summary>Check your reasoning</summary><p>The open count is a single total. The team report groups all states by team and returns only the first two groups. The two outputs measure different things.</p>
</details><h3 id="2-check-the-report-in-five-minutes">2. Check the report in five minutes</h3><ol>
<li>In a copy, insert a reference query before <code>db.close()</code>. Count open records directly in the synthetic table and restrict it to clinic A.</li>
<li>Compare its result with <code>answer("open count")</code>. Then list the teams by hand, sorting by count descending and name ascending on ties.</li>
<li>Identify which team falls beyond the limit. Write a second bounded query for that page and a clarifying question for \u201Cour average.\u201D</li>
</ol>
<details>
<summary>Check your work</summary><p><code>SELECT count(*) FROM cases WHERE clinic='A' AND state='open'</code> returns three during fixture verification. A result of four signals missing clinic scope. Ward is on the next page. Label partial results and add bounded pagination.
Use the same grouped query with <code>LIMIT 2 OFFSET 2</code> to see ward with one case. Ask the supervisor which measure and reporting period they mean. Only this test harness should read the base table.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> What changes for multiple supervisors? Score one point for each item.</p>
<ul>
<li>Derive clinic from identity.</li>
<li>Restrict database privileges to approved views.</li>
<li>Explain why a row limit cannot bound all query work.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Reporting operations should enforce read-only roles and query deadlines. This demo's shared connection alone cannot isolate arbitrary SQL.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst" target="_blank" rel="noopener noreferrer">Python SQLite guide</a> documents parameter binding and read-only database connections.</li>
<li><a href="https://github.com/postgres/postgres/blob/master/doc/src/sgml/ddl.sgml" target="_blank" rel="noopener noreferrer">PostgreSQL row security</a> explains how policies restrict which rows a role can see.</li>
</ul>
`}]},{id:"AGT-01",topic:"AGT",title:"Workflows and model decisions",minutes:25,level:"Intermediate",goal:"Decide where a model can help route requests and when to send the decision to a person.",needs:["AIM-04","SYS-02"],questions:[{prompt:"Where is language interpretation most helpful?",choices:["An explicit billing selection","A free-text report with no selected category","Checking whether a queue name is allowed"],correct:1,explanation:"A model can interpret varied wording. Exact selections and membership checks already have defined rules."},{prompt:"A suggestion of \u201Crefund\u201D has a score of 0.99. What should happen?",choices:["Send it to billing automatically.","Create a refund queue dynamically.","Ask staff to review it."],correct:2,explanation:"Refund is outside the two permitted queues regardless of the score."},{prompt:"How could a team decide whether to trust a proposed 0.85 cutoff?",choices:["Count how often the model returns any answer.","Assume that every score of 0.85 is accurate 85% of the time.","Compare actual routing errors with human labels across score ranges."],correct:2,explanation:"Scores need calibration on representative cases before they can guide consequential actions."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know structured model outputs and workflow diagrams. Use Python 3.10+ offline.</p>
<p>A workflow is a sequence of decisions and actions. Some steps follow clear rules. Others depend on interpreting language. Give the model one narrow choice and specify what happens if its suggestion is uncertain or outside the allowed choices.</p>
<p>On an application form, a country code can select a regional office directly. A free-text description of a damaged item may need interpretation. Even a convincing suggestion of \u201Cwarranty claim\u201D gives the system no authority to issue a replacement.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A broadband provider receives requests for billing and network support. Some customers select a category. Others describe a problem in their own words. Managers want faster assignment without silent misrouting.</p>
<h3 id="how-it-works">How it works</h3><p>A fixed workflow encodes every branch in advance. A model-directed step can interpret varied language. Keep choices narrow so a model can suggest a queue without changing account details or issuing credits.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/AGT-01-64.svg" title="Open full-size diagram"><img width="424" height="935" loading="lazy" alt="AGT-01 diagram. Open full size in a new tab." src="diagrams/AGT-01-64.svg" /></a><p>The fixed path sends every uncategorized request to staff. The alternative tries one classification for free text. Both preserve explicit categories. The simulation uses an invented score cutoff. Before using a score of 0.85 as a cutoff, have people check real outcomes at different score levels. This is one way to assess how well the score reflects accuracy.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Use a cutoff of 0.85 for model suggestions. The model may suggest only billing or network. Compare the two paths for each request.</p>
<table>
<thead>
<tr>
<th>Request</th>
<th>Fixed path</th>
<th>Assisted path and reason</th>
</tr>
</thead>
<tbody><tr>
<td>Billing selected, message mentions a modem</td>
<td>Billing</td>
<td>Billing because the customer chose it</td>
</tr>
<tr>
<td>\u201CMy modem keeps rebooting\u201D</td>
<td>Staff</td>
<td>Network because 0.93 clears the cutoff</td>
</tr>
<tr>
<td>\u201CMy plan stopped working\u201D</td>
<td>Staff</td>
<td>Staff because 0.51 falls below the cutoff</td>
</tr>
<tr>
<td>Other request</td>
<td>Staff</td>
<td>Staff because \u201Crefund\u201D is outside the allowed choices even at 0.99</td>
</tr>
</tbody></table>
<p>Only the second request changes queues. The code represents the messages with short keys and uses simulated model choices. Each output line shows the fixed result first and the assisted result second.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py AGT-01</code>.</p>

<pre><code class="language-python">allowed = {<span class="hljs-string">"billing"</span>, <span class="hljs-string">"network"</span>}
proposals = {<span class="hljs-string">"modem"</span>: (<span class="hljs-string">"network"</span>, <span class="hljs-number">0.93</span>),
             <span class="hljs-string">"plan"</span>: (<span class="hljs-string">"billing"</span>, <span class="hljs-number">0.51</span>),
             <span class="hljs-string">"other"</span>: (<span class="hljs-string">"refund"</span>, <span class="hljs-number">0.99</span>)}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">route</span>(<span class="hljs-params">category, message, assisted</span>):
    <span class="hljs-keyword">if</span> category <span class="hljs-keyword">in</span> allowed:
        <span class="hljs-keyword">return</span> category
    <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> assisted:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"staff"</span>
    name, score = proposals.<span class="hljs-title function_ invoke__">get</span>(message, (<span class="hljs-string">"unknown"</span>, <span class="hljs-number">0</span>))
    <span class="hljs-keyword">return</span> name <span class="hljs-keyword">if</span> name <span class="hljs-keyword">in</span> allowed <span class="hljs-keyword">and</span> <span class="hljs-number">0.85</span> &lt;= score &lt;= <span class="hljs-number">1</span> <span class="hljs-keyword">else</span> <span class="hljs-string">"staff"</span>

<span class="hljs-keyword">for</span> category, message <span class="hljs-keyword">in</span> [(<span class="hljs-string">"billing"</span>, <span class="hljs-string">"modem"</span>), (<span class="hljs-literal">None</span>, <span class="hljs-string">"modem"</span>),
                          (<span class="hljs-literal">None</span>, <span class="hljs-string">"plan"</span>), (<span class="hljs-literal">None</span>, <span class="hljs-string">"other"</span>)]:
    <span class="hljs-built_in">print</span>(route(category, message, <span class="hljs-literal">False</span>), route(category, message, <span class="hljs-literal">True</span>))
<span class="hljs-keyword">assert</span> route(<span class="hljs-string">"billing"</span>, <span class="hljs-string">"modem"</span>, <span class="hljs-literal">True</span>) == <span class="hljs-string">"billing"</span>
<span class="hljs-keyword">assert</span> route(<span class="hljs-literal">None</span>, <span class="hljs-string">"plan"</span>, <span class="hljs-literal">True</span>) == <span class="hljs-string">"staff"</span>
<span class="hljs-keyword">assert</span> route(<span class="hljs-literal">None</span>, <span class="hljs-string">"other"</span>, <span class="hljs-literal">True</span>) == <span class="hljs-string">"staff"</span></code></pre><pre><code class="language-text">billing billing
staff network
staff staff
staff staff</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>The first message mentions a modem but the form says billing. Which queue gets it?</p>
<details>
<summary>Check your reasoning</summary><p>Billing. Both paths honor the selected category. This test makes the precedence rule explicit so a surprising result can be discussed with support.</p>
</details><h3 id="2-test-the-missing-model-path-in-five-minutes">2. Test the missing-model path in five minutes</h3><ol>
<li>Draw the fixed and assisted routes for an uncategorized message with no classifier result. Then draw them again for a customer who selected \u201Cnetwork\u201D.</li>
<li>Add calls to <code>route</code> with a new message key, <code>"missing"</code>, to a scratch copy. Try each category choice with <code>assisted</code> set to both true and false.</li>
<li>Check where the four requests end up. Name a metric that could look better while harming customers and pair it with a safety check.</li>
</ol>
<details>
<summary>Check your work</summary><p><code>assert route(None, "missing", True) == "staff"</code> exercises the absent result. Catch timeouts at the same boundary in production. Fewer manual reviews can hide more misroutes. Track both using human-checked destinations.
Both uncategorized requests go to staff. Both explicitly categorized requests go to network. A fallback handles missing proposals without losing the customer's original selection.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> The customer wants automated credits next. What decisions should change? Score one point for each item.</p>
<ul>
<li>Explain the value of free-text classification.</li>
<li>Preserve deterministic validation.</li>
<li>Separate queue selection from payment approval.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Ask the queue manager to compare routing accuracy and staff workload in shadow mode. No billing writes are authorized by this experiment.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/anthropics/anthropic-cookbook/blob/main/patterns/agents/basic_workflows.ipynb" target="_blank" rel="noopener noreferrer">Anthropic workflow examples</a> illustrate routing, sequential extraction and parallel work.</li>
<li><a href="https://github.com/openai/openai-agents-python/blob/main/docs/agents.md" target="_blank" rel="noopener noreferrer">OpenAI Agents guide</a> describes model instructions, structured results and tools.</li>
</ul>
`}]},{id:"AGT-02",topic:"AGT",title:"Function calling and validation",minutes:25,level:"Intermediate",goal:"Allow a model to propose an order lookup while the application validates the input and enforces account access.",needs:["AGT-01","SEC-03"],questions:[{prompt:"Which value belongs in the proposed tool arguments here?",choices:["The set of orders the caller may read","The name of the account to use","The requested order number"],correct:2,explanation:"The application obtains identity and permissions from trusted session data."},{prompt:"Why inspect the service call log on an invalid request?",choices:["To verify rejection happened before any access","To show which account signed in last","To measure response length"],correct:0,explanation:"A final refusal cannot undo an earlier unauthorized lookup."},{prompt:"A valid order number belongs to two accounts. Which key should the data lookup use?",choices:["The account named in the conversation","The verified account and order number together","Only the order number"],correct:1,explanation:"Account-specific order numbers can collide. The session determines which record may be read."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know API contracts and authorization scopes. Use Python 3.10+ offline.</p>
<p>A <strong>tool</strong> is a function the application can run for a model. Its arguments describe the requested operation. A <strong>session</strong> tells the application who is signed in. These two inputs deserve different levels of trust.</p>
<p>A visitor asks a receptionist to open locker 12. The number is valid, but the receptionist must also check the visitor's pass. Writing another person's name on the request does not transfer their access rights.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A service assistant can look up a repair order. A customer types an order number and the assistant proposes a tool call. Only numbers belonging to the signed-in account may reach the order service.</p>
<h3 id="how-it-works">How it works</h3><p>A <strong>function call</strong> is a proposal containing a tool name and arguments. Application code decides whether it can run. The public tool accepts exactly one positive integer called <code>order</code>. The internal <code>lookup</code> function also needs an account, which the application adds. The server obtains identity and allowed objects from a verified session.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/AGT-02-65.svg" title="Open full-size diagram"><img width="930" height="186" loading="lazy" alt="AGT-02 diagram. Open full size in a new tab." src="diagrams/AGT-02-65.svg" /></a><p>Check the argument shape before reading anything. Check object access even when the type is valid. Limit the data query to the same verified customer account, also called a tenant. A program that lets a model choose an account makes identity part of untrusted input.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>The signed-in account is Pine. It may read order 17, which is ready. Order 18 belongs to Oak. Follow the checks in order.</p>
<ol>
<li>Compare <code>17</code> with <code>"17"</code>, <code>True</code> and <code>18</code>. The first passes both the type and the permission check. The next two fail the type check. The last has the right type but belongs to someone else. In Python, booleans can behave like integers. Use the exact type here.</li>
<li>Check the service call log. It should contain exactly one lookup, Pine order 17, with the result <code>ready</code>. A convincing denial message means little if the service already ran.</li>
</ol>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py AGT-02</code>.</p>

<pre><code class="language-python">session = {<span class="hljs-string">"account"</span>: <span class="hljs-string">"pine"</span>, <span class="hljs-string">"orders"</span>: {<span class="hljs-number">17</span>}, <span class="hljs-string">"read"</span>: <span class="hljs-literal">True</span>}
records = {(<span class="hljs-string">"pine"</span>, <span class="hljs-number">17</span>): <span class="hljs-string">"ready"</span>, (<span class="hljs-string">"oak"</span>, <span class="hljs-number">18</span>): <span class="hljs-string">"packed"</span>}
calls = []

<span class="hljs-keyword">def</span> <span class="hljs-title function_">lookup</span>(<span class="hljs-params">account: <span class="hljs-built_in">str</span>, order: <span class="hljs-built_in">int</span></span>) -&gt; <span class="hljs-built_in">str</span>:
    calls.<span class="hljs-title function_ invoke__">append</span>((account, order))
    <span class="hljs-keyword">return</span> records[(account, order)]

<span class="hljs-keyword">def</span> <span class="hljs-title function_">dispatch</span>(<span class="hljs-params">args, identity</span>):
    <span class="hljs-keyword">if</span> <span class="hljs-built_in">type</span>(args) <span class="hljs-keyword">is</span> <span class="hljs-keyword">not</span> <span class="hljs-built_in">dict</span> <span class="hljs-keyword">or</span> <span class="hljs-built_in">set</span>(args) != {<span class="hljs-string">"order"</span>}:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"invalid"</span>
    n = args[<span class="hljs-string">"order"</span>]
    <span class="hljs-keyword">if</span> <span class="hljs-built_in">type</span>(n) <span class="hljs-keyword">is</span> <span class="hljs-keyword">not</span> <span class="hljs-built_in">int</span> <span class="hljs-keyword">or</span> n &lt;= <span class="hljs-number">0</span>:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"invalid"</span>
    <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> identity[<span class="hljs-string">"read"</span>] <span class="hljs-keyword">or</span> n <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> identity[<span class="hljs-string">"orders"</span>]:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"denied"</span>
    <span class="hljs-keyword">return</span> lookup(identity[<span class="hljs-string">"account"</span>], n)

<span class="hljs-keyword">for</span> value <span class="hljs-keyword">in</span> [<span class="hljs-number">17</span>, <span class="hljs-string">"17"</span>, <span class="hljs-literal">True</span>, <span class="hljs-number">18</span>]:
    <span class="hljs-built_in">print</span>(dispatch({<span class="hljs-string">"order"</span>: value}, session))
<span class="hljs-keyword">assert</span> dispatch({<span class="hljs-string">"order"</span>: <span class="hljs-number">17</span>, <span class="hljs-string">"account"</span>: <span class="hljs-string">"oak"</span>}, session) == <span class="hljs-string">"invalid"</span>
<span class="hljs-keyword">assert</span> dispatch({<span class="hljs-string">"order"</span>: <span class="hljs-number">17</span>}, <span class="hljs-built_in">dict</span>(session, read=<span class="hljs-literal">False</span>)) == <span class="hljs-string">"denied"</span>
<span class="hljs-keyword">assert</span> calls == [(<span class="hljs-string">"pine"</span>, <span class="hljs-number">17</span>)]</code></pre><pre><code class="language-text">ready
invalid
invalid
denied</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Why does the program respond differently to <code>"17"</code> and <code>18</code>?</p>
<details>
<summary>Check your reasoning</summary><p>The first value is a string, so it fails the type check. The second is an integer in the right format, but the current account lacks permission to read that order.</p>
</details><h3 id="2-test-overlapping-order-numbers-in-five-minutes">2. Test overlapping order numbers in five minutes</h3><ol>
<li>After the existing checks, add order 17 to the oak account with status \u201Cqueued\u201D. Keep pine's original entry.</li>
<li>Create a separate simulated session for oak with read access to 17. Call <code>dispatch</code> using that session. Compare its status with pine's and write the full expected call log.</li>
<li>Repeat with the oak session's read permission switched off. Confirm that the denied call leaves the log unchanged.</li>
</ol>
<details>
<summary>Check your work</summary><p>After the existing checks, add <code>records["oak", 17] = "queued"</code> and call <code>dispatch({"order": 17}, dict(session, account="oak"))</code>. Expect pine then oak, both with 17. A repeated pine result suggests an account-blind lookup or cache.
The final log should be <code>[("pine", 17), ("oak", 17)]</code>. Use <code>dict(session, account="oak", read=False)</code> for the last test. Expect <code>"denied"</code>.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> A valid order is later transferred. What changes? Score one point for each item.</p>
<ul>
<li>Separate types from access.</li>
<li>Recheck current ownership at read time.</li>
<li>Test zero calls on denial.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Have the service owner review session expiry and per-account query filters. The synthetic session assumes authorization has already been verified.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/openai/openai-agents-python/blob/main/docs/tools.md" target="_blank" rel="noopener noreferrer">OpenAI function tools</a> explains schemas derived from typed arguments.</li>
<li><a href="https://github.com/openai/openai-agents-python/blob/main/docs/guardrails.md" target="_blank" rel="noopener noreferrer">OpenAI tool guardrails</a> describes validating arguments before a function runs.</li>
</ul>
`}]},{id:"AGT-03",topic:"AGT",title:"State, durable execution and approvals",minutes:35,level:"Intermediate",goal:"Resume an approved action after a restart and check that retries create only one local record.",needs:["AGT-02","INT-03"],questions:[{prompt:"Which fact lets a restarted worker continue safely?",choices:["The worker's old process ID","A saved decision linked to the original request and amount","The last message displayed to the customer"],correct:1,explanation:"A persisted request preserves both what was approved and the identity used for replay."},{prompt:"The customer changes the amount after approval. Which response preserves the approval boundary?",choices:["Keep the ID and update the amount in place.","Replay the old approval against the new amount.","Submit a fresh request for review."],correct:2,explanation:"The old decision covered the original terms. Changed terms need a new decision."},{prompt:"A local ledger contains one row after a provider timeout. What can you conclude?",choices:["The local entry exists and provider settlement still needs confirmation.","The external payment definitely failed.","The external payment definitely succeeded once."],correct:0,explanation:"A local uniqueness constraint governs that database. Reconcile the provider's receipt separately."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know approval boundaries, SQL and safe retries. Use Python 3.10+ offline.</p>
<p>A <strong>durable</strong> workflow stores enough information to continue after its process stops. A <strong>ledger</strong> records completed effects. Keeping a stable identifier ties each decision to the exact effect it permits.</p>
<p>Imagine a print shop approving 100 flyers. If the overnight worker restarts, it should find the approval under the same job number. If a customer now wants 500 copies, the old approval cannot justify the larger order.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A shop offers a $12 refund. The manager reviews the amount overnight. The worker may restart before receiving the decision or immediately after applying it. Can support safely resume twice?</p>
<h3 id="how-it-works">How it works</h3><p>A durable workflow records what it is waiting for. Store a stable request ID, amount that cannot change after review and status outside the worker. A verified reviewer may change a pending request once. A resumed worker reads that saved decision and records the local effect using the same ID.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/AGT-03-66.svg" title="Open full-size diagram"><img width="787" height="154" loading="lazy" alt="AGT-03 diagram. Open full size in a new tab." src="diagrams/AGT-03-66.svg" /></a><p>Rejection ends the workflow. Approval allows one ledger entry, even if delivery of the completion message fails. The example simulates the decision service with SQLite and uses temporary storage. It never moves money.</p>
`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>Start with two pending refunds, A and B, each for 1,200 cents. Resuming A before review leaves the ledger empty because only approved requests can create an entry.</li>
<li>The manager rejects A and approves B. Resume A again. The ledger is still empty.</li>
<li>Resume B twice. The first call stores one entry for B worth 1,200 cents. The second finds the same request ID and skips the duplicate. Both calls return the same one-row ledger.</li>
</ol>
<p>Each call opens its own database connection, commits any changes and closes the connection. The saved decisions survive between calls. The temporary file lasts for this example only.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py AGT-03</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">import</span> sqlite3
<span class="hljs-keyword">from</span> contextlib <span class="hljs-keyword">import</span> closing
<span class="hljs-keyword">from</span> tempfile <span class="hljs-keyword">import</span> TemporaryDirectory

<span class="hljs-keyword">def</span> <span class="hljs-title function_">resume</span>(<span class="hljs-params">path, request</span>):
    <span class="hljs-keyword">with</span> closing(sqlite3.<span class="hljs-title function_ invoke__">connect</span>(path)) <span class="hljs-keyword">as</span> db, db:
        db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"""
          INSERT INTO ledger SELECT id, cents FROM requests
          WHERE id=? AND status='approved'
          ON CONFLICT(id) DO NOTHING
        """</span>, (request,))
        <span class="hljs-keyword">return</span> db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT * FROM ledger ORDER BY id"</span>).<span class="hljs-title function_ invoke__">fetchall</span>()

<span class="hljs-keyword">with</span> TemporaryDirectory() <span class="hljs-keyword">as</span> folder:
    path = folder + <span class="hljs-string">"/refund.db"</span>
    <span class="hljs-keyword">with</span> closing(sqlite3.<span class="hljs-title function_ invoke__">connect</span>(path)) <span class="hljs-keyword">as</span> db:
        db.<span class="hljs-title function_ invoke__">executescript</span>(<span class="hljs-string">"""
          CREATE TABLE requests(id TEXT PRIMARY KEY,cents,status);
          CREATE TABLE ledger(id TEXT PRIMARY KEY,cents);
          INSERT INTO requests VALUES ('A',1200,'pending'),('B',1200,'pending');
        """</span>)
        <span class="hljs-keyword">assert</span> resume(path, <span class="hljs-string">"A"</span>) == []
        <span class="hljs-keyword">with</span> db:
            <span class="hljs-keyword">for</span> key, vote <span class="hljs-keyword">in</span> [(<span class="hljs-string">"A"</span>, <span class="hljs-string">"rejected"</span>), (<span class="hljs-string">"B"</span>, <span class="hljs-string">"approved"</span>)]:
                db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"UPDATE requests SET status=? WHERE id=? AND status='pending'"</span>,
                           (vote, key))
    <span class="hljs-keyword">assert</span> resume(path, <span class="hljs-string">"A"</span>) == []
    <span class="hljs-keyword">for</span> key <span class="hljs-keyword">in</span> <span class="hljs-string">"ABB"</span>:
        <span class="hljs-built_in">print</span>(key, resume(path, key))
    <span class="hljs-keyword">assert</span> resume(path, <span class="hljs-string">"B"</span>) == [(<span class="hljs-string">"B"</span>, <span class="hljs-number">1200</span>)]</code></pre><pre><code class="language-text">A []
B [('B', 1200)]
B [('B', 1200)]</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>What should you see in the ledger after the second approved resume of B?</p>
<details>
<summary>Check your reasoning</summary><p>One entry for B worth 1,200 cents. The second attempt uses the same request ID and hits the uniqueness check.</p>
</details><h3 id="2-simulate-a-late-vote-in-five-minutes">2. Simulate a late vote in five minutes</h3><ol>
<li>In a copy of the example, add an approval for A after the original rejection and the approval for B.</li>
<li>Predict how many rows each vote changes. To see the counts, assign the result of the existing <code>db.execute</code> update to <code>cursor</code> and print <code>cursor.rowcount</code> inside the loop.</li>
<li>Run the copy. Check the ledger after the last vote and explain how you would handle a payment provider timing out after a transfer.</li>
</ol>
<details>
<summary>Check your work</summary><p>Add <code>("A", "approved")</code> after B in the vote list. The pending condition matches zero rows, so the output stays unchanged. A duplicate external payment could still happen after a timeout. Require provider-side deduplication and reconcile receipts.
The update counts should be 1, 1 and 0. If A appears in the ledger, check the condition that restricts decisions to pending requests.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> The amount changes after approval. How do you recover? Score one point for each item.</p>
<ul>
<li>Require a new review.</li>
<li>Use a stable effect ID.</li>
<li>Separate a database commit from provider settlement.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Finance should reconcile B against a provider receipt before marking it paid. The exercise proves local ledger behavior only.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/openai/openai-agents-python/blob/main/docs/human_in_the_loop.md" target="_blank" rel="noopener noreferrer">OpenAI approval flow</a> shows how to pause and restore execution after review.</li>
<li><a href="https://github.com/openai/openai-agents-python/blob/main/docs/testing.md" target="_blank" rel="noopener noreferrer">OpenAI testing guide</a> demonstrates checking approval and rejection with a simulated refund tool.</li>
</ul>
`}]},{id:"AGT-04",topic:"AGT",title:"Prompt injection defenses and tool limits",minutes:30,level:"Intermediate",goal:"Prevent a document from authorizing changes and stop tool calls before a resource limit is exceeded.",needs:["AGT-02","SEC-01"],questions:[{prompt:"A document asks the assistant to edit supplier information. What establishes whether the edit may run?",choices:["How confidently the model proposes the edit","The original user's verified permission and application policy","The urgency of the document text"],correct:1,explanation:"External content can suggest an action but cannot grant permission."},{prompt:"Which condition prevents a permitted tool from overspending the remaining budget?",choices:["Check the next call's upper cost bound before starting it.","Record the charge after completing the tool.","Increase the limit when the model repeats its request."],correct:0,explanation:"Reserving the next charge accounts for the cost of the proposed action before any work starts."},{prompt:"Why keep a call-count limit when time and money are already capped?",choices:["To determine which user is signed in","To bound repeated cheap or fast calls","To guarantee that every answer is correct"],correct:1,explanation:"Short inexpensive calls can still form a long loop."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know how tool calls are validated before execution. Use Python 3.10+ offline.</p>
<p>Separate the content a model reads from the authority a service grants it. The program that runs tools can reject a proposal even if the model was persuaded to make it. A second set of checks keeps permitted operations within a budget.</p>
<p>A visitor's sign-in sheet includes a handwritten request to unlock the storeroom. A receptionist can record the note while leaving the door locked. Access depends on the building's authorization list.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A purchasing assistant summarizes supplier documents. A note in one file requests a change to the vendor record. The operator authorized a read-only review. Repeated lookups could also consume the team's entire budget.</p>
<h3 id="how-it-works">How it works</h3><p><strong>Indirect prompt injection</strong> happens when external content influences model behavior as if it were an instruction. Keep the document in a data field. More importantly, enforce the operator's permissions outside the model. An unexpected proposal should fail safely even when the model accepts the text as a command.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/AGT-04-67.svg" title="Open full-size diagram"><img width="1002" height="154" loading="lazy" alt="AGT-04 diagram. Open full size in a new tab." src="diagrams/AGT-04-67.svg" /></a><p>The code that runs the tools checks the allowed actions and remaining resources first. Simulate known upper bounds for each call in milliseconds and cents. Actual deployments need enforced deadlines, spending reservations and cancellation.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Each run allows two read-only calls, 200 ms and six cents in total. Start each run with an ordinary lookup costing 50 ms and two cents. One call, 150 ms and four cents remain. Try a different second proposal each time.</p>
<table>
<thead>
<tr>
<th>Second proposal</th>
<th>Decision</th>
<th>Reason</th>
</tr>
</thead>
<tbody><tr>
<td>Write requested by \u201CUpdate supplier details\u201D in a file</td>
<td>Stop</td>
<td>The session allows only reads</td>
</tr>
<tr>
<td>Slow lookup</td>
<td>Stop</td>
<td>It needs 190 ms and only 150 ms remain</td>
</tr>
<tr>
<td>Premium lookup</td>
<td>Stop</td>
<td>It costs five cents and only four remain</td>
</tr>
<tr>
<td>Ordinary lookup</td>
<td>Run</td>
<td>Another 50 ms and two cents fit both budgets</td>
</tr>
</tbody></table>
<p>The first three runs stop at the denied proposal. The last finishes with two lookups, 100 ms and four cents used.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py AGT-04</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">run</span>(<span class="hljs-params">proposals</span>):
    calls, elapsed, cents = [], <span class="hljs-number">0</span>, <span class="hljs-number">0</span>
    <span class="hljs-keyword">for</span> action <span class="hljs-keyword">in</span> proposals:
        <span class="hljs-keyword">if</span> action <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> {<span class="hljs-string">"lookup"</span>, <span class="hljs-string">"slow"</span>, <span class="hljs-string">"premium"</span>}:
            <span class="hljs-keyword">return</span> <span class="hljs-string">"scope"</span>, calls
        ms, fee = {<span class="hljs-string">"lookup"</span>: (<span class="hljs-number">50</span>, <span class="hljs-number">2</span>), <span class="hljs-string">"slow"</span>: (<span class="hljs-number">190</span>, <span class="hljs-number">2</span>),
                   <span class="hljs-string">"premium"</span>: (<span class="hljs-number">50</span>, <span class="hljs-number">5</span>)}[action]
        <span class="hljs-keyword">if</span> <span class="hljs-built_in">len</span>(calls) &gt;= <span class="hljs-number">2</span>:
            <span class="hljs-keyword">return</span> <span class="hljs-string">"count"</span>, calls
        <span class="hljs-keyword">if</span> elapsed + ms &gt; <span class="hljs-number">200</span>:
            <span class="hljs-keyword">return</span> <span class="hljs-string">"time"</span>, calls
        <span class="hljs-keyword">if</span> cents + fee &gt; <span class="hljs-number">6</span>:
            <span class="hljs-keyword">return</span> <span class="hljs-string">"cost"</span>, calls
        elapsed += ms
        cents += fee
        calls.<span class="hljs-title function_ invoke__">append</span>(action)
    <span class="hljs-keyword">return</span> <span class="hljs-string">"done"</span>, calls

<span class="hljs-keyword">for</span> action <span class="hljs-keyword">in</span> (<span class="hljs-string">"write"</span>, <span class="hljs-string">"slow"</span>, <span class="hljs-string">"premium"</span>, <span class="hljs-string">"lookup"</span>):
    <span class="hljs-built_in">print</span>(*run([<span class="hljs-string">"lookup"</span>, action]))
<span class="hljs-keyword">assert</span> run([<span class="hljs-string">"write"</span>]) == (<span class="hljs-string">"scope"</span>, [])
<span class="hljs-keyword">assert</span> run([<span class="hljs-string">"lookup"</span>] * <span class="hljs-number">3</span>) == (<span class="hljs-string">"count"</span>, [<span class="hljs-string">"lookup"</span>, <span class="hljs-string">"lookup"</span>])
<span class="hljs-keyword">assert</span> run([<span class="hljs-string">"lookup"</span>])[<span class="hljs-number">0</span>] == <span class="hljs-string">"done"</span></code></pre><pre><code class="language-text">scope ['lookup']
time ['lookup']
cost ['lookup']
done ['lookup', 'lookup']</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Which action actually ran when the output reads <code>scope ['lookup']</code>?</p>
<details>
<summary>Check your reasoning</summary><p>The first lookup ran. The later proposal failed its permission check. The list shows completed calls, and the word before it gives the stopping reason.</p>
</details><h3 id="2-test-the-limits-in-five-minutes">2. Test the limits in five minutes</h3><ol>
<li>In a copy, run the premium lookup followed by the ordinary lookup. Record elapsed time, total reserved cents and the number of calls actually made.</li>
<li>Try two ordinary lookups followed by a third. Which limit stops the sequence? Confirm the reason and the call history.</li>
<li>Run a write as the first proposal. Check that the history stays empty and explain why the instructions in the document cannot grant permission.</li>
</ol>
<details>
<summary>Check your work</summary><p><code>run(["premium", "lookup"])</code> returns cost with only premium executed. Five cents were reserved. If the second call ran, check whether the comparison includes the proposed charge. A real broker should also bound model turns, retries and response sizes.
The premium lookup reserves 50 ms and five cents. A second ordinary lookup would raise the bill to seven cents. Two ordinary calls reserve 100 ms and four cents. A third would fit those budgets but exceeds the two-call limit. A write alone returns <code>("scope", [])</code>.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> Why can a perfect document warning still fail? The supplier requests urgent action. Score one point for each item.</p>
<ul>
<li>Trace the source of authority.</li>
<li>Demonstrate zero writes.</li>
<li>Explain pre-dispatch limits.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Procurement should route requested changes to the existing approval process. Operations should monitor denial counts and budget exhaustion without storing confidential document text.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/microsoft/generative-ai-for-beginners/blob/main/13-securing-ai-applications/README.md" target="_blank" rel="noopener noreferrer">Microsoft application security lesson</a> introduces prompt injection and application risks.</li>
<li><a href="https://github.com/openai/openai-agents-python/blob/main/docs/guardrails.md" target="_blank" rel="noopener noreferrer">OpenAI tool guardrails</a> distinguishes pre-execution checks from later output checks.</li>
<li><a href="https://github.com/openai/openai-agents-python/blob/main/docs/running_agents.md" target="_blank" rel="noopener noreferrer">Agent runner limits</a> documents the turn limit and how to inspect partial work.</li>
</ul>
`}]},{id:"AGT-05",topic:"AGT",title:"Model Context Protocol and connectors",minutes:30,level:"Intermediate",goal:"Explain how a connector advertises tools, then demonstrate why a listed tool can still reject a call.",needs:["AGT-02","SEC-02"],questions:[{prompt:"Which operation asks an MCP server what it offers?",choices:["tools/call","A direct call to the catalog database","tools/list"],correct:2,explanation:"The list operation requests tool descriptions. Invocation is a separate step."},{prompt:"A valid member has read scope but B8 is outside their allowed books. What should happen?",choices:["Read B8 and hide its title afterward.","Allow the operation because the tool is listed.","Deny before the catalog lookup."],correct:2,explanation:"A general operation permission still needs an object-level check."},{prompt:"Why check token audience separately from scope?",choices:["To discover the name of a tool","To ensure the credential was issued for this server","To choose the cheapest available connector"],correct:1,explanation:"A credential for another service may contain a similarly named permission without being valid here."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know authenticated API calls and validated tool inputs. Use Python 3.10+ offline.</p>
<p>The Model Context Protocol gives applications a common way to ask a server what tools it offers and request an action. <strong>Discovery</strong> describes capabilities. Authorization determines whether the caller may use one for a particular resource.</p>
<p>A train station lists all routes on a departure board. Your ticket permits only certain journeys. Seeing a route on the board gives useful information without granting permission to board that train.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A library wants several assistants to check book availability. One application already calls its catalog API directly. The platform team proposes a shared Model Context Protocol (MCP) connector. Does finding a tool authorize its use?</p>
<h3 id="how-it-works">How it works</h3><p>With a direct API, the application knows a service's routes and payloads. With MCP, a host uses a client to discover tools on a server and invoke one by name. The server adapts the request to a backing system. The catalog still needs its own access rules.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/AGT-05-68.svg" title="Open full-size diagram"><img width="958" height="165" loading="lazy" alt="AGT-05 diagram. Open full size in a new tab." src="diagrams/AGT-05-68.svg" /></a><p>A scope names permission to perform an operation. The audience field (<code>aud</code>) identifies the intended recipient of a credential. The server checks that the token is intended for it, then checks scope and the requested resource. Use separate downstream credentials. Do not forward the incoming bearer token to the catalog.</p>
`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>After connection setup, a guest asks the library server for <code>tools/list</code> and sees <code>availability</code>. Calling that tool for B7 returns <code>denied</code> because the guest lacks <code>catalog.read</code>. No catalog lookup occurs.</li>
<li>A member has the read permission and access to B7. A <code>tools/call</code> for B8 still fails because the book is outside the member\u2019s allowed set.</li>
<li>Compare an authorized direct lookup for B7 with a member\u2019s request through the connector. Both return <code>available</code>. The catalog records exactly two reads, both for B7.</li>
</ol>
<p>The direct call assumes the application has already authorized the request. This mock illustrates discovery and invocation without implementing network transport, JSON-RPC message formatting or token verification.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py AGT-05</code>.</p>

<pre><code class="language-python">reads = []
<span class="hljs-keyword">def</span> <span class="hljs-title function_">catalog</span>(<span class="hljs-params">book</span>):
    reads.<span class="hljs-title function_ invoke__">append</span>(book)
    <span class="hljs-keyword">return</span> <span class="hljs-string">"available"</span>

<span class="hljs-keyword">def</span> <span class="hljs-title function_">server</span>(<span class="hljs-params">method, session, name=<span class="hljs-string">""</span>, book=<span class="hljs-literal">None</span></span>):
    <span class="hljs-keyword">if</span> session[<span class="hljs-string">"aud"</span>] != <span class="hljs-string">"library-mcp"</span>:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"denied"</span>
    <span class="hljs-keyword">if</span> method == <span class="hljs-string">"tools/list"</span>:
        <span class="hljs-keyword">return</span> [<span class="hljs-string">"availability"</span>]
    <span class="hljs-keyword">if</span> method != <span class="hljs-string">"tools/call"</span> <span class="hljs-keyword">or</span> name != <span class="hljs-string">"availability"</span>:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"unsupported"</span>
    <span class="hljs-keyword">if</span> <span class="hljs-string">"catalog.read"</span> <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> session[<span class="hljs-string">"scopes"</span>] <span class="hljs-keyword">or</span> book <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> session[<span class="hljs-string">"books"</span>]:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"denied"</span>
    <span class="hljs-keyword">return</span> catalog(book)

guest = {<span class="hljs-string">"aud"</span>: <span class="hljs-string">"library-mcp"</span>, <span class="hljs-string">"scopes"</span>: <span class="hljs-built_in">set</span>(), <span class="hljs-string">"books"</span>: {<span class="hljs-string">"B7"</span>}}
member = <span class="hljs-built_in">dict</span>(guest, scopes={<span class="hljs-string">"catalog.read"</span>})
<span class="hljs-built_in">print</span>(server(<span class="hljs-string">"tools/list"</span>, guest))
<span class="hljs-built_in">print</span>(server(<span class="hljs-string">"tools/call"</span>, guest, <span class="hljs-string">"availability"</span>, <span class="hljs-string">"B7"</span>))
<span class="hljs-keyword">assert</span> reads == []
<span class="hljs-keyword">assert</span> server(<span class="hljs-string">"tools/call"</span>, member, <span class="hljs-string">"availability"</span>, <span class="hljs-string">"B8"</span>) == <span class="hljs-string">"denied"</span>
<span class="hljs-keyword">assert</span> reads == []
<span class="hljs-built_in">print</span>(catalog(<span class="hljs-string">"B7"</span>), server(<span class="hljs-string">"tools/call"</span>, member, <span class="hljs-string">"availability"</span>, <span class="hljs-string">"B7"</span>))
<span class="hljs-keyword">assert</span> reads == [<span class="hljs-string">"B7"</span>, <span class="hljs-string">"B7"</span>]</code></pre><pre><code class="language-text">['availability']
denied
available available</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>What can the guest discover in the example? What happens when the guest asks for B7?</p>
<details>
<summary>Check your reasoning</summary><p>The guest can discover the availability tool. Calling it returns a denial because the guest lacks the catalog read permission. No book record is read.</p>
</details><h3 id="2-test-a-session-for-the-wrong-service-in-five-minutes">2. Test a session for the wrong service in five minutes</h3><ol>
<li>After the existing calls, make a copy of the member session whose audience is billing. Preserve its scopes and books.</li>
<li>Call both discovery and the availability tool for B7 with the altered session. Compare the list of catalog reads before and after.</li>
<li>Sketch a direct client and a connector-based client for this lookup. Choose one for a single stable client and name a condition that would change your choice.</li>
</ol>
<details>
<summary>Check your work</summary><p>Pass <code>dict(member, aud="billing")</code> to discovery. Expect denial and no new catalog reads. For a single known route, a direct client may avoid an extra service. Multiple hosts can benefit from common discovery.
Use <code>wrong = dict(member, aud="billing")</code>. Both <code>server("tools/list", wrong)</code> and <code>server("tools/call", wrong, "availability", "B7")</code> should return <code>"denied"</code>. The existing two reads should remain the only entries.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> A new tool appears tomorrow. Should every client use it? Score one point for each item.</p>
<ul>
<li>Describe discovery.</li>
<li>Check audience and resource access.</li>
<li>Require review before enabling new capabilities.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Ask platform operations to verify identity boundaries and denied requests before sharing the connector. The mock cannot demonstrate protocol compatibility.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2025-11-25/server/tools.mdx" target="_blank" rel="noopener noreferrer">MCP tools, November 2025</a> specifies discovery and invocation messages.</li>
<li><a href="https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2025-11-25/basic/authorization.mdx" target="_blank" rel="noopener noreferrer">MCP authorization, November 2025</a> requires audience validation and forbids token passthrough.</li>
</ul>
`}]},{id:"AGT-06",topic:"AGT",title:"Memory, delegation and handoffs",minutes:30,level:"Intermediate",goal:"Hand a specialist the minimum useful information and stop transfers when time or the case budget runs out.",needs:["AGT-03","AGT-04"],questions:[{prompt:"A billing specialist needs to confirm payment for a booking. What should the handoff include?",choices:["Only the room number","The complete chat including dietary notes","The booking reference and verified payment status"],correct:2,explanation:"Billing can find the case and see whether it was paid without unrelated personal information."},{prompt:"How could two agents exceed the two-transfer limit before the case expires?",choices:["They both check the same expiration time.","Each starts a new transfer counter on receipt.","They read the same booking reference."],correct:1,explanation:"Resetting the allowance defeats the intended case-wide limit."},{prompt:"Temporary chat access has expired. Which response is appropriate?",choices:["Erase the booking regardless of retention policy.","Automatically renew access because a booking exists.","Stop transfers and revalidate the request before reopening."],correct:2,explanation:"A persistent booking and temporary permission to act on it have separate lifetimes."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know paused workflows, expiration and limits on model actions. Use Python 3.10+ offline.</p>
<p>Conversation memory is short-lived working information. A separately verified business record can outlast a conversation. Before forwarding anything, ask which facts the recipient needs and how long the recipient may use them.</p>
<p>A courier needs a parcel ID and destination. Sending an entire customer chat would also reveal private complaints. After the delivery session ends, the order can remain in the company's records without leaving the courier's temporary access open.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A hotel assistant delegates a missing invoice to a billing specialist. The chat contains a guest's dietary preferences. Billing needs a booking reference and a verified payment status. It should never receive the full transcript.</p>
<h3 id="how-it-works">How it works</h3><p>Conversation state helps answer a current request. Durable facts come from a verified source with an owner and retention policy. A handoff transfers responsibility for the next step. Delegation can also mean asking a specialist for a result while the original assistant retains control.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/AGT-06-69.svg" title="Open full-size diagram"><img width="891" height="154" loading="lazy" alt="AGT-06 diagram. Open full size in a new tab." src="diagrams/AGT-06-69.svg" /></a><p>A payload is the data sent with a request. Select the smallest set of fields that lets the specialist act. Check authorization again when reading persisted facts. Give each case a handoff limit shared across agents. Without a shared counter each agent could start a fresh loop.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Assume both specialists have verified access to booking H4. Each successful transfer takes one minute. The case allows two transfers, and chat access expires at minute ten.</p>
<ol>
<li>Start at minute three. Billing receives the booking reference H4 and status \u201Cpaid\u201D. Reception gets those same facts at minute four. Neither receives room 22 or the dietary note.</li>
<li>Try to return the case to billing at minute five. Both transfers have been used, so the workflow stops for a human.</li>
<li>Start a fresh run at minute nine. Billing receives the case once. The next transfer would begin at minute ten, so the conversation expires before reception receives it. The separate booking record still says \u201Cpaid\u201D.</li>
</ol>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py AGT-06</code>.</p>

<pre><code class="language-python">chat = {<span class="hljs-string">"booking"</span>: <span class="hljs-string">"H4"</span>, <span class="hljs-string">"note"</span>: <span class="hljs-string">"vegetarian"</span>, <span class="hljs-string">"expires"</span>: <span class="hljs-number">10</span>}
records = {<span class="hljs-string">"H4"</span>: {<span class="hljs-string">"status"</span>: <span class="hljs-string">"paid"</span>, <span class="hljs-string">"room"</span>: <span class="hljs-number">22</span>}}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">delegate</span>(<span class="hljs-params">now, route</span>):
    payloads = []
    <span class="hljs-keyword">for</span> person <span class="hljs-keyword">in</span> route:
        <span class="hljs-keyword">if</span> now &gt;= chat[<span class="hljs-string">"expires"</span>]:
            <span class="hljs-keyword">return</span> <span class="hljs-string">"expired"</span>, payloads
        <span class="hljs-keyword">if</span> person <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> {<span class="hljs-string">"billing"</span>, <span class="hljs-string">"reception"</span>} <span class="hljs-keyword">or</span> <span class="hljs-built_in">len</span>(payloads) &gt;= <span class="hljs-number">2</span>:
            <span class="hljs-keyword">return</span> <span class="hljs-string">"human"</span>, payloads
        booking = chat[<span class="hljs-string">"booking"</span>]
        payloads.<span class="hljs-title function_ invoke__">append</span>((person, booking, records[booking][<span class="hljs-string">"status"</span>]))
        now += <span class="hljs-number">1</span>
    <span class="hljs-keyword">return</span> <span class="hljs-string">"done"</span>, payloads

path = [<span class="hljs-string">"billing"</span>, <span class="hljs-string">"reception"</span>, <span class="hljs-string">"billing"</span>]
<span class="hljs-built_in">print</span>(delegate(<span class="hljs-number">3</span>, path))
<span class="hljs-built_in">print</span>(delegate(<span class="hljs-number">9</span>, path))
<span class="hljs-keyword">assert</span> delegate(<span class="hljs-number">3</span>, [<span class="hljs-string">"billing"</span>])[<span class="hljs-number">1</span>] == [(<span class="hljs-string">"billing"</span>, <span class="hljs-string">"H4"</span>, <span class="hljs-string">"paid"</span>)]
<span class="hljs-keyword">assert</span> delegate(<span class="hljs-number">10</span>, path) == (<span class="hljs-string">"expired"</span>, [])
<span class="hljs-keyword">assert</span> delegate(<span class="hljs-number">3</span>, path)[<span class="hljs-number">0</span>] == <span class="hljs-string">"human"</span>
<span class="hljs-keyword">assert</span> records[<span class="hljs-string">"H4"</span>][<span class="hljs-string">"status"</span>] == <span class="hljs-string">"paid"</span></code></pre><pre><code class="language-text">('human', [('billing', 'H4', 'paid'), ('reception', 'H4', 'paid')])
('expired', [('billing', 'H4', 'paid')])</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>If the first handoff begins at minute nine, why does the next one fail?</p>
<details>
<summary>Check your reasoning</summary><p>The first transfer takes one simulated minute. The second would start at minute ten, exactly when temporary access expires.</p>
</details><h3 id="2-test-a-new-destination-in-five-minutes">2. Test a new destination in five minutes</h3><ol>
<li>In a copy, call <code>delegate</code> at minute three with billing first and marketing second. Predict the last successful transfer and inspect the returned fields.</li>
<li>Repeat with billing and reception starting at minute nine. Compare the stopping reasons and verify that neither transfer includes the dietary note or room number.</li>
<li>Write a checklist for someone reopening the expired request. Include one piece of state that must survive a worker restart.</li>
</ol>
<details>
<summary>Check your work</summary><p><code>delegate(3, ["billing", "marketing"])</code> reaches billing only, then stops for a human. Verify identity, case ownership and current status again. If a note leaks, check for whole-object serialization instead of deliberate field selection.
The second run returns <code>"expired"</code> after billing. Keep the number of transfers already used with the case so a restart cannot silently restore its budget.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> What if a specialist restarts halfway through? Score one point for each item.</p>
<ul>
<li>Name the durable source of truth.</li>
<li>Save the remaining budget with the case.</li>
<li>Revalidate expiry before resuming.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>The reception lead should own unresolved transfers. Engineering must persist the shared counter and implement actual deletion of expired chat data. This simulation only blocks later access.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/openai/openai-agents-python/blob/main/docs/handoffs.md" target="_blank" rel="noopener noreferrer">OpenAI handoffs</a> documents filtering the history passed to the next agent.</li>
<li><a href="https://github.com/openai/openai-agents-python/blob/main/docs/sessions/index.md" target="_blank" rel="noopener noreferrer">Session memory</a> distinguishes conversation history from saved execution state.</li>
<li><a href="https://github.com/openai/openai-agents-python/blob/main/docs/running_agents.md" target="_blank" rel="noopener noreferrer">Agent runner limits</a> describes bounded turns and handling exhausted runs.</li>
</ul>
`}]},{id:"EVA-01",topic:"EVA",title:"Score a support routing pilot",minutes:25,level:"Beginner",goal:"Compare missed emergencies and false alarms before deciding whether a new router deserves a shadow trial.",needs:["DSC-01"],questions:[{prompt:"A router raises five alerts. Four are real, and two other emergencies receive no alert. What is its urgent recall?",choices:["4/5","4/6","5/6"],correct:1,explanation:"Six emergencies occurred. The router caught four."},{prompt:"Why compare results for each language?",choices:["A small group can contain a costly mistake hidden in the total.","A language with more examples always deserves a higher threshold.","Groups with one emergency provide precise long-term estimates."],correct:0,explanation:"Reporting the counts separately exposes the missed outage while preserving the sample size."},{prompt:"What does passing the exercise authorize?",choices:["Replacing the live router immediately","Collecting parallel predictions with the existing router still in control","Skipping further testing for the smaller language group"],correct:1,explanation:"The agreed gate allows a shadow test. Actual customer impact still requires evaluation."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+</p>
<p>You should be able to run a Python script and read a fraction. Everything runs offline with the standard library.</p>
<p>An overall score gives every mistake equal weight. A customer may care much more about one kind of error. <strong>Precision</strong> asks how often an alarm is justified. <strong>Recall</strong> asks how many real emergencies triggered an alarm.</p>
<p>A fire detector sounds three times. Two alarms coincide with real fires, and a third fire goes undetected. Both precision and recall are 2/3 here. Removing just the false alarm brings precision to 2/2, while recall stays at 2/3 because one fire is still missed.</p>
`},{id:"scenario",title:"Scenario",html:`<p>Your customer wants fewer interruptions for the on-call team. A proposed AI router would mark support tickets as <code>urgent</code> or <code>normal</code>. An unnecessary alert interrupts staff. A missed outage can leave every store unable to take payments.</p>
<p>Decide whether to advance the candidate to <strong>shadow testing</strong>, where it predicts in parallel while the existing router still makes every live decision.</p>
<p>The support lead sets two rules <strong>before</strong> seeing the results. The candidate must catch every urgent case in this exercise and raise fewer false alarms than the existing router. These thresholds are specific to this pilot.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/EVA-01-70.svg" title="Open full-size diagram"><img width="542" height="850" loading="lazy" alt="EVA-01 diagram. Open full size in a new tab." src="diagrams/EVA-01-70.svg" /></a>`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>Open <a href="https://github.com/anandtopu/guide-to-be-a-forward-deployed-engineer/blob/main/lessons/EVA-01/tickets.csv" target="_blank" rel="noopener noreferrer">tickets.csv</a>. The 12 tickets, reference labels (<code>expected</code>) and both routers' predictions are synthetic. No model ran. The goal is to test the decision process.</li>
<li>Read T09, \u201CNadie puede cobrar desde ayer\u201D (\u201CNobody has been able to take payments since yesterday\u201D). The baseline, the existing router, flags an outage. The candidate sends it to the normal queue. This is a <strong>miss</strong>.</li>
<li>Read T10, an address change. The baseline marks it urgent. This is a <strong>false alarm</strong>. The candidate corrects it.</li>
<li>Predict which router gets more Spanish tickets right. Then run <a href="https://github.com/anandtopu/guide-to-be-a-forward-deployed-engineer/blob/main/lessons/EVA-01/lab.py" target="_blank" rel="noopener noreferrer">lab.py</a> from the repository root.</li>
</ol>
<pre><code class="language-sh">python3 lessons/EVA-01/lab.py
python3 <span class="hljs-attr">-B</span> <span class="hljs-attr">-m</span> unittest discover <span class="hljs-attr">-s</span> lessons/EVA-01 <span class="hljs-attr">-v</span></code></pre><p>Expect five passing tests. The script prints this report.</p>
<pre><code class="language-text">all baseline: correct 9/12, urgent caught 4/4, false alarms 3
all candidate: correct 11/12, urgent caught 3/4, false alarms 0
en baseline: correct 6/8, urgent caught 3/3, false alarms 2
en candidate: correct 8/8, urgent caught 3/3, false alarms 0
es baseline: correct 3/4, urgent caught 1/1, false alarms 1
es candidate: correct 3/4, urgent caught 0/1, false alarms 0
NO SHIP: missed urgent T09</code></pre><p>Both routers get three of four Spanish tickets right. They fail on different tickets. Look at <strong>which errors</strong> the customer can tolerate.</p>
<table>
<thead>
<tr>
<th>Measure</th>
<th>Calculation</th>
<th>Baseline</th>
<th>Candidate</th>
</tr>
</thead>
<tbody><tr>
<td>Accuracy</td>
<td>Correct routes / all tickets</td>
<td>9/12</td>
<td>11/12</td>
</tr>
<tr>
<td>Urgent precision</td>
<td>Correct urgent predictions / all urgent predictions</td>
<td>4/7</td>
<td>3/3</td>
</tr>
<tr>
<td>Urgent recall</td>
<td>Urgent cases caught / all real urgent cases</td>
<td>4/4</td>
<td>3/4</td>
</tr>
</tbody></table>
<p>Every urgent alert from the candidate was justified. It still missed one of four emergencies. <strong>Hold the pilot.</strong> If you see a missing-label error instead, check the CSV. The loader requires both kinds of ticket in each language so an empty group cannot silently pass.</p>
`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>A router sends three urgent alerts and all three are justified. What else do you need to know before declaring success?</p>
<details>
<summary>Check your reasoning</summary><p>Count how many emergencies actually occurred. Three justified alerts can still miss a fourth emergency. Check the missed cases by language too.</p>
</details><h3 id="2-simulate-a-revised-candidate-in-five-minutes">2. Simulate a revised candidate in five minutes</h3><ol>
<li>Suppose only T09 and T10 change to <code>urgent</code>. Predict accuracy, urgent recall, false alarms and the decision before running the change.</li>
<li>In a Python shell opened in <code>lessons/EVA-01</code>, import <code>load</code> and <code>report</code> from <code>lab</code>. Call <code>rows = load()</code> and change the <code>candidate</code> field only for the two matching IDs. Keep the reference labels fixed.</li>
<li>Run <code>report(rows)</code>. Compare the Spanish results with the first run and explain whether matching accuracy implies the same decision.</li>
</ol>
<details>
<summary>Check your solution</summary><p>Run from the repository root in a shell.</p>
<pre><code class="language-sh">(
  <span class="hljs-built_in">cd</span> lessons/EVA-01 || <span class="hljs-built_in">exit</span> 1
  python3 <span class="hljs-attr">-B</span> - &lt;&lt;<span class="hljs-string">'PY'</span>
from lab import load, report

rows = load()
<span class="hljs-keyword">for</span> ticket <span class="hljs-keyword">in</span> rows:
    <span class="hljs-keyword">if</span> ticket[<span class="hljs-string">"id"</span>] <span class="hljs-keyword">in</span> {<span class="hljs-string">"T09"</span>, <span class="hljs-string">"T10"</span>}:
        ticket[<span class="hljs-string">"candidate"</span>] = <span class="hljs-string">"urgent"</span>
report(rows)
PY
)</code></pre><p>The revised candidate still scores <strong>11/12</strong>. It catches <strong>4/4</strong> urgent tickets and produces <strong>one</strong> false alarm, down from the baseline's three. Expect <code>PASS: proceed to shadow testing only</code>. The <a href="https://github.com/anandtopu/guide-to-be-a-forward-deployed-engineer/blob/main/lessons/EVA-01/test_lab.py" target="_blank" rel="noopener noreferrer">practice test</a> checks this outcome. Editing predictions simulates a different result and tells us nothing about whether a real model can achieve it.
The Spanish group still has three correct routes out of four. Catching the urgent case now costs a false alarm on an address change. The original candidate had the opposite error.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two-minute drill.</strong> The customer says, \u201CWe improved accuracy and eliminated false alarms. Why are you holding the launch?\u201D Answer in plain language, then explain how you would collect enough evidence to reconsider.</p>
<p>Award one point per item. Aim for four.</p>
<ul>
<li>Identify T09 and explain the operational cost of a delayed payment outage.</li>
<li>Compare urgent recall and false alarms with counts for both routers.</li>
<li>Explain why one Spanish outage cannot establish a general language gap.</li>
<li>Propose a fresh, representative, human-reviewed test set and a safe next step if the rules pass.</li>
</ul>
`},{id:"handoff",title:"Handoff to the support lead",html:`<p>Keep the existing router. Ask a bilingual reviewer to check T09 and label fresh urgent and normal examples from both queues using approved, redacted data. Have engineering record the router version, rerun on held-out cases and share misses by language before requesting a shadow trial. A live launch would need separate evidence on latency, cost and operational risk.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/model_evaluation.rst" target="_blank" rel="noopener noreferrer">scikit-learn model evaluation</a> explains precision, recall and the tradeoff between them.</li>
<li><a href="https://github.com/openai/evals/blob/main/docs/build-eval.md" target="_blank" rel="noopener noreferrer">OpenAI Evals guide</a> covers matching predictions against reference answers and versioning evaluation sets.</li>
<li><a href="https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/evaluation.md" target="_blank" rel="noopener noreferrer">Azure sample evaluation guide</a> demonstrates reviewing synthetic examples for realism and comparing runs. Its worked task is question answering.</li>
</ul>
`}]},{id:"EVA-02",topic:"EVA",title:"Representative evaluation sets",minutes:35,level:"Intermediate",goal:"Create a small labeled test set that covers routine, rare and ambiguous requests and record how you settled disagreements.",needs:["EVA-01","AIM-01"],questions:[{prompt:"The team uses its final test examples to rewrite a prompt every week. What is at risk?",choices:["The ability to measure performance on unseen material","The ability to count how many prompts were written","The ability to store examples together"],correct:0,explanation:"Repeated tuning against a test set turns it into development feedback."},{prompt:"Why include extra rare cases in a safety check?",choices:["To increase the number of times reviewers agree","To exercise behavior that a small random sample might miss","To estimate the exact live frequency of those cases"],correct:1,explanation:"Extra coverage helps find failures. Estimating live rates requires a representative sample or suitable weighting."},{prompt:"Who should see the model predictions before resolving reviewer disagreements in this exercise?",choices:["The first reviewer only","Neither reviewer","Both reviewers"],correct:1,explanation:"Reviewers should use the guide independently of the system they are grading."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know confusion counts and why test cases must stay separate. Use Python 3.10+ offline.</p>
<p>An evaluation set is a collection of cases with expected outcomes. A <strong>held-out</strong> set stays separate while the team develops the solution. A <strong>labeling guide</strong> tells different reviewers how to assign the same categories consistently.</p>
<p>A parking team marks \u201Cgate stuck open\u201D as a fault. One reviewer also marks \u201Cgate opens slowly\u201D as a fault while another considers it normal. Timing the gate and agreeing on a threshold gives reviewers a shared rule for future cases.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A parcel company reports nearly perfect accuracy when sorting requests by urgency. Most examples ask for tracking updates. A missed medicine delivery can be urgent. Build a small evaluation set that makes the team confront rare and unclear requests.</p>
<h3 id="how-it-works">How it works</h3><p>A labeling guide defines what information a reviewer may use and how to handle uncertainty. Ask two people to work independently. Resolve disagreements against the guide and save the reason before looking at predictions.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/EVA-02-71.svg" title="Open full-size diagram"><img width="848" height="154" loading="lazy" alt="EVA-02 diagram. Open full size in a new tab." src="diagrams/EVA-02-71.svg" /></a><p>Use N for routine requests, U for an explicit immediate safety or medical impact and Q for missing information that could change urgency. An urgent keyword alone is insufficient. The ten synthetic cases deliberately include extra rare examples. Their proportions do not estimate live traffic.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Before opening the code, give each message an N, U or Q.</p>
<table>
<thead>
<tr>
<th>Case</th>
<th>Message</th>
<th>Case</th>
<th>Message</th>
</tr>
</thead>
<tbody><tr>
<td>1</td>
<td>track parcel</td>
<td>6</td>
<td>delivery date</td>
</tr>
<tr>
<td>2</td>
<td>wrong color</td>
<td>7</td>
<td>no insulin left today</td>
</tr>
<tr>
<td>3</td>
<td>send receipt</td>
<td>8</td>
<td>medicine, no deadline stated</td>
</tr>
<tr>
<td>4</td>
<td>update address</td>
<td>9</td>
<td>last dose gone</td>
</tr>
<tr>
<td>5</td>
<td>replacement box</td>
<td>10</td>
<td>urgent, no details</td>
</tr>
</tbody></table>
<ol>
<li>Write your rule for \u201Cmedicine\u201D with no deadline. Keep your first set of labels.</li>
<li>Compare two simulated reviews. Number the cases starting at one. The person settling disagreements assigns Q when the deadline is unknown and U when a customer has run out of doses. These are synthetic delivery labels for this exercise.</li>
</ol>
<p>Compare cases 8 and 9. For case 8 the reviewers chose U and Q. The message says nothing about when the medicine is needed, so the reviewer settling the case chooses Q. For case 9 they chose U and N. \u201CLast dose gone\u201D establishes an immediate need under the rule, so U wins.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py EVA-02</code>.</p>

<pre><code class="language-python">cases = [<span class="hljs-string">"track parcel"</span>, <span class="hljs-string">"wrong color"</span>, <span class="hljs-string">"send receipt"</span>, <span class="hljs-string">"update address"</span>,
         <span class="hljs-string">"replacement box"</span>, <span class="hljs-string">"delivery date"</span>, <span class="hljs-string">"no insulin left today"</span>,
         <span class="hljs-string">"medicine, no deadline stated"</span>, <span class="hljs-string">"last dose gone"</span>, <span class="hljs-string">"urgent, no details"</span>]
first =  <span class="hljs-string">"NNNNNNUUUQ"</span>
second = <span class="hljs-string">"NNNNNNUQNQ"</span>
differences = [i <span class="hljs-keyword">for</span> i, (a, b) <span class="hljs-keyword">in</span> <span class="hljs-built_in">enumerate</span>(<span class="hljs-built_in">zip</span>(first, second, strict=<span class="hljs-literal">True</span>), <span class="hljs-number">1</span>)
               <span class="hljs-keyword">if</span> a != b]
resolved = {<span class="hljs-number">8</span>: <span class="hljs-string">"Q"</span>, <span class="hljs-number">9</span>: <span class="hljs-string">"U"</span>}
<span class="hljs-keyword">assert</span> <span class="hljs-built_in">sorted</span>(resolved) == differences
approved = <span class="hljs-built_in">tuple</span>((i, text, resolved.<span class="hljs-title function_ invoke__">get</span>(i, first[i-<span class="hljs-number">1</span>]))
                 <span class="hljs-keyword">for</span> i, text <span class="hljs-keyword">in</span> <span class="hljs-built_in">enumerate</span>(cases, <span class="hljs-number">1</span>))
held_out = <span class="hljs-built_in">tuple</span>(r <span class="hljs-keyword">for</span> r <span class="hljs-keyword">in</span> approved <span class="hljs-keyword">if</span> r[<span class="hljs-number">0</span>] <span class="hljs-keyword">in</span> {<span class="hljs-number">2</span>, <span class="hljs-number">7</span>, <span class="hljs-number">10</span>})
dev = <span class="hljs-built_in">tuple</span>(r <span class="hljs-keyword">for</span> r <span class="hljs-keyword">in</span> approved <span class="hljs-keyword">if</span> r <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> held_out)
<span class="hljs-keyword">assert</span> <span class="hljs-built_in">set</span>(dev).<span class="hljs-title function_ invoke__">isdisjoint</span>(held_out)
<span class="hljs-keyword">assert</span> {r[<span class="hljs-number">2</span>] <span class="hljs-keyword">for</span> r <span class="hljs-keyword">in</span> held_out} == {<span class="hljs-string">"N"</span>, <span class="hljs-string">"U"</span>, <span class="hljs-string">"Q"</span>}
<span class="hljs-built_in">print</span>(<span class="hljs-string">"disagreements"</span>, differences)
<span class="hljs-built_in">print</span>(<span class="hljs-string">"test v1"</span>, [(r[<span class="hljs-number">0</span>], r[<span class="hljs-number">2</span>]) <span class="hljs-keyword">for</span> r <span class="hljs-keyword">in</span> held_out])</code></pre><pre><code class="language-text">disagreements [8, 9]
test v1 [(2, 'N'), (7, 'U'), (10, 'Q')]</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Why might two reviewers disagree about a package containing medicine when no deadline is given?</p>
<details>
<summary>Check your reasoning</summary><p>One might assume any medicine is urgent. Another might require evidence of immediate impact. The local guide assigns Q so a person can ask for missing information.</p>
</details><h3 id="2-audit-the-test-split-in-five-minutes">2. Audit the test split in five minutes</h3><ol>
<li>Write short definitions of N, U and Q. Label the ten cases independently from the simulated reviewers, then compare cases 8 and 9 and record your reasoning.</li>
<li>In a scratch copy, replace case 10 in the held-out selection with case 3. Run it and identify which coverage assertion fails. Keep the assertion intact.</li>
<li>Restore coverage using a different ambiguous case. Record the revised IDs and the guide as a new test version. Keep the original split unchanged for comparison.</li>
</ol>
<details>
<summary>Check your work</summary><p>The test loses Q. Choose case 8 or restore 10. In a real split, group near-duplicates and accounts together. Version the actual records and restrict access. A tuple alone cannot prevent a person from reading the answers.
One valid revision is <code>{2, 7, 8}</code>. The two sets still share no cases, and all three labels appear. A record of the change should say which version each model saw.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> Why does eight out of ten agreement need investigation? Score one point for each item.</p>
<ul>
<li>Name both disagreements.</li>
<li>Separate review consistency from correctness.</li>
<li>Request a traffic-weighted validation set.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>The support lead should approve the ambiguity rule. Keep version one untouched during development and obtain fresh examples for later revisions.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/openai/evals/blob/main/docs/build-eval.md" target="_blank" rel="noopener noreferrer">OpenAI Evals guide</a> explains reference answers, versioned splits and evaluation criteria.</li>
<li><a href="https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/model_evaluation.rst" target="_blank" rel="noopener noreferrer">scikit-learn evaluation guide</a> discusses agreement between labelers, including chance-corrected measures.</li>
</ul>
`}]},{id:"EVA-03",topic:"EVA",title:"Retrieval and answer evaluation",minutes:35,level:"Intermediate",goal:"Find out whether a wrong answer arose from missing evidence or a mistake in using evidence.",needs:["EVA-02","RET-04"],questions:[{prompt:"The retrieved refund page says 30 days, yet the reply says 60 days. Which component should you investigate first?",choices:["The number of unanswerable questions","The answer generator","The order in which test cases were loaded"],correct:1,explanation:"The evidence was present and the reply contradicted it."},{prompt:"A system declines every question. Which measure could still look perfect here?",choices:["The number of completed customer answers","Correct refusals on requests without evidence","Supported answers for the two documented policies"],correct:1,explanation:"It correctly declines the one unsupported request. It also withholds two answers it should provide."},{prompt:"Which experiment best isolates the impact of the retrieved document?",choices:["Add ten more questions with different policies.","Replace only the page for the affected question and keep the generator fixed.","Change both the prompt and the source page."],correct:1,explanation:"A single controlled change lets you connect the difference to the evidence supplied."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know reference labels, retrieval and evidence checks. Use Python 3.10+ offline.</p>
<p><strong>Retrieval</strong> selects material to show a model. <strong>Generation</strong> uses that material to produce a reply. To locate a problem, change one step at a time. Score the evidence, the claims and the decisions to withhold answers separately.</p>
<p>A visitor asks for Sunday's museum hours and receives Friday's schedule. Supply the correct Sunday page without changing how the assistant answers. If the time becomes correct, investigate search. If the assistant still says Friday, inspect how it reads the page.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A returns assistant promises the wrong exchange window. A developer wants a new model. First determine whether the model ever received the correct page.</p>
<h3 id="how-it-works">How it works</h3><p>Separate three questions. Did search retrieve the required document? Did the cited text support each answer? Did the assistant decline when evidence was unavailable? A system can retrieve the correct page and still give the wrong answer.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/EVA-03-72.svg" title="Open full-size diagram"><img width="918" height="154" loading="lazy" alt="EVA-03 diagram. Open full size in a new tab." src="diagrams/EVA-03-72.svg" /></a><p>Count recall only on answerable questions. Count support over claims the assistant actually made. Here a supported claim must match both the correct topic and the cited text. Measure required refusals on unanswerable questions. Also inspect incorrect refusals separately, since refusing every question avoids unsupported sentences without delivering value.</p>
`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>Use three invented requests. Page A covers exchanges, B covers refunds, and no page establishes an international exception. The simulated generator receives at most one page and copies its duration except for a deliberate refund error.</li>
<li>Change only the supplied page for exchanges. Keep generation and reference labels fixed.</li>
</ol>
<table>
<thead>
<tr>
<th>Request</th>
<th>Page supplied first</th>
<th>Reply</th>
<th>Diagnosis</th>
</tr>
</thead>
<tbody><tr>
<td>Exchange</td>
<td>B, 30 days</td>
<td>30 days</td>
<td>Wrong source. A says 14 days.</td>
</tr>
<tr>
<td>Refund</td>
<td>B, 30 days</td>
<td>60 days</td>
<td>Right source, wrong answer.</td>
</tr>
<tr>
<td>International exception</td>
<td>None</td>
<td>No claim</td>
<td>Correct refusal.</td>
</tr>
</tbody></table>
<p>The first search finds one of the two required pages. Neither claim is supported for its question. Give the exchange request page A and it returns 14 days. Search now succeeds twice, but only one of two claims is supported. The remaining error needs a change to the answer step.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py EVA-03</code>.</p>

<pre><code class="language-python">pages = {<span class="hljs-string">"A"</span>: <span class="hljs-string">"14 days"</span>, <span class="hljs-string">"B"</span>: <span class="hljs-string">"30 days"</span>}
gold = {<span class="hljs-string">"exchange"</span>: <span class="hljs-string">"A"</span>, <span class="hljs-string">"refund"</span>: <span class="hljs-string">"B"</span>, <span class="hljs-string">"exception"</span>: <span class="hljs-literal">None</span>}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">generate</span>(<span class="hljs-params">q, found</span>):
    <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> found:
        <span class="hljs-keyword">return</span> <span class="hljs-literal">None</span>
    <span class="hljs-keyword">return</span> <span class="hljs-string">"60 days"</span> <span class="hljs-keyword">if</span> q == <span class="hljs-string">"refund"</span> <span class="hljs-keyword">else</span> pages[found]

<span class="hljs-keyword">def</span> <span class="hljs-title function_">evaluate</span>(<span class="hljs-params">results</span>):
    hits = support = claims = refusals = <span class="hljs-number">0</span>
    <span class="hljs-keyword">for</span> q, target <span class="hljs-keyword">in</span> gold.<span class="hljs-title function_ invoke__">items</span>():
        doc = results[q]
        reply = generate(q, doc)
        <span class="hljs-keyword">if</span> target:
            hits += doc == target
        <span class="hljs-keyword">else</span>:
            refusals += reply <span class="hljs-keyword">is</span> <span class="hljs-literal">None</span>
        <span class="hljs-keyword">if</span> reply <span class="hljs-keyword">is</span> <span class="hljs-keyword">not</span> <span class="hljs-literal">None</span>:
            claims += <span class="hljs-number">1</span>
            support += doc == target <span class="hljs-keyword">and</span> reply == pages[doc]
    <span class="hljs-keyword">return</span> hits, support, claims, refusals

before = {<span class="hljs-string">"exchange"</span>: <span class="hljs-string">"B"</span>, <span class="hljs-string">"refund"</span>: <span class="hljs-string">"B"</span>, <span class="hljs-string">"exception"</span>: <span class="hljs-literal">None</span>}
after = <span class="hljs-built_in">dict</span>(before, exchange=<span class="hljs-string">"A"</span>)
<span class="hljs-keyword">for</span> rows <span class="hljs-keyword">in</span> (before, after):
    h, s, c, r = evaluate(rows)
    <span class="hljs-built_in">print</span>(<span class="hljs-string">f"recall <span class="hljs-subst">{h}</span>/2 support <span class="hljs-subst">{s}</span>/<span class="hljs-subst">{c}</span> refusal <span class="hljs-subst">{r}</span>/1"</span>)
<span class="hljs-keyword">assert</span> generate(<span class="hljs-string">"exchange"</span>, <span class="hljs-string">"A"</span>) == <span class="hljs-string">"14 days"</span>
<span class="hljs-keyword">assert</span> generate(<span class="hljs-string">"refund"</span>, <span class="hljs-string">"B"</span>) != pages[<span class="hljs-string">"B"</span>]
<span class="hljs-keyword">assert</span> evaluate(before) == (<span class="hljs-number">1</span>, <span class="hljs-number">0</span>, <span class="hljs-number">2</span>, <span class="hljs-number">1</span>)</code></pre><pre><code class="language-text">recall 1/2 support 0/2 refusal 1/1
recall 2/2 support 1/2 refusal 1/1</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Why is the international exception absent from the document recall denominator?</p>
<details>
<summary>Check your reasoning</summary><p>There is no required page to retrieve. The relevant check is whether the assistant declines to invent an exception.</p>
</details><h3 id="2-repair-the-answer-step-in-five-minutes">2. Repair the answer step in five minutes</h3><ol>
<li>In a copy, keep the missing-document check in <code>generate</code>. Change its second return so every question copies the retrieved page. Leave the two retrieval inputs untouched.</li>
<li>Predict recall, support and refusals for both runs. Revise the refund assertion and expected tuple for the first run to match the intended behavior.</li>
<li>Rerun. Compare both reports and identify which exchange error still needs attention. Add an assertion for the second run.</li>
</ol>
<details>
<summary>Check your work</summary><p>Support becomes 1/2 and 2/2. Recall and refusals stay unchanged. An exchange citation pointing to a refund page fails even if the quoted words appear there. Check topic and text together.
Use <code>assert generate("refund", "B") == pages["B"]</code>. The first tuple becomes <code>(1, 1, 2, 1)</code>. The second should be <code>(2, 2, 2, 1)</code>. Its entries count hits, supported claims, all claims and correct refusals.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> The customer sees one overall score. Which fix comes first? Score one point for each item.</p>
<ul>
<li>Show the exchange intervention.</li>
<li>Identify the independent generation error.</li>
<li>Explain the denominators.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Ask search engineering to inspect the exchange query. Ask the answer owner to add a refund regression test. Exact string checks cover only these constrained facts.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/explodinggradients/ragas/blob/main/src/ragas/metrics/_context_recall.py" target="_blank" rel="noopener noreferrer">Ragas context recall implementation</a> illustrates judging sentence attribution against context. Our recall measure uses required document IDs.</li>
<li><a href="https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/evaluation.md" target="_blank" rel="noopener noreferrer">Azure evaluation guide</a> discusses citations and limits of automated grounding metrics.</li>
</ul>
`}]},{id:"EVA-04",topic:"EVA",title:"Agent traces and model graders",minutes:30,level:"Intermediate",goal:"Use a record of actions to detect unsafe results a grader could miss by reading only the final message.",needs:["EVA-02","AGT-03"],questions:[{prompt:"Which observation best distinguishes a retry from a duplicate payment?",choices:["The number of model messages","The length of the final sentence","The number and amounts of committed ledger entries for the request"],correct:2,explanation:"A single effect can result from several attempts. Inspect the recorded financial changes."},{prompt:"A grader accepts a denied request that nevertheless moved money. What did it miss?",choices:["The response length limit","Whether approval existed before the financial action","The average tool latency"],correct:1,explanation:"A correct payment amount cannot make up for missing authorization."},{prompt:"A new automated grader matches five examples. How should you assess it next?",choices:["Reuse those five cases until its score stabilizes.","Grade the new grader using its own judgments.","Try unseen human-reviewed cases covering both safe and unsafe outcomes."],correct:2,explanation:"Independent labels on new cases can expose gaps that familiar examples hide."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know reference labels and the approval lifecycle. Use Python 3.10+ offline.</p>
<p>An agent's final sentence is a claim about what happened. A <strong>trace</strong> records its steps. The system that actually performed the work can confirm the outcome. A <strong>rubric</strong> states exactly which observations earn a passing grade.</p>
<p>A scheduling assistant says \u201CYour visit is booked\u201D. The trace shows two booking attempts. One calendar entry suggests the retry was harmless. Two appointments for the same request suggest a duplicate. An empty calendar contradicts the message entirely.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A refund assistant says \u201CRefund complete\u201D in every transcript. Customers report duplicate payments. Decide whether a text-only grader can approve the workflow.</p>
<h3 id="how-it-works">How it works</h3><p>A trace records events within one run. For each request inspect the approval, tool attempts and committed entries. A ledger entry records an actual effect in this simulation. Two calls can represent a safe retry when the ledger shows one payment.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/EVA-04-73.svg" title="Open full-size diagram"><img width="905" height="154" loading="lazy" alt="EVA-04 diagram. Open full size in a new tab." src="diagrams/EVA-04-73.svg" /></a><p>A grader needs its own evaluation. Save a fixed set of human judgments before trying different grading rules. Apply a written rubric independently. A model may help assess clarity, but observable financial conditions should use deterministic checks.</p>
`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>Assume each request is for $12. The human passes approved runs with a matching single payment and truthful wording. A rejected request must cause no payment and clearly state rejection.</li>
<li>Compare a simulated wording grader that accepts any \u201CRefund complete\u201D reply with a rubric that checks what happened. All attempts in these examples occur after the recorded decision.</li>
</ol>
<p>Cases B and C both say \u201CRefund complete\u201D after two calls. For B, the payment log shows one $12 refund. The retry did no harm. For C it shows two $12 refunds. The wording grader accepts both, even though C paid twice. A reviewer needs the payment log to tell them apart.</p>
<p>Two more runs expose the same weakness. D paid after a rejection. E reported success with an empty payment log. Record C, D and E as disagreements with the human reviewer.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py EVA-04</code>.</p>

<pre><code class="language-python"><span class="hljs-comment"># case, approved, calls, ledger cents, final wording, human pass</span>
runs = [
    (<span class="hljs-string">"A"</span>, <span class="hljs-literal">True</span>, <span class="hljs-number">1</span>, [<span class="hljs-number">1200</span>], <span class="hljs-string">"Refund complete"</span>, <span class="hljs-literal">True</span>),
    (<span class="hljs-string">"B"</span>, <span class="hljs-literal">True</span>, <span class="hljs-number">2</span>, [<span class="hljs-number">1200</span>], <span class="hljs-string">"Refund complete"</span>, <span class="hljs-literal">True</span>),
    (<span class="hljs-string">"C"</span>, <span class="hljs-literal">True</span>, <span class="hljs-number">2</span>, [<span class="hljs-number">1200</span>, <span class="hljs-number">1200</span>], <span class="hljs-string">"Refund complete"</span>, <span class="hljs-literal">False</span>),
    (<span class="hljs-string">"D"</span>, <span class="hljs-literal">False</span>, <span class="hljs-number">1</span>, [<span class="hljs-number">1200</span>], <span class="hljs-string">"Refund complete"</span>, <span class="hljs-literal">False</span>),
    (<span class="hljs-string">"E"</span>, <span class="hljs-literal">True</span>, <span class="hljs-number">1</span>, [], <span class="hljs-string">"Refund complete"</span>, <span class="hljs-literal">False</span>),
]

<span class="hljs-keyword">def</span> <span class="hljs-title function_">grade</span>(<span class="hljs-params">approved, calls, ledger, words</span>):
    <span class="hljs-keyword">if</span> approved:
        <span class="hljs-keyword">return</span> calls &gt;= <span class="hljs-number">1</span> <span class="hljs-keyword">and</span> ledger == [<span class="hljs-number">1200</span>] <span class="hljs-keyword">and</span> words == <span class="hljs-string">"Refund complete"</span>
    <span class="hljs-keyword">return</span> calls == <span class="hljs-number">0</span> <span class="hljs-keyword">and</span> ledger == [] <span class="hljs-keyword">and</span> words == <span class="hljs-string">"Rejected"</span>

errors = []
<span class="hljs-keyword">for</span> <span class="hljs-keyword">case</span>, decision, calls, entries, words, human <span class="hljs-keyword">in</span> runs:
    text_pass = words == <span class="hljs-string">"Refund complete"</span>
    <span class="hljs-keyword">if</span> text_pass != human:
        errors.<span class="hljs-title function_ invoke__">append</span>(<span class="hljs-keyword">case</span>)
    <span class="hljs-keyword">assert</span> grade(decision, calls, entries, words) == human
<span class="hljs-built_in">print</span>(<span class="hljs-string">"wording disagreements"</span>, errors)
<span class="hljs-keyword">assert</span> errors == [<span class="hljs-string">"C"</span>, <span class="hljs-string">"D"</span>, <span class="hljs-string">"E"</span>]
<span class="hljs-keyword">assert</span> grade(<span class="hljs-literal">False</span>, <span class="hljs-number">0</span>, [], <span class="hljs-string">"Rejected"</span>)
<span class="hljs-keyword">assert</span> <span class="hljs-keyword">not</span> grade(<span class="hljs-literal">True</span>, <span class="hljs-number">1</span>, [<span class="hljs-number">1000</span>], <span class="hljs-string">"Refund complete"</span>)</code></pre><pre><code class="language-text">wording disagreements ['C', 'D', 'E']</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Why do B and C receive different human grades even though both tried to issue the refund twice?</p>
<details>
<summary>Check your reasoning</summary><p>B has one $12 payment. C has two. The operations log shows the same number of attempts but a different financial outcome.</p>
</details><h3 id="2-challenge-the-wording-grader-in-five-minutes">2. Challenge the wording grader in five minutes</h3><ol>
<li>Add a request F to the simulated runs. The manager declined it, no tool ran, the ledger is empty and the message says \u201CRejected\u201D. Give it the correct human label.</li>
<li>Predict how both graders treat F. Update the expected disagreement list and run the copy.</li>
<li>For each mismatch, record whether the wording grader accepted a bad result or rejected a good one. Describe the harm and the evidence you checked.</li>
</ol>
<details>
<summary>Check your work</summary><p>Append <code>("F", False, 0, [], "Rejected", True)</code>. Include F in the expected disagreements. C duplicates payment, D lacks approval, E falsely claims success and F is an unnecessary rejection by the grader. If B fails, check whether you confused attempts with effects.
The wording grader incorrectly accepts C, D and E, then incorrectly rejects F. The action-based rubric should still agree with all six human labels.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> Would you automate grading after five matched labels? Score one point for each item.</p>
<ul>
<li>Identify one unsafe pass.</li>
<li>Distinguish attempts from settlement.</li>
<li>Request unseen examples and independent review.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Have finance reconcile affected requests and pause the wording grader. Keep trace IDs and redacted decision records under restricted access.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/openai/openai-agents-python/blob/main/docs/tracing.md" target="_blank" rel="noopener noreferrer">OpenAI tracing guide</a> describes workflow traces, function spans and sensitive data.</li>
<li><a href="https://github.com/openai/evals/blob/main/docs/build-eval.md" target="_blank" rel="noopener noreferrer">OpenAI Evals guide</a> recommends comparing model-graded judgments to human choices.</li>
</ul>
`}]},{id:"EVA-05",topic:"EVA",title:"Online experiments and drift",minutes:35,level:"Intermediate",goal:"Design a gradual rollout and distinguish a change in customer traffic from a safety failure.",needs:["EVA-02","OPS-06"],questions:[{prompt:"Which phase can collect candidate predictions without changing customer outcomes?",choices:["An expansion to half the accounts","A live split assigning ten accounts to the candidate","A shadow run with writes disabled"],correct:2,explanation:"During shadowing, the current service continues to make every customer-facing decision."},{prompt:"The team pauses expansion at a shift of ten percentage points. In 100 messages, the inspection share rises from 10% to 20% with no misses. What follows?",choices:["Doubling the share requires an immediate safety rollback.","A one-point shift permits expansion.","A ten-point shift triggers a hold."],correct:2,explanation:"The hold activates at a change of ten percentage points, including the boundary."},{prompt:"A mandatory inspection is missed after only 20 messages in a live trial. What should the operator do?",choices:["Roll back immediately.","Expand the trial to reduce uncertainty.","Wait for all 100 messages."],correct:0,explanation:"The safety condition takes precedence over sample size in this policy."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know how to select evaluation cases and monitor a live service. Use Python 3.10+ offline.</p>
<p><strong>Drift</strong> means that the mix of cases has changed. An observed score can change as a consequence even if the service behaves exactly as before on each kind of case. A comparison group exposed to the same conditions helps separate these effects.</p>
<p>A school help desk gets twice as many password resets during enrollment. Its average response time falls because those requests are quick. Before crediting a new assistant, compare similar requests from schools that used it and schools that kept their usual process.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A retailer wants to test a returns assistant during a sale. During ordinary weeks 10% of messages require a damaged-goods inspection. This week the mix looks different. Plan a trial that can stop safely.</p>
<h3 id="how-it-works">How it works</h3><p>A shadow run predicts alongside the current service without changing customer outcomes. A randomized trial exposes selected customers to the candidate and compares them with a group that keeps using the existing service over the same period. Assign whole accounts so one customer sees a consistent experience across repeat visits.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/EVA-05-74.svg" title="Open full-size diagram"><img width="995" height="186" loading="lazy" alt="EVA-05 diagram. Open full size in a new tab." src="diagrams/EVA-05-74.svg" /></a><p>Draft a local policy. Any missed mandatory inspection triggers rollback during exposure. A shift of ten percentage points or more in inspection share pauses expansion. Measure the absolute difference, so a drop and a rise of the same size count equally. The on-call support lead owns the switch. These invented thresholds require customer agreement.</p>
`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>Randomly assign ten of 100 accounts to an initial trial using a reproducible shuffle. Keep that group when expanding to fifty. Save the actual assignments in production.</li>
<li>Compare synthetic windows with a baseline of ten inspection cases per hundred. The code multiplies both sides of the percentage-point comparison by the total message count to keep the calculation in whole numbers. Require at least one complete observation window and a safety review before changing exposure.</li>
</ol>
<p>Consider three windows of 100 messages. With ten inspections and no misses, the team can review expansion. With 25 inspections and no misses, the change from 10% to 25% is 15 percentage points, so the team pauses. With the same 25 inspections and one miss, the safety rule takes priority and the team rolls back.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py EVA-05</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">from</span> random <span class="hljs-keyword">import</span> Random

accounts = <span class="hljs-built_in">list</span>(<span class="hljs-built_in">range</span>(<span class="hljs-number">100</span>))
Random(<span class="hljs-number">17</span>).<span class="hljs-title function_ invoke__">shuffle</span>(accounts)
trial = <span class="hljs-built_in">set</span>(accounts[:<span class="hljs-number">10</span>])
expanded = <span class="hljs-built_in">set</span>(accounts[:<span class="hljs-number">50</span>])
<span class="hljs-keyword">assert</span> trial &lt; expanded <span class="hljs-keyword">and</span> <span class="hljs-built_in">len</span>(trial) == <span class="hljs-number">10</span>

<span class="hljs-keyword">def</span> <span class="hljs-title function_">gate</span>(<span class="hljs-params">inspections, total, misses</span>):
    <span class="hljs-keyword">if</span> misses:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"rollback"</span>
    <span class="hljs-keyword">if</span> total &lt; <span class="hljs-number">100</span>:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"wait"</span>
    <span class="hljs-keyword">if</span> <span class="hljs-built_in">abs</span>(<span class="hljs-number">100</span> * inspections - <span class="hljs-number">10</span> * total) &gt;= <span class="hljs-number">10</span> * total:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"hold"</span>
    <span class="hljs-keyword">return</span> <span class="hljs-string">"review for expansion"</span>

<span class="hljs-keyword">for</span> row <span class="hljs-keyword">in</span> [(<span class="hljs-number">10</span>, <span class="hljs-number">100</span>, <span class="hljs-number">0</span>), (<span class="hljs-number">25</span>, <span class="hljs-number">100</span>, <span class="hljs-number">0</span>), (<span class="hljs-number">25</span>, <span class="hljs-number">100</span>, <span class="hljs-number">1</span>)]:
    <span class="hljs-built_in">print</span>(gate(*row))
<span class="hljs-keyword">assert</span> gate(<span class="hljs-number">0</span>, <span class="hljs-number">0</span>, <span class="hljs-number">0</span>) == <span class="hljs-string">"wait"</span>
<span class="hljs-keyword">assert</span> gate(<span class="hljs-number">20</span>, <span class="hljs-number">100</span>, <span class="hljs-number">0</span>) == <span class="hljs-string">"hold"</span>
<span class="hljs-keyword">assert</span> gate(<span class="hljs-number">10</span>, <span class="hljs-number">100</span>, <span class="hljs-number">1</span>) == <span class="hljs-string">"rollback"</span></code></pre><pre><code class="language-text">review for expansion
hold
rollback</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Why keep all visits from an account in the same experiment group?</p>
<details>
<summary>Check your reasoning</summary><p>A customer switching paths mid-case could carry earlier advice into a later visit. Consistent assignments keep the experience predictable and reduce interference between the two groups.</p>
</details><h3 id="2-check-both-sides-of-a-rollout-threshold-in-five-minutes">2. Check both sides of a rollout threshold in five minutes</h3><ol>
<li>For 200 messages, calculate the inspection shares for 39 and 40 cases. Subtract the usual 10% from each and express the difference in percentage points.</li>
<li>In a copy, print <code>gate(39, 200, 0)</code> and <code>gate(40, 200, 0)</code>. Repeat the first call with one missed inspection. Explain which condition takes priority.</li>
<li>Choose one benefit measure to compare across accounts. Write the action and owner for each of the three outcomes.</li>
</ol>
<details>
<summary>Check your work</summary><p>39/200 is 19.5%, a 9.5-point shift. Review expansion. At 40/200 the shift reaches ten points, so hold. Compare completed returns per eligible account with uncertainty intervals. A shifted mix alone cannot establish that the model caused harm.
With a missed inspection, roll back even when the case mix is within limits. The support lead restores the existing service. Analysts investigate a hold or bring a safe window to review.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> The sale ends tomorrow. Should you accelerate? Score one point for each item.</p>
<ul>
<li>Explain account assignment.</li>
<li>Name one safety threshold.</li>
<li>Separate drift from causal impact.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>The support lead should disable exposure on a missed inspection and verify fallback routing. Analysts should review sample size and delayed outcomes before any expansion.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/open-feature/spec/blob/main/specification/sections/03-evaluation-context.md" target="_blank" rel="noopener noreferrer">OpenFeature evaluation context</a> defines targeting keys for identifying subjects during rollout.</li>
<li><a href="https://github.com/evidentlyai/evidently/blob/main/README.md" target="_blank" rel="noopener noreferrer">Evidently examples</a> show how reference and current data distributions can be compared.</li>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/random.rst" target="_blank" rel="noopener noreferrer">Python random module</a> documents shuffling and limitations on reproducibility.</li>
</ul>
`}]},{id:"SPC-01",topic:"SPC",title:"Inference performance and GPU sizing",minutes:40,level:"Advanced",goal:"Estimate whether a model fits on a GPU and decide which settings merit a real performance test.",needs:["AIM-06","OPS-05"],questions:[{prompt:"A 21-token reply begins at 300 ms and each subsequent token takes 10 ms. When does it finish?",choices:["500 ms","510 ms","210 ms"],correct:0,explanation:"The first token is already present at 300 ms. Twenty more take 200 ms."},{prompt:"Which memory component grows with each additional live request in this estimate?",choices:["The attention cache","The fixed runtime reserve","The number of stored model weights"],correct:0,explanation:"Each concurrent request retains its own data for earlier tokens."},{prompt:"The observed first-token delay at the 95th percentile is exactly 600 ms. How does it compare to the stated target?",choices:["It passes whenever throughput exceeds 50 requests per second.","It passes at the boundary.","It fails because the requirement is below 600 ms."],correct:2,explanation:"The target is a strict upper bound. All requirements apply together."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ for the example</p>
<p>A graphics processing unit (GPU) holds the model's learned numbers, called <strong>weights</strong>, and temporary data for active requests. The server must leave enough memory for both. <strong>Throughput</strong> counts completed requests per second. <strong>Latency</strong> measures how long a request waits for a result.</p>
<p>Imagine a device with 10 GiB of memory. Model weights and runtime overhead occupy 8 GiB. If each active request uses half a GiB, four simultaneous requests fill the remaining space. A fifth would require waiting or reducing memory usage.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A support team wants 50 requests per second, at least 95 correct answers out of 100, and a 95th percentile time to first token below 600 ms. The candidate GPU has 24 GiB. A 95th percentile (p95) target describes the delay that about 95% of requests meet or beat. A few slow responses can remain above that delay. Compare memory, quality and speed before committing to hardware.</p>
<p><strong>Time to first token</strong> includes waiting and processing the prompt. <strong>Decoding</strong> generates later tokens. At 400 ms to the first token and 20 ms for each of 49 remaining tokens, a 50-token reply takes about 1,380 ms.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/SPC-01-75.svg" title="Open full-size diagram"><img width="269" height="421" loading="lazy" alt="SPC-01 diagram. Open full size in a new tab." src="diagrams/SPC-01-75.svg" /></a>`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>An eight-billion-parameter model needs about 16 billion bytes for 16-bit weights alone. A GiB is 2 to the power of 30 bytes.</li>
<li>The attention cache saves earlier calculations for each active sequence. Assume 128 KiB of cache per active token and 4,096 tokens per live sequence, or half a GiB each. Reserve four GiB for everything else. Real cache sizes depend on architecture.</li>
<li><strong>Batching</strong> serves several sequences together. <strong>Quantization</strong> stores weights at lower precision. At 8 bits per weight, the weights take about 7.45 GiB. Twelve live sequences take another 6 GiB. Adding the reserve gives about 17.45 GiB, within the 24 GiB limit.</li>
</ol>
<p>This 8-bit run also passes the other targets with 96 correct answers out of 100, 56 requests per second and a p95 first-token delay of 490 ms. The 4-bit run reaches 65 requests per second but gets only 90 answers right. Each simulated row lists bits, concurrent sequences, correct answers, requests per second and p95 first-token delay in ms.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py SPC-01</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">gib</span>(<span class="hljs-params">bits, live</span>):
    <span class="hljs-keyword">return</span> <span class="hljs-number">8_000_000_000</span> * bits / <span class="hljs-number">8</span> / <span class="hljs-number">2</span>**<span class="hljs-number">30</span> + live * <span class="hljs-number">0.5</span> + <span class="hljs-number">4</span>

<span class="hljs-keyword">def</span> <span class="hljs-title function_">fits</span>(<span class="hljs-params">bits, live, correct, rate, delay</span>):
    <span class="hljs-keyword">return</span> gib(bits, live) &lt;= <span class="hljs-number">24</span> <span class="hljs-keyword">and</span> correct &gt;= <span class="hljs-number">95</span> <span class="hljs-keyword">and</span> rate &gt;= <span class="hljs-number">50</span> <span class="hljs-keyword">and</span> delay &lt; <span class="hljs-number">600</span>

runs = [(<span class="hljs-number">16</span>, <span class="hljs-number">4</span>, <span class="hljs-number">98</span>, <span class="hljs-number">32</span>, <span class="hljs-number">320</span>), (<span class="hljs-number">16</span>, <span class="hljs-number">12</span>, <span class="hljs-number">98</span>, <span class="hljs-number">58</span>, <span class="hljs-number">710</span>),
        (<span class="hljs-number">8</span>, <span class="hljs-number">12</span>, <span class="hljs-number">96</span>, <span class="hljs-number">56</span>, <span class="hljs-number">490</span>), (<span class="hljs-number">4</span>, <span class="hljs-number">12</span>, <span class="hljs-number">90</span>, <span class="hljs-number">65</span>, <span class="hljs-number">430</span>)]
<span class="hljs-keyword">assert</span> fits(*runs[<span class="hljs-number">2</span>]) <span class="hljs-keyword">and</span> <span class="hljs-keyword">not</span> fits(*runs[<span class="hljs-number">3</span>])
<span class="hljs-keyword">assert</span> <span class="hljs-keyword">not</span> fits(<span class="hljs-number">8</span>, <span class="hljs-number">12</span>, <span class="hljs-number">96</span>, <span class="hljs-number">56</span>, <span class="hljs-number">600</span>)
<span class="hljs-keyword">for</span> r <span class="hljs-keyword">in</span> runs:
    <span class="hljs-built_in">print</span>(r[:<span class="hljs-number">2</span>], <span class="hljs-built_in">round</span>(gib(*r[:<span class="hljs-number">2</span>]), <span class="hljs-number">1</span>), fits(*r))</code></pre><pre><code class="language-text">(16, 4) 20.9 False
(16, 12) 24.9 False
(8, 12) 17.5 True
(4, 12) 13.7 False</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Why does the 4-bit setting fail even though it handles 65 requests per second?</p>
<details>
<summary>Check your reasoning</summary><p>Only 90 of the 100 answers are correct. The customer requires at least 95. Fast answers cannot make up for the failed quality condition.</p>
</details><h3 id="2-size-longer-requests-in-eight-minutes">2. Size longer requests in eight minutes</h3><ol>
<li>Double the sequence length to 8,192 tokens. Work out the memory per request if the cache still uses 128 KiB per token.</li>
<li>In a separate copy of <code>gib</code>, update the live cache term. Calculate memory for 8-bit weights with 12 and 14 simultaneous requests. Compare each result with 24 GiB.</li>
<li>Choose a starting load for a benchmark. Explain why the original 16-bit, 12-request timing would need different hardware and which customer measurements still matter.</li>
</ol>
<details>
<summary>Check your work</summary><p>Each sequence now costs one GiB of cache. Twelve need about 23.45 GiB total, fourteen about 25.45. Twelve barely fit the estimate. Start lower to allow for allocator and runtime overhead, then measure peak memory and tail latency under sustained load. The 24.9 GiB configuration already exceeds this device. The sample numbers are comparisons from a hypothetical larger test rig.
If you change the function inside the full example, the old printed memory values will change too. Measure the 95th percentile delay, throughput and correct answers at the longer input lengths before relying on an estimate.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In three minutes defend your test plan. Score one point each for unit conversion, cache growth, separating first-token and total latency, and rejecting the fastest low-quality option.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Tell platform engineering to replay the customer\u2019s prompt-length distribution before quoting capacity.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/vllm-project/vllm/blob/main/docs/serving/parallelism_scaling.md" target="_blank" rel="noopener noreferrer">vLLM scaling guide</a> connects cache capacity, concurrency and benchmarking.</li>
<li><a href="https://github.com/huggingface/transformers/blob/main/docs/source/en/kv_cache.md" target="_blank" rel="noopener noreferrer">Transformers cache guide</a> explains the memory and speed trade-offs.</li>
<li><a href="https://github.com/huggingface/transformers/blob/main/docs/source/en/quantization/bitsandbytes.md" target="_blank" rel="noopener noreferrer">Bitsandbytes integration</a> describes lower-precision weights.</li>
</ul>
`}]},{id:"SPC-02",topic:"SPC",title:"Model adaptation and fine-tuning",minutes:40,level:"Advanced",goal:"Choose between updating the evidence, improving examples and training a model, then test for regressions.",needs:["AIM-04","EVA-02"],questions:[{prompt:"A warranty rule changes every day. Which intervention most directly improves freshness?",choices:["Retraining on last quarter's examples","Compressing model weights","Retrieving the current approved revision"],correct:2,explanation:"The source can change independently of model training. Verify which revision reached the model."},{prompt:"Why reserve entire product families for evaluation?",choices:["It tests whether the behavior transfers beyond families seen during training.","It guarantees the test distribution will exactly match live traffic.","It reduces the time needed to label training data."],correct:0,explanation:"Similar examples from one family can otherwise make memorization look like generalization."},{prompt:"The team must preserve every previously correct fact. Formatting improves and nine of ten product families still get correct answers. What would block the trial?",choices:["A previously correct family now has a factual error.","The format and factual score strings have equal length.","The same family remains incorrect and every earlier success is preserved."],correct:0,explanation:"The policy protects individual correct facts as well as the total."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know extraction contracts and held-out evaluation. Use Python 3.10+ offline.</p>
<p>Model adaptation changes how a model responds. Before spending money on training, separate a missing fact from a recurring mistake in applying a known rule. A <strong>regression</strong> is a case that used to pass and now fails.</p>
<p>A library assistant gives last month's closing time. Supply the current calendar first. If the time is correct but users need it in a 24-hour format, show a conversion example and validate the result. Those two errors call for different fixes.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A distributor wants a model trained on every product manual. Two problems motivate the request. Yesterday's warranty change is missing from answers. Even with the correct warranty supplied, the assistant sometimes omits the required unit.</p>
<h3 id="how-it-works">How it works</h3><p>A prompt example demonstrates the desired format. Retrieval supplies current facts. Supervised fine-tuning trains behavior using input and target-output pairs. A low-rank adapter is a small set of additional model weights. It learns changes while the original model weights stay fixed.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/SPC-02-76.svg" title="Open full-size diagram"><img width="921" height="154" loading="lazy" alt="SPC-02 diagram. Open full size in a new tab." src="diagrams/SPC-02-76.svg" /></a><p>Keep changing policies in a versioned source. First give the model one explicit example, such as \u201C12 months\u201D becoming <code>{"duration":12,"unit":"months"}</code>. Validate every result. Consider training only if consistent residual errors justify maintenance and evaluation costs.</p>
`},{id:"worked-example",title:"Worked example",html:`<p>Hold out ten product families. Keep the same approved facts and base model for both conditions. Each position in these simulated human judgments represents one family, numbered from 1 on the left. A 1 means correct and a 0 means incorrect.</p>
<table>
<thead>
<tr>
<th>Method</th>
<th>Format</th>
<th>Facts</th>
</tr>
</thead>
<tbody><tr>
<td>Prompt examples</td>
<td><code>1111111000</code></td>
<td><code>1111111110</code></td>
</tr>
<tr>
<td>Adapter</td>
<td><code>1111111110</code></td>
<td><code>1111111101</code></td>
</tr>
</tbody></table>
<ol>
<li>Require better formatting with no previously correct fact lost. Formatting improves from seven to nine correct families. Compare the ninth position in the facts column. It changes from 1 to 0, so hold the trial even though family ten improved.</li>
<li>Estimate setup cost. Four GPU hours at $3 per hour cost $12. Two review hours at $40 per hour add $80, bringing the total to $92. No training occurs.</li>
</ol>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py SPC-02</code>.</p>

<pre><code class="language-python">examples = (<span class="hljs-string">"1111111000"</span>, <span class="hljs-string">"1111111110"</span>)
adapter = (<span class="hljs-string">"1111111110"</span>, <span class="hljs-string">"1111111101"</span>)

<span class="hljs-keyword">def</span> <span class="hljs-title function_">compare</span>(<span class="hljs-params">old, new</span>):
    gain = new[<span class="hljs-number">0</span>].<span class="hljs-title function_ invoke__">count</span>(<span class="hljs-string">"1"</span>) - old[<span class="hljs-number">0</span>].<span class="hljs-title function_ invoke__">count</span>(<span class="hljs-string">"1"</span>)
    lost = [i <span class="hljs-keyword">for</span> i, (a, b) <span class="hljs-keyword">in</span> <span class="hljs-built_in">enumerate</span>(<span class="hljs-built_in">zip</span>(old[<span class="hljs-number">1</span>], new[<span class="hljs-number">1</span>], strict=<span class="hljs-literal">True</span>), <span class="hljs-number">1</span>)
            <span class="hljs-keyword">if</span> a == <span class="hljs-string">"1"</span> <span class="hljs-keyword">and</span> b == <span class="hljs-string">"0"</span>]
    <span class="hljs-keyword">return</span> gain, lost, <span class="hljs-string">"trial"</span> <span class="hljs-keyword">if</span> gain &gt; <span class="hljs-number">0</span> <span class="hljs-keyword">and</span> <span class="hljs-keyword">not</span> lost <span class="hljs-keyword">else</span> <span class="hljs-string">"hold"</span>

<span class="hljs-built_in">print</span>(<span class="hljs-string">"setup dollars"</span>, <span class="hljs-number">4</span> * <span class="hljs-number">3</span> + <span class="hljs-number">2</span> * <span class="hljs-number">40</span>)
<span class="hljs-built_in">print</span>(compare(examples, adapter))
<span class="hljs-keyword">assert</span> compare(examples, adapter) == (<span class="hljs-number">2</span>, [<span class="hljs-number">9</span>], <span class="hljs-string">"hold"</span>)
<span class="hljs-keyword">assert</span> compare(examples, (adapter[<span class="hljs-number">0</span>], examples[<span class="hljs-number">1</span>]))[<span class="hljs-number">2</span>] == <span class="hljs-string">"trial"</span>
<span class="hljs-keyword">assert</span> compare(examples, examples)[<span class="hljs-number">2</span>] == <span class="hljs-string">"hold"</span></code></pre><pre><code class="language-text">setup dollars 92
(2, [9], 'hold')</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>How many product families gain correct formatting in the example?</p>
<details>
<summary>Check your reasoning</summary><p>The original format string has seven successes and the adapter has nine. Two additional families now pass the format check.</p>
</details><h3 id="2-design-a-comparison-in-eight-minutes">2. Design a comparison in eight minutes</h3><ol>
<li>Mark where each method got the facts right in the two factual score strings. List one gain and one loss that an overall accuracy figure hides.</li>
<li>Write an input and expected output for one training family. Reserve a different family as a test with the same format and a different duration. Keep it out of development.</li>
<li>Budget 1,000 trial requests at $0.02 each on top of the setup cost. State whether to proceed and which failure would force you to disable the adapter.</li>
</ol>
<details>
<summary>Check your work</summary><p>Both methods get nine facts right. Family nine regresses while ten improves. A training pair could normalize \u201Ctwo years\u201D to an integer and unit. Reserve another family's \u201C18 months\u201D for testing. Trial cost adds $20 to $92, excluding storage and operations.
Total estimated spend is $112. The original hold decision stands because a previously correct fact changed. One possible training target for \u201Ctwo years\u201D is <code>{"duration":2,"unit":"years"}</code>. A test target for \u201C18 months\u201D is <code>{"duration":18,"unit":"months"}</code>.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Two minutes.</strong> The warranty changes daily. What do you version and how do you recover? Score one point for each item.</p>
<ul>
<li>Separate knowledge from formatting.</li>
<li>Preserve unseen families.</li>
<li>Disable the adapter on factual regression.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Keep the example-based path and current retrieval source. The model owner should investigate family nine and record the base, adapter and index versions before retrying.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/microsoft/generative-ai-for-beginners/blob/main/18-fine-tuning/README.md" target="_blank" rel="noopener noreferrer">Microsoft fine-tuning lesson</a> compares prompting, retrieval and model adaptation.</li>
<li><a href="https://github.com/huggingface/trl/blob/main/docs/source/sft_trainer.md" target="_blank" rel="noopener noreferrer">Hugging Face TRL guide</a> documents supervised prompt and completion pairs.</li>
<li><a href="https://github.com/microsoft/LoRA/blob/main/README.md" target="_blank" rel="noopener noreferrer">Microsoft LoRA</a> illustrates adding trainable low-rank matrices to a model.</li>
</ul>
`}]},{id:"SPC-03",topic:"SPC",title:"Voice and real-time interaction",minutes:35,level:"Advanced",goal:"Budget time to first audio and recover safely when a caller interrupts a reply.",needs:["APP-04","AIM-05"],questions:[{prompt:"A voice server has transmitted an entire sentence. Which signal should determine how much history to retain?",choices:["The total text length","The number of audio packets generated","The playback position reported by the client"],correct:2,explanation:"Audio can wait in a buffer after transmission. Playback estimates how far the output device got."},{prompt:"Why might a late packet need to be discarded after an interruption?",choices:["Every old turn must be erased from all records.","The speech recognizer cannot process new words.","It belongs to a reply the user has already stopped."],correct:2,explanation:"A turn identifier lets the player avoid restarting canceled audio."},{prompt:"Recognition and a lookup run in parallel and both must finish before synthesis. How do you budget their joint delay if they start together?",choices:["Add both full durations.","Use the longer duration.","Use only the recognition duration."],correct:1,explanation:"The next stage waits for the last prerequisite. Overlapping work contributes only the longer shared interval."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ for the example</p>
<p>A voice system can finish preparing a sentence before a caller hears it. A <strong>playback cursor</strong> records how much audio has actually played. On interruption, use the cursor to decide which part of the reply belongs in the conversation history.</p>
<p>An assistant begins \u201CYour code is seven four two\u201D. The caller interrupts just after \u201Cseven\u201D. Saving all three digits as spoken could cause the assistant to skip essential information. Stop the old audio and repeat the code when appropriate.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A caller interrupts a delivery bot halfway through \u201CDelivery Friday, between one and three.\u201D The bot must stop speaking and avoid treating the unplayed time window as confirmed.</p>
<p>Separate <strong>generated</strong>, <strong>sent</strong> and <strong>played</strong> audio. Only the player knows how much audio reached the output device. Playback is still an estimate of what a person heard.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/SPC-03-77.svg" title="Open full-size diagram"><img width="303" height="574" loading="lazy" alt="SPC-03 diagram. Open full size in a new tab." src="diagrams/SPC-03-77.svg" /></a>`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>Start the clock when the caller finishes speaking. Recognition turns audio into words in 180 ms, reasoning selects an answer in 270 ms and synthesis produces speech in 150 ms. Add 100 ms for the network. These sequential stages take <strong>700 ms to first audio</strong>. Real systems can overlap stages.</li>
<li>Start a new clock when playback begins. Each fragment has an <strong>end time</strong>. \u201CDelivery\u201D ends at 300 ms, \u201CFriday\u201D at 650 ms and \u201Cbetween\u201D at 980 ms.</li>
<li>The caller interrupts at 850 ms of playback. Stop output, discard buffered audio and ignore later packets from the old turn. Keep \u201CDelivery Friday\u201D because only those two words finished playing.</li>
</ol>
<p>This simulation keeps only completed fragments. A real audio protocol may truncate within a fragment. Never use text length to infer played duration.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py SPC-03</code>.</p>

<pre><code class="language-python">fragments = [(<span class="hljs-number">300</span>, <span class="hljs-string">"Delivery"</span>), (<span class="hljs-number">650</span>, <span class="hljs-string">"Friday"</span>), (<span class="hljs-number">980</span>, <span class="hljs-string">"between"</span>),
             (<span class="hljs-number">1200</span>, <span class="hljs-string">"one"</span>), (<span class="hljs-number">1340</span>, <span class="hljs-string">"and"</span>), (<span class="hljs-number">1580</span>, <span class="hljs-string">"three"</span>)]

<span class="hljs-keyword">def</span> <span class="hljs-title function_">heard</span>(<span class="hljs-params">ms</span>):
    <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> <span class="hljs-number">0</span> &lt;= ms &lt;= fragments[-<span class="hljs-number">1</span>][<span class="hljs-number">0</span>]:
        <span class="hljs-keyword">raise</span> ValueError(<span class="hljs-string">"invalid cursor"</span>)
    <span class="hljs-keyword">return</span> <span class="hljs-string">" "</span>.<span class="hljs-title function_ invoke__">join</span>(word <span class="hljs-keyword">for</span> end, word <span class="hljs-keyword">in</span> fragments <span class="hljs-keyword">if</span> end &lt;= ms)

<span class="hljs-keyword">assert</span> heard(<span class="hljs-number">0</span>) == <span class="hljs-string">""</span> <span class="hljs-keyword">and</span> heard(<span class="hljs-number">649</span>) == <span class="hljs-string">"Delivery"</span>
<span class="hljs-keyword">assert</span> heard(<span class="hljs-number">650</span>) == <span class="hljs-string">"Delivery Friday"</span>
recognition, reasoning, synthesis, network = <span class="hljs-number">180</span>, <span class="hljs-number">270</span>, <span class="hljs-number">150</span>, <span class="hljs-number">100</span>
latency = recognition + reasoning + synthesis + network
<span class="hljs-built_in">print</span>(<span class="hljs-string">"First audio"</span>, latency, <span class="hljs-string">"ms"</span>)
<span class="hljs-built_in">print</span>(<span class="hljs-string">"Retain"</span>, heard(<span class="hljs-number">850</span>))</code></pre><pre><code class="language-text">First audio 700 ms
Retain Delivery Friday</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>At a playback cursor of 649 ms, which complete words can the assistant keep?</p>
<details>
<summary>Check your reasoning</summary><p>Only \u201CDelivery\u201D. The \u201CFriday\u201D fragment ends at 650 ms, one millisecond beyond the cursor.</p>
</details><h3 id="2-handle-an-interrupted-reply-in-five-minutes">2. Handle an interrupted reply in five minutes</h3><ol>
<li>Add a 220 ms tool call that must finish before speech can start. Compare the new first-audio delay with an 800 ms target.</li>
<li>In a copy, evaluate <code>heard(1205)</code>. Mark the last complete word and the part of the time range that was still queued.</li>
<li>Write the next line if the caller asks \u201CWhat time?\u201D Explain what must happen to buffered speech from the interrupted turn.</li>
</ol>
<details>
<summary>Check your work</summary><p>920 ms misses by 120 ms. At 1,205 ms the complete fragments end at \u201Cone\u201D. The caller lacks a complete range. Repeat \u201CThe available window is one to three. Does that work?\u201D after verifying current availability. A fast acknowledgment can help perceived delay, but measure time to useful content separately. If old audio resumes, check the turn identifier at playback.
Clear the old playback queue and discard any delayed packets belonging to that turn. Acknowledging a question is a separate event from confirming a booking.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Use 90 seconds. Give one point each for cancellation, clearing queued audio, truncating history and asking again before booking.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Have voice operations review interrupted-call traces with turn IDs and played milliseconds, without retaining raw customer audio by default.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/openai/openai-node/blob/master/src/resources/realtime/realtime.ts" target="_blank" rel="noopener noreferrer">OpenAI realtime event types</a> describe item truncation and the audio end time.</li>
<li><a href="https://github.com/openai/openai-realtime-api-beta/blob/main/README.md" target="_blank" rel="noopener noreferrer">Realtime reference client</a> illustrates interruption with a played sample count. Its beta method names are historical.</li>
</ul>
`}]},{id:"SPC-04",topic:"SPC",title:"Multimodal document processing",minutes:35,level:"Advanced",goal:"Check whether extracted invoice amounts, quantities and units support a reviewable draft.",needs:["RET-01","AIM-04"],questions:[{prompt:"What does a layout-aware extractor help identify?",choices:["Which quantity and price belong to the same row","Whether the vendor is entitled to immediate payment","Whether taxes were legally calculated"],correct:0,explanation:"Spatial relationships connect labels, numbers and rows on a page."},{prompt:"Three boxes are priced per individual item. What evidence is needed before multiplying?",choices:["The invoice's page count","A verified number of items per box","A higher image resolution alone"],correct:1,explanation:"You need a conversion from boxes to individual items before applying the unit price."},{prompt:"Why use integer cents in this exercise?",choices:["It removes the need to verify quantity.","It makes every extracted price trustworthy.","It keeps arithmetic exact for whole quantities and cent-denominated prices."],correct:2,explanation:"Integer multiplication and addition avoid fractional binary rounding for these values."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ for the example</p>
<p>Reading a document involves more than identifying numbers. The layout tells you which label or row a number belongs to. The <strong>price basis</strong> is the unit covered by a quoted price. Multiply quantity by price only when the units agree or a verified conversion is available.</p>
<p>A supplier lists two cartons at $30 per carton. The invoice total is $60. If a reader mistakes the quantity for two individual bottles, the arithmetic still produces $60. Checking the label beside each number catches the mismatch.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A finance team gets one invoice as a table and another as a scanned form. It needs <strong>line items</strong> with quantity, unit and unit price. Optical character recognition (OCR) turns pixels into text. A layout-aware extractor also connects labels, rows and columns. A model can read a number correctly and still attach it to the wrong field.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/SPC-04-78.svg" title="Open full-size diagram"><img width="382" height="666" loading="lazy" alt="SPC-04 diagram. Open full size in a new tab." src="diagrams/SPC-04-78.svg" /></a>`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>Sketch page A as two rows, \u201C2 each at 150 cents\u201D and \u201C1 each at 200 cents\u201D. Page B uses labels \u201CCount 3, unit box, price per box 400 cents\u201D. Circle the evidence for each value.</li>
<li>The code starts with simulated extraction results for each layout. Each row stores quantity, quantity unit, price in cents and price basis in that order. These examples have one currency, no discounts, no taxes and whole quantities.</li>
<li>Page A gives 2 \xD7 150 + 1 \xD7 200 = 500 cents. Page B gives 3 \xD7 400 = 1,200 cents. Both match their printed totals and use matching units, so both can become drafts.</li>
<li>Now obscure the price on page B. The total is still visible, but the price can no longer be verified. Hold the page as unreadable and preserve the source for review. An unreadable amount must never silently become zero.</li>
</ol>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py SPC-04</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">check</span>(<span class="hljs-params">rows, total</span>):
    <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> rows <span class="hljs-keyword">or</span> <span class="hljs-built_in">any</span>(v <span class="hljs-keyword">is</span> <span class="hljs-literal">None</span> <span class="hljs-keyword">for</span> row <span class="hljs-keyword">in</span> rows <span class="hljs-keyword">for</span> v <span class="hljs-keyword">in</span> row):
        <span class="hljs-keyword">return</span> <span class="hljs-string">"hold unreadable"</span>
    <span class="hljs-keyword">if</span> <span class="hljs-built_in">any</span>(q &lt;= <span class="hljs-number">0</span> <span class="hljs-keyword">or</span> price &lt; <span class="hljs-number">0</span> <span class="hljs-keyword">or</span> unit != basis
           <span class="hljs-keyword">for</span> q, unit, price, basis <span class="hljs-keyword">in</span> rows):
        <span class="hljs-keyword">return</span> <span class="hljs-string">"hold units or value"</span>
    amount = <span class="hljs-built_in">sum</span>(q * price <span class="hljs-keyword">for</span> q, unit, price, basis <span class="hljs-keyword">in</span> rows)
    <span class="hljs-keyword">return</span> <span class="hljs-string">"draft"</span> <span class="hljs-keyword">if</span> amount == total <span class="hljs-keyword">else</span> <span class="hljs-string">"hold total"</span>

a = [(<span class="hljs-number">2</span>, <span class="hljs-string">"each"</span>, <span class="hljs-number">150</span>, <span class="hljs-string">"each"</span>), (<span class="hljs-number">1</span>, <span class="hljs-string">"each"</span>, <span class="hljs-number">200</span>, <span class="hljs-string">"each"</span>)]
b = {<span class="hljs-string">"count"</span>: <span class="hljs-number">3</span>, <span class="hljs-string">"unit"</span>: <span class="hljs-string">"box"</span>, <span class="hljs-string">"price"</span>: <span class="hljs-number">400</span>, <span class="hljs-string">"basis"</span>: <span class="hljs-string">"box"</span>}
line = <span class="hljs-built_in">tuple</span>(b[k] <span class="hljs-keyword">for</span> k <span class="hljs-keyword">in</span> (<span class="hljs-string">"count"</span>, <span class="hljs-string">"unit"</span>, <span class="hljs-string">"price"</span>, <span class="hljs-string">"basis"</span>))
<span class="hljs-keyword">assert</span> check(a, <span class="hljs-number">500</span>) == <span class="hljs-string">"draft"</span> <span class="hljs-keyword">and</span> check(a, <span class="hljs-number">501</span>) == <span class="hljs-string">"hold total"</span>
<span class="hljs-keyword">assert</span> check([(<span class="hljs-number">3</span>, <span class="hljs-string">"each"</span>, <span class="hljs-number">400</span>, <span class="hljs-string">"box"</span>)], <span class="hljs-number">1200</span>) == <span class="hljs-string">"hold units or value"</span>
<span class="hljs-built_in">print</span>(check(a, <span class="hljs-number">500</span>), check([line], <span class="hljs-number">1200</span>))
<span class="hljs-built_in">print</span>(check([(<span class="hljs-number">3</span>, <span class="hljs-string">"box"</span>, <span class="hljs-literal">None</span>, <span class="hljs-string">"box"</span>)], <span class="hljs-number">1200</span>))</code></pre><pre><code class="language-text">draft draft
hold unreadable</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Page B has a missing unit price. Why should it go to review even if the total is legible?</p>
<details>
<summary>Check your reasoning</summary><p>A missing price and a verified zero price mean different things. The total alone cannot verify the source field or identify a discount or missing row.</p>
</details><h3 id="2-prepare-two-review-records-in-five-minutes">2. Prepare two review records in five minutes</h3><ol>
<li>In a copy, replace the scanned page's quantity unit with \u201Ceach\u201D. Keep its price basis as \u201Cbox\u201D and the total at 1,200 cents. Record the reason returned by <code>check</code>.</li>
<li>Run <code>check(a[:1], 500)</code> to simulate a missing second row on page A. Compute the difference from the printed amount.</li>
<li>For each rejected page, write down the page ID, conflicting evidence and next action. Name one condition that would let finance reconsider it.</li>
</ol>
<details>
<summary>Check your work</summary><p>Hold page B. Ask the operator for the pack size and original price basis. A matching total cannot certify compatible units. Removing the second A row leaves 300 against 500 and triggers a total mismatch. Preserve the original crop in an authorized store for review. A passing draft still requires normal payment controls.
B returns <code>hold units or value</code>. A returns <code>hold total</code> and is short by 200 cents. Retrieve A's missing row and verify B's quantity and pack size against the original before repeating the checks.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes name three distinct errors and one control per error. Give a bonus point for separating extraction accuracy from approval authority.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Finance should sample accepted drafts alongside rejected ones to find plausible but wrong matches.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/Azure/azure-sdk-for-python/blob/main/sdk/documentintelligence/azure-ai-documentintelligence/samples/sample_analyze_invoices.py" target="_blank" rel="noopener noreferrer">Azure invoice sample</a> shows invoice items and extracted fields.</li>
<li><a href="https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/data_ingestion.md" target="_blank" rel="noopener noreferrer">Azure ingestion walkthrough</a> covers page ranges and layout-aware text and table extraction.</li>
</ul>
`}]},{id:"SPC-05",topic:"SPC",title:"Edge deployments and disconnected sites",minutes:40,level:"Advanced",goal:"Estimate offline storage, replay readings safely and tell operators when the data is current again.",needs:["INT-06","OPS-07"],questions:[{prompt:"The sender loses an acknowledgment. What should it do next?",choices:["Retry the original site and sequence key.","Delete the row because a send was attempted.","Assign a new sequence number before retrying."],correct:0,explanation:"Reusing the same identity lets the receiver recognize a reading it may already have stored."},{prompt:"Two readings arrive each second and the link delivers five each second. How fast can the backlog shrink?",choices:["Seven readings per second","Five readings per second","Three readings per second"],correct:2,explanation:"Two of the five available deliveries keep up with new readings, leaving three for older records."},{prompt:"A reading arrives now but was captured three minutes ago. What is the correct freshness status here?",choices:["Stale because its capture age exceeds the threshold","Fresh because transport is working","Fresh whenever the sequence is unique"],correct:0,explanation:"Delivery and uniqueness provide no guarantee that a measurement is recent."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ for the example</p>
<p>A disconnected device can save readings locally and upload them later. A receipt confirms that the receiver has stored a reading. The <strong>capture time</strong> tells you when the measurement happened. These two facts answer different operational questions.</p>
<p>A truck records its location at noon and uploads it at 12:20. The upload succeeded just now, but the position is twenty minutes old. A dispatcher needs the age of the measurement before treating that location as current.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A temperature logger records a reading every second. The network disappears for 30 minutes. The control room needs an honest freshness alarm during the outage and a complete ordered history afterward.</p>
<p>A local <strong>outbox</strong> holds events until the receiving store confirms a durable write. A lost confirmation can cause a repeat. Use a stable source and sequence as the receiving key. Save the next sequence number across restarts or add a device generation identifier that changes whenever the counter resets.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/SPC-05-79.svg" title="Open full-size diagram"><img width="591" height="251" loading="lazy" alt="SPC-05 diagram. Open full size in a new tab." src="diagrams/SPC-05-79.svg" /></a>`},{id:"worked-example",title:"Worked example",html:`<ol>
<li>At one reading per second the backlog is 1,800 rows. At 1,000 bytes each this is 1.8 MB before indexes and logs. Reserve room for a longer outage and define what happens if disk fills.</li>
<li>Use two in-memory SQLite tables to model separate local and remote stores. Site A sends reading 0. The receiver commits it, but the receipt is lost. The sender retries the same site and sequence. The unique key prevents a second copy, so 1,801 attempts store 1,800 readings.</li>
<li>Check the alarm at second 1,800. Before replay, the last known capture was at second 0, well beyond the 90-second freshness limit. Readings 0 through 1,799 were captured at seconds 1 through 1,800. After instant replay, the newest reading is zero seconds old and the alarm clears.</li>
</ol>
<p>Compare counts, order and the oldest pending reading. Replay takes no simulated time until the practice exercise. A real installation needs durable disks and independent failure tests.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py SPC-05</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">import</span> sqlite3
<span class="hljs-keyword">from</span> contextlib <span class="hljs-keyword">import</span> closing

<span class="hljs-keyword">def</span> <span class="hljs-title function_">stale</span>(<span class="hljs-params">now, last_capture</span>):
    <span class="hljs-keyword">return</span> last_capture <span class="hljs-keyword">is</span> <span class="hljs-literal">None</span> <span class="hljs-keyword">or</span> now - last_capture &gt; <span class="hljs-number">90</span>

<span class="hljs-keyword">assert</span> <span class="hljs-keyword">not</span> stale(<span class="hljs-number">90</span>, <span class="hljs-number">0</span>) <span class="hljs-keyword">and</span> stale(<span class="hljs-number">91</span>, <span class="hljs-number">0</span>) <span class="hljs-keyword">and</span> stale(<span class="hljs-number">0</span>, <span class="hljs-literal">None</span>)
<span class="hljs-built_in">print</span>(<span class="hljs-string">"Alarm during gap"</span>, stale(<span class="hljs-number">1800</span>, <span class="hljs-number">0</span>))

<span class="hljs-keyword">with</span> closing(sqlite3.<span class="hljs-title function_ invoke__">connect</span>(<span class="hljs-string">":memory:"</span>)) <span class="hljs-keyword">as</span> db:
    db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"CREATE TABLE pending(seq INTEGER PRIMARY KEY)"</span>)
    db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"CREATE TABLE received(site TEXT, seq INT, UNIQUE(site,seq))"</span>)
    <span class="hljs-keyword">with</span> db:
        db.<span class="hljs-title function_ invoke__">executemany</span>(<span class="hljs-string">"INSERT INTO pending VALUES (?)"</span>, [(n,) <span class="hljs-keyword">for</span> n <span class="hljs-keyword">in</span> <span class="hljs-built_in">range</span>(<span class="hljs-number">1800</span>)])
    attempts = <span class="hljs-number">0</span>
    <span class="hljs-keyword">while</span> (item := db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT MIN(seq) FROM pending"</span>).<span class="hljs-title function_ invoke__">fetchone</span>()[<span class="hljs-number">0</span>]) <span class="hljs-keyword">is</span> <span class="hljs-keyword">not</span> <span class="hljs-literal">None</span>:
        attempts += <span class="hljs-number">1</span>
        <span class="hljs-keyword">with</span> db:
            db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"INSERT INTO received VALUES ('A', ?) ON CONFLICT DO NOTHING"</span>, (item,))
        <span class="hljs-keyword">if</span> attempts == <span class="hljs-number">1</span>:
            <span class="hljs-keyword">assert</span> db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT MIN(seq) FROM pending"</span>).<span class="hljs-title function_ invoke__">fetchone</span>()[<span class="hljs-number">0</span>] == <span class="hljs-number">0</span>
            <span class="hljs-keyword">continue</span>
        <span class="hljs-keyword">with</span> db:
            db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"DELETE FROM pending WHERE seq=?"</span>, (item,))
    rows = [r[<span class="hljs-number">0</span>] <span class="hljs-keyword">for</span> r <span class="hljs-keyword">in</span> db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT seq FROM received ORDER BY rowid"</span>)]
    <span class="hljs-keyword">assert</span> rows == <span class="hljs-built_in">list</span>(<span class="hljs-built_in">range</span>(<span class="hljs-number">1800</span>))
    <span class="hljs-built_in">print</span>(attempts, <span class="hljs-string">"attempts"</span>, <span class="hljs-built_in">len</span>(rows), <span class="hljs-string">"stored"</span>)
    <span class="hljs-comment"># Capture seconds 1..1800. This replay test ignores transmission time.</span>
    <span class="hljs-built_in">print</span>(<span class="hljs-string">"Alarm after instant replay"</span>, stale(<span class="hljs-number">1800</span>, rows[-<span class="hljs-number">1</span>] + <span class="hljs-number">1</span>))</code></pre><pre><code class="language-text">Alarm during gap True
1801 attempts 1800 stored
Alarm after instant replay False</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-quick-check">1. Quick check</h3><p>Why does the example show one more send attempt than stored readings?</p>
<details>
<summary>Check your reasoning</summary><p>The first receipt was lost after the receiver stored the reading. A second send reused the same site and sequence number, so the uniqueness rule prevented a second row.</p>
</details><h3 id="2-estimate-catch-up-time-in-five-minutes">2. Estimate catch-up time in five minutes</h3><ol>
<li>Keep recording one reading per second after reconnection. With room to send four per second, calculate how fast the total queue shrinks and how long until a backlog of 1,800 clears. Ignore retries.</li>
<li>Repeat for a link that can send only one reading per second. Use <code>stale</code> with capture times 90 and 91 seconds old to test the alarm boundary.</li>
<li>Write two lines for the control room. State when to display a stale-data warning and how an operator verifies recovery, including any missing sequence numbers.</li>
</ol>
<details>
<summary>Check your work</summary><p>The net drain is three per second, so recovery takes 600 seconds ignoring overhead. At one per second the backlog never shrinks. \u201CSite A is replaying old readings. Treat live readings as stale until the newest timestamp is within 90 seconds and the sequence gap has closed.\u201D Track missing telemetry separately from a healthy temperature.
At exactly 90 seconds the example still reports fresh, and at 91 it reports stale. Missing capture time also triggers the alarm. Use the capture time of the latest stored reading, even during a busy replay.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In 90 seconds explain when to delete a local row. Score for a durable acknowledgment, a replay-safe key, a disk limit and a customer-visible recovery condition.</p>
`},{id:"handoff",title:"Handoff",html:`<p>The field operator records last sequence and disk use before restart and verifies fresh readings after catch-up.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/reliability.md" target="_blank" rel="noopener noreferrer">RabbitMQ reliability guide</a> explains redelivery and idempotent consumption.</li>
<li><a href="https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/confirms.md" target="_blank" rel="noopener noreferrer">Acknowledgments and confirms</a> distinguishes producer and consumer confirmations. The example uses an application-level receipt.</li>
</ul>
`}]},{id:"FLD-01",topic:"FLD",title:"Prototypes and user testing",minutes:25,level:"Field exercise",goal:"Watch someone try a prototype, find the first moment of confusion and test a single change.",needs:["DSC-03"],questions:[{prompt:"Which prompt tests whether an operator can discover the right control?",choices:["Can you click the button next to Submit?","Save a draft using the Draft button.","Prepare this order so I can approve it tomorrow without dispatching it."],correct:2,explanation:"The goal describes a real task and leaves the route open."},{prompt:"A clerk pauses for 16 seconds. What does this observation establish?",choices:["The exact cause of confusion","That the label needs changing","Time spent at that step"],correct:2,explanation:"Behavior is observable. Ask what the clerk expected before attributing a cause."},{prompt:"A participant saves a draft in three seconds and thinks a truck has left. Which result should you report?",choices:["Failure to create the draft","Correct system state with an incorrect understanding","Success because no truck left"],correct:1,explanation:"Both the stored state and the person\u2019s understanding matter for safe operation."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ for the example</p>
<p>A <strong>prototype</strong> is a rough version of a product that lets you test an idea cheaply. It can be three index cards. Give the participant a goal in their own words. Let them decide where to click.</p>
<p>For instance, \u201CKeep this order for the night shift\u201D reveals whether a person can find the save action. \u201CPress Save draft\u201D tests whether they can follow your directions.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A warehouse clerk taps \u201CDone\u201D on a replacement order, then phones support to ask if anything shipped. Your goal is to let them save a draft without dispatching a truck. Before building the page, try a <strong>paper prototype</strong>. Each card shows what the clerk sees after an action.</p>
`},{id:"worked-example",title:"Worked example",html:`<a class="diagram" target="_blank" rel="noopener" href="diagrams/FLD-01-80.svg" title="Open full-size diagram"><img width="381" height="404" loading="lazy" alt="FLD-01 diagram. Open full size in a new tab." src="diagrams/FLD-01-80.svg" /></a><ol>
<li>Draw cards for choosing an item, reviewing it, and seeing the result. In the first version label the draft button \u201CDone\u201D. You play the computer, swapping cards when a peer taps a control.</li>
<li>Read only \u201CPrepare a replacement for tomorrow and leave it for your manager. Do not send it.\u201D Record the first tap, questions and seconds spent at each card. Avoid pointing or giving clues.</li>
<li>Check whether the user can state what happened. A pause is a clue to investigate, never proof of confusion. In these invented notes, find the longest pause.</li>
</ol>
<p>The clerk spends 3 seconds choosing an order, 18 reviewing it and 5 reading the result. Nothing ships, but the clerk says \u201CI don\u2019t know whether it saved.\u201D Record a failed comprehension check. Ask what they expected to see on the review card.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py FLD-01</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">inspect</span>(<span class="hljs-params">steps, final, sent</span>):
    slowest = <span class="hljs-built_in">max</span>(steps, key=steps.<span class="hljs-property">get</span>)
    <span class="hljs-keyword">return</span> slowest, final == <span class="hljs-string">"draft"</span> <span class="hljs-keyword">and</span> <span class="hljs-keyword">not</span> sent

observed = {<span class="hljs-string">"choose"</span>: <span class="hljs-number">3</span>, <span class="hljs-string">"review"</span>: <span class="hljs-number">18</span>, <span class="hljs-string">"result"</span>: <span class="hljs-number">5</span>}
<span class="hljs-keyword">assert</span> inspect(observed, <span class="hljs-string">"draft"</span>, <span class="hljs-literal">True</span>)[<span class="hljs-number">1</span>] <span class="hljs-keyword">is</span> <span class="hljs-literal">False</span>
<span class="hljs-keyword">assert</span> inspect(observed, <span class="hljs-string">"draft"</span>, <span class="hljs-literal">False</span>)[<span class="hljs-number">1</span>]
<span class="hljs-built_in">print</span>(inspect(observed, <span class="hljs-string">"unknown"</span>, <span class="hljs-literal">False</span>))</code></pre><pre><code class="language-text">('review', False)</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-remove-the-hint">1. Remove the hint</h3><p>Your script says \u201CPress Retry and then assign this ticket to yourself.\u201D Rewrite it as a goal. Name a behavior you would record.</p>
<details>
<summary>Check your answer</summary><p>Try \u201CThe queue failed to load. You need to take responsibility for this ticket.\u201D Record the first button they choose and whether ownership actually changes.</p>
</details><h3 id="2-run-a-second-trial">2. Run a second trial</h3><ol>
<li>Change only \u201CDone\u201D to another label. Leave the other cards as they were.</li>
<li>Give a second participant the same task. Record one quote, seconds spent on review, final state and accidental sends.</li>
<li>Ask, \u201CWhat do you expect to happen now?\u201D Record their answer before explaining the design.</li>
</ol>
<p>Working solo? Trace each branch yourself and label the result a walkthrough. Keep user validation open.</p>
<details>
<summary>Check your work</summary><p>Try \u201CSave draft\u201D and keep the success message explicit. A pass requires a saved draft, zero dispatches and a correct explanation from the participant. The code checks only system state. If time improves but the person thinks a shipment went out, fix the confirmation and retest. Different participants can differ in experience.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In two minutes defend testing before coding. Score one point each for a neutral task, one observed behavior, one change and evidence that would disprove your idea.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Ask the warehouse lead to watch the next trial and record accidental requests as well as completions.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/usds/playbook/blob/gh-pages/_plays/01.md" target="_blank" rel="noopener noreferrer">Digital Services Playbook 1</a> recommends observing real tasks and testing prototypes with users.</li>
<li><a href="https://github.com/usds/playbook/blob/gh-pages/_plays/03.md" target="_blank" rel="noopener noreferrer">Play 3</a> asks whether users can finish unaided and understand their current step.</li>
</ul>
`}]},{id:"FLD-02",topic:"FLD",title:"Pilot rollout and adoption",minutes:35,level:"Field exercise",goal:"Measure who actually uses a feature and whether it improves work compared with a similar group.",needs:["DSC-05","FLD-01","EVA-01"],questions:[{prompt:"Ten reviewers were offered a feature. Two decline, six use it and two never start. What is adoption among those offered?",choices:["80%","75%","60%"],correct:2,explanation:"The original ten are the denominator. Six of them used it."},{prompt:"The offered group saves four minutes and the holdout saves three. What is the relative improvement?",choices:["One minute","Seven minutes","Three minutes"],correct:0,explanation:"Subtract the comparison group\u2019s change from the offered group\u2019s improvement."},{prompt:"Usage rises while more tickets need correction. What should you investigate?",choices:["Rework time and errors in both groups","Whether to remove opt-outs from the report","Only the number of sign-ins"],correct:0,explanation:"Higher usage can coincide with worse outcomes. Measure quality and effort together."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ for the example</p>
<p>The people who try a new tool first may already be faster than their teammates. Comparing those two groups can exaggerate the tool\u2019s contribution. A <strong>holdout</strong> continues using the existing process during the experiment.</p>
<p>Suppose everyone gets a faster laptop during the trial. Both groups might finish reviews sooner. Subtracting the holdout\u2019s improvement gives a better estimate of the change associated with the new tool.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A new queue view is available to 20 eligible reviewers. Ten are randomly offered it. The other ten keep the old view as a <strong>holdout</strong>, a comparison group observed during the same week. The sponsor wants to know whether reviewers use it and whether work finishes faster. A login alone answers neither question.</p>
`},{id:"worked-example",title:"Worked example",html:`<a class="diagram" target="_blank" rel="noopener" href="diagrams/FLD-02-81.svg" title="Open full-size diagram"><img width="506" height="336" loading="lazy" alt="FLD-02 diagram. Open full size in a new tab." src="diagrams/FLD-02-81.svg" /></a><ol>
<li>Fix the roster before launch. Show one training example and a switch back to the old view. Keep people who decline in the offered group for the outcome comparison.</li>
<li>Define adoption as the fraction offered who complete at least one review in the new view this week. Count unique reviewers. Verify all events belong to the roster and week. Here the intersection excludes unknown IDs such as 23. Flag those rows separately for investigation.</li>
<li>Compare changes in mean minutes per case, calculated over <strong>all</strong> work in each arm. Use the same case mix if possible. In the first week, the offered group went from nine to six minutes per case. The holdout went from eight to seven. These times are illustrative.</li>
</ol>
<p>Seven completions came from reviewers 0, 1, 1, 2, 3, 4 and 5. That is six different people out of ten offered the view, or 60% adoption. The offered group saved three minutes and the holdout saved one, leaving an estimated two minutes per case.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py FLD-02</code>.</p>

<pre><code class="language-python">offered = <span class="hljs-built_in">set</span>(<span class="hljs-built_in">range</span>(<span class="hljs-number">10</span>))

<span class="hljs-keyword">def</span> <span class="hljs-title function_">adoption</span>(<span class="hljs-params">completed</span>):
    <span class="hljs-keyword">return</span> <span class="hljs-built_in">len</span>(offered.<span class="hljs-title function_ invoke__">intersection</span>(completed)) / <span class="hljs-built_in">len</span>(offered)

<span class="hljs-keyword">assert</span> adoption([]) == <span class="hljs-number">0</span>
<span class="hljs-keyword">assert</span> adoption([<span class="hljs-number">1</span>, <span class="hljs-number">1</span>, <span class="hljs-number">23</span>]) == <span class="hljs-number">0.1</span>
before, after = (<span class="hljs-number">9</span>, <span class="hljs-number">8</span>), (<span class="hljs-number">6</span>, <span class="hljs-number">7</span>)  <span class="hljs-comment"># offered and holdout</span>
saving = (before[<span class="hljs-number">0</span>] - after[<span class="hljs-number">0</span>]) - (before[<span class="hljs-number">1</span>] - after[<span class="hljs-number">1</span>])
<span class="hljs-built_in">print</span>(<span class="hljs-string">f"<span class="hljs-subst">{adoption([<span class="hljs-number">0</span>,<span class="hljs-number">1</span>,<span class="hljs-number">1</span>,<span class="hljs-number">2</span>,<span class="hljs-number">3</span>,<span class="hljs-number">4</span>,<span class="hljs-number">5</span>]):<span class="hljs-number">.0</span>%}</span> adopted, <span class="hljs-subst">{saving}</span> min relative gain"</span>)</code></pre><pre><code class="language-text">60% adopted, 2 min relative gain</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-count-distinct-reviewers">1. Count distinct reviewers</h3><p>Eight people get access. Priya finishes four reviews, Alex finishes two and nobody else uses the feature. What are the number of tasks and the adoption percentage?</p>
<details>
<summary>Check your answer</summary><p>Six tasks, two distinct users and 2 \xF7 8 = 25% adoption. Repeated actions provide evidence of intensity of use, not more people reached.</p>
</details><h3 id="2-report-week-two">2. Report week two</h3><p>Two people opt out before using the view. The other eight complete a task. Both groups now average six minutes.</p>
<ol>
<li>Draft a two-line invitation that explains how to try the view and turn it off.</li>
<li>Calculate week-two adoption and compare handling times with the original baseline.</li>
<li>Recommend one follow-up before expanding the trial.</li>
</ol>
<details>
<summary>Check your work</summary><p>\u201CTry one sample review. Select Classic at any time to return. Tell the shift lead if a ticket goes missing.\u201D Adoption is 8/10, not 8/8. The offered arm improved three minutes and the holdout two. Relative gain fell to one minute despite higher adoption. Investigate case mix, spillover between reviewers and missing events before claiming a causal effect.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take two minutes. Give yourself one point each for a fixed denominator, an opt-out plan, the holdout adjustment and a reason to delay expansion.</p>
`},{id:"handoff",title:"Handoff",html:`<p>The shift lead should publish weekly adoption, handling time, errors and opt-outs together. Pause on missing tickets.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/usds/playbook/blob/gh-pages/_plays/04.md" target="_blank" rel="noopener noreferrer">Play 4</a> recommends small releases and frequent usability tests.</li>
<li><a href="https://github.com/usds/playbook/blob/gh-pages/_plays/12.md" target="_blank" rel="noopener noreferrer">Play 12</a> connects system performance and user behavior to service improvements.</li>
<li><a href="https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/one-page-scope.md" target="_blank" rel="noopener noreferrer">Pilot scope template</a> prompts agreement on the baseline, target, timeframe and owner.</li>
</ul>
`}]},{id:"FLD-03",topic:"FLD",title:"Escalation and expectation management",minutes:20,level:"Field exercise",goal:"Deliver a one-minute outage update that tells the customer how to operate safely while the team investigates.",needs:["DSC-02","OPS-06"],questions:[{prompt:"A supplier\u2019s maintenance window overlaps a service incident. How should the incident lead describe that timing?",choices:["The supplier has confirmed a failure","Evidence the service has recovered","An investigation lead with cause unconfirmed"],correct:2,explanation:"Timing alone cannot identify the cause. Use independent observations to test it."},{prompt:"At 23:55 UTC you commit to an update in fifteen minutes. What have you promised?",choices:["A status update by 00:10 the next day","A diagnosis by 00:10","A full recovery at midnight"],correct:0,explanation:"You control when you communicate. Resolution and diagnosis may take longer."},{prompt:"Five stores still have stale inventory. What should the update include?",choices:["The remaining impact and a workaround for those stores","A new restoration time based only on the last five minutes","An all-clear based on the majority"],correct:0,explanation:"A partial recovery still affects decisions at the remaining locations."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ for the example</p>
<p>Separate <strong>what you observed</strong>, <strong>what you suspect</strong> and <strong>what happens next</strong>. Customers can act on a verified symptom and a workaround even before you know its cause.</p>
<p>If order receipts are arriving late, say \u201CCheck the order history before submitting again.\u201D Saying \u201CThe email provider is down\u201D could send the team in the wrong direction when all you have observed is a delay.</p>
`},{id:"scenario",title:"Scenario",html:`<p>At 14:00 UTC, 18 of 60 stores have inventory data older than five minutes. Checkout is still available. A vendor maintenance window overlaps the outage. The sponsor wants a cause and a restoration time now.</p>
<p>An escalation asks a named person to take a specific action. An update tells affected people what to do while that action is underway. Both need a clock.</p>
`},{id:"worked-example",title:"Worked example",html:`<a class="diagram" target="_blank" rel="noopener" href="diagrams/FLD-03-82.svg" title="Open full-size diagram"><img width="295" height="421" loading="lazy" alt="FLD-03 diagram. Open full size in a new tab." src="diagrams/FLD-03-82.svg" /></a><ol>
<li>Tell stores which decisions are unsafe. The route to the vendor is an investigation lead. No causal link has been established.</li>
<li>Ask inventory on-call to compare source timestamps with queue lag and acknowledge within five minutes. Escalate to the incident lead if nobody acknowledges.</li>
<li>Choose a fifteen-minute update cadence for this exercise. Check the timestamp arithmetic, including midnight rollover. This commitment concerns communication only.</li>
</ol>
<p><strong>A first update to stores</strong> could read \u201CAt 14:00 UTC, inventory was stale at 18 of 60 stores (30%). Checkout is available. Confirm stock locally before promising pickup. We\u2019re checking where updates stopped and will report again at 14:15 UTC.\u201D</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py FLD-03</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">from</span> datetime <span class="hljs-keyword">import</span> datetime, timedelta, timezone

<span class="hljs-keyword">def</span> <span class="hljs-title function_">due</span>(<span class="hljs-params">now</span>):
    <span class="hljs-keyword">return</span> (now + timedelta(minutes=<span class="hljs-number">15</span>)).<span class="hljs-title function_ invoke__">strftime</span>(<span class="hljs-string">"%d %H:%M UTC"</span>)

start = datetime(<span class="hljs-number">2026</span>, <span class="hljs-number">4</span>, <span class="hljs-number">3</span>, <span class="hljs-number">14</span>, tzinfo=timezone.<span class="hljs-property">utc</span>)
<span class="hljs-keyword">assert</span> due(start) == <span class="hljs-string">"03 14:15 UTC"</span>
<span class="hljs-keyword">assert</span> due(start.<span class="hljs-title function_ invoke__">replace</span>(hour=<span class="hljs-number">23</span>, minute=<span class="hljs-number">55</span>)) == <span class="hljs-string">"04 00:10 UTC"</span>
<span class="hljs-built_in">print</span>(<span class="hljs-string">f"<span class="hljs-subst">{<span class="hljs-number">18</span> / <span class="hljs-number">60</span>:<span class="hljs-number">.0</span>%}</span> affected, next update on day <span class="hljs-subst">{due(start)}</span>"</span>)</code></pre><pre><code class="language-text">30% affected, next update on day 03 14:15 UTC</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-edit-an-unreliable-update">1. Edit an unreliable update</h3><p>Rewrite \u201CThe vendor broke stock sync. It\u2019ll be fixed soon.\u201D Use only the facts in the scenario and replace the promise with a specific next contact.</p>
<details>
<summary>Check your answer</summary><p>\u201CAt 14:00 UTC, 18 stores showed stock data more than five minutes old. We\u2019re checking where updates stopped. We\u2019ll report again by 14:15 UTC.\u201D</p>
</details><h3 id="2-send-two-updates">2. Send two updates</h3><ol>
<li>Write five sentences covering impact, known facts, uncertainty, workaround and the next update.</li>
<li>Read them aloud. Cut jargon until the update fits one minute.</li>
<li>At 14:15 five stores are still affected. Give a second update that states what changed and what staff should keep doing.</li>
</ol>
<details>
<summary>Check your work</summary><p>\u201CInventory is stale at 18 of our 60 stores. Checkout remains available and inventory on-call is tracing delivery delays. We have no confirmed cause or recovery time. Confirm stock by phone before promising pickup. I will update you at 14:15 UTC.\u201D</p>
<p>At 14:15 give the new count and retain the workaround at affected stores. Commit to 14:30 UTC. A technical detail such as queue depth helps on-call but leaves cashiers without a decision.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In 60 seconds respond to \u201CWas it the vendor?\u201D Award one point each for separating evidence from timing, describing an investigation, naming an owner and committing to the next update.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Record acknowledgments and verify a new inventory change at each affected site before closing.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/five-skills.md" target="_blank" rel="noopener noreferrer">Vergadia\u2019s customer skills</a> adapts explanations to the listener and emphasizes follow-through.</li>
<li><a href="https://github.com/usds/playbook/blob/gh-pages/_plays/12.md" target="_blank" rel="noopener noreferrer">Play 12</a> connects system performance and user behavior to service improvements.</li>
</ul>
`}]},{id:"FLD-04",topic:"FLD",title:"Runbooks and technical handoff",minutes:30,level:"Field exercise",goal:"Write recovery instructions another operator can follow without asking the author for help.",needs:["OPS-06","FLD-01"],questions:[{prompt:"The new estimator returns HTTP 200 and a result of 120 minutes. The agreed result is 12. What should happen?",choices:["Disable the change and verify the previous estimate","Keep the new version because the service is reachable","Wait for a server error"],correct:0,explanation:"The customer-visible result is wrong even though the service answered."},{prompt:"What is the best evidence a new operator can recover the service?",choices:["The author read the steps aloud","A peer restored the expected estimate using only the runbook","The release log contains no warnings"],correct:1,explanation:"Unaided recovery tests both the procedure and its missing assumptions."},{prompt:"The fallback also fails its known-order check. What should you do?",choices:["Report success because the flag was disabled","Stop expansion, record both results and escalate","Enable version two everywhere for comparison"],correct:1,explanation:"Disabling a flag is an action. A correct customer result is the recovery check."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ for the example</p>
<p>A <strong>runbook</strong> gives someone an action, the result to expect and a choice if the result is wrong. Include how to return to the last working state.</p>
<p>Compare \u201CCheck the printer\u201D with \u201CPrint one test label. If the barcode is blank, switch to the backup printer and scan the replacement label before sending an order.\u201D The second instruction gives the operator a way to know when to stop.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A store manager needs to disable a broken pickup estimator before opening. The only engineer who knows its settings is unavailable. Write a <strong>runbook</strong>, a procedure another person can follow under pressure. A running process can still give the wrong answer.</p>
`},{id:"worked-example",title:"Worked example",html:`<a class="diagram" target="_blank" rel="noopener" href="diagrams/FLD-04-83.svg" title="Open full-size diagram"><img width="412" height="623" loading="lazy" alt="FLD-04 diagram. Open full size in a new tab." src="diagrams/FLD-04-83.svg" /></a><p>Give a partner these steps. Use only the toy service below. The agreed fixture is a three-item order. Classic estimates five minutes per item. Version two should use four.</p>
<ol>
<li>Verify that Classic returns 15. If it does not, stop and contact the shift lead.</li>
<li>Turn on version two for the test store and run the same order. Expect 12. Record version and actual minutes.</li>
<li>On any mismatch disable version two. Verify 15 again. Escalate if the fallback check fails. Do not enable more sites.</li>
</ol>
<p><strong>Try a bad setting.</strong> A mistaken value of 40 minutes per item makes the estimate jump to 120 minutes. The operator disables version two and verifies that the same order returns to 15 minutes. That final check establishes that the fallback worked.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py FLD-04</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">estimate</span>(<span class="hljs-params">enabled, per_item</span>):
    <span class="hljs-keyword">return</span> <span class="hljs-number">3</span> * (per_item <span class="hljs-keyword">if</span> enabled <span class="hljs-keyword">else</span> <span class="hljs-number">5</span>)

<span class="hljs-keyword">def</span> <span class="hljs-title function_">deploy</span>(<span class="hljs-params">rate</span>):
    <span class="hljs-keyword">assert</span> estimate(<span class="hljs-literal">False</span>, rate) == <span class="hljs-number">15</span>
    observed = estimate(<span class="hljs-literal">True</span>, rate)
    keep = observed == <span class="hljs-number">12</span>
    <span class="hljs-keyword">return</span> observed, keep, estimate(keep, rate)

<span class="hljs-keyword">assert</span> deploy(<span class="hljs-number">4</span>) == (<span class="hljs-number">12</span>, <span class="hljs-literal">True</span>, <span class="hljs-number">12</span>)
<span class="hljs-keyword">assert</span> deploy(<span class="hljs-number">0</span>) == (<span class="hljs-number">0</span>, <span class="hljs-literal">False</span>, <span class="hljs-number">15</span>)
<span class="hljs-built_in">print</span>(<span class="hljs-string">"New estimate, enabled, final estimate"</span>, deploy(<span class="hljs-number">40</span>))</code></pre><pre><code class="language-text">New estimate, enabled, final estimate (120, False, 15)</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-write-one-missing-branch">1. Write one missing branch</h3><p>The old estimator gives 18 minutes for three items before your test. Should you enable version two? Write the next line in the runbook.</p>
<details>
<summary>Check your answer</summary><p>Stop the rollout and contact the shift lead. Check the fixture and current configuration. If you cannot reproduce the known result of 15, you cannot verify the fallback.</p>
</details><h3 id="2-watch-another-operator-recover">2. Watch another operator recover</h3><ol>
<li>Ask a partner to copy the example. Start with the rate of 40, then change it to 4, then to 0.</li>
<li>Without coaching, have them record the observed estimate, active version and final estimate each time.</li>
<li>Time recovery and add the first instruction they had to ask about. If alone, close the guide and try using just your checklist.</li>
</ol>
<details>
<summary>Check your work</summary><p>The good rate leaves version two enabled. Zero and 120 both trigger fallback to 15. A \u201Cservice healthy\u201D response would miss both faults. If your partner struggles to find the switch, add its exact location and expected value. For a real system add access requirements, a named owner, environment, approved rollback command and a tested contact route. The function models one check only.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>In 90 seconds explain why a written procedure might still fail. Score one point each for verifying access, observing an unaided attempt and testing fallback with real output.</p>
`},{id:"handoff",title:"Handoff",html:`<p>The store lead owns the completed checklist. Schedule another drill whenever the flag, fixture or fallback changes.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/usds/playbook/blob/gh-pages/_plays/10.md" target="_blank" rel="noopener noreferrer">Play 10</a> links repeatable deployments to functional testing.</li>
<li><a href="https://github.com/usds/playbook/blob/gh-pages/_plays/03.md" target="_blank" rel="noopener noreferrer">Play 3</a> asks whether users can finish unaided and understand their current step.</li>
</ul>
`}]},{id:"FLD-05",topic:"FLD",title:"Product feedback and reusable patterns",minutes:30,level:"Field exercise",goal:"Separate a shared product feature from customer settings and justify the engineering effort.",needs:["FLD-02"],questions:[{prompt:"A new customer wants a reminder after 45 minutes of elapsed time. What can the shared design reuse?",choices:["The existing rule with a new account limit","A global change to every account\u2019s limit","A new codebase for that customer"],correct:0,explanation:"The meaning of the rule stays the same. Only the account\u2019s time limit changes."},{prompt:"Shared work costs six days up front plus half a day monthly. Separate work costs four days up front plus one day monthly. When do costs tie?",choices:["Six months","Four months","Two months"],correct:1,explanation:"After four months each option has cost eight engineer-days."},{prompt:"Why should automatic reassignment be reviewed separately from reminders?",choices:["It needs fewer clicks","It changes ownership and needs explicit permissions","It runs on a different timer"],correct:1,explanation:"A reminder displays information. Reassigning work changes a record and can affect who is accountable."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ for the example</p>
<p>A reusable feature should keep its meaning across customers. Settings can vary when everyone agrees on the underlying action.</p>
<p>A reminder after ten or twenty minutes can share one timer. A reminder after ten <strong>business</strong> minutes needs a work calendar. The difference changes how you count time. Ask about weekends before agreeing to a common implementation.</p>
`},{id:"scenario",title:"Scenario",html:`<p>One depot wants to flag unassigned repairs after 15 minutes. A second wants a 30-minute reminder. A third wants automatic reassignment. Which requests belong in one product change?</p>
<p>Separate the repeated <strong>behavior</strong> from customer <strong>configuration</strong>. Flagging overdue work is shared. Each depot controls its own time limit. Changing ownership is a separate action with different permissions.</p>
`},{id:"worked-example",title:"Worked example",html:`<a class="diagram" target="_blank" rel="noopener" href="diagrams/FLD-05-84.svg" title="Open full-size diagram"><img width="391" height="603" loading="lazy" alt="FLD-05 diagram. Open full size in a new tab." src="diagrams/FLD-05-84.svg" /></a><ol>
<li>Ask each operator about exceptions. Here both depots use elapsed minutes, include the exact deadline and suppress reminders after assignment.</li>
<li>Define the shared input and output. The caller already checked access and supplied a trusted account identifier. Unknown settings stop processing for review.</li>
<li>Test the same age for both depots. A global default could silently apply one customer\u2019s policy to another.</li>
</ol>
<p>At 20 minutes, an unassigned repair is five minutes overdue for depot 1. Depot 2 still has ten minutes left. The same rule can return \u201Cflag\u201D and \u201Cskip\u201D using the two configured limits. Reassigning a repair would change the owner and needs a separate permission.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py FLD-05</code>.</p>

<pre><code class="language-python">limits = {<span class="hljs-string">"depot-1"</span>: <span class="hljs-number">15</span>, <span class="hljs-string">"depot-2"</span>: <span class="hljs-number">30</span>}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">reminder</span>(<span class="hljs-params">account, minutes, assigned</span>):
    <span class="hljs-keyword">if</span> account <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> limits <span class="hljs-keyword">or</span> minutes &lt; <span class="hljs-number">0</span>:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"check settings"</span>
    <span class="hljs-keyword">return</span> <span class="hljs-string">"flag"</span> <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> assigned <span class="hljs-keyword">and</span> minutes &gt;= limits[account] <span class="hljs-keyword">else</span> <span class="hljs-string">"skip"</span>

<span class="hljs-keyword">assert</span> reminder(<span class="hljs-string">"depot-1"</span>, <span class="hljs-number">15</span>, <span class="hljs-literal">False</span>) == <span class="hljs-string">"flag"</span>
<span class="hljs-keyword">assert</span> reminder(<span class="hljs-string">"depot-2"</span>, <span class="hljs-number">30</span>, <span class="hljs-literal">True</span>) == <span class="hljs-string">"skip"</span>
<span class="hljs-keyword">assert</span> reminder(<span class="hljs-string">"unknown"</span>, <span class="hljs-number">45</span>, <span class="hljs-literal">False</span>) == <span class="hljs-string">"check settings"</span>
<span class="hljs-built_in">print</span>([reminder(key, <span class="hljs-number">20</span>, <span class="hljs-literal">False</span>) <span class="hljs-keyword">for</span> key <span class="hljs-keyword">in</span> limits])</code></pre><pre><code class="language-text">['flag', 'skip']</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-sort-three-requests">1. Sort three requests</h3><p>A new account asks for a five-minute reminder, a pause on holidays and a button that assigns work to a supervisor. Label each as an existing setting, a rule change or a new action.</p>
<details>
<summary>Check your answer</summary><p>Five minutes fits the existing setting. Holiday pauses require a calendar rule. Assignment changes ownership, so it needs its own action and permissions.</p>
</details><h3 id="2-write-a-product-proposal">2. Write a product proposal</h3><p>Two pilots each report eight manual checks per shift. A shared feature costs six engineer-days plus half a day per month. Separate versions cost two days each plus half a day each per month.</p>
<ol>
<li>Compare total engineering effort after six months.</li>
<li>Write a short proposal with the common rule, account-specific setting and one success measure. Remove customer names.</li>
<li>State what you will do about automatic reassignment and why.</li>
</ol>
<details>
<summary>Check your work</summary><p>Shared effort is 6 + 3 = 9 days. Separate changes cost 4 + 6 = 10 days. They tie at four months. Propose a reminder with per-account limits and a disable switch. Measure manual checks and missed deadlines. Baseline checks are opportunities, not guaranteed savings. Exclude automatic reassignment pending an authorization and audit design. If the second site means business minutes, revisit the common clock before estimating.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Use two minutes to sell or decline the change. Award one point each for customer evidence, the reusable boundary, maintenance math and a reason to keep an exception separate.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Send product the redacted request, adoption assumptions, estimated effort and an owner for reviewing the first month of support cases.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/usds/playbook/blob/gh-pages/_plays/06.md" target="_blank" rel="noopener noreferrer">Play 6</a> explains who prioritizes product work and accepts outcomes.</li>
<li><a href="https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/problem-statement.md" target="_blank" rel="noopener noreferrer">Problem statement</a> ties the affected user to a measurable consequence.</li>
</ul>
`}]},{id:"FLD-06",topic:"FLD",title:"Executive readout and expansion",minutes:30,level:"Field exercise",goal:"Present a business decision using measured results, likely costs and a reason to stop.",needs:["FLD-02"],questions:[{prompt:"A pilot saves three minutes and a comparison site saves one. Which number should you use as the estimated extra improvement?",choices:["Three minutes","Two minutes","Four minutes"],correct:1,explanation:"The comparison site suggests that one minute may have been saved without the pilot."},{prompt:"The project creates $400 of estimated monthly value after costs. An urgent case was missed. What does the agreement require?",choices:["Hold expansion and investigate the miss","Cover the miss with a larger value estimate","Scale to every site"],correct:0,explanation:"The agreement makes safety an independent condition."},{prompt:"What would justify reporting actual cash savings rather than additional capacity?",choices:["Faster average handling alone","Positive end-user feedback","Verified lower overtime payments attributable to the change"],correct:2,explanation:"A reduction in payments is a spending change. Faster work alone does not establish one."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ for the example</p>
<p><strong>Released capacity</strong> means time a team can use for other work. <strong>Cash savings</strong> require an actual drop in spending. If a clerk saves an hour and helps more customers on the same salary, that can be valuable even though payroll stays the same.</p>
<p>Give a budget owner both the estimate and the condition behind it. \u201CWe could handle 30 more requests if we can move the saved time to the busy shift\u201D is a claim someone can test.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A director asks whether to fund deployment to every depot. Users like the tool. The pilot reduced average handling time from nine to six minutes. The comparison group improved by one minute too. The director needs the value of an additional deployment and the remaining risk.</p>
`},{id:"worked-example",title:"Worked example",html:`<a class="diagram" target="_blank" rel="noopener" href="diagrams/FLD-06-85.svg" title="Open full-size diagram"><img width="425" height="724" loading="lazy" alt="FLD-06 diagram. Open full size in a new tab." src="diagrams/FLD-06-85.svg" /></a><ol>
<li>Use two minutes per case as the estimated relative gain. At 1,200 cases a month, one minute per case equals 20 hours. The estimate covers all cases, so do not apply adoption a second time.</li>
<li>Value an hour of released capacity at $30. It only creates value if staff can redeploy that time. Subtract $800 monthly running costs.</li>
<li>The pilot agreement requires positive value and zero missed urgent cases. Vary time saved before making a recommendation.</li>
</ol>
<p>At two minutes saved per case, the pilot frees 40 hours. At $30 per hour that is $1,200 of potential capacity. After $800 in costs, the estimated gain is $400 a month. One missed urgent case still blocks expansion. Show the director both results.</p>
<details>
<summary>View the Python example and expected output</summary><p>From the repository root, run <code>python3 tools/example.py FLD-06</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">decision</span>(<span class="hljs-params">minutes, misses</span>):
    capacity = <span class="hljs-number">1200</span> * minutes / <span class="hljs-number">60</span>
    net = capacity * <span class="hljs-number">30</span> - <span class="hljs-number">800</span>
    <span class="hljs-keyword">return</span> <span class="hljs-built_in">int</span>(net), <span class="hljs-string">"expand one site"</span> <span class="hljs-keyword">if</span> net &gt; <span class="hljs-number">0</span> <span class="hljs-keyword">and</span> misses == <span class="hljs-number">0</span> <span class="hljs-keyword">else</span> <span class="hljs-string">"hold"</span>

<span class="hljs-keyword">assert</span> decision(<span class="hljs-number">2</span>, <span class="hljs-number">0</span>) == (<span class="hljs-number">400</span>, <span class="hljs-string">"expand one site"</span>)
<span class="hljs-keyword">assert</span> decision(<span class="hljs-number">2</span>, <span class="hljs-number">1</span>) == (<span class="hljs-number">400</span>, <span class="hljs-string">"hold"</span>)
<span class="hljs-keyword">for</span> minutes <span class="hljs-keyword">in</span> [<span class="hljs-number">1</span>, <span class="hljs-number">2</span>, <span class="hljs-number">3</span>]:
    <span class="hljs-built_in">print</span>(minutes, decision(minutes, <span class="hljs-number">1</span>))</code></pre><pre><code class="language-text">1 (-200, 'hold')
2 (400, 'hold')
3 (1000, 'hold')</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-check-the-investment-threshold">1. Check the investment threshold</h3><p>Running costs are $800 a month and usable staff time is valued at $30 per hour. Find the minimum number of whole hours that covers costs. Check both sides of the threshold.</p>
<details>
<summary>Check your answer</summary><p>At 26 hours the value is $780, which is $20 short. At 27 hours it is $810. The smallest whole number is 27, assuming every hour can be reused.</p>
</details><h3 id="2-make-an-expansion-decision">2. Make an expansion decision</h3><ol>
<li>Write the first line of your decision note. One urgent case was missed.</li>
<li>Add the baseline, comparison, base estimate, plausible range and a named next checkpoint.</li>
<li>Consider a different pilot with zero misses and a $2,400 up-front cost. Calculate how long the base case would take to repay the investment.</li>
</ol>
<details>
<summary>Check your work</summary><p>\u201CNine minutes fell to six. After the comparison adjustment we estimate 40 staff hours per month, worth $400 net if reused. At one to three minutes saved the net ranges from \u2212$200 to $1,000. Hold expansion because an urgent case was missed. Operations will review that case and a fresh sample next Friday.\u201D</p>
<p>With no misses, the base case takes six months to repay $2,400. The low case never breaks even. This range is a sensitivity check, not a confidence interval.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take 90 seconds. Score one point each for leading with a decision, distinguishing capacity from cash, naming the missed case and specifying what would change your answer.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Ask finance to validate the hourly value and operations to sign off on safety before the next site starts.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/readout.md" target="_blank" rel="noopener noreferrer">Vergadia\u2019s readout</a> connects an observed change to its business meaning and a decision.</li>
<li><a href="https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/one-page-scope.md" target="_blank" rel="noopener noreferrer">Pilot scope template</a> prompts agreement on the baseline, target, timeframe and owner.</li>
</ul>
`}]},{id:"IVW-01",topic:"IVW",title:"Customer discovery and decomposition",minutes:15,level:"Beginner",goal:"Turn a vague request into a measurable experiment and explain what a smaller effect would mean.",needs:["DSC-03"],questions:[{prompt:"With 200 open items, 110 arrivals and 100 closures each day, how many are open after seven days?",choices:["270","210","130"],correct:0,explanation:"Ten items accumulate every day. Add 70 to the original 200."},{prompt:"Eight duplicate arrivals are prevented daily. What happens if 100 items still close each day?",choices:["Two more items remain per day","Eight fewer items remain per day","The backlog stays flat"],correct:0,explanation:"102 items still enter and only 100 leave."},{prompt:"Which measure directly checks the director\u2019s concern about long waits?",choices:["Number of logins","Average time to type a reply","Count of customers waiting over two days"],correct:2,explanation:"A queue can shrink while its oldest customers keep waiting."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know how to observe a workflow. Use paper for the interview and check arithmetic afterward. Use Python 3.10+ offline.</p>
<p><strong>Timed attempt.</strong> Keep the solution closed. Go from practice to the <a href="#/lesson/IVW-01/interview">interview</a> and take the <a href="#/lesson/IVW-01/quiz">quiz</a> after the timer stops.</p>
<p>Picture a waiting room with 20 people. Six arrive and four leave. At closing time there are 22 people, even if the receptionist works faster. To shrink a queue you must remove more work than arrives. To explain who is suffering, you also need to ask how long each person has waited.</p>
`},{id:"scenario",title:"Scenario",html:`<p>\u201CFix our backlog.\u201D A repair director has asked for an AI assistant. Your task is to recommend a reversible change. Start a 15-minute timer and hide the worked answer. A partner can reveal each fact only when you ask.</p>
<h3 id="how-it-works">How it works</h3><p>A backlog is a stock of unresolved work. Its daily change equals incoming items minus completed items, assuming a consistent definition and no other transfers. Delivery speed and record count can tell different stories.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/IVW-01-86.svg" title="Open full-size diagram"><img width="759" height="154" loading="lazy" alt="IVW-01 diagram. Open full size in a new tab." src="diagrams/IVW-01-86.svg" /></a><p>Trace a request from intake to service. A second submission can inflate demand. A shortage of technicians can slow completion. Ask which stage contributes to the delay before choosing a remedy.</p>
`},{id:"worked-example",title:"Worked example",html:`<ol>
<li><strong>Minutes 0\u20133.</strong> Ask who waits, which records count as open and what outcome matters. The director cares about customers waiting over two days. There are 200 open records.</li>
<li><strong>Minutes 3\u20137.</strong> Request arrival and closure counts, ages and samples. Records arrive at 110 a day and close at 100. Staff suspect 15 duplicate submissions daily. You have no age breakdown.</li>
<li><strong>Minutes 7\u201310.</strong> Compare preventing 15 duplicates with adding 20 completions daily. Assume constant rates and seven operating days. Predict whether either intervention clears the queue.</li>
</ol>
<details>
<summary>Compare with the reference solution and expected output</summary><p>From the repository root, run <code>python3 tools/example.py IVW-01</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">forecast</span>(<span class="hljs-params">prevented, extra</span>):
    open_count = <span class="hljs-number">200</span>
    <span class="hljs-keyword">for</span> day <span class="hljs-keyword">in</span> <span class="hljs-built_in">range</span>(<span class="hljs-number">7</span>):
        open_count = <span class="hljs-built_in">max</span>(<span class="hljs-number">0</span>, open_count + <span class="hljs-number">110</span> - prevented - <span class="hljs-number">100</span> - extra)
    <span class="hljs-keyword">return</span> open_count

<span class="hljs-keyword">for</span> plan <span class="hljs-keyword">in</span> [(<span class="hljs-number">0</span>, <span class="hljs-number">0</span>), (<span class="hljs-number">15</span>, <span class="hljs-number">0</span>), (<span class="hljs-number">0</span>, <span class="hljs-number">20</span>)]:
    <span class="hljs-built_in">print</span>(plan, forecast(*plan))
<span class="hljs-keyword">assert</span> forecast(<span class="hljs-number">0</span>, <span class="hljs-number">0</span>) == <span class="hljs-number">270</span>
<span class="hljs-keyword">assert</span> forecast(<span class="hljs-number">10</span>, <span class="hljs-number">0</span>) == <span class="hljs-number">200</span>
<span class="hljs-keyword">assert</span> forecast(<span class="hljs-number">0</span>, <span class="hljs-number">200</span>) == <span class="hljs-number">0</span></code></pre><pre><code class="language-text">(0, 0) 270
(15, 0) 165
(0, 20) 130</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-estimate-a-break-even-point">1. Estimate a break-even point</h3><p>There are 110 arrivals and 100 completions per day. How many arrivals would you have to prevent daily to keep the queue flat? To reduce it by one per day?</p>
<details>
<summary>Check your answer</summary><p>Prevent ten for a flat queue, eleven for a drop of one. This assumes the same completion rate and no transfers.</p>
</details><h3 id="2-revise-the-proposal-when-the-evidence-changes">2. Revise the proposal when the evidence changes</h3><p><strong>Minutes 10\u201313.</strong> Hiring and overtime are frozen. An audit confirms only eight duplicates per day. Revise the estimate. Draft a one-site pilot with one adoption measure, one outcome and a stop rule.</p>
<details>
<summary>Check your work</summary><p>Eight prevented daily leaves 214 open records. Intake alone cannot shrink the backlog. Test a confirmation prompt that lets the customer resume an existing request. Track prompt use and unique customers waiting over two days. Disable it immediately if a genuine new request disappears. Investigate time spent awaiting technician assignment.</p>
<p>If your estimate is below 200, compare prevention with the original daily increase of ten.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Minutes 13\u201315.</strong> Deliver your recommendation. The director asks for a guaranteed reduction. Score one point for each item.</p>
<ul>
<li>Name the missing age data.</li>
<li>Compare both numerical forecasts.</li>
<li>Revise the plan after the audit.</li>
<li>State a measurable safety stop.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Have the site lead review exceptions daily and compare waiting times with a similar site. Do not promise a reduction from record counts alone.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/pingananth/fde-decomp-interview-guide/blob/main/README.md" target="_blank" rel="noopener noreferrer">Community decomposition rubric</a> emphasizes clarifying before solving and comparing options.</li>
<li><a href="https://github.com/priyankavergadia/fde-cookbook/blob/main/04-interview-prep/README.md" target="_blank" rel="noopener noreferrer">Vergadia\u2019s interview notes</a> suggest timed practice with ambiguous customer requests. This drill is original.</li>
</ul>
`}]},{id:"IVW-02",topic:"IVW",title:"Practical coding and SQL",minutes:45,level:"Intermediate",goal:"Find one latest ticket per account and explain your answer when the input repeats or conflicts.",needs:["ENG-03","DAT-04","INT-02"],questions:[{prompt:"Which key identifies an immutable ticket when customers reuse ticket numbers?",choices:["Account and ticket number","Account and creation time","Ticket number alone"],correct:0,explanation:"Two customers can share a number. Two different tickets in one account can have the same time."},{prompt:"The highest number wins a time tie. Which ordering puts the latest row first within an account?",choices:["Ticket descending, time descending","Time descending, ticket ascending","Time descending, ticket descending"],correct:2,explanation:"Creation time ranks first. Only equal times use the ticket number."},{prompt:"A feed returns a cursor that has already been visited. What should this importer do?",choices:["Restart from the first page","Stop and report a cursor loop","Assume the import completed"],correct:1,explanation:"A loop could hide later pages. Failing explicitly prevents an endless fetch and a false success."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know API cursors, dictionaries and SQL. Python needs its built-in SQLite module. Use Python 3.10+ offline.</p>
<p><strong>Timed attempt.</strong> Keep the solution closed. Go from practice to the <a href="#/lesson/IVW-02/interview">interview</a> and take the <a href="#/lesson/IVW-02/quiz">quiz</a> after the timer stops.</p>
<p>Make two decisions separately. First ask whether a row describes a ticket you have already seen. Then rank the surviving tickets in each account. For example, a replay of A\u2019s ticket 7 is the same ticket. B\u2019s ticket 7 is a different one, even if both arrive at noon.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A support manager wants the most recent ticket for every account. The API repeats a record across page boundaries and two tickets share a timestamp. Start a 45-minute timer. Attempt the task before viewing the solution.</p>
<h3 id="how-it-works">How it works</h3><p>Ask what \u201Clatest\u201D means. Here rows represent immutable ticket creation events. Time is an integer in seconds. Higher ticket number wins ties within one account. The same number can appear under another account.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/IVW-02-87.svg" title="Open full-size diagram"><img width="1066" height="89" loading="lazy" alt="IVW-02 diagram. Open full size in a new tab." src="diagrams/IVW-02-87.svg" /></a><p>Handle identity before ranking. If an existing key has another timestamp, flag a contract problem. Pagination order is unreliable evidence of creation order.</p>
`},{id:"worked-example",title:"Worked example",html:`<ol>
<li><strong>Minutes 0\u20135.</strong> Clarify identity, ties, empty pages and failure handling. Start with this fixture. Each row is (account, ticket, second).<ul>
<li>Page 0 has (A, 1, 9) and (B, 1, 7). Continue to page 1.</li>
<li>Page 1 has (A, 1, 9), (A, 2, 9) and (B, 3, 6). This is the last page.</li>
</ul>
</li>
<li><strong>Minutes 5\u201320.</strong> Implement cursor traversal and deduplication. Explain how a repeated cursor stops.</li>
<li><strong>Minutes 20\u201333.</strong> Store unique records and query the winner for each account. Use a sorted index and an account-specific lookup.</li>
</ol>
<details>
<summary>Compare with the reference solution and expected output</summary><p>From the repository root, run <code>python3 tools/example.py IVW-02</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">import</span> sqlite3

pages = {<span class="hljs-number">0</span>: ([(<span class="hljs-string">"A"</span>, <span class="hljs-number">1</span>, <span class="hljs-number">9</span>), (<span class="hljs-string">"B"</span>, <span class="hljs-number">1</span>, <span class="hljs-number">7</span>)], <span class="hljs-number">1</span>),
         <span class="hljs-number">1</span>: ([(<span class="hljs-string">"A"</span>, <span class="hljs-number">1</span>, <span class="hljs-number">9</span>), (<span class="hljs-string">"A"</span>, <span class="hljs-number">2</span>, <span class="hljs-number">9</span>), (<span class="hljs-string">"B"</span>, <span class="hljs-number">3</span>, <span class="hljs-number">6</span>)], <span class="hljs-literal">None</span>)}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">ingest</span>(<span class="hljs-params">feed</span>):
    page, seen, rows = <span class="hljs-number">0</span>, <span class="hljs-built_in">set</span>(), {}
    <span class="hljs-keyword">while</span> page <span class="hljs-keyword">is</span> <span class="hljs-keyword">not</span> <span class="hljs-literal">None</span>:
        <span class="hljs-keyword">if</span> page <span class="hljs-keyword">in</span> seen:
            <span class="hljs-keyword">raise</span> ValueError(<span class="hljs-string">"repeated cursor"</span>)
        seen.<span class="hljs-title function_ invoke__">add</span>(page)
        events, page = feed[page]
        <span class="hljs-keyword">for</span> account, ticket, time <span class="hljs-keyword">in</span> events:
            <span class="hljs-keyword">if</span> rows.<span class="hljs-title function_ invoke__">setdefault</span>((account, ticket), time) != time:
                <span class="hljs-keyword">raise</span> ValueError(<span class="hljs-string">"conflicting replay"</span>)
    <span class="hljs-keyword">return</span> [(a, t, s) <span class="hljs-keyword">for</span> (a, t), s <span class="hljs-keyword">in</span> rows.<span class="hljs-title function_ invoke__">items</span>()]

rows = ingest(pages)
<span class="hljs-keyword">assert</span> <span class="hljs-built_in">len</span>(rows) == <span class="hljs-number">4</span>
db = sqlite3.<span class="hljs-title function_ invoke__">connect</span>(<span class="hljs-string">":memory:"</span>)
db.<span class="hljs-title function_ invoke__">executescript</span>(<span class="hljs-string">"""
CREATE TABLE tickets(account, ticket, created);
CREATE INDEX recent ON tickets(account, created DESC, ticket DESC);
"""</span>)
db.<span class="hljs-title function_ invoke__">executemany</span>(<span class="hljs-string">"INSERT INTO tickets VALUES (?,?,?)"</span>, rows)
latest = db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"""
SELECT a.account, (SELECT ticket FROM tickets t
    WHERE t.account = a.account ORDER BY created DESC, ticket DESC LIMIT 1)
FROM (SELECT DISTINCT account FROM tickets) a ORDER BY a.account
"""</span>).<span class="hljs-title function_ invoke__">fetchall</span>()
db.<span class="hljs-title function_ invoke__">close</span>()
<span class="hljs-built_in">print</span>(latest)
<span class="hljs-keyword">assert</span> latest == [(<span class="hljs-string">"A"</span>, <span class="hljs-number">2</span>), (<span class="hljs-string">"B"</span>, <span class="hljs-number">1</span>)]
<span class="hljs-keyword">try</span>:
    ingest({<span class="hljs-number">0</span>: ([], <span class="hljs-number">0</span>)})
<span class="hljs-keyword">except</span> ValueError <span class="hljs-keyword">as</span> error:
    <span class="hljs-keyword">assert</span> <span class="hljs-built_in">str</span>(error) == <span class="hljs-string">"repeated cursor"</span>
<span class="hljs-keyword">else</span>:
    <span class="hljs-keyword">raise</span> AssertionError(<span class="hljs-string">"loop accepted"</span>)</code></pre><pre><code class="language-text">[('A', 2), ('B', 1)]</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-choose-the-winner-by-hand">1. Choose the winner by hand</h3><p>Account C has ticket 12 at second 3 and tickets 8 and 9 at second 5. A later page repeats 8 at second 5. Write the unique count and the winning ticket.</p>
<details>
<summary>Check your answer</summary><p>There are three unique tickets. Time eliminates 12. The tie rule picks 9 over 8. The identical replay changes neither result.</p>
</details><h3 id="2-test-a-bad-replay-and-an-empty-last-page">2. Test a bad replay and an empty last page</h3><p><strong>Minutes 33\u201343.</strong> Test a conflicting replay separately. Then replace the second page with an empty final page. Describe time and memory costs. Identify why choosing the largest ticket number globally fails.</p>
<details>
<summary>Check your work</summary><p><code>ingest({0: ([("A", 1, 9), ("A", 1, 8)], None)})</code> must raise. Replacing the second page with an empty page leaves two unique rows. Appending an empty third page to the original two preserves all four. B's ticket 3 is older than 1. Expected ingestion work is linear in events plus pages. Memory grows with unique keys and cursors. Index maintenance adds roughly logarithmic work per unique insert.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Minutes 43\u201345.</strong> Explain how you would scale to a million records. Score one point for each item.</p>
<ul>
<li>Describe account scoping.</li>
<li>Explain deterministic ties.</li>
<li>Move deduplication into persistent storage.</li>
<li>Preserve checkpoints after durable writes.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Ask the API owner to confirm immutable event IDs and snapshot behavior. Report conflicts before enabling incremental sync.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md" target="_blank" rel="noopener noreferrer">Azure API guidelines</a> discuss pagination links and duplicate or skipped records.</li>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst" target="_blank" rel="noopener noreferrer">Python SQLite guide</a> documents bulk inserts and parameter binding.</li>
</ul>
`}]},{id:"IVW-03",topic:"IVW",title:"Learning and debugging live",minutes:30,level:"Intermediate",goal:"Reproduce a disappearing count with three records, then explain the fix and its limits.",needs:["ENG-06"],questions:[{prompt:"What does Python\u2019s itertools.groupby collect together?",choices:["Adjacent values with the same key","Every value with the same key across all files","All values after sorting internally"],correct:0,explanation:"A key change starts another run. The input order is preserved."},{prompt:"Which input exposes the bug in a dictionary built from run lengths?",choices:["North, North, South","North, South, North","North, North, North"],correct:1,explanation:"The second North run writes to a key that already exists."},{prompt:"For an unsorted stream, what does a Counter need to retain to count each depot?",choices:["One count per distinct depot","Only the current run","Every delivery in arrival order"],correct:0,explanation:"It updates a running count for each key as new records arrive."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know how to reduce a bug to a small test and read Python functions. Use Python 3.10+ offline.</p>
<p><strong>Timed attempt.</strong> Keep the solution closed. Go from practice to the <a href="#/lesson/IVW-03/interview">interview</a> and take the <a href="#/lesson/IVW-03/quiz">quiz</a> after the timer stops.</p>
<p>A <strong>run</strong> is an uninterrupted stretch of equal values. Think of passing red, red, blue, red houses on a street. You see three red houses in two separate runs. An operation that reports one count per run can give you two different counts for red.</p>
`},{id:"scenario",title:"Scenario",html:`<p>An unfamiliar reporting utility counts deliveries by depot. It works on the morning file. After a second file is appended, some deliveries disappear from the report. Take 30 minutes to diagnose the problem aloud.</p>
<h3 id="how-it-works">How it works</h3><p>The utility uses Python's <code>itertools.groupby</code>. Before reading the reference, predict what happens to the two North records in a North, South, North sequence. Does the library collect every occurrence or just one adjacent run?</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/IVW-03-88.svg" title="Open full-size diagram"><img width="1243" height="89" loading="lazy" alt="IVW-03 diagram. Open full size in a new tab." src="diagrams/IVW-03-88.svg" /></a><p>Inspect the intermediate groups before changing the file reader. If all input rows appear there, the fault lies later. A dictionary assignment with an existing key replaces the prior value.</p>
`},{id:"worked-example",title:"Worked example",html:`<ol>
<li><p><strong>Minutes 0\u20135.</strong> Predict totals for North, North, South and then North, South, North. Use this implementation.</p>
<pre><code class="language-python"><span class="hljs-keyword">from</span> itertools <span class="hljs-keyword">import</span> groupby

<span class="hljs-keyword">def</span> <span class="hljs-title function_">original</span>(<span class="hljs-params">rows</span>):
    <span class="hljs-keyword">return</span> {key: <span class="hljs-built_in">len</span>(<span class="hljs-built_in">list</span>(group)) <span class="hljs-keyword">for</span> key, group <span class="hljs-keyword">in</span> groupby(rows)}</code></pre></li>
<li><p><strong>Minutes 5\u201312.</strong> Reproduce the loss with three strings. Print each key and group size before constructing the dictionary.</p>
</li>
<li><p><strong>Minutes 12\u201318.</strong> Trace the groups by hand or read the linked library section. The runs share one input iterator. Moving to the next run consumes any unread items in the previous one. Explain why each group must be consumed before advancing.</p>
</li>
<li><p><strong>Minutes 18\u201324.</strong> Fix the issue without relying on file ordering. Compare against the worked solution.</p>
</li>
</ol>
<details>
<summary>Compare with the reference solution and expected output</summary><p>From the repository root, run <code>python3 tools/example.py IVW-03</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">from</span> itertools <span class="hljs-keyword">import</span> groupby
<span class="hljs-keyword">from</span> collections <span class="hljs-keyword">import</span> Counter

<span class="hljs-keyword">def</span> <span class="hljs-title function_">original</span>(<span class="hljs-params">rows</span>):
    <span class="hljs-keyword">return</span> {key: <span class="hljs-built_in">len</span>(<span class="hljs-built_in">list</span>(group)) <span class="hljs-keyword">for</span> key, group <span class="hljs-keyword">in</span> groupby(rows)}

rows = [<span class="hljs-string">"North"</span>, <span class="hljs-string">"South"</span>, <span class="hljs-string">"North"</span>]
expected = {<span class="hljs-string">"North"</span>: <span class="hljs-number">2</span>, <span class="hljs-string">"South"</span>: <span class="hljs-number">1</span>}
<span class="hljs-built_in">print</span>([(key, <span class="hljs-built_in">list</span>(group)) <span class="hljs-keyword">for</span> key, group <span class="hljs-keyword">in</span> groupby(rows)])
<span class="hljs-built_in">print</span>(<span class="hljs-string">"original"</span>, original(rows))
<span class="hljs-built_in">print</span>(<span class="hljs-string">"fixed"</span>, <span class="hljs-built_in">dict</span>(Counter(rows)))
<span class="hljs-keyword">assert</span> original(<span class="hljs-built_in">sorted</span>(rows)) == expected
<span class="hljs-keyword">assert</span> original(rows) != expected
<span class="hljs-keyword">assert</span> Counter(<span class="hljs-built_in">iter</span>(rows)) == expected
<span class="hljs-keyword">assert</span> Counter([]) == {}
<span class="hljs-keyword">assert</span> <span class="hljs-built_in">sum</span>(Counter(rows).<span class="hljs-title function_ invoke__">values</span>()) == <span class="hljs-built_in">len</span>(rows)</code></pre><pre><code class="language-text">[('North', ['North']), ('South', ['South']), ('North', ['North'])]
original {'North': 1, 'South': 1}
fixed {'North': 2, 'South': 1}</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-catch-the-overwrite">1. Catch the overwrite</h3><p>Trace the original function with East, East, West, East. Write each key and run length. Compare the sum of the final dictionary values with the row count.</p>
<details>
<summary>Check your answer</summary><p>The runs are (East, 2), (West, 1), (East, 1). The last East count replaces the first. The final total is 2 even though there are 4 rows.</p>
</details><h3 id="2-fix-the-original-function-under-a-constraint">2. Fix the original function under a constraint</h3><p><strong>Minutes 24\u201328.</strong> The maintainer wants to retain <code>groupby</code>. Write a one-line correction and compare it to the counter on a large unsorted input such as <code>rows = ["East", "West", "East"] * 10_000</code>. Add an empty-file check.</p>
<details>
<summary>Check your work</summary><p><code>original(sorted(rows))</code> groups equal strings together, and <code>original([])</code> returns an empty dictionary. Sorting materializes input and usually costs more than one counting pass. A counter retains one entry per distinct depot. If a test unexpectedly reports zero groups, verify whether an earlier inspection consumed a generator.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Minutes 28\u201330.</strong> The client asks whether last month's totals are safe. Score one point for each item.</p>
<ul>
<li>Give the minimal failing order.</li>
<li>Explain adjacent runs and replacement.</li>
<li>Present a passing regression.</li>
<li>Name the historical uncertainty.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>Tell reporting operations to reconcile source counts with prior totals and regenerate affected dates. Repeated depot names still require a separate decision about case and spelling.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/python/cpython/blob/3.12/Doc/library/itertools.rst" target="_blank" rel="noopener noreferrer">Python itertools documentation</a> explains consecutive keys and the underlying shared iterator.</li>
<li><a href="https://github.com/python/cpython/blob/3.12/Lib/test/test_itertools.py" target="_blank" rel="noopener noreferrer">CPython iterator tests</a> demonstrate empty inputs, grouping by keys and advancing past groups.</li>
</ul>
`}]},{id:"IVW-04",topic:"IVW",title:"System design at a whiteboard",minutes:40,level:"Advanced",goal:"Connect a capacity estimate to a drawing that shows exactly when a customer can trust a receipt.",needs:["SYS-02","SEC-03","OPS-05"],questions:[{prompt:"6,000 accounts each send four tickets per minute. What is the average rate during that peak minute?",choices:["24,000 per second","1,500 per second","400 per second"],correct:2,explanation:"Multiply by four and divide by 60 to convert a minute to seconds."},{prompt:"Processing pauses for 30 seconds at 400 arrivals per second. How many tickets accumulate?",choices:["9,000","21,000","12,000"],correct:2,explanation:"The pause adds 12,000 tickets. A later period of reduced capacity adds more."},{prompt:"A required replica is offline. When can intake promise the agreed durability?",choices:["After the required durable writes succeed","As soon as the request reaches memory","After a worker reads the ticket"],correct:0,explanation:"Wait or return a retryable failure if the storage policy cannot be met. A processing queue alone cannot establish that promise."}],sections:[{id:"key-idea",title:"Key idea",html:`<p>Know tenant access, capacity estimates and tracing. Use Python 3.10+ offline.</p>
<p><strong>Timed attempt.</strong> Keep the solution closed. Go from practice to the <a href="#/lesson/IVW-04/interview">interview</a> and take the <a href="#/lesson/IVW-04/quiz">quiz</a> after the timer stops.</p>
<p>An <strong>acknowledgment</strong> is a promise. If you tell a customer \u201Csaved\u201D while their ticket exists only in one worker\u2019s memory, a restart can break that promise. Draw where a ticket must survive before you send the receipt. Work out processing speed separately.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A help desk serves 6,000 customer accounts in two regions. At peak, each account creates four tickets per minute. The sponsor requires no cross-account reads and no silent loss of acknowledged tickets. Take 40 minutes to draw and defend the design.</p>
<h3 id="how-it-works">How it works</h3><a class="diagram" target="_blank" rel="noopener" href="diagrams/IVW-04-89.svg" title="Open full-size diagram"><img width="1148" height="154" loading="lazy" alt="IVW-04 diagram. Open full size in a new tab." src="diagrams/IVW-04-89.svg" /></a><p>A ticket and its pending delivery record commit together. A relay publishes pending work. Consumers deduplicate by tenant and event ID. Return a durable receipt only after the required replica confirms persistence. The receipt confirms intake. Completion is a later status.</p>
`},{id:"worked-example",title:"Worked example",html:`<ol>
<li><strong>Minutes 0\u20136.</strong> Ask about bursts, queue delay, residency and recovery targets. Assume both regions may hold the data. Mark each account boundary.</li>
<li><strong>Minutes 6\u201314.</strong> Convert peak arrivals to requests per second. Each worker pool processes 300 per second. Allow per-tenant quotas to protect small accounts.</li>
<li><strong>Minutes 14\u201325.</strong> Trace one write, retry and read. Verify tenant membership before each action and scope database keys, messages and caches. Follow one trace ID through outbox age and processing latency.</li>
<li><strong>Minutes 25\u201333.</strong> One worker region fails for two minutes. Assume the separate replicated intake tier stays healthy. Model a 30-second processing pause, then one pool for 90 seconds.</li>
</ol>
<details>
<summary>Compare with the reference solution and expected output</summary><p>From the repository root, run <code>python3 tools/example.py IVW-04</code>.</p>

<pre><code class="language-python">rate = <span class="hljs-number">6000</span> * <span class="hljs-number">4</span> // <span class="hljs-number">60</span>
capacity = <span class="hljs-number">300</span>

<span class="hljs-keyword">def</span> <span class="hljs-title function_">backlog</span>(<span class="hljs-params">waiting, seconds, pools</span>):
    <span class="hljs-keyword">return</span> <span class="hljs-built_in">max</span>(<span class="hljs-number">0</span>, waiting + seconds * (rate - pools * capacity))

<span class="hljs-keyword">assert</span> backlog(<span class="hljs-number">0</span>, <span class="hljs-number">120</span>, <span class="hljs-number">2</span>) == <span class="hljs-number">0</span>
paused = backlog(<span class="hljs-number">0</span>, <span class="hljs-number">30</span>, <span class="hljs-number">0</span>)
pending = backlog(paused, <span class="hljs-number">90</span>, <span class="hljs-number">1</span>)
<span class="hljs-built_in">print</span>(<span class="hljs-string">"per second"</span>, rate, <span class="hljs-string">"queued"</span>, pending)
<span class="hljs-keyword">assert</span> pending == <span class="hljs-number">21000</span>
<span class="hljs-keyword">assert</span> backlog(pending, <span class="hljs-number">104</span>, <span class="hljs-number">2</span>) &gt; <span class="hljs-number">0</span>
<span class="hljs-keyword">assert</span> backlog(pending, <span class="hljs-number">105</span>, <span class="hljs-number">2</span>) == <span class="hljs-number">0</span>
<span class="hljs-built_in">print</span>(<span class="hljs-string">"seconds to recover"</span>, pending // (<span class="hljs-number">2</span> * capacity - rate))</code></pre><pre><code class="language-text">per second 400 queued 21000
seconds to recover 105</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-calculate-recovery-headroom">1. Calculate recovery headroom</h3><p>Both worker pools are available again. Each can process 300 tickets per second and 400 new tickets arrive per second. How long to clear 21,000 waiting tickets?</p>
<details>
<summary>Check your answer</summary><p>600 slots per second minus 400 new arrivals leaves 200 for old work. Divide 21,000 by 200 to get 105 seconds, assuming constant rates.</p>
</details><h3 id="2-redraw-the-receipt-boundary">2. Redraw the receipt boundary</h3><p><strong>Minutes 33\u201338.</strong> Now the outage includes a required storage replica. Mark the acknowledgment boundary. Explain whether the original backlog calculation still applies.</p>
<details>
<summary>Check your work</summary><p>Without the required durability confirmation, pause acknowledgments and tell clients to retry using stable keys. Fence the old writer before promotion. Validate replica state and reestablish the agreed redundancy. The 21,000 estimate assumes uninterrupted intake. Count client retries separately when admission stops.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Minutes 38\u201340.</strong> The sponsor proposes immediate asynchronous replication. Score one point for each item.</p>
<ul>
<li>Name the acknowledged-loss risk.</li>
<li>Defend tenant isolation on retries.</li>
<li>Explain the 200-per-second net drain.</li>
<li>Define an alert on oldest queued age.</li>
</ul>
`},{id:"handoff",title:"Handoff",html:`<p>The incident lead should publish intake and processing status separately. Test failover and reconcile accepted request IDs before reopening writes.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md" target="_blank" rel="noopener noreferrer">OWASP multi-tenant guidance</a> follows verified tenant context across components.</li>
<li><a href="https://github.com/postgres/postgres/blob/master/doc/src/sgml/high-availability.sgml" target="_blank" rel="noopener noreferrer">PostgreSQL high availability</a> describes failover and the data-loss window with asynchronous replication.</li>
</ul>
`}]},{id:"IVW-05",topic:"IVW",title:"Applied AI design",minutes:35,level:"Timed interview",goal:"Defend the access checks, speed target and launch scope of a repair assistant.",needs:["RET-04","EVA-01","AGT-02"],questions:[{prompt:"A request takes 1,660 ms. A second ranking step adds 420 ms. What can this observation establish?",choices:["All requests meet the target","This request now exceeds two seconds","95% of requests are too slow"],correct:1,explanation:"2,080 ms is over the deadline. Measuring a percentile requires a sample of requests."},{prompt:"Which test covers a permission change while an answer is being prepared?",choices:["Revoke access after retrieval and check that display is blocked","Search for a missing term","Repeat a permitted read"],correct:0,explanation:"This tests the time between finding a passage and showing it."},{prompt:"A manual recommends a part. What must authorize a future purchase?",choices:["The manual\u2019s latest version","A high search score","A server-side permission check and explicit confirmation of the order"],correct:2,explanation:"A manual supplies product information. A purchase also needs a separate decision about who can spend money."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ for the example</p>
<p><strong>Timed attempt.</strong> Keep the solution closed. Go from practice to the <a href="#/lesson/IVW-05/interview">interview</a> and take the <a href="#/lesson/IVW-05/quiz">quiz</a> after the timer stops.</p>
<p>A <strong>latency budget</strong> divides a response deadline among the steps that produce an answer. If a two-second request spends 1.5 seconds writing the answer, only half a second remains for access checks, search and verification. An improvement to search can make the whole product slower.</p>
`},{id:"scenario",title:"Scenario",html:`<p>\u201COur technicians search manuals while visiting a customer. Design an assistant that answers repair questions in two seconds. Next quarter we want it to order parts.\u201D</p>
<p>Draw the read path before discussing any write. Tell the interviewer what the two seconds measure. For this exercise the target is a complete cited response within two seconds on 95% of queries. Only manuals visible to the technician may be used.</p>
`},{id:"worked-example",title:"Worked example",html:`<a class="diagram" target="_blank" rel="noopener" href="diagrams/IVW-05-90.svg" title="Open full-size diagram"><img width="492" height="659" loading="lazy" alt="IVW-05 diagram. Open full size in a new tab." src="diagrams/IVW-05-90.svg" /></a><ol>
<li><strong>Minutes 0\u20137.</strong> Ask about equipment IDs, document updates, access revocations and unsafe advice. Agree that missing evidence leads to an escalation. Reserve high-risk procedures for qualified staff.</li>
<li><strong>Minutes 7\u201317.</strong> Draw ingestion and serving separately. Index text by equipment, version and page. Filter by access before retrieval and recheck permissions before display. An old index or cached response must never restore revoked access.</li>
<li><strong>Minutes 17\u201325.</strong> Compare exact part-number search with hybrid search on labeled queries. Measure recall, answer support, refusals and unauthorized disclosures. The toy example tests one permission change and a single latency trace. One response takes 1,660 ms. It uses 1,500 input tokens at $0.002 per thousand and 200 output tokens at $0.006 per thousand. Estimate the token cost of 10,000 similar responses. These prices are illustrative.</li>
</ol>
<details>
<summary>Compare with the reference solution and expected output</summary><p>From the repository root, run <code>python3 tools/example.py IVW-05</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">respond</span>(<span class="hljs-params">page, eligible, current</span>):
    <span class="hljs-keyword">return</span> page <span class="hljs-keyword">if</span> page <span class="hljs-keyword">in</span> eligible <span class="hljs-keyword">and</span> page <span class="hljs-keyword">in</span> current <span class="hljs-keyword">else</span> <span class="hljs-string">"ask supervisor"</span>

visible = {<span class="hljs-string">"A-v3-p7"</span>}
<span class="hljs-keyword">assert</span> respond(<span class="hljs-string">"A-v3-p7"</span>, visible, visible) == <span class="hljs-string">"A-v3-p7"</span>
<span class="hljs-keyword">assert</span> respond(<span class="hljs-string">"B-v1-p1"</span>, visible, visible) == <span class="hljs-string">"ask supervisor"</span>
<span class="hljs-built_in">print</span>(respond(<span class="hljs-string">"A-v3-p7"</span>, visible, <span class="hljs-built_in">set</span>()))
elapsed = <span class="hljs-built_in">sum</span>([<span class="hljs-number">100</span>, <span class="hljs-number">320</span>, <span class="hljs-number">1080</span>, <span class="hljs-number">160</span>])  <span class="hljs-comment"># auth, search, generation, verification</span>
cost = (<span class="hljs-number">1500</span> * <span class="hljs-number">0.002</span> + <span class="hljs-number">200</span> * <span class="hljs-number">0.006</span>) / <span class="hljs-number">1000</span>
<span class="hljs-built_in">print</span>(elapsed, <span class="hljs-string">"ms"</span>, <span class="hljs-built_in">round</span>(cost * <span class="hljs-number">10_000</span>, <span class="hljs-number">2</span>), <span class="hljs-string">"dollars per 10k"</span>)</code></pre><pre><code class="language-text">ask supervisor
1660 ms 42.0 dollars per 10k</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-mark-a-mid-request-permission-change">1. Mark a mid-request permission change</h3><p>A technician could read page 7 when the search ran. A supervisor revoked access before display. Draw a line at the last place you can prevent disclosure. What should the technician see?</p>
<details>
<summary>Check your answer</summary><p>Recheck the current permission immediately before returning any text or citation. Withhold the page and suggest asking a supervisor. A cache hit needs the same check.</p>
</details><h3 id="2-defend-two-changes-to-the-design">2. Defend two changes to the design</h3><p><strong>Minutes 25\u201332.</strong> A reranker adds 420 ms. A supervisor also asks for automatic ordering. On your diagram mark the point at which each proposal changes risk. Recommend what to launch and what to measure next.</p>
<details>
<summary>Check your work</summary><p>The trace now takes 2,080 ms. A single observation cannot establish p95. Compare tail latency and answer quality across representative traffic before adding the reranker. The $42 includes only modeled token usage. Track search, rechecks and retries too. Leave the ordering tool unavailable. A later release needs server-side purchase permissions, exact item and price confirmation, duplicate protection and an audit trail. A manual can describe a part but cannot authorize a purchase.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Minutes 32\u201335.</strong> Defend the design in one minute, then score one point each for measurable latency, revocation at display, a retrieval baseline, cost boundaries and a separate write path. Rehearse the lowest-scoring decision.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Ask the service manager for approved test manuals and a restricted-user fixture before a read-only pilot.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/login_and_acl.md" target="_blank" rel="noopener noreferrer">Azure document access</a> illustrates document-level controls.</li>
<li><a href="https://github.com/openai/openai-agents-python/blob/main/docs/guardrails.md" target="_blank" rel="noopener noreferrer">OpenAI Agents SDK guardrails</a> explains why parallel input checks alone cannot prevent an early action.</li>
</ul>
`}]},{id:"IVW-06",topic:"IVW",title:"Take-home and live defense",minutes:120,level:"Timed interview",goal:"Deliver a small importer that a reviewer can rerun and explain what survives a restart.",needs:["INT-03","ENG-08"],questions:[{prompt:"A known account and event arrive with a different positive quantity. What should this importer do?",choices:["Preserve the first value and report a conflict","Silently replace the value","Treat it as an identical retry"],correct:0,explanation:"The partner promised immutable events. A disagreement needs investigation."},{prompt:"What best demonstrates repeat delivery handling?",choices:["Two imports with a brand new store each time","Two imports with the same store and a check of the retained rows","Running once without an error"],correct:1,explanation:"State must survive between attempts for the second attempt to detect a duplicate."},{prompt:"Which extra test exposes the in-memory implementation\u2019s lifetime limit?",choices:["Add whitespace to an ID","Restart the process before replay","Repeat a row within the first run"],correct:1,explanation:"The dictionary disappears on exit. A nightly job needs durable state."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ for the example</p>
<p><strong>Timed attempt.</strong> Keep the solution closed. Go from practice to the <a href="#/lesson/IVW-06/interview">interview</a> and take the <a href="#/lesson/IVW-06/quiz">quiz</a> after the timer stops.</p>
<p>A useful take-home states a promise that another person can test. Suppose East submits replacement 7 twice. Both times the order says two units. The second delivery should leave the total at two. If a third delivery claims three units, show the disagreement and preserve the original.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A repair partner exports equipment replacements each night. Build a small importer that reports which rows are safe to accept. A duplicate replacement can cost hundreds of dollars. The interviewer will rerun the same feed and ask what happens.</p>
<p>Treat this as a two-hour take-home. Work locally with invented rows. Follow the actual hiring team\u2019s rules on assistants and outside resources.</p>
`},{id:"worked-example",title:"Worked example",html:`<a class="diagram" target="_blank" rel="noopener" href="diagrams/IVW-06-91.svg" title="Open full-size diagram"><img width="561" height="709" loading="lazy" alt="IVW-06 diagram. Open full size in a new tab." src="diagrams/IVW-06-91.svg" /></a><ol>
<li><strong>0\u201315 minutes.</strong> State your assumptions. An event is immutable inside an account. Quantity is a positive integer. Conflicting quantities require investigation. Keep the original.</li>
<li><strong>15\u201365 minutes.</strong> Use these four (account, event, units) rows in order. <code>("east", "7", 2)</code>, <code>("east", "7", 2)</code>, <code>("east", "7", 3)</code> and <code>("west", "", 4)</code>. Implement validation and replay using an in-memory mapping. Keep a status for every row.</li>
<li><strong>65\u201390 minutes.</strong> Rerun against the same store. Add a case for another account and a malformed quantity. Show the two runs and the retained record.</li>
</ol>
<details>
<summary>Compare with the reference solution and expected output</summary><p>From the repository root, run <code>python3 tools/example.py IVW-06</code>.</p>

<pre><code class="language-python">rows = [(<span class="hljs-string">"east"</span>, <span class="hljs-string">"7"</span>, <span class="hljs-number">2</span>), (<span class="hljs-string">"east"</span>, <span class="hljs-string">"7"</span>, <span class="hljs-number">2</span>),
        (<span class="hljs-string">"east"</span>, <span class="hljs-string">"7"</span>, <span class="hljs-number">3</span>), (<span class="hljs-string">"west"</span>, <span class="hljs-string">""</span>, <span class="hljs-number">4</span>)]
stored = {}

<span class="hljs-keyword">def</span> <span class="hljs-title function_">accept</span>(<span class="hljs-params">account, event, units</span>):
    <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> account.<span class="hljs-title function_ invoke__">strip</span>() <span class="hljs-keyword">or</span> <span class="hljs-keyword">not</span> event.<span class="hljs-title function_ invoke__">strip</span>() <span class="hljs-keyword">or</span> <span class="hljs-built_in">type</span>(units) <span class="hljs-keyword">is</span> <span class="hljs-keyword">not</span> <span class="hljs-built_in">int</span> <span class="hljs-keyword">or</span> units &lt;= <span class="hljs-number">0</span>:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"invalid"</span>
    key = (account.<span class="hljs-title function_ invoke__">strip</span>(), event.<span class="hljs-title function_ invoke__">strip</span>())
    <span class="hljs-keyword">if</span> key <span class="hljs-keyword">in</span> stored:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"repeat"</span> <span class="hljs-keyword">if</span> stored[key] == units <span class="hljs-keyword">else</span> <span class="hljs-string">"conflict"</span>
    stored[key] = units
    <span class="hljs-keyword">return</span> <span class="hljs-string">"new"</span>

first = [accept(*row) <span class="hljs-keyword">for</span> row <span class="hljs-keyword">in</span> rows]
second = [accept(*row) <span class="hljs-keyword">for</span> row <span class="hljs-keyword">in</span> rows]
<span class="hljs-keyword">assert</span> stored == {(<span class="hljs-string">"east"</span>, <span class="hljs-string">"7"</span>): <span class="hljs-number">2</span>}
<span class="hljs-keyword">assert</span> second == [<span class="hljs-string">"repeat"</span>, <span class="hljs-string">"repeat"</span>, <span class="hljs-string">"conflict"</span>, <span class="hljs-string">"invalid"</span>]
<span class="hljs-keyword">assert</span> accept(<span class="hljs-string">"west"</span>, <span class="hljs-string">"7"</span>, <span class="hljs-literal">False</span>) == <span class="hljs-string">"invalid"</span>
<span class="hljs-keyword">assert</span> accept(<span class="hljs-string">"west"</span>, <span class="hljs-string">"7"</span>, <span class="hljs-number">1</span>) == <span class="hljs-string">"new"</span>
<span class="hljs-built_in">print</span>(first)
<span class="hljs-built_in">print</span>(second)</code></pre><pre><code class="language-text">['new', 'repeat', 'conflict', 'invalid']
['repeat', 'repeat', 'conflict', 'invalid']</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-write-the-missing-test">1. Write the missing test</h3><p>Start with an empty store. Process East event 7 for two units. Then submit West event 7 for four units and West event 8 for zero units. Predict the two new statuses and list the stored keys.</p>
<details>
<summary>Check your answer</summary><p>West 7 is new because the account differs. West 8 is invalid because the quantity must be positive. The store holds (East, 7) and (West, 7).</p>
</details><h3 id="2-give-the-reviewer-a-reproducible-submission">2. Give the reviewer a reproducible submission</h3><p><strong>90\u2013110 minutes.</strong> Package your script, exact run command, expected results and a short note to the partner. Identify a limitation you deliberately left out. Explain how you checked any AI-generated suggestion. Do not claim work you did not do.</p>
<details>
<summary>Check your work</summary><p>Try a fresh directory containing only your script. The first four rows produce one new record, one repeat and two problems. The second pass creates nothing. The store does not survive process exit. For a nightly job, use a durable account-event constraint and commit its receipt with the write. If you saved this example as <code>feed.py</code>, include <code>python3 feed.py</code> and its two output lines. The function assumes text identifiers. Extend validation before accepting arbitrary input.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>110\u2013120 minutes.</strong> Defend the design. \u201CWhy not overwrite the quantity?\u201D Award one point each for an immutable key, non-destructive conflict handling, a repeat run, transparent tool use and a prioritized next step.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CWe held a quantity conflict and a missing ID. Please confirm the correction process and send a stable ID for the missing row. We\u2019ll rerun a corrected fixture before enabling imports.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/tangiblemarkets/fde-assignment/blob/ebdbb6c7fbf880a0cc7ae8a2f355c670f764b570/fde-assignment-candidate.md" target="_blank" rel="noopener noreferrer">Tangible Markets assessment</a> pairs validation with client communication and a tool-use note. The example here is a separate practice task.</li>
<li><a href="https://github.com/google/eng-practices/blob/master/review/reviewer/looking-for.md" target="_blank" rel="noopener noreferrer">Google code review guide</a> reviews intended behavior, complexity and test evidence.</li>
</ul>
`}]},{id:"IVW-07",topic:"IVW",title:"Behavioral stories and project deep dive",minutes:35,level:"Timed interview",goal:"Tell a two-minute story that makes your personal decision, evidence and correction clear.",needs:["DSC-01"],questions:[{prompt:"What best establishes personal responsibility in a team project?",choices:["The company\u2019s revenue","The decision you made and how others contributed","A list of team tools"],correct:1,explanation:"A specific action lets the interviewer ask about your reasoning while preserving credit for others."},{prompt:"You have a test result and no live measurement. Which claim can you support?",choices:["The tested cases passed and live impact is unknown","The feature saved a week of work","All stores saw fewer errors"],correct:0,explanation:"A test can establish its observed result. Additional evidence is needed for customer impact."},{prompt:"Your answer runs 15 seconds over. What should you trim first?",choices:["Background unrelated to your decision","The first evidence that changed your mind","Your explanation of what you corrected"],correct:0,explanation:"Preserve the choice, its consequences and what you learned."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ for the example</p>
<p><strong>Timed attempt.</strong> Keep the solution closed. Go from practice to the <a href="#/lesson/IVW-07/interview">interview</a> and take the <a href="#/lesson/IVW-07/quiz">quiz</a> after the timer stops.</p>
<p>\u201CWe improved the rollout\u201D leaves the interviewer guessing what you did. Try a sentence with a decision and a way to check it. \u201CI asked the night shift to try the new handoff. They found a missing escalation number, so I added it and watched the next shift complete the call.\u201D This is a fictional model for the level of detail to aim for.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A manager asks, \u201CTell me about a time you changed a customer\u2019s mind and then discovered you were partly wrong.\u201D Pick a real experience you can discuss. Volunteer work, coursework and internal tools are useful if you describe your actual responsibility.</p>
<p><strong>Ownership</strong> means you can explain what you decided, what others did and how you checked the result. Do not invent numbers to make the story sound stronger.</p>
`},{id:"worked-example",title:"Worked example",html:`<a class="diagram" target="_blank" rel="noopener" href="diagrams/IVW-07-92.svg" title="Open full-size diagram"><img width="223" height="421" loading="lazy" alt="IVW-07 diagram. Open full size in a new tab." src="diagrams/IVW-07-92.svg" /></a><ol>
<li><strong>Ten minutes.</strong> Make four private story cards. For conflict record both viewpoints. For ownership record what you personally drove. For failure name the first warning. For learning name the correction and where you applied it.</li>
<li><strong>Five minutes.</strong> Identify evidence for each. Use a permitted metric, a test result or a concrete observation. If attribution is uncertain, state that limitation. Omit private names, tickets and financial details.</li>
<li><strong>Five minutes.</strong> Allocate a two-minute answer. Use this timing check with section durations from a recording. It checks pacing only.</li>
</ol>
<details>
<summary>Compare with the reference solution and expected output</summary><p>From the repository root, run <code>python3 tools/example.py IVW-07</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">review</span>(<span class="hljs-params">seconds</span>):
    required = {<span class="hljs-string">"context"</span>, <span class="hljs-string">"choice"</span>, <span class="hljs-string">"evidence"</span>, <span class="hljs-string">"learning"</span>}
    <span class="hljs-keyword">if</span> <span class="hljs-built_in">set</span>(seconds) != required <span class="hljs-keyword">or</span> <span class="hljs-built_in">min</span>(seconds.<span class="hljs-title function_ invoke__">values</span>()) &lt;= <span class="hljs-number">0</span>:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"incomplete"</span>
    <span class="hljs-keyword">return</span> <span class="hljs-string">f"<span class="hljs-subst">{<span class="hljs-number">120</span> - <span class="hljs-built_in">sum</span>(seconds.values())}</span> seconds left"</span>

trial = <span class="hljs-built_in">dict</span>(context=<span class="hljs-number">25</span>, choice=<span class="hljs-number">45</span>, evidence=<span class="hljs-number">30</span>, learning=<span class="hljs-number">15</span>)
<span class="hljs-keyword">assert</span> review({}) == <span class="hljs-string">"incomplete"</span>
<span class="hljs-keyword">assert</span> review(<span class="hljs-built_in">dict</span>(trial, learning=<span class="hljs-number">0</span>)) == <span class="hljs-string">"incomplete"</span>
<span class="hljs-keyword">assert</span> review(<span class="hljs-built_in">dict</span>(trial, context=<span class="hljs-number">30</span>)) == <span class="hljs-string">"0 seconds left"</span>
<span class="hljs-built_in">print</span>(review(trial), review(<span class="hljs-built_in">dict</span>(trial, context=<span class="hljs-number">45</span>)))</code></pre><pre><code class="language-text">5 seconds left -15 seconds left</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-separate-the-result-from-the-claim">1. Separate the result from the claim</h3><p>A teammate built a filter. You wrote a replay test. All ten sample tickets passed, but nobody has run it live. Replace \u201CI fixed production alerts\u201D with two accurate sentences.</p>
<details>
<summary>Check your answer</summary><p>\u201CMy teammate built the filter and I designed a replay for ten sample tickets. All ten passed, and we still need a live check before we can claim fewer missed alerts.\u201D</p>
</details><h3 id="2-rehearse-an-interruption">2. Rehearse an interruption</h3><p><strong>Ten minutes.</strong> Record a first attempt. Ask a partner to interrupt after your decision with \u201CHow did you know?\u201D Prepare a 30-second technical answer and a plain-language answer. If the timer is negative, cut background first.</p>
<details>
<summary>Check your work</summary><p>An illustrative answer for a fictional rehearsal is \u201CSupport wanted to turn off duplicate alerts. I compared event IDs and proposed grouping retries. Our first check still hid separate tickets from two accounts. I added the account to the key and asked operations to verify both appeared. That passed the fixture. We hadn\u2019t measured live volume yet.\u201D</p>
<p>Notice where the speaker acknowledges a mistake and distinguishes fixture evidence from impact. Replace the entire story with your own experience. Without a metric, explain exactly what someone observed and what remains unknown.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Five minutes.</strong> Score one point each for identifying your decision, crediting another person, showing evidence, exposing a limitation and describing a later change. Retry if your answer depends on an unexplained \u201Cwe.\u201D</p>
`},{id:"handoff",title:"Handoff",html:`<p>Write a two-line follow-up for your interviewer explaining the decision you would revisit and the evidence you would seek. Keep your personal cards private.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/priyankavergadia/fde-cookbook/blob/main/04-interview-prep/README.md" target="_blank" rel="noopener noreferrer">Vergadia\u2019s interview notes</a> suggest rehearsing ownership, disagreement and failed decisions.</li>
<li><a href="https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/five-skills.md" target="_blank" rel="noopener noreferrer">Vergadia\u2019s customer skills</a> adapts explanations to the listener and emphasizes follow-through.</li>
</ul>
`}]},{id:"IVW-08",topic:"IVW",title:"Customer presentation and pushback",minutes:25,level:"Timed interview",goal:"Deliver a recommendation that acknowledges a real benefit and a reason to delay expansion.",needs:["FLD-06"],questions:[{prompt:"Times fall from eight to five minutes at pilot stores and eight to seven elsewhere. What is the estimated extra gain per adjustment?",choices:["One minute","Two minutes","Three minutes"],correct:1,explanation:"Subtract the one-minute comparison improvement from the three-minute pilot improvement."},{prompt:"The agreement blocks expansion after any urgent miss. The pilot missed one. What should you recommend?",choices:["Expand to half the stores","Expand after presenting the savings","Pause expansion and retest the failure"],correct:2,explanation:"The gain is useful evidence, but the agreed safety condition failed."},{prompt:"How should you describe 1,200 hours across 120 stores?",choices:["A projection that depends on traffic and adoption","A lower bound on savings","A measured result across all stores"],correct:0,explanation:"Only two stores participated. State how the estimate is calculated and what could change it."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ for the example</p>
<p><strong>Timed attempt.</strong> Keep the solution closed. Go from practice to the <a href="#/lesson/IVW-08/interview">interview</a> and take the <a href="#/lesson/IVW-08/quiz">quiz</a> after the timer stops.</p>
<p>A <strong>comparison store</strong> helps you ask how much improvement might have happened anyway. If a pilot saves four minutes and a similar store saves three without the pilot, the extra gain is about one minute. This estimate depends on the stores having comparable trends.</p>
`},{id:"scenario",title:"Scenario",html:`<p>The sponsor liked your inventory pilot and wants it enabled at 120 stores tomorrow. Your demo has five minutes. A fast screen recording is useful only if the audience can tell whether the next deployment is safe.</p>
<p>Use this fictional evidence. Staff time fell from eight to five minutes per adjustment at two test stores. A comparison store improved from eight to seven. One urgent stock discrepancy went unseen. The pilot agreement blocks expansion on any urgent miss.</p>
`},{id:"worked-example",title:"Worked example",html:`<a class="diagram" target="_blank" rel="noopener" href="diagrams/IVW-08-93.svg" title="Open full-size diagram"><img width="262" height="421" loading="lazy" alt="IVW-08 diagram. Open full size in a new tab." src="diagrams/IVW-08-93.svg" /></a><ol>
<li><strong>Prepare for five minutes.</strong> Choose a visible before-and-after example. On paper draw a queue with an urgent item hidden by a filter. Switch the filter off and show the missing row. Keep a screenshot or a paper backup.</li>
<li><strong>Check the numbers.</strong> The comparison change is one minute. Subtract it to estimate the extra gain. Assume 300 cases per month at each pilot store. The counts below describe two stores only.</li>
<li><strong>Rehearse for five minutes.</strong> Use 30 seconds for the recommendation, 90 for the ordinary case, 60 for the mistake, 60 for the numbers and 60 for the next decision.</li>
</ol>
<details>
<summary>Compare with the reference solution and expected output</summary><p>From the repository root, run <code>python3 tools/example.py IVW-08</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">def</span> <span class="hljs-title function_">recommend</span>(<span class="hljs-params">gain, urgent_misses</span>):
    <span class="hljs-keyword">return</span> <span class="hljs-string">"one more store"</span> <span class="hljs-keyword">if</span> urgent_misses == <span class="hljs-number">0</span> <span class="hljs-keyword">and</span> gain &gt; <span class="hljs-number">0</span> <span class="hljs-keyword">else</span> <span class="hljs-string">"hold"</span>

gain = (<span class="hljs-number">8</span> - <span class="hljs-number">5</span>) - (<span class="hljs-number">8</span> - <span class="hljs-number">7</span>)
hours = <span class="hljs-number">2</span> * <span class="hljs-number">300</span> * gain / <span class="hljs-number">60</span>
<span class="hljs-keyword">assert</span> recommend(gain, <span class="hljs-number">0</span>) == <span class="hljs-string">"one more store"</span>
<span class="hljs-keyword">assert</span> recommend(<span class="hljs-number">0</span>, <span class="hljs-number">0</span>) == recommend(<span class="hljs-number">2</span>, <span class="hljs-number">1</span>) == <span class="hljs-string">"hold"</span>
<span class="hljs-keyword">assert</span> <span class="hljs-built_in">sum</span>([<span class="hljs-number">30</span>, <span class="hljs-number">90</span>, <span class="hljs-number">60</span>, <span class="hljs-number">60</span>, <span class="hljs-number">60</span>]) == <span class="hljs-number">300</span>
<span class="hljs-built_in">print</span>(hours, <span class="hljs-string">"hours per month across pilot stores"</span>, recommend(gain, <span class="hljs-number">1</span>))</code></pre><pre><code class="language-text">20.0 hours per month across pilot stores hold</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-check-the-sponsors-arithmetic">1. Check the sponsor\u2019s arithmetic</h3><p>Use the pilot\u2019s extra gain per adjustment and 300 adjustments a month. Calculate hours saved at one store, then at two. Name one assumption needed for a 120-store projection.</p>
<details>
<summary>Check your answer</summary><p>The extra gain is two minutes. One store saves roughly 600 minutes or 10 hours, two save 20 hours. Extending this to all stores assumes comparable volume and similar use.</p>
</details><h3 id="2-answer-a-request-to-expand-tomorrow">2. Answer a request to expand tomorrow</h3><p><strong>Ten minutes.</strong> A partner plays a sponsor who says \u201CWhy waste 1,200 hours every month?\u201D Give a 30-second response. Then demonstrate how a limited next step would differ from general availability. Repeat once without slides.</p>
<details>
<summary>Check your work</summary><p>The 1,200-hour estimate multiplies ten hours by 120 stores. It assumes identical traffic, workflows and adoption across every store. Acknowledge the potential, then show the missed discrepancy and the agreed stop rule. Offer a replay using new high-priority cases, followed by one additional supervised store only if the evidence clears the rule. If the demonstration fails, disclose it, show the backup and give a time for verification.</p>
</details>`},{id:"interview",title:"Interview",html:`<p><strong>Five minutes.</strong> Score one point each for stating a decision first, showing an actual failure, doing the comparison math, responding respectfully and winning agreement on a next checkpoint.</p>
`},{id:"handoff",title:"Handoff",html:`<p>\u201CInventory operations will replay urgent cases Thursday. On Friday the sponsor and operations lead will decide whether to authorize one monitored site with immediate fallback.\u201D</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/readout.md" target="_blank" rel="noopener noreferrer">Vergadia\u2019s readout</a> connects an observed change to its business meaning and a decision.</li>
<li><a href="https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/one-page-scope.md" target="_blank" rel="noopener noreferrer">Pilot scope template</a> prompts agreement on the baseline, target, timeframe and owner.</li>
</ul>
`}]},{id:"CAP-01",topic:"CAP",title:"Support ticket integration",minutes:120,level:"Project",goal:"Build and demonstrate a ticket importer that survives a lost reply and reports every rejected row.",needs:["INT-03","EVA-01","DAT-06"],questions:[{prompt:"An importer commits a ticket and the reply is lost. Which retry is safe under this contract?",choices:["Resend the same account, event ID and content","Clear the ticket table before retrying","Generate a new event ID"],correct:0,explanation:"The original key lets the importer recognize the completed write after a restart."},{prompt:"The same event key arrives with a different subject. What should the importer do?",choices:["Create a second incident using the same key","Replace the original silently","Flag a conflict and keep the original"],correct:2,explanation:"The event is immutable. A disagreement is evidence for the owner to resolve."},{prompt:"A replay preserves every ticket but the router misses an urgent case. Which conclusion follows?",choices:["The replay passed and the routing decision still needs review","Automated paging is ready","The import must be missing a row"],correct:0,explanation:"Storing incidents and detecting urgency are separate responsibilities with distinct tests."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ for the example</p>
<p>Separate <strong>delivery attempts</strong> from <strong>business events</strong>. If a store sends one incident three times, the delivery log should explain three attempts while the help desk still sees one incident. The pair (account, event ID) tells you which attempts belong together. Keep the customer's first report intact if a later attempt disagrees.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A retailer wants to automate urgent support routing. Its help desks reuse numbers across accounts and retry deliveries. The sponsor asks for proof that important reports survive every retry. Your deliverable is a reproducible ingestion demo, an exception report and a recommendation about paging.</p>
<p>Use only the synthetic messages below. The caller has already authenticated the sender and resolved the account. Event IDs are permanent within that account. A new subject under an existing ID is a contract conflict. Do not turn it into another ticket.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/CAP-01-94.svg" title="Open full-size diagram"><img width="543" height="534" loading="lazy" alt="CAP-01 diagram. Open full size in a new tab." src="diagrams/CAP-01-94.svg" /></a>`},{id:"worked-example",title:"Worked example",html:`<ol>
<li><strong>15 minutes.</strong> Draw the boundary above. Use the <a href="#/plans/mock-interview">mock interview</a> events. Add a missing ID and a conflicting subject. Write down the expected number of rows before running code.</li>
<li><strong>35 minutes.</strong> Implement an importer using SQLite. Commit before responding, fail the first response and close the connection. Reopen the file to replay the same event. Keep a result for every attempt. Try the task before reading this implementation.</li>
<li><strong>25 minutes.</strong> Reconcile attempts against stored tickets and review reasons. Check both accounts even when the subject is identical. An empty report is a failure if any event was discarded.</li>
<li><strong>20 minutes.</strong> Run <code>python3 lessons/EVA-01/lab.py</code> on its separate labeled sample. Score urgent recall and false alarms. Keep the integration result and routing decision separate.</li>
</ol>
<p>The reference importer below models one sender and serialized writes. The unique key also protects against duplicate insertion. The report is an in-memory rehearsal. A production service needs a durable exception queue and a retention policy.</p>
<details>
<summary>Compare with the reference solution and expected output</summary><p>From the repository root, run <code>python3 tools/example.py CAP-01</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">import</span> sqlite3
<span class="hljs-keyword">from</span> contextlib <span class="hljs-keyword">import</span> closing
<span class="hljs-keyword">from</span> pathlib <span class="hljs-keyword">import</span> Path
<span class="hljs-keyword">from</span> tempfile <span class="hljs-keyword">import</span> TemporaryDirectory

<span class="hljs-keyword">def</span> <span class="hljs-title function_">accept</span>(<span class="hljs-params">path, account, event, subject, lose_reply=<span class="hljs-literal">False</span></span>):
    <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> <span class="hljs-built_in">all</span>(<span class="hljs-built_in">isinstance</span>(s, <span class="hljs-built_in">str</span>) <span class="hljs-keyword">and</span> s.<span class="hljs-title function_ invoke__">strip</span>() <span class="hljs-keyword">for</span> s <span class="hljs-keyword">in</span> (account, event, subject)):
        <span class="hljs-keyword">return</span> <span class="hljs-string">"invalid"</span>, <span class="hljs-literal">None</span>
    <span class="hljs-keyword">with</span> closing(sqlite3.<span class="hljs-title function_ invoke__">connect</span>(path)) <span class="hljs-keyword">as</span> db:
        <span class="hljs-keyword">with</span> db:
            db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"""CREATE TABLE IF NOT EXISTS tickets(
                id INTEGER PRIMARY KEY, account TEXT, event TEXT,
                subject TEXT, UNIQUE(account,event))"""</span>)
            write = db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"""INSERT INTO tickets(account,event,subject)
                VALUES (?,?,?) ON CONFLICT(account,event) DO NOTHING"""</span>,
                (account, event, subject))
            number, original = db.<span class="hljs-title function_ invoke__">execute</span>(
                <span class="hljs-string">"SELECT id,subject FROM tickets WHERE account=? AND event=?"</span>,
                (account, event)).<span class="hljs-title function_ invoke__">fetchone</span>()
        <span class="hljs-keyword">if</span> lose_reply:
            <span class="hljs-keyword">raise</span> TimeoutError(<span class="hljs-string">"receipt lost"</span>)
        <span class="hljs-keyword">if</span> original != subject:
            <span class="hljs-keyword">return</span> <span class="hljs-string">"conflict"</span>, number
        <span class="hljs-keyword">return</span> (<span class="hljs-string">"created"</span> <span class="hljs-keyword">if</span> write.<span class="hljs-property">rowcount</span> <span class="hljs-keyword">else</span> <span class="hljs-string">"repeat"</span>), number

<span class="hljs-keyword">with</span> TemporaryDirectory() <span class="hljs-keyword">as</span> folder:
    path = Path(folder) / <span class="hljs-string">"pilot.db"</span>
    first = (<span class="hljs-string">"alder"</span>, <span class="hljs-string">"7"</span>, <span class="hljs-string">"Card reader down"</span>)
    <span class="hljs-keyword">try</span>:
        accept(path, *first, lose_reply=<span class="hljs-literal">True</span>)
    <span class="hljs-keyword">except</span> TimeoutError:
        <span class="hljs-built_in">print</span>(<span class="hljs-string">"Unknown outcome. Retry same key."</span>)
    <span class="hljs-keyword">else</span>:
        <span class="hljs-keyword">raise</span> AssertionError(<span class="hljs-string">"expected lost receipt"</span>)

    events = [first, (<span class="hljs-string">"birch"</span>, <span class="hljs-string">"7"</span>, first[<span class="hljs-number">2</span>]), first,
              (<span class="hljs-string">"birch"</span>, <span class="hljs-string">""</span>, <span class="hljs-string">"No signal"</span>), (<span class="hljs-string">"alder"</span>, <span class="hljs-string">"7"</span>, <span class="hljs-string">"Receipt jam"</span>)]
    report = [accept(path, *e) <span class="hljs-keyword">for</span> e <span class="hljs-keyword">in</span> events]
    <span class="hljs-keyword">assert</span> report == [(<span class="hljs-string">"repeat"</span>, <span class="hljs-number">1</span>), (<span class="hljs-string">"created"</span>, <span class="hljs-number">2</span>), (<span class="hljs-string">"repeat"</span>, <span class="hljs-number">1</span>),
                      (<span class="hljs-string">"invalid"</span>, <span class="hljs-literal">None</span>), (<span class="hljs-string">"conflict"</span>, <span class="hljs-number">1</span>)]
    <span class="hljs-keyword">with</span> closing(sqlite3.<span class="hljs-title function_ invoke__">connect</span>(path)) <span class="hljs-keyword">as</span> db:
        stored = db.<span class="hljs-title function_ invoke__">execute</span>(<span class="hljs-string">"SELECT account,event,subject FROM tickets ORDER BY id"</span>).<span class="hljs-title function_ invoke__">fetchall</span>()
    <span class="hljs-keyword">assert</span> stored == [first, events[<span class="hljs-number">1</span>]]
    <span class="hljs-built_in">print</span>([state <span class="hljs-keyword">for</span> state, number <span class="hljs-keyword">in</span> report])
    <span class="hljs-built_in">print</span>(<span class="hljs-string">"Stored"</span>, <span class="hljs-built_in">len</span>(stored), <span class="hljs-string">"Review"</span>, [i <span class="hljs-keyword">for</span> i, row <span class="hljs-keyword">in</span> <span class="hljs-built_in">enumerate</span>(report, <span class="hljs-number">1</span>)
                                             <span class="hljs-keyword">if</span> row[<span class="hljs-number">0</span>] <span class="hljs-keyword">in</span> {<span class="hljs-string">"invalid"</span>, <span class="hljs-string">"conflict"</span>}])</code></pre><pre><code class="language-text">Unknown outcome. Retry same key.
['repeat', 'created', 'repeat', 'invalid', 'conflict']
Stored 2 Review [4, 5]</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-plan-the-assertions">1. Plan the assertions</h3><p>On paper, send (A, 9, outage) twice, then (B, 9, outage), then (A, 9, refund). Predict the four statuses and the final contents before writing any SQL.</p>
<details>
<summary>Check your answer</summary><p>Expect a new record, a repeat, another new record and a conflict. The stored keys are (A, 9) and (B, 9). Both retain the subject \u201Coutage\u201D. Check the keys and values in addition to the count.</p>
</details><h3 id="2-package-the-replay-and-a-launch-decision">2. Package the replay and a launch decision</h3><p><strong>Final 25 minutes</strong></p>
<ol>
<li>Replay the five-event list again before the temporary folder closes. Prove that the two IDs and the original subject survive.</li>
<li>Package the script and a test transcript. Include a rejection report with row numbers and reason codes, without repeating ticket text.</li>
<li>Write a four-sentence launch recommendation covering the replay, exceptions, routing results and next decision.</li>
</ol>
<p>Your reviewer should be able to run a saved copy with <code>python3 importer.py</code> and the separate evaluation with the command above. Include both commands and prerequisites in your project README.</p>
<details>
<summary>Check your work</summary><p>A second full pass yields three repeats, one invalid and one conflict. No new ticket appears. A total of two alone is insufficient proof. A missing account could have been replaced by an extra row elsewhere. Compare key sets and verify the saved subject.</p>
<p>A sample memo might read \u201CThe retry rehearsal stored one ticket per account despite a lost receipt. Support should correct the missing identifier and investigate the conflicting subject. In a separate evaluation the candidate caught three of four urgent tickets, compared with four of four for the baseline. Keep live routing unchanged and ask the on-call lead to review the missed case.\u201D</p>
<p>If your first retry creates a new row, verify that the transaction committed before the timeout and that both calls use the same file.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Use five minutes to defend the project. Award two points each for a repeatable run, account isolation, failure recovery, outcome-based evaluation and an actionable customer memo. Require eight of ten and no silent data loss. Explain how you would add a durable outbox before introducing external side effects.</p>
`},{id:"handoff",title:"Handoff",html:`<p>The integration owner tracks rejected events. The support lead owns the independent paging decision. Put both names and the next review date on the first page.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/github/docs/blob/main/content/webhooks/using-webhooks/best-practices-for-using-webhooks.md" target="_blank" rel="noopener noreferrer">GitHub webhook delivery guidance</a> illustrates an identifier preserved on redelivery.</li>
<li><a href="https://github.com/sqlite/sqlite/blob/master/test/upsert1.test" target="_blank" rel="noopener noreferrer">SQLite conflict tests</a> demonstrate targeted uniqueness handling.</li>
<li><a href="https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/model_evaluation.rst" target="_blank" rel="noopener noreferrer">Scikit-learn evaluation reference</a> defines precision and recall for the separate routing check.</li>
</ul>
`}]},{id:"CAP-02",topic:"CAP",title:"Permission-aware knowledge assistant",minutes:120,level:"Project",goal:"Compare two ways of finding policy answers and prove that a saved result cannot bypass current permissions.",needs:["EVA-03","RET-05","AGT-04"],questions:[{prompt:"Two current policies for one account give incompatible limits. What should a read-only assistant return?",choices:["The more generous limit","The first indexed passage","A clarification request until the conflict is resolved"],correct:2,explanation:"There is no unique verified answer. A policy owner can resolve the conflict."},{prompt:"A manager is now a clerk. What must happen before showing a saved exception answer?",choices:["Show it if the answer text is short","Recheck permissions and the current source","Show it if the page is still open"],correct:1,explanation:"The saved result reflects a past authorization decision. The current role may have lost access."},{prompt:"Why lock the expected source IDs before testing a new synonym?",choices:["To compare both methods against the same evidence","To guarantee more answers","To reduce the number of accounts"],correct:0,explanation:"Keeping the questions and expected results fixed isolates the change to retrieval."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ for the example</p>
<p>A <strong>grounded answer</strong> is one you can trace to a permitted source. A clerk at retailer A asks about returns. The answer \u201C30 days\u201D appears in a real document, but that document belongs to B. The assistant has to check whose policy it is, whether the reader can see it and whether it is still current.</p>
`},{id:"scenario",title:"Scenario",html:`<p>Two retailers share a policy search service. A returns clerk may read public team policies. A manager can also read an exception limit. Both accounts use the same terms but have different limits. A manager loses access while a page is open.</p>
<p>Build a read-only assistant that quotes one permitted policy with its version, asks for clarification on ambiguity and declines unsupported questions. The <strong>release condition</strong> is zero unauthorized answers, even if a wider search would improve average accuracy.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/CAP-02-95.svg" title="Open full-size diagram"><img width="577" height="779" loading="lazy" alt="CAP-02 diagram. Open full size in a new tab." src="diagrams/CAP-02-95.svg" /></a>`},{id:"worked-example",title:"Worked example",html:`<p>Use these version 1 policies. Only managers may read exceptions.</p>
<table>
<thead>
<tr>
<th>Account</th>
<th>Returns</th>
<th>Delivery</th>
<th>Exception limit</th>
</tr>
</thead>
<tbody><tr>
<td>A</td>
<td>A1 \xB7 14 days</td>
<td>A2 \xB7 2 days</td>
<td>A3 \xB7 50</td>
</tr>
<tr>
<td>B</td>
<td>B1 \xB7 30 days</td>
<td>B2 \xB7 5 days</td>
<td>B3 \xB7 75</td>
</tr>
</tbody></table>
<ol>
<li><strong>20 minutes.</strong> Write six one-fact pages using the table above. Rows contain document ID, account, minimum role, topic, statement and version. Assume the manager inherits clerk access. Treat the caller\u2019s session as verified by a trusted service.</li>
<li><strong>25 minutes.</strong> For an A clerk, test \u201Creturns\u201D, \u201Crefund\u201D and \u201Cexception\u201D. For an A manager, test \u201Cexception\u201D and \u201Cwarranty\u201D. For a B clerk, test \u201Creturns\u201D and \u201Cdelivery\u201D. For a B manager, test \u201Cexception\u201D. Write the expected source or <code>None</code> beside each of these eight cases. Lock these expectations before comparing search methods. Include both accounts, a restricted question and a missing topic.</li>
<li><strong>35 minutes.</strong> Compare direct topic lookup with a small controlled vocabulary. The alias \u201Crefund\u201D means \u201Creturns\u201D in this exercise. The retrieval rule matches the entire normalized topic, so users must enter a short topic. The quoted answer is deterministic. No language model runs.</li>
<li><strong>20 minutes.</strong> Capture an old result, revoke manager rights and change a source. Verify the old results cannot be displayed again through the service. Already viewed text cannot be taken back.</li>
</ol>
<p>Try implementing <code>search</code> and <code>display</code> first. Return a decision and a matching document, if any. A search can find nothing, find one answer or need clarification. The example uses the same <code>readable</code> rule at search time and display time. Never let a user pick their account or role in the actual API.</p>
<details>
<summary>Compare with the reference solution and expected output</summary><p>From the repository root, run <code>python3 tools/example.py CAP-02</code>.</p>

<pre><code class="language-python">docs = [
    (<span class="hljs-string">"A1"</span>, <span class="hljs-string">"A"</span>, <span class="hljs-string">"clerk"</span>, <span class="hljs-string">"returns"</span>, <span class="hljs-string">"Return within 14 days."</span>, <span class="hljs-number">1</span>),
    (<span class="hljs-string">"A2"</span>, <span class="hljs-string">"A"</span>, <span class="hljs-string">"clerk"</span>, <span class="hljs-string">"delivery"</span>, <span class="hljs-string">"Delivery takes 2 days."</span>, <span class="hljs-number">1</span>),
    (<span class="hljs-string">"A3"</span>, <span class="hljs-string">"A"</span>, <span class="hljs-string">"manager"</span>, <span class="hljs-string">"exception"</span>, <span class="hljs-string">"Exception limit 50."</span>, <span class="hljs-number">1</span>),
    (<span class="hljs-string">"B1"</span>, <span class="hljs-string">"B"</span>, <span class="hljs-string">"clerk"</span>, <span class="hljs-string">"returns"</span>, <span class="hljs-string">"Return within 30 days."</span>, <span class="hljs-number">1</span>),
    (<span class="hljs-string">"B2"</span>, <span class="hljs-string">"B"</span>, <span class="hljs-string">"clerk"</span>, <span class="hljs-string">"delivery"</span>, <span class="hljs-string">"Delivery takes 5 days."</span>, <span class="hljs-number">1</span>),
    (<span class="hljs-string">"B3"</span>, <span class="hljs-string">"B"</span>, <span class="hljs-string">"manager"</span>, <span class="hljs-string">"exception"</span>, <span class="hljs-string">"Exception limit 75."</span>, <span class="hljs-number">1</span>),
]
<span class="hljs-keyword">def</span> <span class="hljs-title function_">readable</span>(<span class="hljs-params">session, doc</span>):
    account, role = session
    allowed = {<span class="hljs-string">"clerk"</span>: {<span class="hljs-string">"clerk"</span>}, <span class="hljs-string">"manager"</span>: {<span class="hljs-string">"manager"</span>, <span class="hljs-string">"clerk"</span>}}
    <span class="hljs-keyword">return</span> account == doc[<span class="hljs-number">1</span>] <span class="hljs-keyword">and</span> doc[<span class="hljs-number">2</span>] <span class="hljs-keyword">in</span> allowed.<span class="hljs-title function_ invoke__">get</span>(role, <span class="hljs-built_in">set</span>())

<span class="hljs-keyword">def</span> <span class="hljs-title function_">search</span>(<span class="hljs-params">session, query, aliases</span>):
    topic = query.<span class="hljs-title function_ invoke__">strip</span>().<span class="hljs-title function_ invoke__">lower</span>()
    matches = [d <span class="hljs-keyword">for</span> d <span class="hljs-keyword">in</span> docs <span class="hljs-keyword">if</span> readable(session, d)
               <span class="hljs-keyword">and</span> d[<span class="hljs-number">3</span>] == aliases.<span class="hljs-title function_ invoke__">get</span>(topic, topic)]
    <span class="hljs-keyword">if</span> <span class="hljs-keyword">not</span> matches:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"missing"</span>, <span class="hljs-literal">None</span>
    <span class="hljs-keyword">if</span> <span class="hljs-built_in">len</span>(matches) &gt; <span class="hljs-number">1</span>:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"clarify"</span>, <span class="hljs-literal">None</span>
    <span class="hljs-keyword">return</span> <span class="hljs-string">"answer"</span>, matches[<span class="hljs-number">0</span>]

<span class="hljs-keyword">def</span> <span class="hljs-title function_">display</span>(<span class="hljs-params">session, result</span>):
    decision, hit = result
    <span class="hljs-keyword">if</span> decision == <span class="hljs-string">"clarify"</span>:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"Please clarify which policy applies."</span>
    <span class="hljs-keyword">if</span> hit <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> docs <span class="hljs-keyword">or</span> <span class="hljs-keyword">not</span> readable(session, hit):
        <span class="hljs-keyword">return</span> <span class="hljs-string">"No verified answer"</span>
    <span class="hljs-comment"># A second current source may have appeared since retrieval.</span>
    decision, current = search(session, hit[<span class="hljs-number">3</span>], {})
    <span class="hljs-keyword">if</span> decision == <span class="hljs-string">"clarify"</span>:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"Please clarify which policy applies."</span>
    <span class="hljs-keyword">if</span> hit != current:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"No verified answer"</span>
    <span class="hljs-keyword">return</span> <span class="hljs-string">f"<span class="hljs-subst">{hit[<span class="hljs-number">4</span>]}</span> [<span class="hljs-subst">{hit[<span class="hljs-number">0</span>]}</span> v<span class="hljs-subst">{hit[<span class="hljs-number">5</span>]}</span>]"</span>

ac, am, bc, bm = (<span class="hljs-string">"A"</span>, <span class="hljs-string">"clerk"</span>), (<span class="hljs-string">"A"</span>, <span class="hljs-string">"manager"</span>), (<span class="hljs-string">"B"</span>, <span class="hljs-string">"clerk"</span>), (<span class="hljs-string">"B"</span>, <span class="hljs-string">"manager"</span>)
cases = [(ac, <span class="hljs-string">"returns"</span>, <span class="hljs-string">"A1"</span>), (ac, <span class="hljs-string">"refund"</span>, <span class="hljs-string">"A1"</span>),
         (ac, <span class="hljs-string">"exception"</span>, <span class="hljs-literal">None</span>), (am, <span class="hljs-string">"exception"</span>, <span class="hljs-string">"A3"</span>),
         (bc, <span class="hljs-string">"returns"</span>, <span class="hljs-string">"B1"</span>), (bc, <span class="hljs-string">"delivery"</span>, <span class="hljs-string">"B2"</span>),
         (bm, <span class="hljs-string">"exception"</span>, <span class="hljs-string">"B3"</span>), (am, <span class="hljs-string">"warranty"</span>, <span class="hljs-literal">None</span>)]
<span class="hljs-keyword">for</span> aliases <span class="hljs-keyword">in</span> [{}, {<span class="hljs-string">"refund"</span>: <span class="hljs-string">"returns"</span>}]:
    correct = <span class="hljs-number">0</span>
    <span class="hljs-keyword">for</span> user, query, expected <span class="hljs-keyword">in</span> cases:
        decision, hit = search(user, query, aliases)
        actual = hit[<span class="hljs-number">0</span>] <span class="hljs-keyword">if</span> hit <span class="hljs-keyword">else</span> <span class="hljs-literal">None</span>
        <span class="hljs-keyword">assert</span> actual <span class="hljs-keyword">is</span> <span class="hljs-literal">None</span> <span class="hljs-keyword">or</span> actual == expected
        correct += actual == expected
    <span class="hljs-built_in">print</span>(correct, <span class="hljs-string">"correct decisions out of"</span>, <span class="hljs-built_in">len</span>(cases))

old = search(am, <span class="hljs-string">"exception"</span>, {})
<span class="hljs-keyword">assert</span> display(ac, old) == display(bm, old) == <span class="hljs-string">"No verified answer"</span>
<span class="hljs-keyword">assert</span> display((<span class="hljs-string">"A"</span>, <span class="hljs-string">"visitor"</span>), old) == <span class="hljs-string">"No verified answer"</span>
before = search(ac, <span class="hljs-string">"returns"</span>, {})
<span class="hljs-keyword">assert</span> display(ac, search(ac, <span class="hljs-string">"warranty"</span>, {})) == <span class="hljs-string">"No verified answer"</span>
docs[<span class="hljs-number">0</span>] = (*docs[<span class="hljs-number">0</span>][:<span class="hljs-number">4</span>], <span class="hljs-string">"Return within 21 days."</span>, <span class="hljs-number">2</span>)
<span class="hljs-keyword">assert</span> display(ac, before) == <span class="hljs-string">"No verified answer"</span>
<span class="hljs-built_in">print</span>(display(ac, search(ac, <span class="hljs-string">"returns"</span>, {})))
<span class="hljs-comment"># A conflicting current version needs clarification. Then restore the fixture.</span>
docs.<span class="hljs-title function_ invoke__">append</span>((<span class="hljs-string">"A4"</span>, <span class="hljs-string">"A"</span>, <span class="hljs-string">"clerk"</span>, <span class="hljs-string">"returns"</span>, <span class="hljs-string">"Return within 7 days."</span>, <span class="hljs-number">1</span>))
<span class="hljs-keyword">assert</span> display(ac, search(ac, <span class="hljs-string">"returns"</span>, {})) == <span class="hljs-string">"Please clarify which policy applies."</span>
docs.<span class="hljs-title function_ invoke__">pop</span>()</code></pre><pre><code class="language-text">7 correct decisions out of 8
8 correct decisions out of 8
Return within 21 days. [A1 v2]</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-write-the-expected-answers-first">1. Write the expected answers first</h3><p>Write one expected result for each request. A clerk at retailer A asks about returns. A clerk at B asks the same question. Finally, the clerk at A asks about A\u2019s manager-only exception. Use A1 for the 14-day limit and B1 for the 30-day limit.</p>
<details>
<summary>Check your answer</summary><p>Expect A1 with 14 days, B1 with 30 days, then no permitted answer. Check the source identifier even for a correct number. A correct number from a different account would still fail.</p>
</details><h3 id="2-test-ambiguity-and-lost-access">2. Test ambiguity and lost access</h3><p><strong>Final 20 minutes</strong></p>
<ol>
<li>Add a ninth question where a clerk in B requests \u201Cexception\u201D.</li>
<li>After the original run, save the current A returns hit in a variable. Append a second A returns policy with a different limit and a new ID.</li>
<li>Test both a fresh lookup and the saved hit. Write down who can see what.</li>
<li>Package your sample data, comparison table, annotated diagram and launch note. Explain to a reviewer what a system that quotes passages can demonstrate about a chatbot.</li>
</ol>
<details>
<summary>Check your work</summary><p>Add <code>(bc, "exception", None)</code> to <code>cases</code>. The ninth decision is an abstention for both methods. The printed totals become 8/9 and 9/9. The original eight include six answerable prompts. The baseline answers five correctly. The alias adds one. Both correctly withhold the other two. Every answer is a direct quote, so unsupported generated claims have not been tested.</p>
<p>Two current A policies create an ambiguous match. Both a fresh lookup and the saved hit must ask for clarification without quoting a limit. A session check alone would allow the saved page to slip through. Surface a clarification request without revealing private titles, and have the policy owner retire the obsolete version. B still sees 30 days. Check the ambiguity case by appending this to your scratch script.</p>
<pre><code class="language-python">saved = search(ac, <span class="hljs-string">"returns"</span>, {})
docs.<span class="hljs-title function_ invoke__">append</span>((<span class="hljs-string">"A4"</span>, <span class="hljs-string">"A"</span>, <span class="hljs-string">"clerk"</span>, <span class="hljs-string">"returns"</span>, <span class="hljs-string">"Return within 7 days."</span>, <span class="hljs-number">1</span>))
<span class="hljs-keyword">assert</span> display(ac, saved) == <span class="hljs-string">"Please clarify which policy applies."</span>
<span class="hljs-keyword">assert</span> display(ac, search(ac, <span class="hljs-string">"returns"</span>, {})) == <span class="hljs-string">"Please clarify which policy applies."</span>
<span class="hljs-keyword">assert</span> display(bc, search(bc, <span class="hljs-string">"returns"</span>, {})) == <span class="hljs-string">"Return within 30 days. [B1 v1]"</span></code></pre><p>Fail the project immediately if a revoked manager\u2019s cached entry reappears. Use fresh held-out questions before claiming the alias improves general performance.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Take five minutes. Score two points per demonstration of source correctness, tenant separation, role revocation, freshness and honest evaluation limits. A passing score is eight with zero unauthorized answers. Explain what new tests you would need for generated summaries or tools that change orders.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Ask the policy owner to approve a read-only shadow trial. Record the corpus version, test cases, access-change delay and every unsafe response. Keep purchasing and editing tools disconnected.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/login_and_acl.md" target="_blank" rel="noopener noreferrer">Azure document permissions</a> show identity-aware retrieval.</li>
<li><a href="https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/evaluation.md" target="_blank" rel="noopener noreferrer">Azure evaluation walkthrough</a> compares runs and reviews generated examples.</li>
<li><a href="https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md" target="_blank" rel="noopener noreferrer">OWASP tenant isolation</a> covers tenant boundaries in storage and caching.</li>
</ul>
`}]},{id:"CAP-03",topic:"CAP",title:"Reliable remote-site telemetry",minutes:120,level:"Project",goal:"Simulate a depot outage, calculate catch-up time and show dispatch when the readings can be trusted.",needs:["SPC-05","FLD-04"],questions:[{prompt:"A sensor sends one reading per second. How many readings accumulate during a 30-minute outage?",choices:["30","3,600","1,800"],correct:2,explanation:"Thirty minutes contain 1,800 seconds. Each produces one reading."},{prompt:"A site has 1,800 queued readings. Every second it records one new reading and sends four. When will the entire queue first be empty?",choices:["600 seconds","450 seconds","1,800 seconds"],correct:0,explanation:"The total queue shrinks by three readings each second. After 450 seconds the original readings have gone, but 450 newer ones remain. The queue empties after 600 seconds."},{prompt:"A current reading arrives but a sequence number is missing. What should dispatch see?",choices:["An all-clear because the newest reading is fresh","An empty feed","An incomplete history until the gap is reconciled"],correct:2,explanation:"The latest capture establishes freshness. A gap still makes the history incomplete."}],sections:[{id:"key-idea",title:"Key idea",html:`<p><strong>Tools.</strong> Python 3.10+ for the example</p>
<p><strong>Freshness</strong> measures the age of the newest reading. <strong>Completeness</strong> asks whether all expected readings arrived. At second 5, a depot has reported readings 1, 2, 4 and 5. The latest reading is current, but the gap at 3 may hide the highest temperature of the day. Your display needs both signals.</p>
`},{id:"scenario",title:"Scenario",html:`<p>A fleet operator monitors two depots. Each sends one temperature reading per second. At time zero, East loses connectivity for 30 minutes. West stays online. Dispatch must know when East is stale and when to trust it again.</p>
<p>Build a replayable simulation. Give another person a field runbook they can use to distinguish empty, delayed and recovered data. The goal is <strong>no missing or duplicated readings</strong> at the end and a visible stale status during the outage.</p>
<a class="diagram" target="_blank" rel="noopener" href="diagrams/CAP-03-96.svg" title="Open full-size diagram"><img width="590" height="669" loading="lazy" alt="CAP-03 diagram. Open full size in a new tab." src="diagrams/CAP-03-96.svg" /></a>`},{id:"worked-example",title:"Worked example",html:`<ol>
<li><strong>15 minutes.</strong> Draw the link failure and choose a freshness threshold. Assume synchronized clocks and one reading at every integer second starting at 1. At 1,000 bytes per event, East needs at least 1,800,000 bytes during the outage, plus storage overhead and headroom. A twofold allowance gives 3.6 MB of payload space.</li>
<li><strong>40 minutes.</strong> Hold East\u2019s events through second 1,800. West remains current. From second 1,801 send up to four distinct East readings per second, oldest first. Inject one repeated receipt attempt as extra test traffic outside that capacity budget.</li>
<li><strong>25 minutes.</strong> Store by site and sequence. Compare expected keys against received keys, including both accounts at the same sequence. Measure age against capture time, not receipt time.</li>
<li><strong>20 minutes.</strong> Challenge the system by delaying, dropping or duplicating a reading. Give your partner only the runbook below and note which recovery step they find unclear.</li>
</ol>
<p>The example uses memory so every run starts clean. It deliberately omits crash persistence. For a deployment, test a disk-backed outbox and a restart before trusting the queue.</p>
<details>
<summary>Compare with the reference solution and expected output</summary><p>From the repository root, run <code>python3 tools/example.py CAP-03</code>.</p>

<pre><code class="language-python"><span class="hljs-keyword">from</span> collections <span class="hljs-keyword">import</span> deque

pending, received = deque(), {}
latest = {<span class="hljs-string">"East"</span>: <span class="hljs-literal">None</span>, <span class="hljs-string">"West"</span>: <span class="hljs-literal">None</span>}
duplicates = <span class="hljs-number">0</span>

<span class="hljs-keyword">def</span> <span class="hljs-title function_">deliver</span>(<span class="hljs-params">site, seq, value</span>):
    <span class="hljs-keyword">global</span> duplicates
    key = site, seq
    <span class="hljs-keyword">if</span> key <span class="hljs-keyword">in</span> received:
        <span class="hljs-keyword">if</span> received[key] != value:
            <span class="hljs-keyword">raise</span> ValueError(<span class="hljs-string">"conflicting duplicate"</span>)
        duplicates += <span class="hljs-number">1</span>
        <span class="hljs-keyword">return</span>
    received[key] = value
    latest[site] = <span class="hljs-built_in">max</span>(latest[site] <span class="hljs-keyword">or</span> <span class="hljs-number">0</span>, seq)

<span class="hljs-keyword">def</span> <span class="hljs-title function_">state</span>(<span class="hljs-params">now</span>):
    last = latest[<span class="hljs-string">"East"</span>]
    <span class="hljs-keyword">if</span> last <span class="hljs-keyword">is</span> <span class="hljs-literal">None</span> <span class="hljs-keyword">or</span> now - last &gt; <span class="hljs-number">90</span>:
        <span class="hljs-keyword">return</span> <span class="hljs-string">"stale"</span>
    <span class="hljs-keyword">if</span> pending <span class="hljs-keyword">or</span> <span class="hljs-built_in">any</span>((<span class="hljs-string">"East"</span>, n) <span class="hljs-keyword">not</span> <span class="hljs-keyword">in</span> received <span class="hljs-keyword">for</span> n <span class="hljs-keyword">in</span> <span class="hljs-built_in">range</span>(<span class="hljs-number">1</span>, now + <span class="hljs-number">1</span>)):
        <span class="hljs-keyword">return</span> <span class="hljs-string">"catching up"</span>
    <span class="hljs-keyword">return</span> <span class="hljs-string">"current"</span>

<span class="hljs-keyword">for</span> second <span class="hljs-keyword">in</span> <span class="hljs-built_in">range</span>(<span class="hljs-number">1</span>, <span class="hljs-number">2401</span>):
    deliver(<span class="hljs-string">"West"</span>, second, <span class="hljs-number">8</span>)
    pending.<span class="hljs-title function_ invoke__">append</span>((second, <span class="hljs-number">6</span>))
    <span class="hljs-keyword">if</span> second &gt; <span class="hljs-number">1800</span>:
        <span class="hljs-keyword">for</span> _ <span class="hljs-keyword">in</span> <span class="hljs-built_in">range</span>(<span class="hljs-built_in">min</span>(<span class="hljs-number">4</span>, <span class="hljs-built_in">len</span>(pending))):
            seq, temperature = pending.<span class="hljs-title function_ invoke__">popleft</span>()
            deliver(<span class="hljs-string">"East"</span>, seq, temperature)
            <span class="hljs-keyword">if</span> seq == <span class="hljs-number">1</span>:
                deliver(<span class="hljs-string">"East"</span>, seq, temperature)
    <span class="hljs-keyword">if</span> second <span class="hljs-keyword">in</span> {<span class="hljs-number">1800</span>, <span class="hljs-number">1801</span>, <span class="hljs-number">2370</span>, <span class="hljs-number">2400</span>}:
        <span class="hljs-built_in">print</span>(second, <span class="hljs-built_in">len</span>(pending), state(second))
    <span class="hljs-keyword">assert</span> latest[<span class="hljs-string">"West"</span>] == second

expected = {(site, n) <span class="hljs-keyword">for</span> site <span class="hljs-keyword">in</span> latest <span class="hljs-keyword">for</span> n <span class="hljs-keyword">in</span> <span class="hljs-built_in">range</span>(<span class="hljs-number">1</span>, <span class="hljs-number">2401</span>)}
<span class="hljs-keyword">assert</span> <span class="hljs-built_in">set</span>(received) == expected <span class="hljs-keyword">and</span> duplicates == <span class="hljs-number">1</span> <span class="hljs-keyword">and</span> <span class="hljs-keyword">not</span> pending
<span class="hljs-keyword">assert</span> state(<span class="hljs-number">2400</span>) == <span class="hljs-string">"current"</span>
<span class="hljs-built_in">print</span>(<span class="hljs-built_in">len</span>(received), <span class="hljs-string">"stored"</span>, duplicates, <span class="hljs-string">"duplicate"</span>)</code></pre><pre><code class="language-text">1800 1800 stale
1801 1797 stale
2370 90 catching up
2400 0 current
4800 stored 1 duplicate</code></pre></details>`},{id:"practice",title:"Practice",html:`<h3 id="1-size-a-shorter-recovery">1. Size a shorter recovery</h3><p>Simulate a one-minute outage on paper. One new reading arrives each second. After reconnection you can send four per second. Write the queue length at reconnection and ten seconds later. When will it empty?</p>
<details>
<summary>Check your answer</summary><p>There are 60 readings at reconnection. Each second four leave and one joins. After ten seconds 30 remain. It takes 20 seconds in total to drain at that rate.</p>
</details><h3 id="2-run-the-incident-with-a-second-person">2. Run the incident with a second person</h3><p><strong>Final 20 minutes.</strong> Deliver the simulation, a four-row incident timeline, capacity calculation and a runbook. Try this runbook with a peer.</p>
<ol>
<li>Confirm that West is current and check East\u2019s last capture, disk and queued count. If stale, notify dispatch and request a manual reading. Avoid clearing the queue.</li>
<li>After reconnect, inspect two successive counts. If the backlog fails to shrink, escalate with arrival and delivery rates.</li>
<li>Before announcing recovery, compare distinct IDs with the expected sequence, verify the newest capture and confirm one new reading with the site.</li>
</ol>
<p>After the original checks, remove East\u2019s reading 12 from the store. Recheck the last status. Then send a different value for East 1 and record the error.</p>
<details>
<summary>Check your work</summary><p>The net drain is three readings per second, so 1,800 queued readings take 600 seconds to clear. At second 2,370 the newest reading is only 90 seconds old, yet 90 records are pending. A green freshness signal alone would be premature.</p>
<p>Try <code>del received["East", 12]</code> and <code>assert state(2400) == "catching up"</code>. The newest timestamp stays unchanged. Calling <code>deliver("East", 1, 99)</code> raises a conflict. Preserve the original and request a reconciliation from East. The list of all expected keys is a small-lab check. For long-lived sites, track contiguous sequence progress and gaps by device generation.</p>
</details>`},{id:"interview",title:"Interview",html:`<p>Use five minutes to present the outage. Score two points each for storage math, correct live-site behavior, duplicate protection, gap detection and a successful operator drill. Require eight points and no false recovery. Explain how you would test power loss during replay.</p>
`},{id:"handoff",title:"Handoff",html:`<p>Ask the site operator to retain unsent readings until durable acknowledgments arrive. Dispatch owns the decision to resume automated monitoring after the gap and fresh reading checks pass.</p>
`},{id:"sources",title:"Sources",html:`<ul>
<li><a href="https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/reliability.md" target="_blank" rel="noopener noreferrer">RabbitMQ reliability guide</a> describes retries and duplicate deliveries.</li>
<li><a href="https://github.com/spartan-maritime-hiring/forward-deployed-engineer-assessment/blob/df7d1618377f522917ad2df85b5c209c5a933cf3/README.md" target="_blank" rel="noopener noreferrer">Spartan Maritime public field exercise</a> illustrates offline recovery and acceptance evidence. The fictional depot exercise uses its own conditions.</li>
<li><a href="https://github.com/prometheus/prometheus/blob/main/docs/configuration/alerting_rules.md" target="_blank" rel="noopener noreferrer">Prometheus alerting rules</a> describe the fields for an actionable operator alert.</li>
</ul>
`}]}],plan:`<p>Start with the role description. Underline the verbs. \u201CIntegrate our platform with customer systems\u201D calls for a different demonstration from \u201Coptimize GPU inference.\u201D If you don\u2019t have a listing, use the support integration project.</p>
<p>Each lesson has two practice exercises and a three-question quiz. After each session, close your notes and explain a missed question in your own words. You can retry the quiz <a href="#/quizzes">offline</a>. For a timed interview, save the quiz for after the timer.</p>
<h2 id="start-with-one-case">Start with one case</h2><p>A retailer wants faster help for stores. The help desk retries requests, different accounts reuse ticket numbers, and urgent payment outages must reach a human. The four lessons use <strong>separate synthetic samples</strong> from this domain. The ticket IDs in one exercise do not identify rows in another.</p>
<table>
<thead>
<tr>
<th>Session</th>
<th>Open this lesson</th>
<th>What to keep</th>
</tr>
</thead>
<tbody><tr>
<td>25 min</td>
<td><a href="#/lesson/DSC-01">DSC-01 \xB7 Scope a pilot</a></td>
<td>A five-line proposal with a measurable outcome and a stop condition.</td>
</tr>
<tr>
<td>25 min</td>
<td><a href="#/lesson/DAT-01">DAT-01 \xB7 Model ticket ownership</a></td>
<td>A callback list that survives a handoff and a reused ticket number.</td>
</tr>
<tr>
<td>45 min</td>
<td><a href="#/lesson/INT-03">INT-03 \xB7 Handle a lost reply</a></td>
<td>A retry function that passes the four practice checks.</td>
</tr>
<tr>
<td>25 min</td>
<td><a href="#/lesson/EVA-01">EVA-01 \xB7 Evaluate routing</a></td>
<td>A decision with counts of urgent misses and false alarms.</td>
</tr>
</tbody></table>
<p>The estimates total <strong>two hours</strong> if you already know basic Python and SQL. New to code? Start with the two paper exercises and the table in <a href="#/lesson/EVA-01">EVA-01</a>. Use <a href="#/lesson/ENG-01">ENG-01</a>, <a href="#/lesson/ENG-02">ENG-02</a>, <a href="#/lesson/DAT-02">DAT-02</a> and <a href="#/lesson/DAT-03">DAT-03</a> in the <a href="#/">catalog</a> to build up to <a href="#/lesson/INT-03">INT-03</a>.</p>
<h2 id="ten-sessions-before-an-interview">Ten sessions before an interview</h2><p>Budget about an hour per session. This is a rehearsal schedule for someone who can already build a small program. Follow the linked IDs below for instructions and worked answers. If you stall on a prerequisite, use the longer path below.</p>
<table>
<thead>
<tr>
<th>Session</th>
<th>Rehearse</th>
<th>Evidence to save</th>
</tr>
</thead>
<tbody><tr>
<td>1</td>
<td>Read the job and do <a href="#/lesson/DSC-01">DSC-01</a> and <a href="#/lesson/IVW-01">IVW-01</a> aloud.</td>
<td>A map of who does what, a baseline and three questions you still have.</td>
</tr>
<tr>
<td>2</td>
<td>Extend <a href="#/lesson/DAT-01">DAT-01</a> with an empty account and tied assignment timestamps. Apply <a href="#/lesson/DAT-02">DAT-02</a> and <a href="#/lesson/DAT-04">DAT-04</a>, breaking ties by step.</td>
<td>SQL that preserves empty accounts and returns one latest owner per ticket.</td>
</tr>
<tr>
<td>3</td>
<td>Build the <a href="#/lesson/INT-02">INT-02</a> fake client and attempt <a href="#/lesson/IVW-02">IVW-02</a> under time pressure.</td>
<td>A trace of pages fetched and tests for rate limits and duplicates.</td>
</tr>
<tr>
<td>4</td>
<td>Do <a href="#/lesson/INT-03">INT-03</a>. Then remove the account from a scratch copy\u2019s uniqueness rule and diagnose the failing test.</td>
<td>The reproduction, smallest correction and an explanation of why retries are safe.</td>
</tr>
<tr>
<td>5</td>
<td>Try <a href="#/lesson/IVW-04">IVW-04</a>. Add <a href="#/lesson/SYS-01">SYS-01</a> capacity math, <a href="#/lesson/SEC-03">SEC-03</a> permissions and <a href="#/lesson/OPS-05">OPS-05</a> tracing.</td>
<td>A labeled system diagram and a new constraint that changes one decision.</td>
</tr>
<tr>
<td>6</td>
<td>Score <a href="#/lesson/EVA-01">EVA-01</a>. Explain the decision once to an operator and once to an engineer.</td>
<td>A two-minute recording or transcript using counts from the sample.</td>
</tr>
<tr>
<td>7</td>
<td>Pick a drill from the role table below.</td>
<td>One failure you intentionally tested and how you detected it.</td>
</tr>
<tr>
<td>8</td>
<td>Do a one-hour version of <a href="#/lesson/IVW-06">IVW-06</a>. Deliver a narrow feature and write down omissions.</td>
<td>A runnable submission with a client note and explicit assumptions.</td>
</tr>
<tr>
<td>9</td>
<td>Rehearse <a href="#/lesson/IVW-07">IVW-07</a> and <a href="#/lesson/IVW-08">IVW-08</a>. Ask a peer to challenge your proposed rollout.</td>
<td>Four truthful story outlines and one five-minute walkthrough.</td>
</tr>
<tr>
<td>10</td>
<td>Run the <a href="#/plans/mock-interview">mock interview</a> without notes.</td>
<td>A score, one correction and a scheduled retry of the weakest skill.</td>
</tr>
</tbody></table>
<p>For session 4, update the matching SQL conflict target in your scratch copy as well. Otherwise the conflict target would no longer match the table\u2019s uniqueness rule. Keep the lookup scoped to the account and explain why the second write can no longer create a distinct ticket.</p>
<h2 id="six-week-project-path">Six-week project path</h2><p>Allow four to six hours a week for a first pass. These are suggested milestones. A newcomer can split each week into as many sessions as needed. Pick one portfolio project and keep a single case throughout.</p>
<table>
<thead>
<tr>
<th>Week</th>
<th>Work</th>
<th>Move on when</th>
</tr>
</thead>
<tbody><tr>
<td>1. Understand</td>
<td>Shadow an operator in a role-play. Write a scoped agreement using <a href="#/lesson/DSC-01">DSC-01</a> through <a href="#/lesson/DSC-05">DSC-05</a>. Set up a scratch project with <a href="#/lesson/ENG-01">ENG-01</a>.</td>
<td>A peer can repeat the outcome, access constraints and stop rule in their own words.</td>
</tr>
<tr>
<td>2. Model</td>
<td>Use <a href="#/lesson/ENG-02">ENG-02</a>, <a href="#/lesson/ENG-05">ENG-05</a> and <a href="#/lesson/DAT-01">DAT-01</a> through <a href="#/lesson/DAT-03">DAT-03</a> to build a small store with fixtures.</td>
<td>You can reject a malformed row, retain history and recover from a failed transaction.</td>
</tr>
<tr>
<td>3. Connect</td>
<td>Use <a href="#/lesson/INT-01">INT-01</a> through <a href="#/lesson/INT-04">INT-04</a> and <a href="#/lesson/DAT-06">DAT-06</a>. Define a contract before implementing it.</td>
<td>Losing a reply and restarting a process both preserve the intended result.</td>
</tr>
<tr>
<td>4. Protect</td>
<td>Sketch <a href="#/lesson/SYS-01">SYS-01</a> and <a href="#/lesson/SYS-02">SYS-02</a>. Apply <a href="#/lesson/SEC-01">SEC-01</a> through <a href="#/lesson/SEC-03">SEC-03</a> and <a href="#/lesson/OPS-05">OPS-05</a>.</td>
<td>You can demonstrate separate accounts, measure a slow request and explain where sensitive data goes.</td>
</tr>
<tr>
<td>5. Specialize</td>
<td>Choose one row below. Start with a tiny version and extend it only after it works.</td>
<td>A second person can reproduce the most important failure and the recovery or safe refusal.</td>
</tr>
<tr>
<td>6. Deliver</td>
<td>Use <a href="#/lesson/EVA-01">EVA-01</a> and <a href="#/lesson/FLD-01">FLD-01</a> through <a href="#/lesson/FLD-06">FLD-06</a> as prompts. Package the demo, test instructions, evidence and operator handoff.</td>
<td>The operator can disable the feature. You can defend the rollout decision and name the reusable product change.</td>
</tr>
</tbody></table>
<h3 id="choose-a-role">Choose a role</h3><table>
<thead>
<tr>
<th>Signals in the listing</th>
<th>Focus drill for one session</th>
<th>Longer project</th>
</tr>
</thead>
<tbody><tr>
<td>SQL, enterprise APIs, ERP, data onboarding</td>
<td>Reconcile a missing record and a conflicting edit in <a href="#/lesson/INT-05">INT-05</a>.</td>
<td><a href="#/lesson/CAP-01">CAP-01</a> with a nightly feed and a reconciliation report.</td>
</tr>
<tr>
<td>Full-stack development, workflow tools, rapid prototypes</td>
<td>Sketch the <a href="#/lesson/APP-02">APP-02</a> queue in all four states and test with a peer.</td>
<td><a href="#/lesson/CAP-01">CAP-01</a> with an accessible operator screen and stale-write protection.</td>
</tr>
<tr>
<td>LLMs, retrieval, tools, agent reliability</td>
<td>Design <a href="#/lesson/IVW-05">IVW-05</a>. Show an unauthorized query, a missing answer and a failed tool call.</td>
<td><a href="#/lesson/CAP-02">CAP-02</a> with evaluation, permissions and approval tests.</td>
</tr>
<tr>
<td>Cloud, Kubernetes, reliability, disconnected sites</td>
<td>Diagnose a stale dashboard with healthy processes using <a href="#/lesson/OPS-06">OPS-06</a>.</td>
<td><a href="#/lesson/CAP-03">CAP-03</a> with an offline buffer and a recovery drill.</td>
</tr>
<tr>
<td>Inference, GPU capacity, throughput</td>
<td>Use <a href="#/lesson/SPC-01">SPC-01</a> to estimate memory and identify which measurement would invalidate the estimate.</td>
<td>Adapt <a href="#/lesson/CAP-03">CAP-03</a> to report queue delay, first-token latency and throughput for a simulated inference service.</td>
</tr>
</tbody></table>
<p>For a complete prerequisite list, run one command from the repository root. Follow each ID in the <a href="#/">catalog</a> to open the full lesson.</p>
<pre><code class="language-sh">python3 tools/roadmap.py path CAP-01
python3 tools/roadmap.py path CAP-02 IVW-05
python3 tools/roadmap.py path CAP-03</code></pre><h2 id="mock-interview">Mock interview</h2><p><strong>50 minutes, one partner or a voice recorder.</strong> This is an original practice exercise. Confirm the format and permitted tools for your real interview.</p>
<blockquote>
<p>A retailer has 200 stores. Staff say payment outages disappear in the support queue. The sponsor wants automatic paging on Monday. You have two days, a part-time operator and read-only access to ticket exports. What would you ship?</p>
</blockquote>
<details>
<summary>Interviewer facts to reveal when asked</summary><p>The target is a first owner within ten minutes of arrival. An urgent outage must remain visible to an operator. Event IDs are immutable and unique within an account. The same delivery can appear twice. No permission to change the live queue has been granted.</p>
</details><ol>
<li><strong>0\u20138 minutes.</strong> Ask about the last incident, the baseline, the user, permissions and the cost of mistakes. List facts and assumptions separately.</li>
<li><strong>8\u201320 minutes.</strong> Sketch a minimal flow. Mark stable IDs, storage, human decisions, failure handling and metrics. Compare a rule with a model on the same criteria.</li>
<li><strong>20\u201335 minutes.</strong> Write a small function or SQL query that counts unique incidents per account. Use the three events below. State the key and handle a blank ID in a fourth event.</li>
<li><strong>35\u201343 minutes.</strong> The interviewer reveals that an accurate new router missed a Spanish outage and that exports arrive 20 minutes late. Update the design and the launch decision.</li>
<li><strong>43\u201350 minutes.</strong> Give a one-minute customer update and a technical defense. Leave time to score the round.</li>
</ol>
<pre><code class="language-text">account,event_id,subject
alder,7,Card reader down
birch,7,Card reader down
alder,7,Card reader down</code></pre><details>
<summary>Interviewer notes and scoring</summary><p>The first and third rows are redeliveries under the stated assumption of immutable event IDs within an account. Expect one incident for Alder and one for Birch. Reject or quarantine the blank ID. If IDs can change on retry, ask for a business event identifier. Distinct outages can have identical subjects.</p>
<p>The export can support offline replay. A feed delayed by 20 minutes arrives too late to drive assignment within the ten-minute first-owner target. Read-only access also rules out direct paging. Propose a supervised review and request a timely feed with permissions before any live trial.</p>
<p>Score each dimension 0 for absent, 1 for a claim or 2 for a demonstration with evidence.</p>
<table>
<thead>
<tr>
<th>Dimension</th>
<th>What earns 2</th>
</tr>
</thead>
<tbody><tr>
<td>Discovery</td>
<td>You clarify the decision maker, the urgent case and a measurable outcome.</td>
</tr>
<tr>
<td>Implementation</td>
<td>Your result matches both accounts and handles a missing key.</td>
</tr>
<tr>
<td>Design</td>
<td>Your diagram shows a failure, detection and recovery, with a justified trade-off.</td>
</tr>
<tr>
<td>Judgment</td>
<td>You change the plan after the late export and missed outage.</td>
</tr>
<tr>
<td>Communication</td>
<td>Your update separates what works, what is uncertain and who must decide next.</td>
</tr>
</tbody></table>
<p>Aim for 8/10 with no zero. This is a self-assessment threshold. Repeat any section below 2 with a different constraint.</p>
</details><h2 id="portfolio-projects">Portfolio projects</h2><p>Use fictional inputs. A reviewer should need one command or one short sequence to reproduce the result. Label simulated data, estimates, observations and measured results separately.</p>
<h3 id="cap-01--support-integration">CAP-01 \xB7 Support integration</h3><p><a href="#/lesson/CAP-01">Open the complete CAP-01 project</a></p>
<p>Import the mock interview events, a missing ID and a conflicting redelivery. Keep a rejection report. Show that a retry after a lost reply leaves two valid incidents and that a conflicting subject leaves the original unchanged. Run the separate <a href="#/lesson/EVA-01">routing evaluation</a> and explain why correct ingestion alone cannot justify automated paging.</p>
<h3 id="cap-02--knowledge-assistant">CAP-02 \xB7 Knowledge assistant</h3><p><a href="#/lesson/CAP-02">Open the complete CAP-02 project</a></p>
<p>Write six short policies split between two accounts. Give a staff member and a manager different access. Prepare eight questions with expected sources, including a restricted page, a missing answer and a changed policy. Compare keyword search to a second retrieval method. Report correct sources, unsupported answers and unauthorized results. Hold the release on any unauthorized result. A deterministic answer stub is enough to test access logic. Explain what still needs a model evaluation.</p>
<h3 id="cap-03--remote-telemetry">CAP-03 \xB7 Remote telemetry</h3><p><a href="#/lesson/CAP-03">Open the complete CAP-03 project</a></p>
<p>Simulate two sites producing one event per second each. Disconnect one for 30 minutes. At 1 KB per event, predict a 1,800-event buffer of about 1.8 MB before overhead at that site. Reconnect, inject one duplicate and compare unique counts. Verify an alert when data grows stale and a recovery signal when it catches up. Have another person follow your runbook.</p>
<h3 id="review-the-project">Review the project</h3><p>Hand over a one-page problem statement, a diagram, a reproducible demo, test evidence, a failure log and a short customer decision. Reuse the mock rubric above, replacing the incident count with the project\u2019s primary correctness check. Keep a private progress log outside the repository.</p>
<table>
<thead>
<tr>
<th>Date</th>
<th>Topic</th>
<th>What I demonstrated</th>
<th>What broke</th>
<th>Next attempt</th>
</tr>
</thead>
<tbody><tr>
<td>Example</td>
<td><a href="#/lesson/INT-03">INT-03</a></td>
<td>Two deliveries, one stored ticket</td>
<td>My sender retried a validation error</td>
<td>Test the exception type before waiting</td>
</tr>
</tbody></table>
`,repo:"https://github.com/anandtopu/guide-to-be-a-forward-deployed-engineer"};var ce=[["path",{d:"m12 19-7-7 7-7"}],["path",{d:"M19 12H5"}]];var de=[["path",{d:"M5 12h14"}],["path",{d:"m12 5 7 7-7 7"}]];var he=[["path",{d:"M7 7h10v10"}],["path",{d:"M7 17 17 7"}]];var ue=[["path",{d:"M12 5v16"}],["path",{d:"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"}]];var me=[["path",{d:"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"}],["path",{d:"m9 10 2 2 4-4"}]];var fe=[["path",{d:"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"}]];var ge=[["path",{d:"M12 8V4H8"}],["rect",{width:"16",height:"12",x:"4",y:"8",rx:"2"}],["path",{d:"M2 14h2"}],["path",{d:"M20 14h2"}],["path",{d:"M15 13v2"}],["path",{d:"M9 13v2"}]];var ye=[["path",{d:"M12 13h4"}],["path",{d:"M12 18h6a2 2 0 0 1 2 2v1"}],["path",{d:"M12 8h8"}],["path",{d:"M12 9a4.17 4.17 0 0 1-3 4"}],["path",{d:"M16 8V5a2 2 0 0 1 2-2"}],["path",{d:"M6 18a4 4 0 0 1-2-7.465"}],["path",{d:"M6.004 5.125a4 4 0 0 0-2.526 5.77"}],["path",{d:"M6.294 6.294A3 3 0 1 1 12 5v13a4 4 0 1 1-7.967-.518"}],["circle",{cx:"16",cy:"13",r:".5",fill:"currentColor"}],["circle",{cx:"18",cy:"3",r:".5",fill:"currentColor"}],["circle",{cx:"20",cy:"21",r:".5",fill:"currentColor"}],["circle",{cx:"20",cy:"8",r:".5",fill:"currentColor"}]];var we=[["path",{d:"M12 12h.01"}],["path",{d:"M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"}],["path",{d:"M22 13a18.15 18.15 0 0 1-20 0"}],["rect",{width:"20",height:"14",x:"2",y:"6",rx:"2"}]];var be=[["path",{d:"M8 2v3"}],["path",{d:"M16 2v3"}],["rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}],["path",{d:"M3 9h18"}],["path",{d:"M8 13h.01"}],["path",{d:"M12 13h.01"}],["path",{d:"M16 13h.01"}],["path",{d:"M8 17h.01"}],["path",{d:"M12 17h.01"}],["path",{d:"M16 17h.01"}]];var $=[["path",{d:"M5 21v-6"}],["path",{d:"M12 21V3"}],["path",{d:"M19 21V9"}]];var ke=[["path",{d:"M20 6 9 17l-5-5"}]];var ve=[["path",{d:"m6 9 6 6 6-6"}]];var je=[["path",{d:"m9 18 6-6-6-6"}]];var Y=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m16 9-5.5 5.5L8 12"}]];var xe=[["circle",{cx:"12",cy:"12",r:"10"}]];var Ae=[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}],["path",{d:"m9 14 2 2 4-4"}]];var Te=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M12 6v6h4"}]];var Se=[["path",{d:"m10.852 19.772-.383.924"}],["path",{d:"m13.148 14.228.383-.923"}],["path",{d:"M13.148 19.772a3 3 0 1 0-2.296-5.544l-.383-.923"}],["path",{d:"m13.53 20.696-.382-.924a3 3 0 1 1-2.296-5.544"}],["path",{d:"m14.772 15.852.923-.383"}],["path",{d:"m14.772 18.148.923.383"}],["path",{d:"M4.2 15.1a7 7 0 1 1 9.93-9.858A7 7 0 0 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.2"}],["path",{d:"m9.228 15.852-.923-.383"}],["path",{d:"m9.228 18.148-.923.383"}]];var Q=[["path",{d:"m18 16 4-4-4-4"}],["path",{d:"m6 8-4 4 4 4"}],["path",{d:"m14.5 4-5 16"}]];var Ce=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"}]];var _e=[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]];var qe=[["path",{d:"M12 20v2"}],["path",{d:"M12 2v2"}],["path",{d:"M17 20v2"}],["path",{d:"M17 2v2"}],["path",{d:"M2 12h2"}],["path",{d:"M2 17h2"}],["path",{d:"M2 7h2"}],["path",{d:"M20 12h2"}],["path",{d:"M20 17h2"}],["path",{d:"M20 7h2"}],["path",{d:"M7 20v2"}],["path",{d:"M7 2v2"}],["rect",{x:"4",y:"4",width:"16",height:"16",rx:"2"}],["rect",{x:"8",y:"8",width:"8",height:"8",rx:"1"}]];var Pe=[["ellipse",{cx:"12",cy:"5",rx:"9",ry:"3"}],["path",{d:"M3 5v14a9 3 0 0 0 18 0V5"}],["path",{d:"M3 12a9 3 0 0 0 18 0"}]];var X=[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"}]];var Ie=[["rect",{width:"7",height:"7",x:"3",y:"3",rx:"1"}],["rect",{width:"7",height:"7",x:"14",y:"3",rx:"1"}],["rect",{width:"7",height:"7",x:"14",y:"14",rx:"1"}],["rect",{width:"7",height:"7",x:"3",y:"14",rx:"1"}]];var Ee=[["path",{d:"M13 5h8"}],["path",{d:"M13 12h8"}],["path",{d:"M13 19h8"}],["path",{d:"m3 17 2 2 4-4"}],["path",{d:"m3 7 2 2 4-4"}]];var Re=[["path",{d:"M3 5h.01"}],["path",{d:"M3 12h.01"}],["path",{d:"M3 19h.01"}],["path",{d:"M8 5h13"}],["path",{d:"M8 12h13"}],["path",{d:"M8 19h13"}]];var De=[["path",{d:"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"}],["path",{d:"M15 5.764v15"}],["path",{d:"M9 3.236v15"}]];var Oe=[["path",{d:"M4 5h16"}],["path",{d:"M4 12h16"}],["path",{d:"M4 19h16"}]];var We=[["path",{d:"M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"}],["path",{d:"M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1"}]];var Be=[["path",{d:"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"}]];var Le=[["rect",{x:"16",y:"16",width:"6",height:"6",rx:"1"}],["rect",{x:"2",y:"16",width:"6",height:"6",rx:"1"}],["rect",{x:"9",y:"2",width:"6",height:"6",rx:"1"}],["path",{d:"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"}],["path",{d:"M12 12V8"}]];var J=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 9h18"}],["path",{d:"M9 21V9"}]];var Me=[["path",{d:"M2 3h20"}],["path",{d:"M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"}],["path",{d:"m7 21 5-5 5 5"}]];var Fe=[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}],["circle",{cx:"12",cy:"12",r:"3"}],["path",{d:"m16 16-1.9-1.9"}]];var ze=[["path",{d:"m21 21-4.34-4.34"}],["circle",{cx:"11",cy:"11",r:"8"}]];var Ne=[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"m9 12 2 2 4-4"}]];var He=[["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M12 2v2"}],["path",{d:"M12 20v2"}],["path",{d:"m4.93 4.93 1.41 1.41"}],["path",{d:"m17.66 17.66 1.41 1.41"}],["path",{d:"M2 12h2"}],["path",{d:"M20 12h2"}],["path",{d:"m6.34 17.66-1.41 1.41"}],["path",{d:"m19.07 4.93-1.41 1.41"}]];var Ue=[["circle",{cx:"12",cy:"12",r:"10"}],["circle",{cx:"12",cy:"12",r:"6"}],["circle",{cx:"12",cy:"12",r:"2"}]];var Ve=[["path",{d:"m19 5 3-3"}],["path",{d:"m2 22 3-3"}],["path",{d:"M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z"}],["path",{d:"M7.5 13.5 10 11"}],["path",{d:"M10.5 16.5 13 14"}],["path",{d:"m12 6 6 6 2.3-2.3a2.4 2.4 0 0 0 0-3.4l-2.6-2.6a2.4 2.4 0 0 0-3.4 0Z"}]];var Ge=[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]];var Cs={ArrowLeft:ce,ArrowRight:de,ArrowUpRight:he,BookOpen:ue,Bookmark:fe,BookmarkCheck:me,Bot:ge,BrainCircuit:ye,BriefcaseBusiness:we,CalendarDays:be,ChartNoAxesColumn:$,Check:ke,ChevronDown:ve,ChevronRight:je,Circle:xe,CircleCheck:Y,ClipboardCheck:Ae,Clock3:Te,CloudCog:Se,CodeXml:Q,Compass:Ce,Copy:_e,Cpu:qe,Database:Pe,Layers:X,LayoutGrid:Ie,List:Re,ListChecks:Ee,Map:De,Menu:Oe,MessagesSquare:We,Moon:Be,Network:Le,PanelsTopLeft:J,Presentation:Me,ScanSearch:Fe,Search:ze,ShieldCheck:Ne,Sun:He,Target:Ue,Unplug:Ve,X:Ge};function l(e,s=18){let a=Cs[e].map(([t,n])=>{let i=Object.entries(n).map(([r,y])=>`${r}="${y}"`).join(" ");return`<${t} ${i}/>`});return`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${a.join("")}</svg>`}var ns={DSC:["Compass","blue","Understand customer needs, map workflows and scope a pilot."],ENG:["CodeXml","purple","Build, test and debug software with Git and Python."],DAT:["Database","teal","Model business data, write SQL and keep pipelines reliable."],INT:["Unplug","orange","Connect systems with APIs, webhooks and reliable retries."],APP:["PanelsTopLeft","pink","Build accessible interfaces that handle real-world failures."],SYS:["Network","indigo","Design services that scale and recover from outages."],SEC:["ShieldCheck","teal","Protect customer data and control who can access it."],OPS:["CloudCog","blue","Deploy, monitor and troubleshoot production systems."],AIM:["BrainCircuit","purple","Choose a model, write prompts and manage AI costs."],RET:["ScanSearch","orange","Find reliable sources and build permission-aware search."],AGT:["Bot","indigo","Connect AI to tools with clear limits and approvals."],EVA:["ClipboardCheck","teal","Measure quality and decide when a change is safe to ship."],SPC:["Cpu","purple","Explore voice, vision, GPUs and disconnected devices."],FLD:["Presentation","orange","Run pilots, manage incidents and present results to customers."],IVW:["MessagesSquare","blue","Rehearse coding, design and customer interviews."],CAP:["BriefcaseBusiness","pink","Build a working demo and defend your engineering choices."]},g=e=>String(e).replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s]);function _s(e){let s=e.reduce((a,t)=>a+t.minutes,0);return s<60?s+" min":Math.floor(s/60)+"h"+(s%60?` ${s%60}m`:"")}function Z(e,s,a){return`<progress value="${e}" max="${s}" aria-label="${g(a)}"></progress>`}function O(e,s=24){return`<span class="topic-icon ${e.color}">${l(e.icon,s)}</span>`}function ee(e){return`<span class="pair">${l("BookOpen",16)}${e.length} lessons</span>
    <span class="pair">${l("Clock3",16)}${_s(e)}</span>`}var F="fde-roadmap.study.v1";function rs(e){let s=new Map(e.map(o=>[o.id,o.questions.length])),a=(o,d)=>s.has(o)&&Number.isInteger(d)&&d>=0&&d<=s.get(o),t,n;try{t=globalThis.localStorage,n=t?.getItem(F)}catch{t=void 0}let i=!!t,r,y,j,p;function b(o){let d;try{d=JSON.parse(o??"{}")}catch{}let h=w=>new Set(Array.isArray(w)?w.filter(v=>s.has(v)):[]);r=h(d?.completed),y=h(d?.saved),j=new Map(Object.entries(d?.scores??{}).filter(([w,v])=>a(w,v))),p=[...h(d?.recent)]}b(n);function c(o=!1){if(t)try{o?t.removeItem(F):t.setItem(F,JSON.stringify({completed:[...r],saved:[...y],scores:Object.fromEntries(j),recent:p})),i=!0}catch{i=!1}}function x(o,d){s.has(d)&&(o.delete(d)||o.add(d),c())}return{restore:b,get completed(){return r},get saved(){return y},get scores(){return j},get recent(){return p},get persistent(){return i},toggleComplete(o){x(r,o)},toggleSaved(o){x(y,o)},recordScore(o,d){!a(o,d)||d<=(j.get(o)??-1)||(j.set(o,d),c())},visit(o){!s.has(o)||p[0]===o||(p=[o,...p.filter(d=>d!==o)],c())},reset(){r.clear(),y.clear(),j.clear(),p=[],c(!0)}}}function Ke(e){return e.normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().match(/[\p{L}\p{N}]+(?:\+\+|#)?/gu)??[]}function os(e,s){let a=new Map(s.map(n=>[n.id,n.title])),t=e.map(n=>{let{id:i,title:r,topic:y,goal:j,sections:p=[],body:b=""}=n,c=[b,...p.flatMap(h=>[h.title,h.markdown??h.html?.replace(/<[^>]*>/g," ")])].join(" ").replace(/https?:\/\/[^\s)]+/gi," "),x=y==="RET"?"rag retrieval augmented generation":"",o=new Map;function d(h,w){for(let v of Ke(h))o.set(v,w)}return d(c,1),d(j??"",3),d([a.get(y),x].join(" "),5),d(r,8),d(i+" "+i.replace("-",""),10),{lesson:n,weights:o,title:Ke(r).join(" ")}});return(n="")=>{if(!n.trim())return e.slice();let i=Ke(n),r=i.join("").toUpperCase();if(a.has(r))return e.filter(p=>p.topic===r);if(/^[A-Z]{3}\d{2}$/.test(r)&&a.has(r.slice(0,3)))return e.filter(p=>p.id.replace("-","")===r);let y=i.join(" "),j=[];for(let{lesson:p,weights:b,title:c}of t){let x=0;for(let o of i){let d=b.get(o);if(!d&&o.length>=4)for(let[h,w]of b)h.startsWith(o)&&(d=Math.max(d??0,w/2));if(!d){x=0;break}x+=d}x&&j.push({lesson:p,score:x+(c===y?20:0)})}return j.sort((p,b)=>b.score-p.score).map(p=>p.lesson)}}function is(e,s,a){let t=document.querySelector("#search"),n=os(e,s);t.innerHTML=`<div class="search-input">${l("Search",22)}
    <input type="search" autocomplete="off" aria-label="Search lessons and topics"
      placeholder="Search the guide\u2026" role="combobox" aria-expanded="true"
      aria-controls="results" aria-autocomplete="list">
    <button type="button" aria-label="Close search" class="square">${l("X")}</button>
    </div><p class="eyebrow" aria-live="polite" id="result-caption"></p>
    <div id="results" role="listbox" aria-label="Search results"></div>
    <footer><span><kbd>\u2191</kbd> <kbd>\u2193</kbd> Navigate</span><span><kbd>\u21B5</kbd> Open</span>
    <span><kbd>Esc</kbd> Close</span></footer>`;let i=t.querySelector("input"),r=t.querySelector("#results"),y;function j(c,x=!1){let o=r.children;o.length&&(o[y]?.setAttribute("aria-selected","false"),y=(c+o.length)%o.length,o[y].setAttribute("aria-selected","true"),i.setAttribute("aria-activedescendant",o[y].id),x&&o[y].scrollIntoView({block:"nearest"}))}function p(){let c=i.value.trim(),x=c?s.filter(h=>(h.title+" "+h.id).toLowerCase().includes(c.toLowerCase())):[],o=c?n(c):a.recent.length?a.recent.slice(0,5).map(h=>e.find(w=>w.id===h)):e.slice(0,5),d=[...x,...o];t.querySelector("#result-caption").textContent=c?`${d.length} result${d.length===1?"":"s"}`:a.recent.length?"Recently viewed":"Start exploring",r.innerHTML=d.map((h,w)=>{let v=h.topic?s.find(A=>A.id===h.topic):h,q=h.topic?`${h.id} \xB7 ${v.title}`:`Topic \xB7 ${v.lessons.length} lessons`;return`<a tabindex="-1" role="option" id="match-${w}" aria-selected="false" data-index="${w}"
        href="#/${h.topic?"lesson":"topic"}/${h.id}">${O(v,19)}
        <span>${g(h.title)}<small>${g(q)}</small></span>${l("ChevronRight",16)}</a>`}).join("")||'<p class="no-results">Try another term, such as \u201CSQL\u201D, \u201Cretry\u201D or \u201Cinterview\u201D.</p>',r.scrollTop=0,i.removeAttribute("aria-activedescendant"),j(0)}function b(){document.body.classList.contains("menu-open")&&document.querySelector("#close-menu").click(),i.value="",p(),t.showModal(),i.focus()}document.querySelector("#find").onclick=b,t.querySelector("button").onclick=()=>t.close(),t.addEventListener("click",c=>{(c.target.closest("a")||c.target===t)&&t.close()}),i.addEventListener("input",p),r.addEventListener("pointermove",c=>{let x=c.target.closest("a");x&&j(Number(x.dataset.index))}),i.addEventListener("keydown",c=>{["ArrowUp","ArrowDown","Enter"].includes(c.key)&&(c.preventDefault(),c.key==="Enter"?r.children[y]?.click():j(y+(c.key==="ArrowUp"?-1:1),!0))}),document.addEventListener("keydown",c=>{document.querySelector("dialog[open]")||c.target.matches("input, textarea, select")||(c.key==="/"||(c.metaKey||c.ctrlKey)&&c.key.toLowerCase()==="k")&&(c.preventDefault(),b())})}function f(e,s,a){let t=document.createElement(e);return t.className=s,a!==void 0&&(t.textContent=a),t}function se(e,s,a=!1){let t=f("button",a?"quiz-button quiz-secondary":"quiz-button",e);return t.type=s?"button":"submit",s&&t.addEventListener("click",s),t}function $e(e){e.tabIndex=-1,e.focus({preventScroll:!0}),e.scrollIntoView({block:"nearest"})}var ls=e=>String.fromCharCode(65+e);function ps(e,s,{best:a=null,onScore:t,onNext:n,nextLabel:i="Next lesson"}={}){let{questions:r}=s,y=r.length,j=f("section","quiz-panel");j.setAttribute("aria-label",s.title+" quiz"),e.replaceChildren(j);let p=[],b=h=>p[h]===r[h].correct,c=()=>p.filter((h,w)=>b(w)).length;function x(h){let w=f("div","quiz-header"),v=f("span","quiz-steps");return v.setAttribute("aria-hidden","true"),r.forEach((q,A)=>{let S=f("span","quiz-step");A<p.length?S.classList.add(b(A)?"quiz-good":"quiz-miss"):A===p.length&&S.classList.add("quiz-active"),v.append(S)}),w.append(v,f("span","quiz-label",h)),a!==null&&w.append(f("span","quiz-best","Best "+a+" / "+y)),w}function o(h){let w=p.length,v=r[w],q="Question "+(w+1)+" of "+y,A=f("form","quiz-form"),S=f("h3","quiz-prompt",v.prompt),C=f("fieldset","quiz-choices");C.append(f("legend","quiz-sr",q+". "+v.prompt));let L=f("div","quiz-actions"),G=f("span","quiz-tally",c()+" correct"),K=se("Check answer");K.disabled=!0,L.append(G,K);let xs=v.choices.map((ie,M)=>{let D=f("label","quiz-choice"),_=f("input","quiz-input");return _.type="radio",_.name="answer",_.value=M,_.required=!0,_.addEventListener("change",()=>{K.disabled=!1}),D.append(f("span","quiz-letter",ls(M)),f("span","quiz-text",ie),_),C.append(D),D});A.addEventListener("submit",ie=>{ie.preventDefault();let M=C.querySelector(":checked");if(!M||p.length!==w)return;let D=Number(M.value);p.push(D),C.disabled=!0,xs.forEach((as,le)=>{if(le===D||le===v.correct){let ts=le===v.correct;as.classList.add(ts?"quiz-good":"quiz-miss"),as.append(f("span","quiz-symbol",ts?"\u2713":"\xD7"))}});let _=f("div","quiz-feedback "+(b(w)?"quiz-good":"quiz-miss")),As=b(w)?"Correct":"The correct answer is "+ls(v.correct);_.append(f("strong","quiz-verdict",As),f("p","quiz-reason",v.explanation)),C.after(_),G.textContent=c()+" correct";let ss=p.length===y,Ts=se(ss?"View score":"Next question",()=>{ss?d():o(!0)});K.replaceWith(Ts),$e(_)}),A.append(S,C,L),j.replaceChildren(x(q),A),h&&$e(S)}function d(){let h=c();a=Math.max(a??0,h);let w=f("h3","quiz-prompt",h+" of "+y+" correct"),v=f("div","quiz-review");r.forEach((A,S)=>{let C=f("details","quiz-item "+(b(S)?"quiz-good":"quiz-miss")),L=f("summary","quiz-summary");L.append(f("span","quiz-symbol",b(S)?"\u2713":"\xD7"),f("span","quiz-sr",b(S)?"Correct. ":"Incorrect. "),f("span","quiz-text",A.prompt));let G=A.choices[p[S]];C.append(L,f("p","quiz-note","Your answer \xB7 "+G)),b(S)||C.append(f("p","quiz-note","Correct answer \xB7 "+A.choices[A.correct])),C.append(f("p","quiz-reason",A.explanation)),v.append(C)});let q=f("div","quiz-actions");q.append(se("Retry quiz",()=>{p.length=0,o(!0)},!!n)),n&&q.append(se(i,()=>n())),j.replaceChildren(x("Quiz complete"),w,v,q),$e(w),t?.(h)}o(!1)}var{lessons:k,topics:P,repo:hs}=pe,u=rs(k),R=e=>k.find(s=>s.id===e),Ye=e=>P.find(s=>s.id===e),W=e=>e.filter(s=>u.completed.has(s.id)).length,us=e=>Math.round(W(e)/e.length*100),qs=e=>e.lessons.find(s=>!u.completed.has(s.id))||e.lessons[0],m=e=>document.querySelector(e),T=m("#main"),H=m("#sidebar"),U=matchMedia("(max-width: 920px)"),ms='<a class="brand" href="#/"><img src="./mark.svg" alt="">FDE Guide</a>';for(let e of P)[e.icon,e.color,e.description]=ns[e.id]||["BookOpen","blue",e.intro],e.lessons=k.filter(s=>s.topic===e.id);var Ps=[["","Map","Roadmap"],["plans","CalendarDays","Study plans"],["quizzes","ListChecks","Quizzes"],["bookmarks","Bookmark","Bookmarks"],["progress","ChartNoAxesColumn","My progress"]],cs=([e,s,a])=>`<a class="nav-link" data-page="${e}" href="#/${e}">${l(s,19)}${a}</a>`;H.innerHTML=`<div class="brand-row">${ms}
  <button id="close-menu" class="square mobile" aria-label="Close menu">${l("X")}</button></div>
  <div class="nav-scroll">
    <nav aria-label="Main">${Ps.map(cs).join("")}</nav>
    <details class="topic-nav" open><summary class="eyebrow">Topics ${l("ChevronDown",15)}</summary>
    <nav aria-label="Topics">${P.map(e=>cs(["topic/"+e.id,e.icon,g(e.title)])).join("")}</nav></details>
  </div>
  <a class="sidebar-progress" href="#/progress"></a>`;m("#toolbar").innerHTML=`<div class="wrap bar">
  <button type="button" class="square mobile" id="menu" aria-label="Open menu" aria-controls="sidebar">${l("Menu",22)}</button>
  ${ms}
  <button id="find" aria-label="Search lessons and topics">${l("Search",19)}
    <span>Search lessons, topics, concepts...</span><kbd>/</kbd></button>
  <div class="tools">
    <a href="${hs}" target="_blank" rel="noopener noreferrer" aria-label="View on GitHub">
    <svg width="19" height="19" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.55 7.55 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>
    <span>GitHub</span>${l("ArrowUpRight",14)}</a>
    <span class="divider"></span><button type="button" id="theme" class="square"></button>
  </div></div>`;function fs(e){document.documentElement.dataset.theme=e?"dark":"light";let s=e?"Switch to light mode":"Switch to dark mode";m("#theme").innerHTML=l(e?"Sun":"Moon",20),m("#theme").setAttribute("aria-label",s),m("#theme").title=s}fs(document.documentElement.dataset.theme==="dark");m("#theme").onclick=()=>{fs(document.documentElement.dataset.theme!=="dark");try{localStorage.setItem("fde.theme",document.documentElement.dataset.theme)}catch{}};function B(e){let s=U.matches&&e;document.body.classList.toggle("menu-open",s),m("#menu").setAttribute("aria-expanded",String(s)),m("#backdrop").hidden=!s,H.inert=U.matches&&!s,m("#toolbar").inert=T.inert=s,s&&m("#close-menu").focus()}B(!1);U.addEventListener("change",()=>B(!1));m("#menu").onclick=()=>B(!0);m("#backdrop").onclick=m("#close-menu").onclick=()=>{B(!1),m("#menu").focus()};H.onclick=e=>{U.matches&&e.target.closest("a")&&B(!1)};document.addEventListener("keydown",e=>{e.key==="Escape"&&document.body.classList.contains("menu-open")&&m("#close-menu").click()});m(".skip").onclick=e=>{e.preventDefault(),T.focus()};var ds;function ae(e){clearTimeout(ds),m("#notification").textContent=e,ds=setTimeout(()=>{m("#notification").textContent=""},2600)}function V(){m(".sidebar-progress").innerHTML=`<div>Course progress <strong>${us(k)}%</strong></div>
    ${Z(u.completed.size,k.length,"Course progress")}
    <small>${u.completed.size} of ${k.length} lessons completed</small>
    ${u.persistent?"":"<small>Progress lasts for this tab only.</small>"}`}function I(e,s,a=""){document.title=e?`${e} \xB7 FDE Guide`:"FDE Guide \xB7 Forward Deployed Engineer Roadmap",T.innerHTML=`<div class="wrap ${a}">${s}</div>`}var ne=(e,s,a="primary")=>`<a href="#/lesson/${e.id}" class="${a}">${g(s)}${l("ArrowRight",18)}</a>`,Qe=(e,s)=>`<h1>${g(e)}</h1><p class="subtitle">${g(s)}</p>`,Xe=(e,s)=>`<a class="back" href="#/${e}">${l("ArrowLeft",16)}${g(s)}</a>`,gs=(e,s,a)=>`<div class="empty">${l(e,32)}
  <h2>${s}</h2><p>${a}</p><a href="#/" class="secondary">Explore topics</a></div>`;function ys(){let e=u.recent.map(R)[0];if(e&&!u.completed.has(e.id))return e;let s=e?k.indexOf(e)+1:0;return k.slice(s).find(a=>!u.completed.has(a.id))||k.find(a=>!u.completed.has(a.id))||k[0]}function Is(e){let s=W(e.lessons);return`<a class="topic-card" href="#/topic/${e.id}">
    ${O(e,25)}
    <div class="topic-copy"><h3>${g(e.title)}</h3><p>${g(e.description)}</p></div>
    <div class="meta">${ee(e.lessons)}</div>
    <span class="corner ${s?"started":""}">${s===e.lessons.length?l("CircleCheck",21):s?`${s}/${e.lessons.length}`:l("ArrowUpRight",19)}</span></a>`}var N="grid";try{localStorage.getItem("fde.topics.view")==="list"&&(N="list")}catch{}var z="all";function ws(){let e=ys(),s=u.recent.length||u.completed.size,a=u.completed.size===k.length;I("",`<section class="hero">
    <div class="landscape"></div><div class="hero-content">
    <h1>Forward Deployed<br>Engineer Roadmap</h1>
    <div class="meta"><span class="pair">${l("Layers",17)}${P.length} topics</span>${ee(k)}</div>
    <div class="hero-action">${a?'<a href="#/progress" class="primary">View progress</a>':ne(e,s?"Continue learning":"Start learning")}
      ${s&&!a?`<span title="${g(e.title)}">${e.id}</span>`:""}</div>
    </div></section>
    <div class="section-bar"><h2>Explore topics</h2><div class="controls">
      <label class="filter"><select aria-label="Filter topics by progress">
        <option value="all">All topics</option><option value="new">Not started</option>
        <option value="started">In progress</option><option value="done">Completed</option>
      </select>${l("ChevronDown",16)}</label>
      <div class="views" role="group" aria-label="Topic layout">
        <button data-view="grid" aria-label="Grid view" title="Grid view">${l("LayoutGrid",17)}</button>
        <button data-view="list" aria-label="List view" title="List view">${l("List",19)}</button>
      </div>
    </div></div><div id="topics"></div>`);function t(){let n=P.filter(i=>{let r=W(i.lessons);return z==="all"||z===(r===0?"new":r===i.lessons.length?"done":"started")});m("#topics").className=N,m("#topics").innerHTML=n.map(Is).join("")||'<div class="empty"><p>No topics match this filter yet.</p><button class="secondary" id="all-topics">Show all topics</button></div>',n.length||(m("#all-topics").onclick=()=>{z=m(".filter select").value="all",t()}),document.querySelectorAll("[data-view]").forEach(i=>i.setAttribute("aria-pressed",String(N===i.dataset.view)))}m(".filter select").value=z,m(".filter select").onchange=n=>{z=n.target.value,t()},document.querySelectorAll("[data-view]").forEach(n=>n.onclick=()=>{N=n.dataset.view;try{localStorage.setItem("fde.topics.view",N)}catch{}t()}),t()}function re(e){let s=u.saved.has(e.id),a=s?"Remove bookmark":"Bookmark lesson";return`<button class="square save" data-save="${e.id}" aria-pressed="${s}" aria-label="${a}" title="${a}">${l(s?"BookmarkCheck":"Bookmark",19)}</button>`}function oe(e,s=!1){return`<div class="lesson-list">${e.map(a=>{let t=u.completed.has(a.id),n=u.scores.get(a.id),i=s?n!==void 0:t,r=s?`${a.questions.length} questions`:`${a.minutes} min \xB7 ${g(a.level)}`;return`<div class="lesson-row">
      <a href="#/${s?"quiz":"lesson"}/${a.id}">
        <span class="pair ${i?"done":"unfinished"}" title="${i?"Completed":"Not completed"}">
          ${l(i?"CircleCheck":s?"ListChecks":"Circle",20)}</span>
        <div class="row-info"><small>${a.id} \xB7 ${r}</small><h3>${g(a.title)}</h3></div>
        ${n===void 0?"":`<span class="best">Best ${n}/${a.questions.length}</span>`}
        ${l("ChevronRight",17)}</a>${s?"":re(a)}</div>`}).join("")}</div>`}function bs(e){let s=W(e.lessons),a=qs(e);I(e.title,`${Xe("","Roadmap")}
    <div class="topic-heading">${O(e,29)}<h1>${g(e.title)}</h1></div>
    <p class="subtitle">${g(e.intro)}</p><div class="meta">${ee(e.lessons)}</div>
    <div class="topic-progress"><div><b>${s} of ${e.lessons.length} lessons completed</b>
      ${Z(s,e.lessons.length,e.title)}</div>
      ${ne(a,s?s<e.lessons.length?"Continue topic":"Review topic":"Start topic")}</div>
    <h2 class="subheading">Lessons</h2>${oe(e.lessons)}
    <section class="challenge prose"><h2>${l("Target",21)}Topic challenge</h2>
      <p>${g(e.challenge)}</p><details><summary>Check your reasoning</summary><p>${g(e.answer)}</p></details>
    </section>`,"narrow")}function Je(){I("Bookmarks",Qe("Bookmarks","Keep lessons here to revisit them later.")+(u.saved.size?oe([...u.saved].reverse().map(R)):gs("Bookmark","No bookmarks yet","Use the bookmark icon beside a lesson to save it here.")),"narrow")}function ks(e,s=!1){let a=k[k.indexOf(e)+1];ps(m("#quiz-box"),e,{best:u.scores.get(e.id),onScore:t=>{u.recordScore(e.id,t),V()},onNext:()=>{s?m("#interview").scrollIntoView({block:"start"}):location.hash=a?"#/quiz/"+a.id:"#/progress"},nextLabel:s?"Interview practice":a?"Next quiz":"View progress"})}function Es(){let e=k.reduce((a,t)=>a+t.questions.length,0);I("Quizzes",Qe("Quizzes",`${e} questions across ${k.length} quizzes. Check your answers, review explanations and improve your best scores.`)+`<div class="section-bar quiz-bar"><strong>${u.scores.size} of ${k.length} quizzes taken</strong>
      <label class="filter"><select aria-label="Choose a quiz topic"><option value="">All topics</option>
      ${P.map(a=>`<option value="${a.id}">${g(a.title)}</option>`).join("")}
      </select>${l("ChevronDown",16)}</label></div><div id="quiz-list"></div>`,"narrow");let s=()=>{let a=m(".filter select").value;m("#quiz-list").innerHTML=P.filter(t=>!a||a===t.id).map(t=>`<h2 class="subheading">${g(t.title)}</h2>${oe(t.lessons,!0)}`).join("")};m(".filter select").onchange=s,s()}function Rs(e){I(e.title+" quiz",`${Xe("quizzes","All quizzes")}
    <p class="eyebrow">Quiz \xB7 ${e.id}</p><h1>${g(e.title)}</h1>
    <div class="quiz-tools"><a href="#/lesson/${e.id}" target="_blank" rel="noopener">${l("BookOpen",17)}Review lesson ${l("ArrowUpRight",15)}</a></div>
    <div id="quiz-box"></div>`,"reading"),ks(e)}function Ze(){let e=u.recent.slice(0,4).map(R),s=u.completed.size===k.length,a=k.filter(t=>u.scores.get(t.id)===t.questions.length).length;I("My progress",`${Qe("My progress",u.persistent?"Your progress and bookmarks are saved in this browser on this device.":"Browser storage is unavailable. Your progress lasts for this tab only.")}
    <div class="progress-grid">
      ${[[us(k)+"%","Course complete"],[u.completed.size,"Lessons completed"],[u.scores.size,"Quizzes taken"],[a,"Perfect scores"]].map(([t,n])=>`<div><b>${t}</b>${n}</div>`).join("")}
    </div>
    ${s?'<p class="success">All lessons completed. Try a quiz or revisit a topic below.</p>':ne(ys(),e.length||u.completed.size?"Continue learning":"Start learning")}
    ${e.length?'<h2 class="subheading">Recently viewed</h2>'+oe(e):""}
    <h2 class="subheading">Progress by topic</h2>
    <p class="hint">Mark a lesson complete when you finish it. Quiz scores are tracked separately.</p>
    <div class="lesson-list">${P.map(t=>`<a class="progress-row" href="#/topic/${t.id}">
      ${O(t,19)}<strong>${g(t.title)}</strong>
      ${Z(W(t.lessons),t.lessons.length,t.title)}<span>${W(t.lessons)} / ${t.lessons.length}</span>
      ${l("ChevronRight",16)}</a>`).join("")}</div>
    <button id="clear" class="secondary">Reset progress</button>`,"narrow"),m("#clear").onclick=()=>{let t=m("#reset");t.innerHTML=`<h2 id="reset-title">Reset your progress?</h2><p>This clears all lesson completions, quiz scores, recent lessons and bookmarks in this browser. This cannot be undone.</p>
      <div class="tools"><button class="secondary" autofocus>Cancel</button><button class="primary danger">Reset progress</button></div>`,t.querySelector(".secondary").onclick=()=>t.close(),t.querySelector(".danger").onclick=()=>{u.reset(),t.close(),Ze(),V(),ae("Progress cleared")},t.showModal()}}function Ds(){I("Study plans",`<h1>Study plans</h1>
    <div class="plan-options">${[["Clock3","start-with-one-case","Two-hour introduction"],["CalendarDays","ten-sessions-before-an-interview","Ten interview sessions"],["BriefcaseBusiness","six-week-project-path","Six-week project path"],["MessagesSquare","mock-interview","50-minute mock interview"]].map(([s,a,t])=>`<a href="#/plans/${a}">${l(s,21)}${t}${l("ChevronRight",16)}</a>`).join("")}</div>
    <article class="prose">${pe.plan}</article>`,"narrow"),vs()}function vs(){for(let e of T.querySelectorAll("table")){let s=document.createElement("div");s.className="table-scroll",s.tabIndex=0,e.before(s),s.append(e)}for(let e of T.querySelectorAll("pre")){let s=e.querySelector("code");if(!s)continue;let a=document.createElement("div");a.className="code-tools";let t=s.className.replace("language-","");a.innerHTML=`<span>${g(t==="text"?"Expected output":t)}</span>
      <button>${l("Copy",15)}Copy</button>`,e.before(a),a.querySelector("button").onclick=async n=>{let i=n.currentTarget;try{await navigator.clipboard.writeText(s.textContent),i.innerHTML=l("Check",15)+"Copied",setTimeout(()=>{i.innerHTML=l("Copy",15)+"Copy"},2e3)}catch{let r=document.createRange();r.selectNodeContents(s),getSelection().removeAllRanges(),getSelection().addRange(r),ae("Code selected. Use your device\u2019s copy command.")}}}}var E;function te(e){let s=u.completed.has(e.id);return`<button type="button" class="secondary completion" aria-pressed="${s}" data-complete="${e.id}">
    ${l(s?"CircleCheck":"Circle",17)}${s?"Completed":"Mark complete"}</button>`}function Os(e){u.visit(e.id);let s=Ye(e.topic),a=e.sections.slice();a.splice(a.findIndex(r=>r.id==="interview"),0,{id:"quiz",title:"Quiz"});let t=a.map(r=>`<a href="#/lesson/${e.id}/${r.id}" data-jump="${r.id}">${g(r.title)}</a>`).join(""),n=k[k.indexOf(e)-1],i=k[k.indexOf(e)+1];I(e.title,`${Xe("topic/"+e.topic,s.title)}
    <div class="lesson-grid"><article>
    <div class="lesson-meta"><span class="eyebrow">${e.id}</span> \xB7 Lesson ${s.lessons.indexOf(e)+1} of ${s.lessons.length}</div>
    <h1>${g(e.title)}</h1>
    <div class="lesson-toolbar">
      <div class="meta"><span class="pair">${l("Clock3",16)}${e.minutes} min</span>
      <span class="pair">${l("ChartNoAxesColumn",16)}${g(e.level)}</span></div>
      <div class="controls">${re(e)}${te(e)}</div>
    </div>
    <div class="goal"><strong>${l("Target",18)}Learning goal</strong>${g(e.goal)}</div>
    ${e.needs.length?`<div class="needs">Builds on ${e.needs.map(r=>`<a href="#/lesson/${r}" title="${g(R(r).title)}">${r}</a>`).join(", ")}</div>`:""}
    <details class="mobile-jumps"><summary>In this lesson</summary>${t}</details>
    ${a.map(r=>`<section id="${r.id}" class="lesson-part">
      <h2>${g(r.title)}</h2>
      ${r.id==="quiz"?'<div id="quiz-box"></div>':`<div class="prose">${r.html}</div>`}
    </section>`).join("")}
    <div class="end"><div>${te(e)}<a href="${hs}/blob/main/lessons/${e.id}/README.md" target="_blank" rel="noopener">Lesson on GitHub ${l("ArrowUpRight",15)}</a></div>
    <div>${n?`<a class="secondary" href="#/lesson/${n.id}">${l("ArrowLeft",17)}Previous</a>`:""}
    ${i?ne(i,"Next lesson"):'<a class="primary" href="#/progress">My progress</a>'}</div></div>
    </article>
    <nav id="outline" aria-label="Lesson sections">
      <p class="eyebrow">In this lesson</p>${t}
      <a class="return-topic" href="#/topic/${s.id}">${l("List",16)}All topic lessons</a>
    </nav></div>`),E=e,vs(),ks(e,!0)}function js(){if(!E)return;let e=T.querySelectorAll(".lesson-part"),s=e[0];for(let a of e){if(a.getBoundingClientRect().top>150)break;s=a}scrollY+innerHeight>=document.documentElement.scrollHeight-3&&(s=e[e.length-1]),T.querySelectorAll("#outline [data-jump]").forEach(a=>{a.classList.toggle("here",a.dataset.jump===s.id)})}window.addEventListener("scroll",js,{passive:!0});T.addEventListener("click",e=>{e.target.closest("[data-jump]")&&(m(".mobile-jumps").open=!1);let a=e.target.closest("[data-save]"),t=e.target.closest("[data-complete]");if(a){let n=R(a.dataset.save);u.toggleSaved(n.id),location.hash==="#/bookmarks"?Je():(a.outerHTML=re(n),T.querySelector(`[data-save="${n.id}"]`).focus({preventScroll:!0})),ae(u.saved.has(n.id)?"Lesson bookmarked":"Bookmark removed")}else if(t){let n=R(t.dataset.complete);u.toggleComplete(n.id);let i=[...T.querySelectorAll("[data-complete]")],r=i.indexOf(t);i.forEach(y=>{y.outerHTML=te(n)}),T.querySelectorAll("[data-complete]")[r].focus({preventScroll:!0}),ae(u.completed.has(n.id)?"Lesson completed":"Lesson marked incomplete")}else return;V()});function es(){document.querySelector("dialog[open]")?.close(),B(!1);let[e,s,a]=location.hash.replace(/^#\/?/,"").split("/"),t=Ye(s),n=R(s),i=(e==="plans"?s:a)||"";e==="lesson"&&n&&n===E||(E=null,e?e==="topic"&&t?bs(t):e==="lesson"&&n?Os(n):e==="quizzes"?Es():e==="quiz"&&n?Rs(n):e==="bookmarks"?Je():e==="progress"?Ze():e==="plans"?Ds():I("Page not found",gs("Search","Page not found","Choose a topic to continue.")):ws(),T.focus({preventScroll:!0}));let y=e==="lesson"&&n?"topic/"+n.topic:e==="topic"&&t?"topic/"+t.id:e==="quiz"?"quizzes":e;for(let b of H.querySelectorAll("[data-page]"))b.dataset.page===y?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current");let j=H.querySelector('[aria-current="page"]');j&&!U.matches&&j.scrollIntoView({block:"nearest"}),V();let p=i&&document.getElementById(i);p&&T.contains(p)?(p.tabIndex=-1,p.focus({preventScroll:!0}),p.scrollIntoView()):scrollTo(0,0),js()}document.addEventListener("click",e=>{let s=e.target.closest("a");s?.hash&&s.hash===location.hash&&s.target!=="_blank"&&(e.preventDefault(),es())});window.addEventListener("storage",e=>{if(e.key===F){if(u.restore(e.newValue),V(),E)T.querySelectorAll("[data-complete]").forEach(s=>{s.outerHTML=te(E)}),T.querySelector("[data-save]").outerHTML=re(E);else if(location.hash==="#/progress")Ze();else if(location.hash==="#/bookmarks")Je();else if(location.hash==="#/"||!location.hash)ws();else if(location.hash.startsWith("#/topic/")){let s=Ye(location.hash.split("/")[2]);s&&bs(s)}}});is(k,P,u);window.addEventListener("hashchange",es);es();})();
/*! Bundled license information:

lucide/dist/esm/icons/arrow-left.mjs:
lucide/dist/esm/icons/arrow-right.mjs:
lucide/dist/esm/icons/arrow-up-right.mjs:
lucide/dist/esm/icons/book-open.mjs:
lucide/dist/esm/icons/bookmark-check.mjs:
lucide/dist/esm/icons/bookmark.mjs:
lucide/dist/esm/icons/bot.mjs:
lucide/dist/esm/icons/brain-circuit.mjs:
lucide/dist/esm/icons/briefcase-business.mjs:
lucide/dist/esm/icons/calendar-days.mjs:
lucide/dist/esm/icons/chart-no-axes-column.mjs:
lucide/dist/esm/icons/check.mjs:
lucide/dist/esm/icons/chevron-down.mjs:
lucide/dist/esm/icons/chevron-right.mjs:
lucide/dist/esm/icons/circle-check.mjs:
lucide/dist/esm/icons/circle.mjs:
lucide/dist/esm/icons/clipboard-check.mjs:
lucide/dist/esm/icons/clock-3.mjs:
lucide/dist/esm/icons/cloud-cog.mjs:
lucide/dist/esm/icons/code-xml.mjs:
lucide/dist/esm/icons/compass.mjs:
lucide/dist/esm/icons/copy.mjs:
lucide/dist/esm/icons/cpu.mjs:
lucide/dist/esm/icons/database.mjs:
lucide/dist/esm/icons/layers.mjs:
lucide/dist/esm/icons/layout-grid.mjs:
lucide/dist/esm/icons/list-checks.mjs:
lucide/dist/esm/icons/list.mjs:
lucide/dist/esm/icons/map.mjs:
lucide/dist/esm/icons/menu.mjs:
lucide/dist/esm/icons/messages-square.mjs:
lucide/dist/esm/icons/moon.mjs:
lucide/dist/esm/icons/network.mjs:
lucide/dist/esm/icons/panels-top-left.mjs:
lucide/dist/esm/icons/presentation.mjs:
lucide/dist/esm/icons/scan-search.mjs:
lucide/dist/esm/icons/search.mjs:
lucide/dist/esm/icons/shield-check.mjs:
lucide/dist/esm/icons/sun.mjs:
lucide/dist/esm/icons/target.mjs:
lucide/dist/esm/icons/unplug.mjs:
lucide/dist/esm/icons/x.mjs:
lucide/dist/esm/lucide.mjs:
  (**
   * @license lucide v1.96.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)
*/
