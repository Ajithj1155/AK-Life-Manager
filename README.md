# Life Manager — Full Features Stable Version

This is the complete version restored from the working full-feature app.

Included:
- Dashboard and comparisons
- Income and expense entries
- Cash and bank account tracking
- Categories and transaction details
- Mini Tally, Day Book, Ledger and P&L
- Client list, fees, due dates and reminders
- Investments
- Reports
- Backup and restore
- Mobile number + PIN first-time setup and login
- Installable PWA

## Important deployment step
Deploy this as a NEW Netlify project, or clear the old site's browser data and service worker.
This avoids the previous Foundation version being loaded from cache.

# Life Manager v2.0 Production PWA

1. Extract the ZIP.
2. Upload all extracted files to Netlify Drop. `index.html` must be visible at the root.
3. Open the Netlify HTTPS URL in Chrome and reload once.
4. Use the app's Install button when it says `Install App`, or use Chrome's own install menu.

Desktop Chrome: ⋮ → Cast, save and share → Install Life Manager.
Android Chrome: ⋮ → Install app / Add to Home screen.
iPhone: Safari → Share → Add to Home Screen.

The app includes offline support, update detection, install diagnostics, proper PNG/maskable icons, Netlify headers, Finance, Mini Tally, Clients, Investments, Reports, Backup, PIN and completion-email compose.


## v2.0.1 install runtime fix
- The online/install status now updates immediately, even if another application function throws an error.
- The install button uses an independent runtime handler.
- The button changes to **Install App** only when Chrome supplies the native installation prompt.
- When Chrome does not supply it, **Install Help** shows the correct browser-menu method.
- Deploy this version as a new Netlify project or clear the old site's service worker and site data.


## Version 3.0 — Mobile Number + PIN Login

- First-time setup with name, 10-digit mobile number, optional email and 4/6-digit PIN.
- Subsequent login using registered mobile number and PIN.
- Offline login; no OTP or SMS provider required.
- Forgot PIN reset using the registered mobile number.
- Profile editing.
- Logout option.
- Session remains active only for the current browser session.
- Login data is stored locally on the device. This is not a cloud-authentication system.
