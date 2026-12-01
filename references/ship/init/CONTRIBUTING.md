# Contributing

1. Branch from **`dev`** (`feature/` · `bug/` · …). Hotfix from `main`.
2. Work via **`/ship`**: approved PRD -> scoped plan -> verified units -> independent review -> required CI. Conventional Commits (`feat:`, `fix:`, `chore:`). Subject <=50 chars.
3. Rebase onto `origin/dev`. Land with **Rebase and Merge**.
4. Never commit `.env`, secrets, or credentials. Use `.env.example` for keys.
5. Run installed staged hooks and required lint/type/test/build checks. Do not bypass or weaken gates to pass.
6. `/ship` records **risk** 0–5. Risk ≥ 4 needs security/privacy review evidence. Risk 5 needs human approval. Do not claim a named law is satisfied.
7. Release/deploy only with authorization, immutable artifact/staging evidence, health checks and a recovery owner. A tag or local green is not production success.

Details: `AGENTS.md` · `docs/agents/release.md` · `ship/references/ship/release-lifecycle.md`.
