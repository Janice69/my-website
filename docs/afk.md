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

You write the request as a GitHub issue. The agent runs the whole loop on GitHub's own
computers (GitHub Actions) and reports back on the issue. Your laptop can be off.

**How a request flows**

1. Open an issue with the **Feature**, **Bug** or **Chore** form. The form adds the `feature`,
   `bug` or `chore` label, and that label decides the agent's route through `/sdlc`
   (a feature gets a spec and a design; a bug or chore gets a short `issue.md`).
2. Read it over. Make sure the "Acceptance criteria" or "Done when" lines say what you want.
   Never add the label to an issue you haven't read: anyone can open an issue on a public
   repository, and the agent treats the issue's text as your approved request.
3. Add the **`claude`** label. That is your "go", and counts as approving the request.
4. The agent posts a comment on the issue and ticks it off stage by stage.
5. When it's finished, the agent opens a pull request that closes the issue, and its comment
   says what it built, in plain English, the check results, anything that needs you, and a
   link to the pull request.
6. Read the pull request and merge it if you're happy. **The agent never approves or merges.**
   That stays with you.

Want a change? Comment `@claude <what to change>` on the **pull request**, so the agent keeps
working on the same branch. (An `@claude` comment on the issue starts again on a fresh branch.)
If the agent asked questions instead of building, add the answers to the issue, then remove and
re-add the `claude` label.

**One-time setup** (about 10 minutes, needs admin rights on the repository)

1. Install the [Claude GitHub App](https://github.com/apps/claude) on the repository.
2. On your laptop, run `claude setup-token` and copy the token it prints. It uses your Claude
   subscription. (Paying per use with an API key works too: see the comment at the top of
   `.github/workflows/claude.yml`.)
3. In the repository on GitHub: **Settings → Secrets and variables → Actions → New repository
   secret**. Name it `CLAUDE_CODE_OAUTH_TOKEN` and paste the token. Never put it in a file.
4. In **Issues → Labels**, create a label called `claude`.
5. Merge the pull request that adds `.github/workflows/claude.yml`.

Things to know:
- Only people with write access to the repository can start the agent.
- Each run uses your Claude subscription and GitHub Actions minutes (free on public
  repositories, a monthly allowance on private ones).
- A run stops after 2 hours. The `/sdlc` limits below still apply.
- The browser tests (`/test-e2e`) don't run on GitHub. The agent lists them for you to run.

Other cloud options: a Claude Code cloud session or `/schedule`, started from the Claude app.

Check with IT before putting work code on GitHub or in the cloud.

## Limits (from /sdlc)
At most 3 test-fix attempts, 2 review rounds, about 3 hours, or 40 commits per run. Hitting
any limit stops the run and writes what's left to `run-summary.md`.

## When you come back
1. Read `.scratch/<feature>/run-summary.md`. Start with **Needs the owner**.
2. Read the pull request's **Explained simply** section.
3. Check the agent activity log if something looks odd: `logs/agent/<date>-<session>.jsonl`.
4. Approve and merge, or comment and run `/sdlc` again.
