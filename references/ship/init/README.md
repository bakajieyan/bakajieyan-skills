# Ship init presets

Copied (then adapted) by [`ship-init`](../../../skills/ship-init/SKILL.md) when `/ship` `path: init`.

**Always** (every common repo — skip only if present):

| File | Lands at |
| ---- | -------- |
| [`gitignore`](gitignore) | `.gitignore` |
| [`gitattributes`](gitattributes) | `.gitattributes` |
| [`editorconfig`](editorconfig) | `.editorconfig` |
| [`README.skeleton.md`](README.skeleton.md) | `README.md` |
| [`LICENSE.MIT`](LICENSE.MIT) | `LICENSE` |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | `CONTRIBUTING.md` |
| [`SECURITY.md`](SECURITY.md) | `SECURITY.md` |
| [`env.example`](env.example) | `.env.example` |
| [`CODEOWNERS`](CODEOWNERS) | `.github/CODEOWNERS` |
| [`package.json.skeleton`](package.json.skeleton) | `package.json` (JS/TS) |
| [`nvmrc`](nvmrc) | `.nvmrc` |
| [`tsconfig.json`](tsconfig.json) | `tsconfig.json` |
| [`pull_request_template.md`](pull_request_template.md) | `.github/pull_request_template.md` |
| [`issue-bug.yml`](issue-bug.yml) · [`issue-feature.yml`](issue-feature.yml) | `.github/ISSUE_TEMPLATE/` |
| [`dependabot.yml`](dependabot.yml) | `.github/dependabot.yml` |

**Pack rails:**

| File | Lands at |
| ---- | -------- |
| [`release-please.yml`](release-please.yml) | `.github/workflows/release-please.yml` |
| [`ci.yml`](ci.yml) | `.github/workflows/ci.yml` |
| [`release-please-config.json`](release-please-config.json) | repo root |
| [`.release-please-manifest.json`](.release-please-manifest.json) | repo root |
| [`permissions.json`](permissions.json) | The host's per-repository command permissions file, merged with existing entries and `<ship-root>` replaced; skip when the host has no such file |

Lifecycle: [`../release-lifecycle.md`](../release-lifecycle.md). Lint setup is host-specific. The root agent template and governance job scripts are included in this bundle; CI scripts are in [`ci/`](ci/).
