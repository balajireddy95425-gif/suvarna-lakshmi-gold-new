# Google Ads Landing Page Improvements

Updated route: `/sell-gold-bengaluru`

## Conversion improvements

- Added a persistent Call / Estimate / Book action bar.
- Added a stronger final CTA below the FAQ section.
- Added a dedicated online-estimate CTA linked to `/#calculator`.
- Added a trust-expectation section without unsupported price claims.
- Reworked the FAQ into accessible accordion cards with a direct-call support card.
- Improved the branch location section and removed the empty ending experience.
- Added clearer estimate disclaimers near all relevant CTAs.

## Lead form improvements

- Bengaluru area is no longer incorrectly prefilled with the branch locality.
- Added a preferred-evaluation field: branch, doorstep if available, or guidance.
- Added the preferred evaluation to the CRM lead message.
- Improved the form heading and CTA wording.

## Responsive improvements

- Added dedicated desktop, tablet and mobile layouts.
- Converted the sticky action bar into a full-width mobile bottom bar.
- Improved form focus states and CTA sizing.

## Validation performed

- Updated TSX files passed TypeScript syntax transpilation.
- CSS opening/closing braces were validated.
- A full `npm run build` could not be executed in the workspace because the internal npm registry returned a missing-package 404. Run the commands below locally.

```powershell
npm install
Remove-Item .next -Recurse -Force -ErrorAction SilentlyContinue
npm run build
npm run dev
```
