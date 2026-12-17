#!/usr/bin/env python3
"""Prepare and validate a manual Copilot-to-commit recommendation handoff."""

import argparse
import hashlib
import json
import re
import shlex
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COMMITLINT_PATH = ROOT / ".commitlintrc.json"
COMMIT_TYPES = ("feat", "fix", "chore", "docs", "style", "refactor", "test")
VERSION_BUMPS = ("patch", "minor", "major")
SCOPE_PATTERN = re.compile(r"[a-z0-9][a-z0-9-]*")
FINGERPRINT_PATTERN = re.compile(r"[0-9a-f]{64}")


def staged_diff_fingerprint() -> str:
    result = subprocess.run(
        ["git", "diff", "--cached", "--binary"],
        cwd=ROOT,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
    )
    if result.returncode:
        detail = result.stderr.decode("utf-8", errors="replace").strip()
        raise RuntimeError(f"Could not read the staged diff: {detail}")
    if not result.stdout:
        raise RuntimeError("No staged changes. Stage the files you want to commit, then try again.")
    return hashlib.sha256(result.stdout).hexdigest()


def build_prompt(basis: str) -> str:
    allowed_types = ", ".join(COMMIT_TYPES)
    return f"""Analyze the staged changes in the open web-register workspace.
Inspect the staged diff and relevant files directly; do not infer intent from filenames.
Do not edit files and do not create a commit.

Choose a Conventional Commit type from: {allowed_types}.
Choose an optional lowercase scope and a concise en-US lowercase subject of at most 72 characters.
Choose the SemVer impact from: patch, minor, major. Use patch for compatible fixes,
minor for backward-compatible user-facing capabilities, and major only for an intentional
breaking change. Explain the decision briefly in the rationale.

Return only one JSON object with exactly these fields:
{{"basis":"{basis}","type":"fix","scope":null,"subject":"lowercase en-US subject","bump":"patch","rationale":"brief reason"}}
"""


def load_commit_rules() -> tuple[set[str], int]:
    try:
        config = json.loads(COMMITLINT_PATH.read_text(encoding="utf-8"))
        allowed_types = config["rules"]["type-enum"][2]
        max_subject_length = config["rules"]["subject-max-length"][2]
    except (OSError, json.JSONDecodeError, KeyError, IndexError, TypeError) as exc:
        raise RuntimeError(f"Could not read commit rules from {COMMITLINT_PATH.name}: {exc}") from exc

    if not isinstance(allowed_types, list) or not all(isinstance(value, str) for value in allowed_types):
        raise RuntimeError("The commit type allow-list in .commitlintrc.json is invalid.")
    if not isinstance(max_subject_length, int) or max_subject_length < 1:
        raise RuntimeError("The subject length rule in .commitlintrc.json is invalid.")
    return set(allowed_types), max_subject_length


def validate_recommendation(response: str, expected_basis: str) -> dict[str, str | None]:
    try:
        recommendation = json.loads(response)
    except json.JSONDecodeError as exc:
        raise ValueError(f"Copilot response is not valid JSON: {exc.msg}") from exc
    if not isinstance(recommendation, dict):
        raise ValueError("Copilot response must be a JSON object.")

    required_fields = {"basis", "type", "scope", "subject", "bump", "rationale"}
    if set(recommendation) != required_fields:
        missing = sorted(required_fields - set(recommendation))
        extra = sorted(set(recommendation) - required_fields)
        details = []
        if missing:
            details.append(f"missing: {', '.join(missing)}")
        if extra:
            details.append(f"unexpected: {', '.join(extra)}")
        raise ValueError(f"Copilot response fields are invalid ({'; '.join(details)}).")

    basis = recommendation["basis"]
    if not isinstance(basis, str) or not FINGERPRINT_PATTERN.fullmatch(basis):
        raise ValueError("The basis field must be a 64-character lowercase SHA-256 fingerprint.")
    if basis != expected_basis:
        raise ValueError("The staged diff changed after the prompt was generated. Generate a new prompt.")

    allowed_types, max_subject_length = load_commit_rules()
    commit_type = recommendation["type"]
    if not isinstance(commit_type, str) or commit_type not in allowed_types:
        raise ValueError(f"Commit type must be one of: {', '.join(sorted(allowed_types))}.")

    scope = recommendation["scope"]
    if scope is not None and (
        not isinstance(scope, str) or not SCOPE_PATTERN.fullmatch(scope)
    ):
        raise ValueError("Scope must be null or lowercase letters, numbers, and hyphens.")

    subject = recommendation["subject"]
    if not isinstance(subject, str) or not subject or subject != subject.strip():
        raise ValueError("Subject must be a non-empty string without surrounding whitespace.")
    if "\n" in subject or "\r" in subject or subject != subject.lower():
        raise ValueError("Subject must be a single lowercase line.")
    if len(subject) > max_subject_length:
        raise ValueError(f"Subject must not exceed {max_subject_length} characters.")

    bump = recommendation["bump"]
    if not isinstance(bump, str) or bump not in VERSION_BUMPS:
        raise ValueError(f"Version bump must be one of: {', '.join(VERSION_BUMPS)}.")

    rationale = recommendation["rationale"]
    if not isinstance(rationale, str) or not rationale.strip() or len(rationale) > 500:
        raise ValueError("Rationale must be a non-empty string of at most 500 characters.")
    if "\n" in rationale or "\r" in rationale:
        raise ValueError("Rationale must be a single line.")

    return {
        "basis": basis,
        "type": commit_type,
        "scope": scope,
        "subject": subject,
        "bump": bump,
        "rationale": rationale.strip(),
    }


