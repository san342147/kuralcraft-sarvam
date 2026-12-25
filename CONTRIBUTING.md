# Kurithen · teammate setup

## Copy this prompt into your coding assistant

Help me set up Kurithen for Team KuralCraft on my own laptop. Use my own GitHub account Seeralan08. Guide me through accepting the invitation at https://github.com/san342147/kuralcraft-sarvam/invitations if needed. Never request a password, payment, access token or API key in chat.

1. Check my operating system, Git, Node.js 24, npm and editor. Help me install missing tools from official sources. No Python, Gemini, database, extra SDK or npm packages are required.
2. Clone https://github.com/san342147/kuralcraft-sarvam.git into a new folder. If a clone already exists, check its remote and working tree first. Preserve any local changes. Update main with a fast-forward pull only when clean. Confirm Git uses my own author name and GitHub privacy email. Create a personal branch called feature/scholarship-example.
3. Read README.md. Run npm run check and npm test. Run npm start and open the printed local URL. Test College circular, the language picker, Replay intro, checklist and calendar export. Sample mode requires no key. Stop the preview server before switching modes if necessary.
4. Optional live setup only if I want to test Sarvam. Sign in to https://indus.sarvam.ai/key-management using my own hackathon email. Check my credit balance. Generate a personal API key if I do not already have one. Keep it in a password manager. On Windows open Connect.cmd in File Explorer and let me paste the key into its hidden prompt myself. This runs a short live chat check and opens Kurithen on port 4318. On other systems use the ignored local .env file as described in README.md. Never read back, print, stage or commit keys. Never borrow a teammate's credentials.
5. For a live check use a screenshot of sample.txt, choose English for this English notice, attach the screenshot, record a short instruction in Tamil or Tanglish and review the transcript before submitting. Verify Document AI extraction, Saaras transcription and Sarvam 105B planning separately. Check both dates and the reply. Live calls consume credits. Report skipped or failed checks honestly.
6. Only after setup passes, help me with the two tasks below. Run tests and inspect the diff. Commit just my files on my branch and open a pull request into main when I approve. Include actual test results and a mobile screenshot. Do not edit the server, language picker, or project credentials.

## My two tasks

1. Add one fictional bilingual Tamil-English scholarship notice in public/examples.js using the existing schema and book icon. Provide two checklist items, an exact deadline quote and a Tamil email draft. Check how the fourth card wraps on desktop and mobile.
2. Create examples.test.js with Node's test runner. Confirm the scholarship example retains its date and exact quote through validate(), that calendar() exports the correct all-day date and that Tamil survives UTF-8 line folding. Run npm test without a key.

If the assistant cannot open this file, show it https://github.com/san342147/kuralcraft-sarvam/blob/main/CONTRIBUTING.md after cloning.
