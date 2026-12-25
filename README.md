# சுவடு · Suvadu

**KuralCraft · Sarvam Year-End Hackathon · Resolution 05 · Stop Procrastinating**

Turn a notice and a spoken instruction into a checklist, an importable calendar file and an editable reply. Each proposed date appears beside a quotation from the input so you can check it before importing.

![Suvadu student desk with a sample college notice](Suvadu-Day1.jpg)

## Try the local demo

Use Node 24 and a current browser. No package installation required.

1. Clone this repository and open a terminal in its root.
2. Run `npm start` and open the exact local address printed in your terminal.
3. Choose **College circular**, select தமிழ், Hindi or English and press **Make my plan**. Check off one item and save the checklist. Click either deadline quotation to see it highlighted in the notice. Uncheck any reminder you do not want and download the calendar. Edit the email before copying it.
4. Select **Scholarship notice** and try the bilingual example. Switch between Tamil, Hindi and English. Check that the original Tamil sentence still supports 15 January 2027 in every language.
5. Try **Recent** to revisit a task. Refreshing clears this tab's history.

Examples are fixtures and never call a model. The server listens on loopback only. This Day 1 build is for local testing.

## Live mode

On Windows, double-click **Connect.cmd**. Enter your [Indus key](https://indus.sarvam.ai/key-management) in the hidden prompt. One short test consumes credits, then the app opens on port 4318. Keep the terminal open until finished. The prompt does not save the key.

Alternatively, set the server environment variable shown in `.env.example` or copy that file to a local ignored `.env` and run `npm start`. Keep keys out of Git, screenshots, shared folders and browser code. Prefer the session prompt on synced drives.

1. Select the response language. For a scan, the same language is used as an OCR hint.
2. Attach one short, non-sensitive PDF, PNG or JPEG under 4 MB. [Document AI](https://docs.sarvam.ai/doc-ai/parse/response-format) processes the file after confirmation. Plain text files are read locally.
3. Record up to 25 seconds. [Saaras v4](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/rest-api) transcribes mixed-language speech. Review the transcript or type your own request.
4. Submit with the arrow. [Sarvam 105B](https://docs.sarvam.ai/api/token-factory/chat-completions) prepares the tasks, dates and draft from the supplied text. Missing or unmatched source quotes cause events to be dropped. Suvadu also checks explicit ISO dates and day–month–year dates with full English, Tamil or Hindi month names against the proposed reminder.

Calendar events are all-day reminders. Exact times may appear in titles. Check dates against the source since matching a quote does not prove the interpretation is correct. Suvadu does not send email or modify your calendar automatically.

## Verification

- `npm test` runs offline tests including mocked provider responses.
- `npm run check` checks Git setup.
- `npm run smoke` uses a shell-provided SARVAM_API_KEY for a short paid chat test.
- For a live test, use the fictional notice in [sample.txt](sample.txt) as a screenshot and ask aloud for deadlines and a reply. Expect two dates, a checklist and an editable draft. Verify the transcript and excerpts before export.

Live document and speech calls require an account with credits. Keep the local server private. Public hosting will require authentication, spending controls and a deployment-specific origin policy.

## Browser demo and connection checks

Choose **Paste your own notice** to turn short instructions into checkboxes, source-linked dates and a template reply locally. This mode supports explicit ISO dates and full English, Tamil and Hindi month names. It preserves your original sentences. Prepared examples and the private planner use no API credits.

For live AI on Windows use Connect.cmd and leave the window running. The live address is http://127.0.0.1:4318. Port 4317 normally runs the independent preview. A successful chat check verifies only Sarvam 105B. Test Document AI with a scan and Saaras with a voice recording in the live tab. Closing the live terminal discards the key.
