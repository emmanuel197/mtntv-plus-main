# Open questions

Only unanswered items. Each row says what is unknown, what it holds up, and who can answer.
Answered 2026-11-29 (PM): operator `mtnssd` / id 233 / prefix `mtnss`, 9-digit numbers starting with 9, number-only sign-in with the shared default password (old rows 1, 6, 9). Test number `999999999` is a superuser on `mtnssd`. See `auth-flow` notes in `known-pitfalls.md` and the log.

| # | What we don't know | What it holds up | Who |
|---|---|---|---|
| 8 | Figma access stays view-only (designers won't grant Dev Mode, 2026-11-19); REST calls stopped after ~8. Screens come from PNGs/screenshots the user sends. | Reading more screens | — |
| 10 | MTN South Sudan bundles: plan names, prices, currency (SSP?), product ids. `bundles/bundle-plans.js` still has AfriPlay Ghana's GH₵ plans and product ids, which are wrong for `mtnssd`. The operator's public settings have `package_product: null`. | Buying a bundle; the "no active bundle" → Get Bundle path | PM |
| 11 | Country is assumed South Sudan (+211) from `mtnssd` and the server's `country: "ss"`. The SMS-code call sends the 9-digit number as typed (WONA's way). Does the SMS gateway need `211` in front for real numbers? Only `999999999` (no SMS) has been tested. | SMS codes reaching real users | PM / backend |
| 12 | The public settings call (`/api/client/?operator_uid=mtnssd&mode=web`, no login) returns fields named like payment secret keys and `defaultpassword`, readable by anyone. Same on `afriplaymtnghana`. Worth flagging to the backend team. | Security | Backend |
