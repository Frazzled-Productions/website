## Why

Fraser's rulings of 14 Dec 2026 (decision boxes):
- Roast Conductor's privacy policy said everything is "stored only on your iPhone or iPad". Since 1.0.1
  menus, Your dishes and Your kitchen sync through the user's own iCloud. The policy must say menus stay
  on the user's devices and, if iCloud is on, sync through their own iCloud account, and that Frazzled
  Productions never sees them. The support page's data answer made the same claim.
- Apple Ads attribution (roast-conductor #382, loop-year #256): one policy sentence naming Apple Ads
  attribution via RevenueCat, not used for tracking, no consent prompt. "No advertising tools" and "is not
  used for advertising" would then be untrue, so they become "no adverts in the app" and "is not used to
  show you adverts".
- Roast Conductor terms (#114): a short plain-English clause: times are planning estimates; always check
  food is cooked using the checks shown; liability for undercooked food is limited as far as the law
  allows. Roast Conductor had no terms page (the app links Apple's standard EULA), so this adds one.

Fixes #114. Refs #90.

## What Changes

- `/roast-conductor/privacy`: effective 15 December 2026 with a change note; "In short", "What stays on
  your devices" and the off-device sentence name iCloud sync; a new "iCloud sync" section; deleting the
  app leaves what iCloud holds; the Apple Ads attribution sentence in the RevenueCat section.
- `/loop-year/privacy`: effective 15 December 2026 with a change note; the same Apple Ads sentence. Loop
  Year has no iCloud sync, so its "stays on your iPhone" wording is unchanged.
- `/roast-conductor/support`: the data answer names iCloud sync.
- New `/roast-conductor/terms`, modelled on `/loop-year/terms`, linked from the Roast Conductor
  navigation and listed in the sitemap and README.

## Impact

Four page files, one new page, layout navigation, sitemap, README, one new test file. Not added to
`required-routes.json`: the app does not link this page (it links Apple's EULA).

## Also touches

- Koinori: its policy is on koinori.com (koinori-web), not here; the same sentence is needed there.
- Home page, website privacy notice, analytics: no change.

## Out of scope

- Pointing the Roast Conductor app's Terms link at this page (an app change).
- The App Privacy labels in App Store Connect and each app's PrivacyInfo.xcprivacy.

## Removes

"stored only on your iPhone or iPad"; "no advertising tools" and "is not used for advertising" in both
app policies.

## Clarifications

- 2026-12-14: Fraser approved the iCloud wording, the Apple Ads sentence (no consent prompt) and the
  cooking-times clause.
