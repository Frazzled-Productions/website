## ADDED Requirements

### Requirement: Dead code and duplication gates

CI SHALL run the org's Knip and jscpd reusable workflows on every pull request and push to `main`, in
blocking mode. Knip SHALL fail on any unused file, export, type or dependency not listed in
`.knip-suppressions.json`. jscpd SHALL fail on any clone not present on the comparison revision, and
when the total exceeds `baseline-count`.

#### Scenario: A new unused export
- **WHEN** a PR adds an export nothing imports
- **THEN** the Knip job fails, naming it, even though 11 older ones are suppressed

#### Scenario: An orphan script
- **WHEN** a PR adds `scripts/orphan.mjs` that nothing imports and no `package.json` script runs
- **THEN** the Knip job fails, listing it as an unused file, because `knip.json` names each entry point
  by path, never by glob

#### Scenario: A new duplicated block
- **WHEN** a PR copies a block of at least 5 lines and 50 tokens into another page
- **THEN** the duplication job fails, marking that pair `NEW` in the job summary

#### Scenario: The repo today
- **WHEN** the jobs run on `main` after this change
- **THEN** both pass: Knip reports 11 suppressed issues and jscpd 46 clones, none new, ceiling 46

Source: `.github/workflows/code-health.yml`, `knip.json`, `.knip-suppressions.json`. Tests:
`tests/tooling-checks.test.ts` "code health: Knip and jscpd gate every PR, with the debt on main ratcheted", "code health: knip.json names each entry point, so an orphan script is still reported".
