# சுவடு · Suvadu

**Team KuralCraft · Sarvam Year-End Hackathon · Resolution 05 · Stop Procrastinating**

A student gets a circular with an abstract due on Monday and a lab visit on Wednesday. Which deadline goes in the calendar? Suvadu turns the notice into a checklist, shows the original sentence behind each date and drafts a reply. The student chooses what to import.

**[Watch demo (90s)](https://san342147.github.io/kuralcraft-sarvam/Suvadu-90s.mp4)** · 8 live server APIs + 3 guided Indus workflows

### Run locally (3 steps)

1. Run `npm install` with Node.js 22 or later.
2. Copy `.env.example` to `.env` and set `SARVAM_API_KEY` privately.
3. Run `npm start` and open the printed localhost URL.

[Try the current interactive demo](https://suvadu-kuralcraft.onrender.com/#demo) · [Live Suvadu](https://suvadu-kuralcraft.onrender.com/) · [Offline-friendly samples](https://san342147.github.io/kuralcraft-sarvam/?offline) · [Run connected mode](#live-mode)

Render handles the Sarvam key. Choose **Enter Suvadu** and continue as a guest, or verify a username through GitHub. Both modes store plans in the current browser. GitHub Pages runs the local planner and samples.

## Start in two minutes

Select the glowing waveform to open voice controls. Recording begins only after **Start listening** and microphone permission. Try “Quiz me on photosynthesis”, “Pick for me” or “My briefing”. Inside a plan, say “Translate my checklist to Tamil” or “Open calendar”. Type in the same panel to try commands without a microphone.

**Pick for me** uses saved priorities and dates on this device. **Work chat** keeps a working draft and a list of distractions to revisit after the timer. Choose **Save progress & pause** to leave a specific next step for yourself. The sidebar shows unfinished plans on this device.

## Work chat

Open **Work chat** from the start screen or choose **Work on this** inside a plan. Describe what is blocking you, ask for a first draft or practise a question. Apply suggestions manually, add the next step to a saved plan and use the two-minute timer. Save a restart note and return to the same draft later. Download the work as text.

Each message sends the current goal, up to six recent messages and the new question to Sarvam 105B. Only check **Include my work** when you want to share the pad for that turn. Voice entry sends a clip to Saaras and Listen uses Bulbul. Each consumes the shared request allowance. This browser stores up to 20 chats with 60 messages each. Delete an individual chat or use Clear history. Avoid private information on shared devices.

## Trail · 11 Sarvam products used

Eight products run behind the server. Three more use a guided handoff to a signed-in Indus workspace. The app never asks visitors for a Sarvam key.

**Voice commands** are optional. Open the microphone controls and choose Start listening, or type a command. Saaras transcribes speech. A short list of common commands runs locally, and Prism classifies other requests through `/command`. Try “Show my deadlines”, “I’m stuck” or “Start two minutes”. Review the proposed task before confirming completion. Hands-free mode stops after at most three turns. Close the panel to turn it off.

## Voice cleanup and plan exports

**Dictate** is the eighth direct service. Choose Speak, enable cleanup, and speak a correction within 25 seconds. The server posts the clip to `v2/dictate`. In a live Render test, “Tuesday. Sorry, I mean Wednesday” became Wednesday. Review dates before planning.

**Narrate, schedule or coach** exports editable text after a plan opens. Copy the text and paste it in your signed-in Indus workspace. No workspace credentials or plan details are passed through links. We tested the college circular with three companion workflows on 26 December.

- **Content Studio** generated downloadable narration from the checklist and dates.
- **Cowork** turned the brief into a schedule and flagged the missing submission channel.
- **Voice Agents** received the first task in the private Suvadu Focus Coach chat simulator and suggested writing the first two lines. This was a simulator test, with no public voice call. To reproduce in your workspace, create a coach with the instruction “Ask what is due, offer one two-minute action, and ask for a commitment. Never invent dates or claim to send reminders.” Open Test Agent → Chat and paste the exported prompt.

Bring the output back under **Narrate, schedule or coach**. Play a Content Studio audio download locally or paste a Cowork schedule or Voice Agents suggestion. Review each line and add only the steps you want. Generate narration and download a WAV with the Content Studio text-to-speech API (Bulbul). Build schedule uses 105B and Coach me uses 105B with Bulbul. Neither button starts a Cowork session or a Voice Agents call. The dedicated Indus workspaces remain available for manual handoff.

## 90-second walkthrough

1. **0–15 s** · Open [Live Suvadu](https://suvadu-kuralcraft.onrender.com/). Paste “Submit the project report by 28 December 2026. Bring your college ID on 30 December 2026.” Choose Tamil or another response language.
2. **15–30 s** · Choose **Make my plan**. Compare the checklist with the original. Use **Show me where it says that** to inspect a matching passage. A match is a suggestion, so verify the wording.
3. **30–45 s** · Choose **I'm stuck** to break down one task. Try **Voice commands** and say “Start two minutes”. Pause the timer.
4. **45–60 s** · Review **Dates** and download only the reminders you need. Open **Reply** and edit the draft.
5. **60–75 s** · Check **Sarvam activity** for requests and timing. Search the source for “What should I bring?” and compare the ranked lines.
6. **75–90 s** · Open **Narrate, schedule or coach**. Show a Cowork brief and add a reviewed suggestion from your schedule back to Trail.

### Render checks · 26 December 2026

All seven routes returned HTTP 200 on the public deployment using synthetic inputs.

| Product | Route | Observed result |
| --- | --- | --- |
| Document AI | `/document` | Read “Submit report by 28 December 2026.” from a PNG. |
| Saaras | `/speech` | Transcribed the Bulbul audio as “Please submit the report on Monday.” |
| Sarvam 105B | `/plan` | Generated “Project Report Submission Action Kit”. |
| Sarvam Prism | `/triage` | Returned action and timing classifications with confidence values. |
| Token Factory | `/search` | Ranked “Bring your college ID.” first for “What should I bring?” |
| Mayura | `/translate` | Translated the walkthrough notice into Tamil, Hindi, Telugu, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi and Odia. |
| Bulbul | `/listen` | Produced the English speech used for the Saaras check. |

The ten-language sweep covered translation. A separate Render check used a synthetic Tamil-English image. Document AI preserved Lab 3, the ID requirement and 29 December 2026. The plan returned 2026-12-29. Bulbul generated a Tamil WAV and both Saaras and Dictate transcribed “வெள்ளிக்கிழமை இயற்பியல் தேர்வுக்குப் படிக்க ஒரு திட்டம் வேண்டும்.” The regression test rejects Saturday, 26 December 2026 for a Friday request and accepts Friday, 1 January 2027. We added regression tests to exclude conflicting weekday dates. Confirm the date in Dates before exporting. This was synthetic audio, not a physical phone microphone test. The [local translation examples](#live-translation-checks) below use a different notice.

## Start with a small action



Pick a task, start a two-minute timer and mark one step done. Profile tracks active days and focus minutes in this browser. Use Ctrl/Cmd + K to jump to a plan. In connected mode, open Sarvam Engine to see request counts and elapsed time. The recordings show earlier versions.

Run **npm run build** for static output in dist. Run **node verify-evidence.js --live** with Connect.cmd active for two billable checks of Prism and Token Factory.

## Try it in a minute

Open the [offline-friendly planner](https://san342147.github.io/kuralcraft-sarvam/?offline), paste these lines and choose **Make my plan**.

> Please submit a two-page abstract by 4 January 2027.
>
> Bring a printed copy and your college ID to Lab 3 on 6 January 2027 at 10 AM IST.
>
> Please reply to confirm attendance.

1. Expect three checklist items and two dates. Start a two-minute sprint in **Focus**, then open **Dates**. Click the quotation under **6 January** to highlight the lab instructions in the original.
2. Uncheck the lab visit and download the calendar file. Only the abstract deadline should remain in the `.ics` file.
3. In **Reply**, edit the reply before copying it. Suvadu never sends email or writes to your calendar automatically.

**Demo Preview** preserves your sentences and uses a template reply. Enter up to seven instructions and 2,000 characters. Use explicit dates such as `2027-01-04` or `4 January 2027`. Try a regional sample to check local month names and digits. The planner covers Tamil, Hindi, Telugu, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Odia and English. Prepared example cards also run without API credits.

## Live mode

Use Node.js 24 and a current browser. Clone the repository, open its root folder and run `npm ci`.

On Windows, double-click **Connect.cmd** and enter your [Indus key](https://indus.sarvam.ai/key-management) at the hidden prompt. Keep the terminal open and use [the connected tab](http://127.0.0.1:4318) marked **Live**. Choose Y to remember the key encrypted under your Windows profile outside the project. Choose N for memory only. Run Connect.cmd clear to forget a saved key. Its short paid chat check verifies Sarvam 105B only.

Alternatively, set `SARVAM_API_KEY` in the server environment and run `npm start`. Open the address printed in the terminal. Without a key, this starts a private preview. Keep keys out of browser code, screenshots, synced folders and Git.



**Reproduce the recording.** Choose Tamil, paste “Robotics club: Submit your team report by 28 December 2026. Include a circuit diagram and email the PDF to your mentor.” and choose **Make my plan**. Check off a task and compare the reminder against the notice. Generated phrasing can vary.

| What to try | Sarvam service | What to check |
| --- | --- | --- |
| Upload a PDF, PNG or JPEG up to 4 MB | [Document AI](https://docs.sarvam.ai/doc-ai/parse/response-format) | Compare extracted dates with the scan. TXT files are read locally. |
| Record a voice instruction up to 25 seconds | [Saaras v4](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/rest-api) | Review the transcript before creating the plan. |
| Choose **Make my plan** with your own notice | [Sarvam 105B](https://docs.sarvam.ai/api/token-factory/chat-completions) | Review the tasks, quotes, dates and editable reply. |
| Choose **Translate** on up to 1,000 characters | [Mayura](https://docs.sarvam.ai/api/api-guides-tutorials/models/mayura) | Compare the translation with the unchanged source. |
| Choose **Listen** on up to 1,500 characters | [Bulbul](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/rest-api) | Play the notice, translation or draft aloud. |

Connected operations send the relevant content through your local server to Sarvam and may consume credits. Use non-sensitive samples. Language availability can vary by tool. If a tool fails, check the named service, account access and credits. A working chat connection does not verify OCR, speech or translation.

## From notice to first action

Try “Submit the report tomorrow. Bring your ID card. Lunch is free.” in connected mode.

1. Choose **Make my plan**, then **Check deadline**. [Sarvam Prism](https://docs.sarvam.ai/api/token-factory/decisions-api) checks the main action and whether the timing is explicit. In our live test it identified a submission with relative timing. Confirm the actual date before scheduling.
2. Ask “What identification is needed?” and select **Find evidence**. [Token Factory embeddings](https://docs.sarvam.ai/api/token-factory/embeddings-api) ranked “Bring your ID card.” first in our live test. The browser displays exact lines, which may still be irrelevant. Both tools send the original input to Sarvam on demand. Demo Preview searches keywords locally.
3. Use **Save plan**, then open **Focus**. Work on the first unfinished task, pause as needed, then choose the task checkbox to save progress and advance. Keep the tab open for the timer.

Run `node verify-services.js --live` with Connect.cmd running for a billable check of document extraction, planning, translation and a speech round trip. If the generated checklist misses the selected Indian script, use the translation option and review the result.

## Live translation checks

We sent “Submit your report tomorrow.” through Suvadu’s local `/translate` route to Mayura v1. Hindi and Tamil ran first, followed by eight languages after restarting the server. These are the actual responses. Each returned the expected script. This checks the integration, not translation accuracy or voice and OCR coverage.

| Target language | Response |
| --- | --- |
| Hindi | कल अपनी रिपोर्ट जमा कर दीजिए। |
| Tamil | உங்கள் அறிக்கையை நாளை சமர்ப்பிக்கவும். |
| Telugu | మీ నివేదికను రేపు సమర్పించండి. |
| Kannada | ನಿಮ್ಮ ವರದಿಯನ್ನು ನಾಳೆ ಸಲ್ಲಿಸಬೇಕು. |
| Malayalam | താങ്കളുടെ റിപ്പോർട്ട് നാളെ സമർപ്പിക്കുക. |
| Bengali | আপনার প্রতিবেদনটি আগামীকাল জমা দিন। |
| Marathi | तुमचा अहवाल उद्या सादर करा. |
| Gujarati | તમારો અહેવાલ કાલે submit કરશો. |
| Punjabi | ਆਪਣੀ ਰਿਪੋਰਟ ਕੱਲ੍ਹ ਜਮ੍ਹਾਂ ਕਰੋ। |
| Odia | ଆପଣ ଆପଣଙ୍କର ରିପୋର୍ଟ ଆସନ୍ତାକାଲି ଦାଖଲ କରନ୍ତୁ। |

Gujarati retained the English verb “submit”. Check wording before sharing. Hindi and Marathi share a script, so inspect the wording as well.

To repeat a single test, start Connect.cmd and run `node verify-translations.js --live Gujarati` in another terminal. Omit the language to test all ten. Each language uses one billable request. For a free check of local planning, saved notices and calendar exports, run `node --test languages.test.js`.

## Check dates before importing

[The validator](public/plan.js) discards impossible calendar dates and reminders without an exact source quotation. When a quote contains a recognized explicit date, the proposed date must match one of the dates in that quote. Relative wording or an incorrect transcript can still lead to mistakes. Check the original notice, especially when several dates appear together.

Calendar entries are **all-day events**. For the lab example, set the 10 AM alert yourself in your calendar app.

## Keep track on your phone

Use your browser’s **Install App** or **Add to Home Screen** command. After an online visit, the private planner and saved plans can open offline. **Save plan** stores the plan, source and draft in this browser. Open **Deadlines** to revisit saved plans and export upcoming dates. Clearing browser data removes local copies. **History** includes saved plans and temporary plans for this tab.

<details><summary>Earlier build checkpoints</summary>

[Earlier 15-second checkpoint recording](https://san342147.github.io/kuralcraft-sarvam/Suvadu-checkpoint2.mp4?checkpoint=2)

Watch the four animated walkthroughs on YouTube. [Scan a circular](https://youtube.com/shorts/QqG9FRJ9pkc) · [Resolve an unclear deadline](https://youtube.com/shorts/gMLkTucXE-U) · [Translate a voice reminder](https://youtube.com/shorts/VCd9HtWGXfc) · [Start a focus sprint](https://youtube.com/shorts/zs_GcOT2Ur4)

[View the mobile deadlines screen](Suvadu-mobile.jpg) · [Watch the 24-second visual walkthrough](https://san342147.github.io/kuralcraft-sarvam/Suvadu-demo.mp4)

</details>

## Verify the build

- `npm test` runs offline tests, including mocked provider responses.
- `npm run check` checks Git setup.
- `npm run smoke` uses a shell-provided `SARVAM_API_KEY` for a short paid chat test.
- For a combined live test, upload a screenshot of [sample.txt](sample.txt), record “List the deadlines and draft a reply”, then create a plan. Check both dates and their excerpts before export.

The default server listens on loopback. For an HTTPS phone demo, deploy render.yaml as a Render Blueprint and set SARVAM_API_KEY privately in the hosting dashboard. The public hackathon instance at suvadu-kuralcraft.onrender.com allows 60 live requests including five scans per day per process, resetting at midnight IST or on restart. These are app requests, not a billing limit. Use synthetic notices. Set SUVADU_PRIVATE=1 to restore authentication. Other hosts require authentication by default. The generated SUVADU_ACCESS is a separate demo password for username suvadu. Give that password only to trusted reviewers through a private channel. Rotate after judging. Set a credit limit with the provider where available. The app limits live calls to 12 per minute per process. Static GitHub Pages has no server credentials.

## Phone reminders

Choose **Enter Suvadu → Create account** or **Sign in to Suvadu**. Your account opens the full workspace. Open **Profile → Phone reminders** to manage alerts. Save your password securely. These accounts use internal aliases without email recovery. Reminders are stored online. Plans, chats, study sessions, progress and preferences are separated by account in the current browser. Guest and GitHub work stays local.

Choose **Profile → Enable cloud sync** on each device with the same Suvadu username. This copies saved plans including source text, Work chats and drafts, parked notes, Finish Mode, progress and preferences to Supabase. Reload to receive updates. Changes upload after a short pause. Simultaneous edits to a section require choosing a version on reload. Keep a local export before switching devices. The limit is 1.5 MB per section. Apply workspace.sql after reminders.sql on a new deployment.

Choose **Phone reminders → Test closed-app reminder**, allow notifications and close the app. The test targets only the device that schedules it.

Open **Dates → Set phone alert** or enter a title and time yourself. Allow notifications on the receiving device. On iOS 16.4 or newer, launch from the Home Screen. For a calendar fallback, import the downloaded file and check the alarm. Cancel pending reminders before leaving a shared phone. Signing out alone does not stop alerts.

The Suvadu Supabase project stores reminder titles, due times and device subscriptions. The scheduler in `reminders.sql` checks each minute. Delivery is best effort and may be delayed by network, device settings or server startup. The server requires a stable secret `SUVADU_PUSH_SEED` of at least 32 random characters. The hosted URLs and Supabase publishable key are deployment-specific. Keep signing credentials out of Git.

## Finish Mode
[Start a study or writing session](https://suvadu-kuralcraft.onrender.com/#app/finish). Choose Try physics or enter up to six chapters, choose your language and time budget, then build a session. Generate a lesson or draft, start focus, answer a recall question by voice or text, and check the feedback. Choose review to spend the reserved minutes on a weak topic. Download your work before replacing a session.

Voice commands include “Open Finish Mode for physics”, “My briefing”, “Mark task two done” and “Move reminder 1 to Friday”. Confirm changes before they apply. Re-export changes to your external calendar.

GitHub sign-in opens its own device-local workspace. Its session expires within 24 hours or on server restart. Local storage is not encrypted or protected from someone with access to the browser profile. Use separate browser profiles on shared devices. The hosted service reads GITHUB_CLIENT_SECRET from Render. Local use requires no OAuth credentials.
