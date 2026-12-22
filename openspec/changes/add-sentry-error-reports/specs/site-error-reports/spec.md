## ADDED Requirements

### Requirement: Error reports are off without a Sentry EU address
The site SHALL send error reports only when `NEXT_PUBLIC_SENTRY_DSN` is `https://<key>@<org>.ingest.de.sentry.io/<project>` at build. Otherwise the build SHALL not be wrapped by Sentry, the SDK SHALL be disabled and `/monitoring` SHALL answer 404.

#### Scenario: No address
- **WHEN** the site is built without `NEXT_PUBLIC_SENTRY_DSN`, as local and preview builds are
- **THEN** no error report leaves the browser or the server

#### Scenario: An address outside the EU
- **WHEN** the address names any other host, including `ingest.sentry.io` or `ingest.us.sentry.io`
- **THEN** the build prints a warning and error reports stay off

### Requirement: Errors only
The SDK SHALL send no traces, session recordings, visit counts, breadcrumbs or client reports. Only integrations on a fixed list SHALL run.

#### Scenario: A visit with no fault
- **WHEN** a visitor loads pages and nothing breaks
- **THEN** nothing is sent to `/monitoring`

#### Scenario: A page fails to render
- **WHEN** a page throws while rendering in the browser
- **THEN** the visitor sees the error page and one report is sent

### Requirement: Reports hold nothing personal
Every report SHALL be built from a fixed list of fields. Cookies, headers, IP addresses, user objects, request bodies, breadcrumbs and tags SHALL be left out, and emails, IP addresses, URL logins and query strings SHALL be removed from the text that is kept.

#### Scenario: An error message quotes an email address
- **WHEN** an error's message holds an email address and a URL with a query string
- **THEN** the report shows `[email]` and the URL without its query string

#### Scenario: A later SDK adds a field
- **WHEN** an event carries a field that is not on the list
- **THEN** the field is not sent

### Requirement: The tunnel passes on the report and nothing else
`POST /monitoring` SHALL accept envelopes of at most 200,000 bytes from the site's own origin for the site's own Sentry project, and SHALL forward them with no header from the visitor.

#### Scenario: A valid report
- **WHEN** the browser posts a report
- **THEN** Sentry receives the body and a content type, and the browser receives the status and any rate limits

#### Scenario: Another project or site
- **WHEN** the envelope names another Sentry project, or the request comes from another origin
- **THEN** the answer is 403 and nothing is forwarded

### Requirement: Source maps are never served
Source maps SHALL be made only when Sentry upload credentials are present, and SHALL be deleted after the upload.

#### Scenario: No upload token
- **WHEN** the site is built without `SENTRY_AUTH_TOKEN`
- **THEN** no browser source map is written
