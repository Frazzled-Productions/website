## MODIFIED Requirements

### Requirement: Support pages link their privacy policy

Each support page SHALL answer the account and data question accurately, avoid absolute single-reason claims when the app also sends optional analytics or crash reports, include backup transfer guidance where data stays on the device, and link its own app's privacy policy with an internal link.

#### Scenario: Asking where the data lives

- **WHEN** a reader opens the account question on either support page
- **THEN** it says no account is needed and links to that app's `/privacy` route

#### Scenario: What leaves the device

- **WHEN** a reader reads the data answer on the Roast Conductor support page
- **THEN** it describes RevenueCat on launch, optional PostHog EU product analytics (which can be turned off in Your kitchen settings), and anonymous Sentry EU crash reports, without claiming the app sends data off the device for only one reason

#### Scenario: Deleting Loop Year

- **WHEN** a reader reads the account and storage answer on the Loop Year support page
- **THEN** it states that blankets, colours and settings come to a new iPhone only if set up from the old iPhone or from its iCloud or computer backup, and that deleting the app deletes them

### Requirement: Roast Conductor support answers

The Roast Conductor support page SHALL open with what the app does and answer questions on alarms, restoring purchases, cooking times, editing steps, oven offset, air fryers and microwaves, recipe links, running late, "Not done yet", make-ahead dishes, courses and helpers, reminders, data, devices, the Apple Watch, iPad, units and missing menus.

#### Scenario: Alarms on silent

- **WHEN** a reader asks if alarms ring on silent or in a Focus
- **THEN** the page says yes if alarms are allowed, and that without permission the app falls back to notifications that follow silent and Focus

#### Scenario: Restoring

- **WHEN** a reader asks how to restore on a new iPhone
- **THEN** the page says to tap More on the home screen, then Restore purchases, with the same Apple Account, and that Family Sharing is supported

#### Scenario: Stopping reminders

- **WHEN** a reader wants to stop reminders
- **THEN** the page says the Leftovers reminder turns off in Your kitchen, all of them turn off in the Settings app, and cook mode alarms are separate and keep working

#### Scenario: iPad

- **WHEN** a reader asks about iPad
- **THEN** the page says there are no Live Activities on iPad, the purchase works on both devices with the same Apple Account, and menus, the reader's own dishes and kitchen settings sync between the devices through their own iCloud when both are signed in to the same iCloud account

#### Scenario: Timing safety

- **WHEN** a reader reads where cooking times come from
- **THEN** the page says they come from UK guidance, or USDA for US turkey and ham, that they are a guide and not a promise, and that food must be checked before serving

#### Scenario: Trying recipe links

- **WHEN** a reader asks how to try recipe links
- **THEN** the page links to `/roast-conductor/sample-recipe`, tells them to choose "From a link", as the app's button says, and says recipe links are part of the unlock

#### Scenario: Lost menus

- **WHEN** a reader's menus or shared plans have gone
- **THEN** the page covers both the reader's own menus (iCloud sync and backup) and plans under "Shared with you", explaining that shared plans disappear when the person who shared them stops sharing or deletes the menu, or when the reader signs out of iCloud, while a saved copy stays in the reader's own menus

### Requirement: Roast Conductor edition answer

The support page SHALL state that the United States, US territories and Canada get the US edition and everywhere else gets the UK edition, and SHALL accurately state oven types per edition.

#### Scenario: A reader in Canada

- **WHEN** a reader in Canada reads the support answer
- **THEN** it tells them the United States, a US territory or Canada gets the US edition, with Canada's own Thanksgiving date

#### Scenario: Changing units

- **WHEN** a reader wants different units
- **THEN** the page says °C or °F and oven type change from the More button, and weights follow the region in the Settings app

#### Scenario: Oven types in the US edition

- **WHEN** a reader reads "Can I change a time or temperature?"
- **THEN** the page states that oven types are fan, conventional or gas mark in the UK edition, and convection or conventional in the US edition (as US gas ovens are set in degrees)

## ADDED Requirements

### Requirement: Persistent RevenueCat identifier wording

Neither the Roast Conductor privacy policy nor the Loop Year privacy policy SHALL call RevenueCat's persistent App User ID "anonymous"; both SHALL describe it consistently as a random ID in both the RevenueCat section and the PostHog purchases section.

#### Scenario: Reading purchase events sent to PostHog

- **WHEN** a reader reads the "Purchases and subscriptions" paragraph in either app privacy policy
- **THEN** it names RevenueCat's random App User ID rather than an anonymous App User ID
