# AETHRON AI — website starter

A dark, responsive personal-assistant interface with:
- Voice-first home screen and animated orb / wave rings
- Browser speech recognition and text-to-speech (browser support varies)
- Text chat interface
- Local browser chat history
- Settings for dark/light theme, language, speech speed and available browser voices

## Run locally
Open `index.html` in Chrome, or use VS Code Live Server. Microphone access generally requires HTTPS or localhost.

## Important limitations
This is a front-end prototype, not a connected AI assistant yet. The current reply explains that the AI service is not connected. To get real AI answers, connect a server-side AI API. Never put secret API keys in `app.js` or other browser files.

The browser's built-in speech voice is not a clone of Akram's voice. Voice cloning requires a separate provider, consented voice samples, and secure server-side integration. Voice recognition and available voices depend on the browser/device and language support.

## Publish on GitHub Pages
Upload the contents of this folder to the root of your repository (so `index.html` is at the repository root), commit the changes, then enable GitHub Pages in repository Settings.
