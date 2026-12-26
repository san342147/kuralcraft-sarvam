# சுவடு · Suvadu

**Team KuralCraft · Sarvam Year-End Hackathon · Resolution 05 · Stop Procrastinating**

A student gets a circular with an abstract due on Monday and a lab visit on Wednesday. Which deadline goes in the calendar? Suvadu turns the notice into a checklist, shows the original sentence behind each date and drafts a reply. The student chooses what to import.

[Watch the 15-second live Sarvam 105B demo](https://san342147.github.io/kuralcraft-sarvam/Suvadu-checkpoint2.mp4?checkpoint=2) · [Try the private planner](https://san342147.github.io/kuralcraft-sarvam/) · [Run connected mode](#live-mode)

The recording shows an English robotics notice becoming a Tamil checklist and reply. The public site runs in your browser without an API key. To reproduce the recording with Sarvam, use the connected server below.

## Try it in a minute

Open the [public app](https://san342147.github.io/kuralcraft-sarvam/), paste these lines in **Your notice** and choose **Create plan**.

> Please submit a two-page abstract by 28 December 2026.
>
> Bring a printed copy and your college ID to Lab 3 on 30 December 2026 at 10 AM IST.
>
> Please reply to confirm attendance.

1. Expect three checklist items and two dates. Click the quotation under **30 December** to highlight the lab instructions in the original.
2. Uncheck the lab visit and download the calendar file. Only the abstract deadline should remain in the `.ics` file.
3. Edit the reply before copying it. Suvadu never sends email or writes to your calendar automatically.

**Private mode** preserves your sentences and uses a template reply. Enter up to seven instructions and 2,000 characters. Use explicit dates such as `2026-12-28` or `28 December 2026`. Try a regional sample to check local month names and digits. The planner covers Tamil, Hindi, Telugu, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Odia and English. Prepared example cards also run without API credits.

## Live mode

Use Node.js 24 and a current browser. Clone the repository and open its root folder. No package installation is required.

On Windows, double-click **Connect.cmd** and enter your [Indus key](https://indus.sarvam.ai/key-management) at the hidden prompt. Keep the terminal open and use [the connected tab](http://127.0.0.1:4318) marked **Sarvam connected**. The launcher keeps the key in memory. Its short paid chat check verifies Sarvam 105B only.

Alternatively, set `SARVAM_API_KEY` in the server environment and run `npm start`. Open the address printed in the terminal. Without a key, this starts a private preview. Keep keys out of browser code, screenshots, synced folders and Git.

![Connected workspace with the notice editor and Sarvam controls](Suvadu-connected.jpg)

**Reproduce the recording.** Choose Tamil, paste “Robotics club: Submit your team report by 28 December 2026. Include a circuit diagram and email the PDF to your mentor.” and choose **Create plan**. Check off a task and compare the reminder against the notice. Generated phrasing can vary.

| What to try | Sarvam service | What to check |
| --- | --- | --- |
| Upload a PDF, PNG or JPEG up to 4 MB | [Document AI](https://docs.sarvam.ai/doc-ai/parse/response-format) | Compare extracted dates with the scan. TXT files are read locally. |
| Record a voice instruction up to 25 seconds | [Saaras v4](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/rest-api) | Review the transcript before creating the plan. |
| Choose **Create plan** with your own notice | [Sarvam 105B](https://docs.sarvam.ai/api/token-factory/chat-completions) | Review the tasks, quotes, dates and editable reply. |
| Choose **Translate** on up to 1,000 characters | [Mayura](https://docs.sarvam.ai/api/api-guides-tutorials/models/mayura) | Compare the translation with the unchanged source. |
| Choose **Listen** on up to 1,500 characters | [Bulbul](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/rest-api) | Play the notice, translation or draft aloud. |

Connected operations send the relevant content through your local server to Sarvam and may consume credits. Use non-sensitive samples. Language availability can vary by tool. If a tool fails, check the named service, account access and credits. A working chat connection does not verify OCR, speech or translation.

## Check dates before importing

[The validator](public/plan.js) discards impossible calendar dates and reminders without an exact source quotation. When a quote contains a recognized explicit date, the proposed date must match one of the dates in that quote. Relative wording or an incorrect transcript can still lead to mistakes. Check the original notice, especially when several dates appear together.

Calendar entries are **all-day events**. For the lab example, set the 10 AM alert yourself in your calendar app.

## Keep track on your phone

Use your browser’s **Install App** or **Add to Home Screen** command. After an online visit, the private planner and saved plans can open offline. **Save on this device** stores the plan, source and draft in this browser. Open **My deadlines** to revisit saved plans and export upcoming dates. Clearing browser data removes saved plans. **Recent** lasts only until refresh.

[View the mobile deadlines screen](Suvadu-mobile.jpg) · [Watch the 24-second visual walkthrough](https://san342147.github.io/kuralcraft-sarvam/Suvadu-demo.mp4)

## Verify the build

- `npm test` runs offline tests, including mocked provider responses.
- `npm run check` checks Git setup.
- `npm run smoke` uses a shell-provided `SARVAM_API_KEY` for a short paid chat test.
- For a combined live test, upload a screenshot of [sample.txt](sample.txt), record “List the deadlines and draft a reply”, then create a plan. Check both dates and their excerpts before export.

The server listens on loopback. Keep it private. Hosting a connected API publicly requires authentication, spending controls and a deployment-specific origin policy.
