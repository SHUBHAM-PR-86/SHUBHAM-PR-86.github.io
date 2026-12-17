---
id: 0002
title: Run banner ads directly in the page, not in a sandboxed frame
status: accepted
date: 2026-12-17
related-plan: 2026-12-17-compare-marks-and-ads
---

# 0002. Run banner ads directly in the page, not in a sandboxed frame

## Context
A security review suggested putting each ad in `sandbox="allow-scripts"`. Ads are the site's income.

## Options considered
1. **Sandboxed frame**: the ad cannot touch the site. In tests the network's script did not load there at all, and ad clicks were blocked.
2. **Direct script (as before)**: proven to show and earn. The ad network's script runs with access to the page and the visitor's login there.

## Decision
Option 2. Only Adsterra's own script is loaded, over HTTPS. Visitor code stays sealed without `allow-same-origin`.

## Consequences
- **Positive:** ads keep showing and earning.
- **Negative / costs:** we trust the ad network's script. Signed-in pages carry that risk too.
- **Follow-ups:** hide ads for signed-in or Pro users later if accounts start to hold sensitive data.
