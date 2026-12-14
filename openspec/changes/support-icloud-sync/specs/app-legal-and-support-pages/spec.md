## MODIFIED Requirements

### Requirement: Roast Conductor support answers

The Roast Conductor support page SHALL open with what the app does and answer questions on alarms, restoring purchases, cooking times, editing steps, oven offset, air fryers and microwaves, recipe links, running late, "Not done yet", make-ahead dishes, courses and helpers, reminders, data, devices, the Apple Watch, iPad, units and missing menus.

Source: `app/roast-conductor/support/page.tsx:21-26`, `app/roast-conductor/support/page.tsx:33-264`.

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
- **THEN** the page says there are no Live Activities on iPad, the purchase works on both devices with the same Apple Account, and menus, the reader's own dishes and kitchen settings sync between the devices through their own iCloud when both are signed in to the same iCloud account (#108)

#### Scenario: Timing safety

- **WHEN** a reader reads where cooking times come from
- **THEN** the page says they come from UK guidance, or USDA for US turkey and ham, that they are a guide and not a promise, and that food must be checked before serving (`app/roast-conductor/support/page.tsx:92-106`)

#### Scenario: Trying recipe links

- **WHEN** a reader asks how to try recipe links
- **THEN** the page links to `/roast-conductor/sample-recipe`, tells them to choose "From a link", as the app's button says, and says recipe links are part of the unlock

#### Scenario: Lost menus

- **WHEN** a reader's menus have gone
- **THEN** the page says menus are kept in the reader's own iCloud when the device is signed in, so they reach their other devices and a new one on the same iCloud account; without iCloud they stay on that device and reach a new one only through a backup; and it asks the reader to update the app, check they are signed in to iCloud and email before deleting it. It does not cover plans under "Shared with you" (open issue #79)
