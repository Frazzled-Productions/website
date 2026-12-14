## Why

Roast Conductor 1.0.1 (live 28 November 2026) syncs menus, Your dishes and Your kitchen between the
devices on one iCloud account, free, with no setting (roast-conductor `icloud-sync` spec). The support
page still says twice that menus are not synced between devices (#108), which sends readers the wrong
way when menus seem missing.

Refs #108.

## What Changes

- "Does it work on iPad?": the purchase sentence keeps Restore purchases, and now says menus, the
  reader's own dishes and kitchen settings sync through their own iCloud when both devices are signed
  in to the same iCloud account.
- "My menus have disappeared": menus are kept in the reader's own iCloud when signed in, so they reach
  their other devices and a new one; without iCloud they stay on the device (as the app's
  "Not signed in to iCloud: menus stay on this device" says). The reader is asked to check iCloud too.
  The claim that deleting the app removes menus for good is dropped, as it no longer holds with iCloud.
- The spec's "Roast Conductor support answers" scenarios follow, and "Trying recipe links" is brought up
  to date with #125 (the page already says "From a link").

## Impact

`app/roast-conductor/support/page.tsx` (two paragraphs). No other page. The privacy policy's "stored
only on your iPhone or iPad" line is left for Fraser (policy wording; website #90).

## Also touches

- Privacy policies, Loop Year pages, home page, analytics: no change.

## Out of scope

- The Roast Conductor privacy policy's sync wording (#90, owner wording).
- Plans under "Shared with you" (#79).

## Removes

"menus are not synced between devices" (twice) and "deleting it removes your menus for good".

## Clarifications

- 2026-12-14: none asked; #108 asks for exactly this once 1.0.1 is live, and it is.
