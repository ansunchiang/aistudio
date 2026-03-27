---
name: github-auto-sync
description: Set up and operate safe automatic GitHub syncing for Git repositories. Use when Codex needs to create or update a reusable skill for auto-committing, auto-pushing, installing Git hooks, or guiding repository sync workflows with GitHub remotes.
---

# GitHub Auto Sync

Install a lightweight auto-sync workflow for Git repositories that push changes to GitHub with minimal manual steps. Prefer the bundled scripts over ad-hoc shell commands so the setup stays repeatable and safer.

## Quick Start

Use the scripts in `scripts/`:

- `install_git_hook.py`: install a `post-commit` hook that pushes every new commit automatically
- `git_auto_sync.py`: stage, commit, pull with rebase, and push in one command; or push-only for hook usage

When the user wants "automatic sync", set up both pieces:

1. Confirm the repository is already a Git repo.
2. Confirm `origin` exists and the user has GitHub credentials configured.
3. Install the hook with `scripts/install_git_hook.py`.
4. Use `scripts/git_auto_sync.py` for the initial commit-and-push flow if there are uncommitted changes.

## Workflow

### 1. Inspect the repository

Check:

- `git rev-parse --show-toplevel`
- `git remote -v`
- `git branch --show-current`
- `git status --short`

If there is no `origin`, stop and ask the user to provide or configure the GitHub remote first. Do not invent a remote URL.

### 2. Install automatic push behavior

Run:

```bash
python3 scripts/install_git_hook.py --repo /path/to/repo
```

This writes `.git/hooks/post-commit` so future commits automatically trigger a push attempt. The hook is intentionally push-only and does not create new commits.

### 3. Sync current changes

If the repository already has local changes, run:

```bash
python3 scripts/git_auto_sync.py --repo /path/to/repo
```

This flow:

1. stages all changes with `git add -A`
2. creates a timestamped commit if there is anything to commit
3. pulls with `--rebase --autostash` when the current branch has an upstream
4. pushes to the tracked upstream, or to `origin <branch>` when `--set-upstream` is provided

### 4. Handle failures conservatively

If push or rebase fails:

- report the exact Git error
- do not reset, force-push, or rewrite history unless the user explicitly asks
- explain the likely next action, such as setting an upstream branch or resolving conflicts

## Script Guide

### `scripts/install_git_hook.py`

Use this to install the repo-local automation. It is safe to rerun; it replaces only the hook it manages.

Common usage:

```bash
python3 scripts/install_git_hook.py --repo /path/to/repo
```

### `scripts/git_auto_sync.py`

Default mode is "auto commit, then sync". Good for:

- "把当前改动自动提交并推到 GitHub"
- "一键同步这个仓库"

Hook mode is `--push-only`. Good for:

- post-commit hooks
- existing repos where commits are already created elsewhere

Optional flags:

- `--message "..."`: custom commit message
- `--set-upstream`: first push for a new branch
- `--push-only`: skip staging and commit creation
- `--skip-pull`: avoid `git pull --rebase` before push

## Resources

If the user needs setup details or troubleshooting guidance, read [references/workflow.md](references/workflow.md).
