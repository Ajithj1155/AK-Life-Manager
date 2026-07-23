# Closed-app Web Push setup

The service worker can receive Web Push. For fully closed-app reminders, deploy a push server over HTTPS and store subscriptions/reminder schedules in a database.

The included `server` folder is a starter template.

```bash
cd server
npm install
npx web-push generate-vapid-keys
# copy .env.example to .env and enter keys
npm start
```
