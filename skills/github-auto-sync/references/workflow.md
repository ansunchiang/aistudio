# GitHub Auto Sync Workflow

## Prerequisites

- The target folder must already be a Git repository.
- The repository should have a reachable `origin` remote that points to GitHub.
- The user should already have authentication configured, such as SSH keys or Git credential manager.

## Recommended setup order

1. Inspect remotes with `git remote -v`.
2. Install the hook with `python3 scripts/install_git_hook.py --repo /path/to/repo`.
3. If the branch is new, run the first sync with `python3 scripts/git_auto_sync.py --repo /path/to/repo --set-upstream`.
4. After that, ordinary commits will trigger automatic push attempts through the hook.

## Operational notes

- `git_auto_sync.py` is conservative by design.
- It never force-pushes.
- It never runs `git reset`.
- It stops when `origin` is missing.
- It stops when the current branch has no upstream and `--set-upstream` was not provided.

## Troubleshooting

### `Remote 'origin' is not configured`

Add the remote first, for example:

```bash
git remote add origin git@github.com:OWNER/REPO.git
```

### `Branch has no upstream`

Run:

```bash
python3 scripts/git_auto_sync.py --repo /path/to/repo --set-upstream
```

### Push rejected

The remote branch likely moved ahead. Pull, resolve any conflicts, and rerun the sync command. Do not force-push unless the user explicitly asks for that workflow.
