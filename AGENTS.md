# AI guidance for web-register

## Understand changes before acting

- Read the relevant code and inspect the actual staged and unstaged diff before proposing a commit message or release version. Do not infer the change from filenames alone.
- Keep each commit focused on one coherent purpose. If a diff contains unrelated work, identify the groups and suggest splitting them; do not stage, discard, or commit changes unless explicitly asked.
- Describe what the change actually does. Avoid generic subjects such as "update code" when the diff supports a more specific description.

## Commit messages

- Follow `.commitlintrc.json`: use an allowed Conventional Commit type (`feat`, `fix`, `chore`, `docs`, `style`, `refactor`, or `test`), an optional accurate scope, an English (en-US) subject, lowercase subject text, and at most 72 characters.
- Choose the type and scope from the diff's intent and impact, not just the presence of added or deleted files.
- The local `scripts/commit_helper.py` is a rule-based suggestion tool. Its file-count and keyword heuristics can be inaccurate; review and correct its suggestion against the diff.
- For the manual Copilot handoff, `yarn commit:suggest` prints a prompt and staged-diff fingerprint without printing source code. After Copilot returns the requested JSON, `yarn commit:result --response-file ...` validates and stores it locally; `yarn commit:apply` revalidates the staged diff and creates the commit. The bridge does not call Copilot, stage files, or push.
- Never create a commit unless the user explicitly requests it.

## Version recommendations

- Base a release recommendation on user-facing impact, not file churn. The current workflow still creates a version bump on pushes to `main`; the `auto` fallback can therefore bump documentation or internal changes.
- Recommend PATCH for a backward-compatible bug fix, MINOR for a backward-compatible user-facing capability, and MAJOR only for an intentional breaking change to an established user-facing behavior or compatibility contract.
- Do not classify a change as major or minor solely because a file was deleted or added, an export changed, or a dependency version changed. Explain the user-facing impact and any uncertainty.
- State the recommended bump and rationale separately from the commit message. Do not edit version numbers or generated version files unless asked.
- The commit hook adds `Version-Bump: auto` when a commit has no release footer. This placeholder leaves version selection to the existing structural heuristic; it does not mean "no release".
- If asked to prepare a commit that should carry the agent's release decision into automation, replace `auto` with `Version-Bump: patch`, `Version-Bump: minor`, or `Version-Bump: major`. Put the rationale in the commit body.
- `scripts/bump_version.py` consumes explicit footers from commits since the last version tag; if several commits declare a bump, the strongest one wins. `auto` is ignored in favor of the existing structural heuristic. Invalid footer values stop the version workflow instead of silently falling back.

## Validation

- Use the project's available checks as appropriate: `yarn lint`, `yarn depcheck`, `yarn knip`, and `yarn build`.
- Report checks that were not run; do not present a recommendation or an unrun check as verified behavior.
