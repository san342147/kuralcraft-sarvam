# சுவடு · Suvadu

**KuralCraft · Sarvam Year-End Hackathon · Resolution 05 · Stop Procrastinating**

Turn a notice and a spoken instruction into a checklist, an importable calendar file and an editable reply. Each proposed date appears beside a quotation from the input so you can check it before importing.

[Try Suvadu in your browser](https://san342147.github.io/kuralcraft-sarvam/) · [Run all five Sarvam tools locally](#live-mode)

![Connected workspace showing the notice editor and five Sarvam tools](Suvadu-connected.jpg)

[Watch the 24-second demo](https://san342147.github.io/kuralcraft-sarvam/Suvadu-demo.mp4) · Silent walkthrough using screens from a connected Tamil session.

## Keep track on your phone

![Suvadu’s My deadlines view at phone width](Suvadu-mobile.jpg)

Open the public app and use your browser’s Install App or Add to Home Screen command. After an online visit, the private planner and saved plans can open offline. Tap **Save on this device** from any plan and open **My deadlines** to revisit its checklist and export upcoming reminders. Source text and drafts are stored locally only when you save. Clearing browser data removes them.

## Try the local demo

Use Node 24 and a current browser. No package installation required.

1. Clone this repository and open a terminal in its root.
2. Run `npm start` and open the exact local address printed in your terminal.
3. Select தமிழ், Hindi or English, then choose **College circular**. Check off one item and save the checklist. Click either deadline quotation to see it highlighted in the notice. Uncheck any reminder you do not want and download the calendar. Edit the email before copying it.
4. Select **Scholarship notice** and try the bilingual example. Switch between Tamil, Hindi and English. Check that the original Tamil sentence still supports 15 January 2027 in every language.
5. Try **Recent** to revisit a task. Refreshing clears this tab's history.

Examples are fixtures and never call a model. The server listens on loopback only. The public demo processes short notices in the browser. For a regional example, choose Telugu, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi or Odia and click the native sample below the editor. The private planner also supports Tamil, Hindi and English. It preserves the original task wording, recognizes local month names and digits, creates a reply template and exports dates. The connected AI language picker supports English, Tamil and Hindi. The connected app runs on your own computer with your own key.

## Live mode

On Windows, double-click **Connect.cmd**. Enter your [Indus key](https://indus.sarvam.ai/key-management) in the hidden prompt. One short test consumes credits, then the app opens on port 4318. Keep the terminal open until finished. The prompt does not save the key.

Alternatively, set the server environment variable shown in `.env.example` or copy that file to a local ignored `.env` and run `npm start`. Keep keys out of Git, screenshots, shared folders and browser code. Prefer the session prompt on synced drives.

1. Select the response language. For a scan, the same language is used as an OCR hint.
2. Attach one short, non-sensitive PDF, PNG or JPEG under 4 MB. [Document AI](https://docs.sarvam.ai/doc-ai/parse/response-format) processes the file after confirmation. Plain text files are read locally.
3. Record up to 25 seconds. [Saaras v4](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/rest-api) transcribes mixed-language speech. Review the transcript or type your own request.
4. Select **Create plan**. [Sarvam 105B](https://docs.sarvam.ai/api/token-factory/chat-completions) prepares the tasks, dates and draft from the supplied text. Missing or unmatched source quotes cause events to be dropped. Suvadu also checks explicit ISO dates and day–month–year dates with full English, Tamil or Hindi month names against the proposed reminder.

5. Select **Translate** to use [Mayura](https://docs.sarvam.ai/api/api-guides-tutorials/models/mayura) with automatic source language detection. The translation opens separately so the original stays intact.
6. Use **Listen** on the source, translation or editable draft to hear [Bulbul](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/rest-api). Select part of a long notice to limit translation to 1,000 characters or speech to 1,500.

Calendar events are all-day reminders. Exact times may appear in titles. Check dates against the source since matching a quote does not prove the interpretation is correct. Suvadu does not send email or modify your calendar automatically.

## Verification

- `npm test` runs offline tests including mocked provider responses.
- `npm run check` checks Git setup.
- `npm run smoke` uses a shell-provided SARVAM_API_KEY for a short paid chat test.
- For a live test, use the fictional notice in [sample.txt](sample.txt) as a screenshot and ask aloud for deadlines and a reply. Expect two dates, a checklist and an editable draft. Verify the transcript and excerpts before export.

Live document and speech calls require an account with credits. Keep the local server private. Public hosting will require authentication, spending controls and a deployment-specific origin policy.

## Browser demo and connection checks

Type in **Your notice** and choose **Create plan** to turn short instructions into checkboxes, source-linked dates and a template reply locally. This mode supports explicit ISO dates and full English, Tamil and Hindi month names. It preserves your original sentences. Prepared examples and the private planner use no API credits.

For live AI on Windows use Connect.cmd and leave the window running. The live address is http://127.0.0.1:4318. Port 4317 normally runs the independent preview. A successful chat check verifies only Sarvam 105B. Test Document AI with a scan and Saaras with a voice recording in the live tab. Closing the live terminal discards the key.
