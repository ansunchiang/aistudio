#!/usr/bin/env python3
"""Safely sync a Git repository to its remote."""

from __future__ import annotations

import argparse
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path


def run_git(repo: Path, *args: str, check: bool = True) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        ["git", *args],
        cwd=repo,
        text=True,
        capture_output=True,
        check=check,
    )


def fail(message: str, details: str | None = None, code: int = 1) -> None:
    print(f"[ERROR] {message}", file=sys.stderr)
    if details:
        print(details.strip(), file=sys.stderr)
    raise SystemExit(code)


def ensure_repo(repo: Path) -> None:
    result = run_git(repo, "rev-parse", "--show-toplevel", check=False)
    if result.returncode != 0:
        fail(f"{repo} is not a Git repository", result.stderr)


def current_branch(repo: Path) -> str:
    result = run_git(repo, "branch", "--show-current", check=False)
    branch = result.stdout.strip()
    if not branch:
        fail("Cannot determine the current branch. Detached HEAD is not supported for auto sync.")
    return branch


def has_origin(repo: Path) -> bool:
    result = run_git(repo, "remote", "get-url", "origin", check=False)
    return result.returncode == 0 and bool(result.stdout.strip())


def upstream_ref(repo: Path) -> str | None:
    result = run_git(repo, "rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{u}", check=False)
    if result.returncode != 0:
        return None
    return result.stdout.strip() or None


def worktree_dirty(repo: Path) -> bool:
    result = run_git(repo, "status", "--porcelain", check=False)
    return bool(result.stdout.strip())


def staged_changes_exist(repo: Path) -> bool:
    result = run_git(repo, "diff", "--cached", "--quiet", check=False)
    return result.returncode == 1


def create_commit(repo: Path, message: str) -> bool:
    if not worktree_dirty(repo):
        print("[INFO] No local changes detected.")
        return False

    run_git(repo, "add", "-A")
    if not staged_changes_exist(repo):
        print("[INFO] No staged changes to commit after git add -A.")
        return False

    result = run_git(repo, "commit", "-m", message, check=False)
    if result.returncode != 0:
        fail("Failed to create commit.", "\n".join(part for part in [result.stdout, result.stderr] if part))

    print(result.stdout.strip())
    return True


def pull_rebase(repo: Path, upstream: str) -> None:
    remote, branch = upstream.split("/", 1)
    result = run_git(repo, "pull", "--rebase", "--autostash", remote, branch, check=False)
    if result.returncode != 0:
        fail(
            f"Failed to rebase onto {upstream}. Resolve the Git issue and rerun.",
            "\n".join(part for part in [result.stdout, result.stderr] if part),
        )
    output = result.stdout.strip()
    if output:
        print(output)


def push(repo: Path, branch: str, upstream: str | None, set_upstream: bool) -> None:
    if upstream:
        remote, remote_branch = upstream.split("/", 1)
        args = ["push", remote, f"HEAD:{remote_branch}"]
    else:
        if not set_upstream:
            fail(
                f"Branch '{branch}' has no upstream. Rerun with --set-upstream after verifying origin is correct."
            )
        args = ["push", "--set-upstream", "origin", branch]

    result = run_git(repo, *args, check=False)
    if result.returncode != 0:
        fail("Push failed.", "\n".join(part for part in [result.stdout, result.stderr] if part))

    output = result.stdout.strip()
    if output:
        print(output)
    print("[OK] Repository is synced.")


def default_message() -> str:
    timestamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
    return f"chore: auto sync {timestamp}"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Stage, commit, and push a Git repository safely.")
    parser.add_argument("--repo", default=".", help="Path to the Git repository. Defaults to the current directory.")
    parser.add_argument("--message", default=default_message(), help="Commit message used when creating a commit.")
    parser.add_argument("--set-upstream", action="store_true", help="Set upstream to origin/<branch> on first push.")
    parser.add_argument("--push-only", action="store_true", help="Skip staging and commit creation; only push HEAD.")
    parser.add_argument("--skip-pull", action="store_true", help="Skip git pull --rebase before pushing.")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    repo = Path(args.repo).expanduser().resolve()

    ensure_repo(repo)
    if not has_origin(repo):
        fail("Remote 'origin' is not configured. Add the GitHub remote before running auto sync.")

    branch = current_branch(repo)
    upstream = upstream_ref(repo)

    if not args.push_only:
        create_commit(repo, args.message)

    if upstream and not args.skip_pull:
        pull_rebase(repo, upstream)

    push(repo, branch, upstream, args.set_upstream)


if __name__ == "__main__":
    main()
