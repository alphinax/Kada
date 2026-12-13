# Enable AI purchase-bill reading

The current local OCR can miss rows because supplier bill layouts vary. Kada now has an optional OpenAI vision reader that extracts the supplier, invoice number, date, and item lines into fields you can review before stock changes.

## One-time setup

1. Create an OpenAI API key in the OpenAI API platform and enable API billing for the project. API usage is billed separately from a ChatGPT subscription.
2. In the Supabase Dashboard, open Edge Function Secrets and add OPENAI_API_KEY with your API key as its value. Do not put this key in app files or send it in chat.
3. Open Edge Functions → Deploy new function → Via Editor. Name the function parse-purchase-bill and paste the code from supabase/functions/parse-purchase-bill/index.ts. Deploy it.
4. Upload the updated Kada app ZIP to your static host again.

## Using it

In Purchases → Upload bill, select a clear photo or PDF. Photos are normalized to JPG on the device before sending. Select Read with AI to send that bill to OpenAI for extraction, or Read with local OCR to keep processing in the browser. Review the suggested stock item, quantity, and unit cost before saving.

AI requests may incur API charges. The bill file is sent to OpenAI only when you choose Read with AI. The app saves the reviewed purchase lines, not the original file. AI extraction can still misread faint, small, or handwritten text.
