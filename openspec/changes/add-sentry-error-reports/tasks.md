## 1. Error reports

- [x] 1.1 Write the failing tests for the scrubber, the EU address check, the options, the tunnel and the wiring.
- [x] 1.2 Add the shared privacy rules, the two instrumentation files and the build wrapper.
- [x] 1.3 Add `/monitoring` and the error page.
- [x] 1.4 Pass the Sentry settings to the production build only.
- [x] 1.5 Break guardrails on purpose and check that a test fails for each.

## 2. Privacy pages

- [x] 2.1 Check the wording against the crash scrubbers in both apps' pull requests.
- [x] 2.2 Add the crash report section, summary line, date and change note to both app policies.
- [x] 2.3 Add error reports to the website notice.

## 3. Checks

- [x] 3.1 Tests, type check, lint, `next build` and the Worker build, with and without an address.
- [x] 3.2 Make a real browser error and read what reaches `/monitoring`.
