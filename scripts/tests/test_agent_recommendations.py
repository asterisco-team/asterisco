import json
import sys
import tempfile
import unittest
from pathlib import Path
from subprocess import CompletedProcess
from unittest.mock import patch

from scripts.commit_helper import main as commit_helper_main
from scripts.bump_version import decide_by_diff, save_version
from scripts.commit_agent_bridge import (
    apply_saved_recommendation,
    build_prompt,
    format_commit_command,
    validate_recommendation,
)
from scripts.release_recommendation import version_bump_from_messages


class VersionBumpTrailerTests(unittest.TestCase):
    def test_strongest_declared_bump_wins(self):
        messages = (
            "fix: correct form behavior\n\nVersion-Bump: patch\n\0"
            "feat: add signup guidance\n\nVersion-Bump: minor\n"
        )
        self.assertEqual(version_bump_from_messages(messages), "minor")

    def test_no_trailer_uses_existing_heuristic(self):
        self.assertIsNone(version_bump_from_messages("docs: clarify signup instructions"))

    def test_auto_placeholder_uses_existing_heuristic(self):
        message = "docs: clarify signup instructions\n\nVersion-Bump: auto\n"
        self.assertIsNone(version_bump_from_messages(message))

    def test_trailer_mentioned_in_body_is_ignored(self):
        message = (
            "docs: explain release process\n\n"
            "Use `Version-Bump: major` only as an example.\n"
        )
        self.assertIsNone(version_bump_from_messages(message))

    def test_agent_recommendation_overrides_file_based_heuristic(self):
        with (
            patch("scripts.bump_version.get_last_tag", return_value="v1.0.0"),
            patch("scripts.bump_version.get_changed_files", return_value=([], ["src/legacy.jsx"], [])),
            patch(
                "scripts.bump_version.get_commits_log",
                return_value="refactor: remove legacy page\n\nVersion-Bump: patch\n",
            ),
        ):
            self.assertEqual(decide_by_diff(), "patch")

    def test_invalid_trailer_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "expected auto, patch, minor, or major"):
            version_bump_from_messages("feat: change signup\n\nVersion-Bump: critical")


class VersionFileTests(unittest.TestCase):
    def test_save_version_updates_readme_version_line(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            root = Path(temp_dir)
            package_path = root / "package.json"
            version_js_path = root / "src" / "version.js"
            readme_path = root / "README.md"
            package_path.write_text('{"version": "0.0.0"}', encoding="utf-8")
            readme_path.write_text(
                "# Asterisco Web Registration\n\n"
                "Current version: 0.0.0\n\n"
                "Project description.\n",
                encoding="utf-8",
            )

            with (
                patch("scripts.bump_version.PKG_PATH", package_path),
                patch("scripts.bump_version.VERSION_JS_PATH", version_js_path),
                patch("scripts.bump_version.README_PATH", readme_path),
            ):
                save_version("1.2.3")

            self.assertIn("Current version: 1.2.3", readme_path.read_text(encoding="utf-8"))
            self.assertIn('"version": "1.2.3"', package_path.read_text(encoding="utf-8"))


class CommitHookTests(unittest.TestCase):
    def test_default_auto_placeholder_is_added(self):
        original = "fix(signup): correct age field behavior\n"
        with tempfile.TemporaryDirectory() as temp_dir:
            message_path = Path(temp_dir) / "COMMIT_EDITMSG"
            message_path.write_text(original, encoding="utf-8")
            with (
                patch.object(sys, "argv", ["commit_helper.py", str(message_path)]),
                patch(
                    "scripts.commit_helper.build_suggestions",
                    return_value=("fix(signup): correct age field behavior", [], 100, "test"),
                ),
            ):
                commit_helper_main()
            self.assertEqual(
                message_path.read_text(encoding="utf-8"),
                "fix(signup): correct age field behavior\n\nVersion-Bump: auto\n",
            )

    def test_agent_release_trailer_and_body_are_preserved(self):
        original = (
            "feat(signup): clarify age requirements\n\n"
            "Explain the user-facing addition.\n"
            "Version-Bump: minor\n"
        )
        with tempfile.TemporaryDirectory() as temp_dir:
            message_path = Path(temp_dir) / "COMMIT_EDITMSG"
            message_path.write_text(original, encoding="utf-8")
            with (
                patch.object(sys, "argv", ["commit_helper.py", str(message_path)]),
                patch(
                    "scripts.commit_helper.build_suggestions",
                    return_value=("feat(signup): clarify age requirements", [], 100, "test"),
                ),
            ):
                commit_helper_main()
            self.assertEqual(message_path.read_text(encoding="utf-8"), original)


class CommitAgentBridgeTests(unittest.TestCase):
    basis = "a" * 64

    def test_prompt_requests_workspace_analysis_without_embedding_diff(self):
        prompt = build_prompt(self.basis)
        self.assertIn(self.basis, prompt)
        self.assertIn("Inspect the staged diff", prompt)
        self.assertNotIn("source code sentinel", prompt)

    def test_valid_recommendation_prints_explicit_version_footer(self):
        response = json.dumps({
            "basis": self.basis,
            "type": "fix",
            "scope": "signup",
            "subject": "improve age field readability",
            "bump": "patch",
            "rationale": "This corrects an existing form usability issue.",
        })
        recommendation = validate_recommendation(response, self.basis)
        command = format_commit_command(recommendation)
        self.assertIn("fix(signup): improve age field readability", command)
        self.assertIn("Version-Bump: patch", command)

    def test_stale_recommendation_is_rejected(self):
        response = json.dumps({
            "basis": self.basis,
            "type": "fix",
            "scope": "signup",
            "subject": "improve age field readability",
            "bump": "patch",
            "rationale": "This corrects an existing form usability issue.",
        })
        with self.assertRaisesRegex(ValueError, "staged diff changed"):
            validate_recommendation(response, "b" * 64)

    def test_apply_commits_cached_recommendation_and_clears_it(self):
        recommendation = {
            "basis": self.basis,
            "type": "fix",
            "scope": "signup",
            "subject": "improve age field readability",
            "bump": "patch",
            "rationale": "This corrects an existing form usability issue.",
        }
        with tempfile.TemporaryDirectory() as temp_dir:
            cache_path = Path(temp_dir) / "recommendation.json"
            cache_path.write_text(json.dumps(recommendation), encoding="utf-8")
            with (
                patch("scripts.commit_agent_bridge.recommendation_cache_path", return_value=cache_path),
                patch("scripts.commit_agent_bridge.staged_diff_fingerprint", return_value=self.basis),
                patch(
                    "scripts.commit_agent_bridge.subprocess.run",
                    return_value=CompletedProcess(args=["git", "commit"], returncode=0),
                ) as run,
            ):
                self.assertEqual(apply_saved_recommendation(), 0)
            self.assertFalse(cache_path.exists())
            self.assertEqual(run.call_args.args[0][:2], ["git", "commit"])


if __name__ == "__main__":
    unittest.main()
