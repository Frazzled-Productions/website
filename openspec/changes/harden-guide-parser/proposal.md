## Why

Guide metadata can contain malformed citations, lose literal code in HowTo instructions or
miscount Unicode characters. An incomplete closing fence can leak text into a guide.

## What Changes

Validate raw HTTPS citations and host labels, require complete closing fences, use Marked
inline tokens for step text and count description graphemes. Pin equal-date ordering.

## Impact

The app-guides build checks and structured data change. Routes stay the same.
