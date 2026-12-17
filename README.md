# Asterisco Web Registration

Current version: 0.1.0

The Asterisco web app is the public entry point for creating and managing accounts for the Asterisco multimedia platform. It includes a landing page and account flows for signup, email confirmation, and password reset, along with privacy and account-management pages.

## What the app includes

- Account signup with country selection. The supported-country list is loaded through the `youtube-countries` Supabase Edge Function.
- Email confirmation and password reset pages.
- Privacy policy, terms of use, privacy preferences, and account deletion pages.

## Local development

Use Node.js 22 and Yarn. Install dependencies and start the Vite development server:

```sh
yarn install
yarn dev
```

Create `.env.local` from `.env.example` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. These values configure the browser client. Keep `YOUTUBE_API_KEY` only as a Supabase secret; never expose it in a frontend environment file.

Run the project checks with:

```sh
yarn lint
yarn depcheck
yarn knip
yarn build
python -m unittest discover -s scripts/tests -v
```

## Version and releases

The version workflow runs on pushes to `main`. It reads `Version-Bump: patch|minor|major` commit trailers, uses the existing structural heuristic when commits only have `Version-Bump: auto` or no explicit recommendation, and updates `package.json`, `src/version.js`, and the `Current version` line at the top of this README. It also creates and pushes a `vX.Y.Z` Git tag.

This workflow records the application version and tag; it does not generate or publish GitHub Release notes.

## CI and deployment

GitHub Actions runs the Python tests, ESLint, dependency checks, Knip, and a production build on pull requests and pushes to `main`. The workflows in this repository do not contain a deployment job; deployment configuration, if enabled, is managed outside these workflows.

## AI-assisted commit suggestions

1. Stage only the files you intend to commit and review them with `git status`.
2. Run `yarn commit:suggest`. It prints a prompt and a fingerprint of the staged diff, not the diff itself.
3. Paste the prompt into Copilot Chat in this workspace and ask it to inspect the staged changes and return only the requested JSON.
4. Save the JSON response locally, then validate it:

   ```sh
   yarn commit:result --response-file path/to/recommendation.json
   ```

5. Review the recommendation and run `yarn commit:apply` to create the local commit. The command rechecks the staged-diff fingerprint; if the staged changes changed, generate a fresh prompt and recommendation.

`yarn commit:apply` commits only staged files. It does not stage files or push to GitHub. The validated recommendation is stored locally in Git metadata between the result and apply steps.

The JSON response must include the fingerprint printed by `yarn commit:suggest`, plus `type`, `scope` (`null` if none), `subject`, `bump`, and `rationale`.

The recommendation includes an explicit `Version-Bump` footer. Ordinary commits made without this handoff receive `Version-Bump: auto` from the commit hook and use the existing version heuristic.
