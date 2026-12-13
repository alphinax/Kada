# Set up shared cloud storage

Kada currently stores data in one browser. These steps create a private Supabase database for the shared version.

## Create the project

1. Create a Supabase account and a new project.
2. In Authentication → Users, create one email/password login for the shop. Use that same shop login on the computer and phone.
3. In the SQL Editor, run the contents of supabase-setup.sql.
4. The Project URL and publishable key are already entered in cloud-config.js. Keep only a publishable key in browser code; never use a secret/service-role key.
5. Host this folder at an HTTPS web address. Open the same address on the computer and phone and sign in with the shop account.

The database rules in the SQL file restrict each login to its own row. The same login on each device sees the same shop data. Separate family logins will need a shop-member/invitation feature, which can be added later.

## Important before moving existing records

The current app has sample grocery products and example customer balances. Do not copy those into the cloud as real records. The cloud version should start with a deliberate choice to import or discard the local sample data.

The first cloud version is online-only. It will need an internet connection to load and save shared records. It stores the shop data in one JSON record, so avoid editing from multiple devices at the same time; a later version should use transaction-safe tables before multiple people ring up sales concurrently. Offline edits and later sync require an additional conflict-safe queue.

Purchase bill OCR runs in the browser using Tesseract.js and PDF.js. The selected bill file is not uploaded or retained by the app. OCR needs an internet connection to download the OCR engine and language data the first time. The recognised lines are suggestions: verify the stock item, quantity, and unit cost before saving.
