## MODIFIED Requirements

### Requirement: Roast Conductor data on the device

The Roast Conductor policy SHALL state that the app has no accounts, no adverts in the app, no tracking and no servers, that RevenueCat counts unlocks sold, that what the user makes stays on their devices and, if iCloud is on, syncs through their own iCloud account, that Frazzled Productions never sees it, and that nothing is sent to the company. It covers iCloud sync, notifications, widgets, the Apple Watch link, the region setting, what survives deleting the app and backups.

#### Scenario: iCloud sync

- **WHEN** a reader reads where their menus are kept
- **THEN** the policy says on their devices and, if signed in to iCloud, in their own iCloud account (menus, Your dishes and Your kitchen settings), never seen by the company, and that without iCloud menus stay on that device

#### Scenario: Deleting the app

- **WHEN** a reader reads what deleting the app does
- **THEN** the policy says app data goes from that device, apart from a small keychain copy of the next dinner and any cook in progress, which iOS does not remove, and that what iCloud sync keeps stays in their iCloud until they delete it

#### Scenario: Apple Watch

- **WHEN** a reader uses the Apple Watch app
- **THEN** the policy says the iPhone sends the current cook and upcoming dinners to the paired watch, which keeps a copy, the watch sends back the steps marked done, and nothing is sent to the company

#### Scenario: Backups

- **WHEN** a reader reads about backups
- **THEN** the policy says iCloud or computer backups include app data under Apple's terms

#### Scenario: Region

- **WHEN** a reader reads "Your region"
- **THEN** the policy says the edition comes from the region setting, read on the device, that the US and Canada get the US edition, and that Canada follows Health Canada's guidance

## ADDED Requirements

### Requirement: Apple Ads attribution disclosure

The Roast Conductor and Loop Year policies SHALL each say, in the RevenueCat section, that after a download from one of the company's Apple Ads adverts the app passes Apple's attribution token to RevenueCat, which asks Apple which advert led to the download, that this is linked to the random ID, and that it is never used to track the user across other companies' apps or websites. Neither policy SHALL say "no advertising tools" or "is not used for advertising" (Fraser, 14 Dec 2026).

#### Scenario: A reader who came from an advert

- **WHEN** a reader who installed after tapping an Apple Ads advert reads the RevenueCat section
- **THEN** it names Apple Ads attribution through RevenueCat and says it is not used for tracking

### Requirement: Roast Conductor terms of use

`/roast-conductor/terms` SHALL point to Apple's standard licence and say in plain English that the app's times are planning estimates, that the user must always check food is cooked using the checks the app shows, and that, as far as the law allows, Frazzled Productions Ltd is not liable for undercooked food, without affecting statutory rights (#114, Fraser 14 Dec 2026). The Roast Conductor navigation SHALL link it.

#### Scenario: Reading the cooking clause

- **WHEN** a reader opens Roast Conductor's terms of use
- **THEN** the page says the times are planning estimates, to check food with the checks shown, and that liability for undercooked food is limited as far as the law allows