def format_commit_command(recommendation: dict[str, str | None]) -> str:
    return shlex.join(commit_arguments(recommendation))


def commit_arguments(recommendation: dict[str, str | None]) -> list[str]:
    scope = recommendation["scope"]
    commit_type = recommendation["type"]
    title = f"{commit_type}({scope}): {recommendation['subject']}" if scope else f"{commit_type}: {recommendation['subject']}"
    return [
        "git",
        "commit",
        "-m",
        title,
        "-m",
        str(recommendation["rationale"]),
        "-m",
        f"Version-Bump: {recommendation['bump']}",
    ]


def recommendation_cache_path() -> Path:
    result = subprocess.run(
        ["git", "rev-parse", "--git-path", "commit-agent-recommendation.json"],
        cwd=ROOT,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        check=False,
    )
    if result.returncode:
        raise RuntimeError(f"Could not locate Git metadata: {result.stderr.strip()}")
    path = Path(result.stdout.strip())
    return path if path.is_absolute() else ROOT / path


def save_recommendation(recommendation: dict[str, str | None]):
    try:
        recommendation_cache_path().write_text(
            json.dumps(recommendation, indent=2) + "\n",
            encoding="utf-8",
        )
    except OSError as exc:
        raise RuntimeError(f"Could not save the validated recommendation: {exc}") from exc


def apply_saved_recommendation() -> int:
    cache_path = recommendation_cache_path()
    try:
        response = cache_path.read_text(encoding="utf-8")
    except OSError as exc:
        raise RuntimeError(f"No validated recommendation is available: {exc}") from exc

    recommendation = validate_recommendation(response, staged_diff_fingerprint())
    result = subprocess.run(commit_arguments(recommendation), cwd=ROOT, check=False)
    if result.returncode:
        print("[commit-agent] Git commit failed; the validated recommendation was kept.", file=sys.stderr)
        return result.returncode

    try:
        cache_path.unlink()
    except OSError as exc:
        print(f"[commit-agent] Commit succeeded, but recommendation cleanup failed: {exc}", file=sys.stderr)
        return 1
    print("[commit-agent] Commit completed.")
    return 0


def read_response(args: argparse.Namespace) -> str:
    if args.response is not None:
        return args.response
    try:
        return Path(args.response_file).read_text(encoding="utf-8")
    except OSError as exc:
        raise RuntimeError(f"Could not read response file: {exc}") from exc


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    subparsers = parser.add_subparsers(dest="command", required=True)
    subparsers.add_parser("prompt", help="print a Copilot prompt for the staged diff")

    result_parser = subparsers.add_parser("result", help="validate Copilot JSON and print a commit command")
    response_group = result_parser.add_mutually_exclusive_group(required=True)
    response_group.add_argument("--response", help="Copilot's raw JSON response")
    response_group.add_argument("--response-file", help="path to a file containing Copilot's raw JSON response")
    subparsers.add_parser("apply", help="commit the previously validated recommendation")

    args = parser.parse_args(argv)
    try:
        if args.command == "apply":
            return apply_saved_recommendation()

        basis = staged_diff_fingerprint()
        if args.command == "prompt":
            print(build_prompt(basis))
            return 0

        recommendation = validate_recommendation(read_response(args), basis)
        save_recommendation(recommendation)
        print(f"Recommendation: {recommendation['rationale']}")
        print("Review and run this command when ready:")
        print(format_commit_command(recommendation))
        print("Or run `yarn commit:apply` to create the commit.")
        return 0
    except (RuntimeError, ValueError) as exc:
        print(f"[commit-agent] ERROR: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
