# Life Manager Chrome PWA

## Mobile installation

This folder is ready for static HTTPS hosting. The simplest method is Netlify Drop:

1. Extract the ZIP.
2. Open https://app.netlify.com/drop in your PC browser.
3. Drag the `Life_Manager_Chrome_PWA_Final` folder onto the page.
4. Netlify provides an HTTPS URL.
5. Open that URL in Android Chrome.
6. Chrome menu → **Install app** or **Add to Home screen**.
7. Open the installed app and tap **Enable Notifications**.

## Local PC test

```cmd
python -m http.server 8080
```

Open `http://localhost:8080`.

## iPhone

Open the HTTPS URL in Safari → Share → Add to Home Screen. Open the installed app and permit notifications. iOS/iPadOS 16.4 or later is required for Home Screen web push.

## Notification limitation

The app checks reminders and shows notifications while it is open. Reliable notifications while fully closed require Web Push and the optional server template included here.

## Data

Data is stored locally in the browser. Use Backup regularly.
