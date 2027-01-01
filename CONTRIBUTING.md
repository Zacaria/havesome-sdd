# Contributing

Please follow the [code of conduct](CODE_OF_CONDUCT.md), and report vulnerabilities as described in the [security policy](SECURITY.md).

Use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages and pull request titles: `type(scope)!: description`. The scope and `!` are optional; the description must not be empty. Types are not limited to `feat` and `fix`.

Examples:

- `feat: add framework comparison`
- `fix: correct result parsing`

Pull request titles, every commit message, code, formatting and workflows are checked automatically. Run the code checks locally from the repository root:

```sh
uvx ruff@0.17.8 check . --extend-exclude results
npx --yes @biomejs/biome@2.6.12 ci --error-on-warnings .
uvx ruff@0.17.8 format --check . --extend-exclude results
uvx --from actionlint-py==1.7.12.25 actionlint
(cd site && npm ci && npm run build) # the build type-checks the site
```

Warnings fail the checks. The few rules turned off in `biome.json` cover named files under `cases/` that cannot change.

Format the code:

```sh
uvx ruff@0.17.8 format . --extend-exclude results
npx --yes @biomejs/biome@2.6.12 format --write .
```

The formatters skip `cases/`: published runs used these exact files.

Optionally run `lefthook install` once to format and check staged code and check messages on commit, and check everything on push. The site type check needs `npm ci` in `site/`.

## Releases

1. Add the new version on top of `CHANGELOG.md`, with `<version>` such as `0.2.0`:

   ```sh
   echo '{"version":"<version>"}' > /tmp/version.json
   npx --yes --package conventional-changelog@8.1.3 --package conventional-changelog-conventionalcommits@10.4.3 \
     conventional-changelog -p conventionalcommits -c /tmp/version.json
   ```

2. Move the `# Changelog` title back to the first line, merge into `main`, then create the release. The generated notes credit the contributors:

   ```sh
   gh release create v<version> --generate-notes
   ```
