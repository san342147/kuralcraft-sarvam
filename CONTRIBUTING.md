# Day 1 · Folio

One notice plus a voice instruction should produce a usable checklist, all-day calendar reminders and an editable confirmation email in one view. Keep all AI calls on the server using Sarvam. Accept pasted text when microphone or document processing is unavailable. Never send a message automatically.

## Seeralan's branch

Accept the repository invitation with your own GitHub account. Clone the repo, create branch `feature/language-preferences` and run `npm start` with Node 24. No API credentials are needed.

1. Enhance the existing response-language selector. Remember English, Tamil or Hindi across reloads using localStorage. Only persist the language. Handle unavailable storage gracefully. Keep the current option values unchanged. Use public/app.js for this change.
2. In public/examples.js, add a fictional bilingual Tamil and English scholarship notice example using the existing schema and book icon. Include two checklist items, an exact quoted deadline, a Tamil email draft and no personal details. Add a matching test in examples.test.js. Check that the fourth card fits on mobile.

Run `npm test`, commit your own changes, push your branch and open a pull request into main. Include screenshots and the tests you ran. Keep server and key files untouched.
