# Contributing

Use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages and pull request titles: `type(scope)!: description`. The scope and `!` are optional; the description must not be empty. Types are not limited to `feat` and `fix`.

Examples:

- `feat: add framework comparison`
- `fix: correct result parsing`

Pull request titles, every commit message, and code are checked automatically. Run the code checks locally from the repository root:

```sh
uvx ruff@0.17.8 check . --extend-exclude results
npx --yes @biomejs/biome@2.6.12 lint .
```

Optionally run `lefthook install` once to check messages and staged code on commit, and code on push.
