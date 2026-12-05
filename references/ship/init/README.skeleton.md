# <repo-name>

One paragraph: what this repo is.

## Setup

```bash
git checkout dev
# package manager from lockfile
npm install
npx lefthook install
```

## Scripts

See `package.json` / `docs/agents/lint.md`.

## Ship

Delivery: `/ship` (risk 0-5): approved PRD -> plan -> verified units -> review ->
required CI -> separately authorized release and observation.
Fresh rails: `/ship init`. Default flow: trunk-based development on `main`,
with short-lived branches, a preview deployment per branch, flags for unfinished
work and no `dev` or `staging`; adapt to documented repository policy. See `docs/agents/release.md` and the bundled workflow.

## License

See `LICENSE`.
