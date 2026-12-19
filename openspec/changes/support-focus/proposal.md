## Why

Shift+Tab from Close reaches the homepage behind the panel. Closing loses keyboard focus (#60).

## What Changes

Use a native modal dialog, wrap Tab at the parent controls and restore focus to the pill.
Leave navigation inside the embedded page to Ko-fi and the browser.

## Impact

Only the open homepage support panel changes. The trigger, iframe, fallback and event remain unchanged.
