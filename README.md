# Zennovate Amazon MTR Importer

Starter application for Amazon India MTR analysis, warehouse routing, voucher allocation and later TallyPrime integration.

## Current status
- React + Vite application shell
- Browser-side CSV upload for B2B and B2C
- Basic transaction-type row detection
- CSV row preview/search
- Starter warehouse prefix mapping reference
- Voucher Allocation, Exports and Settings placeholders

## Run locally
1. Install Node.js (LTS).
2. Open this project folder in Terminal.
3. Run `npm install`
4. Run `npm run dev`
5. Open the local URL shown by Vite.

## Privacy
Uploaded CSVs are parsed in the browser and are not uploaded to a backend by this starter. Do not commit real Amazon reports, GSTIN data, credentials, or financial files to GitHub.

## Important
This is a starter build. Before using for accounting, implement exact MTR column mapping, tax/sign logic, company routing validation, reconciliation, voucher controls, and testing against real sample reports.
