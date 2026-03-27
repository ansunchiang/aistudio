#!/usr/bin/env python3
"""Install a post-commit hook that pushes commits automatically."""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
from pathlib import Path


HOOK_SENTINEL = "# Managed by github-auto-sync"


def git_dir(repo: Path) -> Path:
    result = subprocess.run(
        ["git", "rev-parse", "--git-dir"],
        cwd=repo,
        text=True,
        capture_output=True,
        check=False,
    )
    if result.returncode != 0:
        print(result.stderr.strip(), file=sys.stderr)
        raise SystemExit(f"[ERROR] {repo} is not a Git repository")
    return (repo / result.stdout.strip()).resolve()


def hook_body(repo: Path, script_path: Path) -> str:
    repo_path = repo.resolve()
    script = script_path.resolve()
    return f"""#!/bin/sh
{HOOK_SENTINEL}
set -eu

REPO_PATH="{repo_path}"
SCRIPT_PATH="{script}"

if [ ! -f "$SCRIPT_PATH" ]; then
  echo "[github-auto-sync] missing script: $SCRIPT_PATH" >&2
  exit 1
fi

python3 "$SCRIPT_PATH" --repo "$REPO_PATH" --push-only --skip-pull
"""


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Install the github-auto-sync post-commit hook.")
    parser.add_argument("--repo", default=".", help="Path to the Git repository. Defaults to the current directory.")
    parser.add_argument(
        "--script-path",
        default=str(Path(__file__).with_name("git_auto_sync.py")),
        help="Path to git_auto_sync.py. Defaults to the sibling script.",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    repo = Path(args.repo).expanduser().resolve()
    script_path = Path(args.script_path).expanduser().resolve()

    if not script_path.exists():
        raise SystemExit(f"[ERROR] Sync script not found: {script_path}")

    hooks_dir = git_dir(repo) / "hooks"
    hooks_dir.mkdir(parents=True, exist_ok=True)
    hook_file = hooks_dir / "post-commit"

    if hook_file.exists():
        existing = hook_file.read_text()
        if HOOK_SENTINEL not in existing:
            raise SystemExit(
                f"[ERROR] Refusing to overwrite existing hook without sentinel: {hook_file}"
            )

    hook_file.write_text(hook_body(repo, script_path))
    os.chmod(hook_file, 0o755)
    print(f"[OK] Installed post-commit hook at {hook_file}")


if __name__ == "__main__":
    main()
