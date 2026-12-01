# Steps only a human can take

The question form collects decisions from the person running `/ship`. Two other
situations block a run on a human: a decision only someone else can make, and work
only a human can perform. Neither is guessed around, and neither changes who records
the outcome: the parent writes the answer into state and the trail.

## Questionnaire

Use when a decision belongs to someone other than the user (a product owner, legal,
another team, a customer) and nothing in the repository settles it.

1. In the current form, ask the user two things only: who the questionnaire goes to,
   and what the run needs back. Do not interview the user about the subject.
2. Write `<run_dir>/questionnaire-<slug>.md`: one paragraph of context in the
   recipient's vocabulary, then numbered questions aimed at the gap between what they
   know and what the run needs. Each question offers choices where they exist,
   a recommended answer, and the consequence of each choice. Leave an answer space.
3. Pause the run (`awaiting-human`) naming the recipient and file. On resume, read the
   answers back as settled facts for the next clarify round or PRD amendment.

## Wizard

Use when the next step needs a human's hands: provisioning infrastructure, creating
credentials or CI secrets, clicking through a third-party dashboard, or running a
one-off migration or cutover. Work an agent can do, the agent does; a wizard is never
a way to hand off agent work.

1. Scope the procedure from the repository: environment files, compose files,
   framework config and every secret or variable the CI workflows reference.
2. Propose the stage list in the next form before writing anything.
3. Generate `scripts/wizard-<slug>` in the repository's existing script convention
   (bash, PowerShell or Node). Each stage names one thing to do, opens its URL,
   says what to click, waits for confirmation, and captures values. Secrets are read
   hidden, written to the environment file idempotently with safe quoting, and set as
   CI secrets through the host CLI when available, degrading to printed instructions.
   The script ends with a summary of skipped stages and never echoes a secret.
4. Check the script with the language's syntax checker and linter where installed.
   Running it is the human's step; the run resumes when the parent records it done.
