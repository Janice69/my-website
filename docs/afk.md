# Running agents while you're away (AFK)

AFK means: you write and approve the request, the agent runs the loop alone, and you come back
to a pull request to review. The **two approvals stay with you**: the spec before, the pull
request after.

## Before any AFK run
- [ ] The spec is approved (`Status: approved` in `.scratch/<feature>/spec.md`), or the issue has clear "Done when" lines.
- [ ] The test commands in `CLAUDE.md` are filled in and pass on `main`.
- [ ] `.claude/settings.json` guardrails are in place, **unchanged**.
- [ ] Only test data is reachable from your machine or the environment.
- [ ] **The folder is trusted:** open Claude Code in it once (`claude`) and accept the trust question. Until then, Claude ignores the project's allow list, and the run stalls on the first command.
- [ ] **The command-line tool is signed in:** `claude auth login`. For long or scheduled unattended runs, `claude setup-token` creates a longer-lasting sign-in.

## Option 1: on your laptop, unattended (works with any repo, including Azure DevOps)

Run it in its own copy of the project (a git **worktree**), so your own work isn't touched:

```bash
git worktree add ../myapp-afk -b feature/<slug>
```

```bash
cd ../myapp-afk && claude -p "/sdlc .scratch/<slug>" --permission-mode acceptEdits --max-budget-usd 10 --mcp-config .mcp.json
```

- `-p` runs without a chat window. The run summary lands in `.scratch/<slug>/run-summary.md`.
- `--max-budget-usd 10` is a hard spending cap: the run stops when it's reached. Pick a figure you're comfortable with.
- `--mcp-config .mcp.json` loads the browser tool that `/test-e2e` needs.
- `acceptEdits` lets it change files without asking. **Commands still follow `.claude/settings.json`**: the allow list runs, the deny list and `guard.py` block, and anything in the `ask` list (e.g. `npm install`, `git push`) stops the run, which is the point.
- **Never** add `--dangerously-skip-permissions`. `guard.py` blocks it anyway.
- To allow pushing the feature branch in AFK runs, add `"Bash(git push -u origin feature/:*)"` to `allow` in your own `.claude/settings.local.json`. Pushing to `main` stays blocked by `guard.py`.

## Option 2: from a GitHub issue (GitHub repos only)

The agent runs on GitHub's own computers (GitHub Actions), then opens a pull request:
- **Claude GitHub app** (`.github/workflows/claude.yml`): open an issue with the Feature, Bug or Chore form and Claude starts by itself, because the form adds the `agent` label. You can also add that label to any issue, or write `@claude` in an issue or comment. Claude runs `/sdlc`, reports back on the issue, and opens a pull request. Only the repository owner (you) can start a run. Each issue filed this way uses Claude credits. To file one without starting Claude, remove the `agent` label before you submit it.
- **Review and merge** the pull request yourself. The agent never approves or merges. Want a change? Comment `@claude <what to change>` on the pull request.
- Setup, once per repository: install the Claude GitHub app, add the `CLAUDE_CODE_OAUTH_TOKEN` repository secret (`claude setup-token`), and create the `agent` label. This repo has all three.
- **Claude Code cloud sessions or `/schedule`:** start the run from the Claude app.

Check with IT before putting work code on GitHub or in the cloud.

## Limits (from /sdlc)
At most 3 test-fix attempts, 2 review rounds, about 3 hours, or 40 commits per run. Hitting
any limit stops the run and writes what's left to `run-summary.md`.

## When you come back
1. Read `.scratch/<feature>/run-summary.md`. Start with **Needs the owner**.
2. Read the pull request's **Explained simply** section.
3. Check the agent activity log if something looks odd: `logs/agent/<date>-<session>.jsonl`.
4. Approve and merge, or comment and run `/sdlc` again.
