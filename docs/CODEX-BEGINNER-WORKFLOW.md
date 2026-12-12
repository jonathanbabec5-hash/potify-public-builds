# Your first Codex session: one small change you can verify

Start with what you want to happen, in your own words. You don't need to know which file to edit. A good first session ends with one thing you can check yourself and a short explanation of what Codex did to get there.

## 1. Pick the simplest tool that can finish the job

| If you need… | Start with… |
| --- | --- |
| A rewrite, explanation, or plan with no repository changes | Chat or the editor you already use. |
| One known typo, with an obvious correction | GitHub's file editor on a review branch if available. |
| An answer from existing logs or a repeatable check | Read the relevant log or run the existing check; ask Codex to explain the result if needed. |
| To find the right code, change it and prove it works | Codex, with the relevant repository and one expected result. |
| The same multi-step recipe across multiple projects | A skill once the recipe has worked; a plugin only if distribution or a missing tool warrants it. |

A **repository** holds the project's files and their history. A **branch** is a separate line of work; a **commit** is a saved checkpoint. A **pull request (PR)** lets someone review the proposed changes before they become part of the main branch. Opening a PR and deploying the project are different actions.

A **skill** is a reusable recipe, often a folder with a `SKILL.md` file. **AGENTS.md** holds instructions for working in a repository. A **plugin** packages skills and can also provide tools for a connected service. Install only what solves a named problem; read what it can access and whether it can write, run commands or incur charges. A project instruction or a plugin does not grant account access or approval. See [OpenAI's skills guide](https://developers.openai.com/codex/skills) and [plugin architecture](https://developers.openai.com/plugins/concepts/plugins).

**On iPhone:** start by opening the repo and the relevant example or issue. Copy the starter prompt below into the Codex workflow you already have access to. Review the proposed files, screenshot or test summary and PR in the browser. You don't need a terminal to learn the process. If your available surface can't run the test, ask for evidence from an authorized workspace, or do the read-only walkthrough. Don't assume an installed tool on one device is available on another.

## 2. Give Codex a brief, not an implementation

Copy this and fill in what you know. “I don't know yet” is fine.

```text
I'm new to coding. Explain this in regular English as you go.

Project / branch or link:
What I see now (one example, screenshot, or error):
What I want to happen instead, and who needs it:
How I should be able to check it:
Do not change:
Do not deploy, spend, add a dependency, or use production data without asking.

Read the repo instructions and existing tests first. Before editing, tell me
what you think I asked for, what you'd inspect, what counts as done, and
whether a simpler tool would do. Ask me only about decisions that change
what gets built; look up facts you can find yourself.

Start with the smallest useful change. At each checkpoint tell me:
what you did, what you found, what you will do next, and whether you need me.
Keep logs short. If you're blocked or retrying, say why before widening scope.
At the end give me the changed files, test command and result, one way to
check it myself, anything unverified, and usage only if measured.
```

A setup question should describe the trade-off and recommend a choice. For example, “Should the warning appear only when a clip actually lacks expected sound? I recommend leaving deliberate silence alone.” If working with a second model, give it the brief and ask it to challenge a named risk; don't make both agents read and rewrite the whole plan. If Gemini helps you shape your first prompt, carry forward the decisions in the brief, not the full discussion. Start with one Codex session; add a reviewer only when a second opinion could change the result.

## 3. What happens during the run

| Checkpoint | What Codex is actually doing | What you need to do |
| --- | --- | --- |
| **Understand** | Reads nearby files and tests, looks for a match to your example, and names the smallest useful change. | Confirm the intended behavior if there's a meaningful choice. You don't need to approve ordinary reading. |
| **Plan** | Writes down one observable check, what it won't touch, and the first step. | Say whether that check would satisfy you. Decide on any permission, cost, or scope changes. |
| **Build** | Edits only the agreed area on a branch or review copy, then runs a targeted check. | Usually nothing. If a dependency, credential, or production access is needed, decide whether to permit it. Never paste secrets into the brief. |
| **Verify** | Runs the most relevant test or a concrete before/after example, reviews the diff (the proposed changes), and distinguishes what ran from what didn't. | Try the single user-facing check from your phone where practical. Decide whether to merge or deploy separately. |
| **Review usage** | Records measured usage and the result, then identifies one thing to do differently. | Judge whether the result solved your problem, and compare with a simpler route next time. |

Ask for a **small / medium / large** processing estimate before starting, with reasons: files or media to inspect, commands to run, rounds of verification, and any external jobs. These are estimates, not token promises. A single short instruction can still require substantial processing if it asks Codex to read many files or keep retrying. For work that spans sessions, leave one dated handoff with the current branch or PR, proof, open question, and single next step.

## 4. Measure useful work, not how long the answer was

Track **model usage**, **elapsed time**, and **external work** separately. A token measures text or other model input/output, not a CPU second. A video render, test suite, or third-party API can take time or money independently. Record retries and other model sessions in the task boundary, and note any activity you cannot attribute.

- **Phone-first:** use the usage numbers your account actually exposes. If you only have an allowance or credit snapshot, record it with the timestamp; don't convert it to task tokens. An account-wide before/after delta is only a rough proxy when no other work was running. If task usage isn't exposed, write **not available**.
- **Optional CLI measurement:** in an already authorized workspace, [`codex exec --json`](https://developers.openai.com/codex/noninteractive) can report usage on `turn.completed` events. Record the observed input, cached input and output, plus model and setting; keep raw event logs private because they may contain workspace details. Add input plus output for a comparable total; don't add cached input or reasoning output again when they're reported as subsets. If some turns, retries or agents aren't included, label the measurement partial.
- **Coins, credits and dollars are different:** usage depends on the model and task; cached and uncached input can be priced differently. Don't present the token total as a bill. Check [OpenAI's current usage guidance](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan) for your account. The [desktop usage view](https://help.openai.com/en/articles/20001478-reviewing-work-and-codex-usage-and-using-personal-analytics-in-chatgpt-desktop) is documented for eligible workspaces; don't promise that view on iPhone.

### Post-run scorecard

Score the **workflow**, not the person. Choose a fair baseline from a comparable successful run on the same scope, model and settings. Compare the complete task, including rework, not just the cheapest turn.

| Component | Points |
| --- | --- |
| Outcome | **50** if all agreed checks pass; **25** if the result is useful but a material check is still open; **0** if the essential result failed. |
| Token efficiency | For fully verified, comparable, measured runs: **30 × min(1, baseline tokens ÷ actual tokens)**. If the outcome is incomplete or the measurement/baseline isn't reliable, mark this component **unscored** and don't report a total out of 100. |
| Handoff | **10** for reproducible evidence (exact test/result or before/after), **10** for scope, caveats and one clear next step in plain English. |

If the agreed boundary was breached, mark the run **not acceptable** regardless of points. Don't use a low token count to excuse missing tests. As a separate judgment, compare human effort, elapsed time, external cost, and the risk of rework against doing it manually or using an existing tool. Keep estimated alternatives labeled as estimates, not measured savings.

**Example, invented numbers:** comparable baseline 12,000 tokens; actual 18,000; all checks pass and the handoff is complete: 50 + 20 + 20 = **90/100**. Improvement to try: point Codex at the known test first instead of having it inventory the whole repo. If the task was a known typo and GitHub's editor could meet the same check, use that next time regardless of the score.

```text
Goal / acceptance check:
Result and proof:
Model / effort / tool surface:
Measured input / cached input / output / coverage:
Elapsed / human time / external jobs and confirmed charges:
Outcome __/50 | token efficiency __/30 or unscored | handoff __/20
Where we repeated work:
Cheapest credible alternative, and what it would miss:
One change to try next time:
```

## 5. A real POTIFY practice task

Use the public [VibeEdit test file](../examples/vibeedit-workflow/tests/test_storyboard.py) and [export checker](../examples/vibeedit-workflow/src/export_check.py). Ask Codex, read-only: “Why can a video with a loud opening still fail the audio check? Point to the test, and tell me what it proves in two sentences.” The test uses a synthetic sample with sound at the start and a later window that requires sound. The visible result should be an explanation with file links, no code change, no generation and no live media. For a second exercise, propose one new synthetic case and ask for a review branch, then compare the test proof and effort with inspecting the test directly. Don't confuse decoded audio with a real iPhone playback check.

## 6. Turn a proven workflow into a reusable skill in three passes

1. **Learn where people get stuck.** Run the read-only VibeEdit exercise with a beginner. Record which term or checkpoint needed explaining. Use [Matt Pocock's grilling](https://github.com/mattpocock/skills/blob/1fffdf0c54d934d4cde43044cdf7477ec5284dfd/skills/productivity/grilling/SKILL.md) as a reference for resolving only meaningful design decisions before acting.
2. **Test one verified change.** Write down the outcome and first small end-to-end task. Run it once unaided and once with the checklist where practical, recording the same acceptance checks and usage boundaries. Adapt the ideas from [to-spec](https://github.com/mattpocock/skills/blob/1fffdf0c54d934d4cde43044cdf7477ec5284dfd/skills/engineering/to-spec/SKILL.md) and [to-tickets](https://github.com/mattpocock/skills/blob/1fffdf0c54d934d4cde43044cdf7477ec5284dfd/skills/engineering/to-tickets/SKILL.md) in private notes; no automatic publication to a tracker.
3. **Package only what held up.** Put the checkpoints and stop rules in a short `SKILL.md`; leave the prompt, scorecard and examples in separate editable files. Try it on a second POTIFY project to check that it transfers. Carry start state and proof forward with [handoff](https://github.com/mattpocock/skills/blob/1fffdf0c54d934d4cde43044cdf7477ec5284dfd/skills/productivity/handoff/SKILL.md). Package a plugin only if it saves real setup or needs a trusted integration. Check the license and review instructions, scripts and permissions before importing any upstream skill. These are references, not bundled code or permission to install anything.
