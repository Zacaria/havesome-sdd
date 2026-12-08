# Site runbook

The public site lives in `site/` and is served at https://havesome-sdd.vercel.app (Vercel project `havesome-sdd`, team `zacaria-chtatars-projects`, root directory `site`).

## What the build reads

- `site/content/copy.md`: every sentence on the page. Edit the copy there, never in the components.
- `results/**/*.json` at the repository root (format: `docs/results-format.md`). Each run file adds bars and, when it has `visual` entries, its mockup / result / diff images (paths relative to the JSON file). With no run file, the results section shows « runs in progress ».
- `REPO_PUBLIC` (build environment variable, default `false`). See below.

`site/test-fixtures/` holds invented runs for local checks only. The build reads it only when `RESULTS_DIR=test-fixtures/results` is set by hand; never set that variable on Vercel.

## Republish

Pushing to `main` redeploys production when `site/` or `results/` changed (`ignoreCommand` in `site/vercel.json`). To republish by hand:

```sh
cd site
npx vercel deploy --prod --yes --scope zacaria-chtatars-projects
curl -sI https://havesome-sdd.vercel.app | head -1   # expect 200
```

## Local check

```sh
cd site
npm ci
npm test                                       # copy parser, aggregation, REPO_PUBLIC on/off
RESULTS_DIR=test-fixtures/results npm run dev  # page with invented runs, never deployed
npm run build                                  # what Vercel builds
```

## Make the repository public (`REPO_PUBLIC`)

While `Zacaria/havesome-sdd` is private, the site keeps `REPO_PUBLIC=false`: the hero conditions line drops « All material public », and « Reproduce it » / « Share your results » show only « Cases, hidden tests and briefs go public when season 1 has run. », with no GitHub link.

Once season 1 has run and the repository is public:

1. Check the repository is public: `gh repo view Zacaria/havesome-sdd --json visibility` shows `PUBLIC`.
2. Set the flag on the Vercel project:
   ```sh
   cd site
   printf true | npx vercel env add REPO_PUBLIC production --scope zacaria-chtatars-projects
   ```
   (Already set to `false`? `npx vercel env rm REPO_PUBLIC production --yes` first.)
3. Redeploy: `npx vercel deploy --prod --yes --scope zacaria-chtatars-projects`.
4. Read it live: `curl -s https://havesome-sdd.vercel.app | grep -o 'Reproduce it or share your results'` prints the phrase (meta description), and in a browser the hero line ends with « All material public » and the « Reproduce it » / « Share your results » buttons open real GitHub pages.

To build the public version locally: `REPO_PUBLIC=true npm run build`.
