# Contributing

1. **Trunk-based.** Branch from **`main`** (`feature/` · `fix/` · `hotfix/` · …), one unit per branch, landed within about a day. There is no `dev` or `staging` branch.
2. Work via **`/ship`**: approved PRD -> scoped plan -> verified units -> independent review -> required CI. Conventional Commits (`feat:`, `fix:`, `chore:`). Subject <=50 chars.
3. Each pushed branch gets its own preview deployment; QA happens there. Rebase onto `origin/main` daily and before review; land with **Squash and Merge** using a Conventional Commit title. Dependent units stack as separate PRs.
4. Unfinished user-facing work merges behind a flag (default off) with an owner and a removal date. A red `main` stops the line: fix forward fast or revert.
4. Never commit `.env`, secrets, or credentials. Use `.env.example` for keys.
5. Run installed staged hooks and required lint/type/test/build checks. Do not bypass or weaken gates to pass.
6. `/ship` records **risk** 0–5. Risk ≥ 4 needs security/privacy review evidence. Risk 5 needs human approval. Do not claim a named law is satisfied.
7. Release/deploy only with authorization, immutable artifact/preview evidence, health checks and a recovery owner. A tag or local green is not production success.

Details: `AGENTS.md` · `docs/agents/release.md` · `ship/references/ship/release-lifecycle.md`.
