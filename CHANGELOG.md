# Changelog

## [1.3.0](https://github.com/bakajieyan/skills/compare/bakajieyan-skills-v1.2.0...bakajieyan-skills-v1.3.0) (2026-12-05)


### Features

* **json:** script edits to every run JSON file ([91c6d7f](https://github.com/bakajieyan/skills/commit/91c6d7f53763755b204d124fdce4efa1f815c277))
* **state:** script every state.json edit ([c5412f5](https://github.com/bakajieyan/skills/commit/c5412f5052af740e6bb86338b52f2b26cf3a30db))


### Documentation

* **ship:** route run JSON edits through the scripts ([8bfb5c9](https://github.com/bakajieyan/skills/commit/8bfb5c9932cfd8c87f1d91af589cb5496f0d2a87))

## [1.2.0](https://github.com/bakajieyan/skills/compare/bakajieyan-skills-v1.1.0...bakajieyan-skills-v1.2.0) (2026-12-05)


### Features

* **flow:** count landings on main per run ([1daea6c](https://github.com/bakajieyan/skills/commit/1daea6c623996aca5206aa1324e243f25a64f82d))
* **init:** add a command permissions preset for bookkeeping scripts ([f86ab62](https://github.com/bakajieyan/skills/commit/f86ab62c4bf1877465b64521a79f7999102104d6))
* **init:** install trunk-based branch presets ([98db6ef](https://github.com/bakajieyan/skills/commit/98db6ef5a1af921b82d5765d725d4c4ac21baf13))
* **trail:** append batches of rows from a file ([8a864f3](https://github.com/bakajieyan/skills/commit/8a864f32f72371cb7a0d878fb0b68d04eb727fba))


### Documentation

* describe trunk-based contributing ([e77ed79](https://github.com/bakajieyan/skills/commit/e77ed79cfc2f7782aec050a87a5adc29c1cca0cb))
* **lifecycle:** adopt trunk-based development with branch previews ([0ba6e9b](https://github.com/bakajieyan/skills/commit/0ba6e9ba9289f7dcc15e1365fad471db568267c6))
* **ops:** replace staging with branch previews and trunk health ([b6327f2](https://github.com/bakajieyan/skills/commit/b6327f292c05172320c515fcd0db54a55b383dc4))
* **ship:** branch every run from main ([0690003](https://github.com/bakajieyan/skills/commit/0690003cbd496115da11b2c9f39088d1d0de1b97))
* **ship:** call the run branch the delivery branch ([fa01d6f](https://github.com/bakajieyan/skills/commit/fa01d6ff216163d4744242516379f047bfccb787))
* **ship:** classify risk without asking the human ([1b6032c](https://github.com/bakajieyan/skills/commit/1b6032cd70fe25f3519157da7d1715ba3509bc81))
* **ship:** land multi-unit runs as stacked unit PRs ([bd494fc](https://github.com/bakajieyan/skills/commit/bd494fc4292b6afe56144bef4c899417cbcc132e))
* **ship:** run bundle scripts as single literal commands ([4cc6d81](https://github.com/bakajieyan/skills/commit/4cc6d81c55bbd61ca343f7b50aa21853ff7d1699))

## [1.1.0](https://github.com/bakajieyan/skills/compare/bakajieyan-skills-v1.0.0...bakajieyan-skills-v1.1.0) (2026-12-05)


### Features

* **onboarding:** add first-session skill ([541f138](https://github.com/bakajieyan/skills/commit/541f138e63f0d3b1c6d6202ec95d8a4176a863db))
* **product-loops:** add retention loop skill ([1afb1a0](https://github.com/bakajieyan/skills/commit/1afb1a0a272f6a37e6d2e49fbfc4031138705227))
* **product-offer:** add paywall offer skill ([5e8320c](https://github.com/bakajieyan/skills/commit/5e8320cdae77833332550cd81e38979a3261975b))
* **product-shape:** add screen shape skill ([3c35294](https://github.com/bakajieyan/skills/commit/3c3529453487578b61d564393f16010c865514da))
* **state:** add idempotent run state helper ([cf6aea0](https://github.com/bakajieyan/skills/commit/cf6aea050386fe6ee027708cd5aac781f8834120))


### Bug Fixes

* **init:** complete init runs without delivery governance ([c2fa300](https://github.com/bakajieyan/skills/commit/c2fa300f3ca395780553844cb495074c068b96ee))
* **trail:** skip identical rows from retried commands ([286426c](https://github.com/bakajieyan/skills/commit/286426c1eb820d994675dfd3adf6ca2a56a86a50))


### Performance Improvements

* **ship:** restore validators only when missing ([6e78fe7](https://github.com/bakajieyan/skills/commit/6e78fe726d500cabba29f8b3083e84ecafb9aa4a))

## 1.0.0 (2026-12-01)


### Features

* **agents:** add execution, review and verify agents ([7564285](https://github.com/bakajieyan/bakajieyan-skills/commit/756428521cab87a6f0901e23efde68f2957b0268))
* **agents:** add intake and requirements agents ([6fe9429](https://github.com/bakajieyan/bakajieyan-skills/commit/6fe942970bcd3e60fb0a7da9cc760fff78c0195a))
* **agents:** add modeling and slicing agents ([1f670d2](https://github.com/bakajieyan/bakajieyan-skills/commit/1f670d2d408a645a1a21f85bcc668bd2054de773))
* **agents:** add release, ops and retro agents ([9c5b8d8](https://github.com/bakajieyan/bakajieyan-skills/commit/9c5b8d8f88c86ecfe8f5368c78d699b7d39b2238))
* **formal-verification:** add verified pattern library ([8a8de0f](https://github.com/bakajieyan/bakajieyan-skills/commit/8a8de0f557bbd85029328d9248d8bcd2f6488e6c))
* **formal:** add TLA+ model of the ship workflow ([cc6a537](https://github.com/bakajieyan/bakajieyan-skills/commit/cc6a537e61b1c2d03411c23ee67d50ee0c0719ed))
* **hooks:** add run-state validation and continue hook ([d01a070](https://github.com/bakajieyan/bakajieyan-skills/commit/d01a0701f755403721d76fa06697580a4dbe1fad))
* **init:** add CI workflow and policy scripts ([3c82d5b](https://github.com/bakajieyan/bakajieyan-skills/commit/3c82d5b96c850e87d489883d1f8524f3f7ced042))
* **init:** add release-please templates ([5c6b373](https://github.com/bakajieyan/bakajieyan-skills/commit/5c6b373cc97b48d6892f4fb38b3370ba88cb068f))
* **init:** add repository governance templates ([145e7c9](https://github.com/bakajieyan/bakajieyan-skills/commit/145e7c9f7c6ed2691614108ecbcac57554866a08))
* **init:** add toolchain and editor templates ([9b3b818](https://github.com/bakajieyan/bakajieyan-skills/commit/9b3b818785db40edc3f86d60bba3ee5ddda9a364))
* **scripts:** add decision trail ([d6f0c5b](https://github.com/bakajieyan/bakajieyan-skills/commit/d6f0c5baa5085e73cbd6e1675803bf9b81b0ae6d))
* **scripts:** add executable CI runner ([b12820e](https://github.com/bakajieyan/bakajieyan-skills/commit/b12820e75310b60a7e4b6d13175debbe5420fad3))
* **scripts:** add flow metrics ([8cca1f0](https://github.com/bakajieyan/bakajieyan-skills/commit/8cca1f058af12720d40527deea8d0db9f0acc7b7))
* **scripts:** add standalone structural checker ([eeec924](https://github.com/bakajieyan/bakajieyan-skills/commit/eeec9249eab71d1a274807f59084dc9455b669d8))
* **ship:** add /ship command and workflow rule ([6598a31](https://github.com/bakajieyan/bakajieyan-skills/commit/6598a312f75b236bb0e1c1189890a21a8a9d79dc))
* **skills:** add agent-readiness skill ([4f59e09](https://github.com/bakajieyan/bakajieyan-skills/commit/4f59e094d60a5bd880759f2173c275a7115b91a9))
* **skills:** add formal-verification skill ([ed229df](https://github.com/bakajieyan/bakajieyan-skills/commit/ed229df1b1133753405f41a94b65cdb81957630f))
* **skills:** add ship-init skill ([eca6a60](https://github.com/bakajieyan/bakajieyan-skills/commit/eca6a600eade1a9b5a37cedfb2b7662c307211f4))
* **state:** add run state, tests and verification schemas ([1108a55](https://github.com/bakajieyan/bakajieyan-skills/commit/1108a55c8bec5be67e1ecc89cb116e7860f02ad9))
