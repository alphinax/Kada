# Kada Store Desk

A responsive browser app for a small grocery or general store. Shared cloud sign-in uses Supabase.

## Open it

After completing CLOUD_SETUP.md, serve the folder from an HTTPS web address and open that same address on each device. Sign in with the same shop account. On a phone, the layout adjusts to a narrow screen. Use the Malayalam/English button in the top bar to switch languages.

## Included

- Sales checkout with cash or customer credit
- Editable sale and purchase dates
- Inventory with separate quantity and unit columns; edit item name, quantity, unit, price, and low-stock alert; stock updates from purchases
- Add credit buyers with phone number and optional opening balance; track and collect dues
- Daily, monthly, and yearly sales reports with a selectable date
- Upload purchase bill photos or PDFs, read item lines with local OCR or optional vision AI, review and edit them, then update stock
- Sample Kerala grocery products and example credit balances

Replace the sample products and balances with your own before using the records for the shop.

## Cloud sync notes

The signed-in shop record is stored in Supabase and changes are shared between signed-in devices. An internet connection is required. This starter keeps the store in one JSON record, so have one device make changes at a time; simultaneous edits can overwrite one another. Do not use it as the only copy of important business records until it has been upgraded to transaction-safe per-table storage and backups.

The browser also keeps a local copy for recovery, but that copy is device-specific. Local OCR reads bill images in the browser. Optional AI reading sends a selected bill to OpenAI after you tap Read with AI. The app saves the reviewed purchase lines, not a copy of the original bill. See OPENAI_SETUP.md to configure the AI reader.
