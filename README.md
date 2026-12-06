# Expenses

Offline-first expense tracker. Install: open the GitHub Pages link in Safari, then Share → Add to Home Screen.

## Income from your DTR sheet

The app can fill each month's **Income** from your "DPWH Attendance & Salary (data)" Google Sheet, per cut-off, read-only.

1. Open that sheet → Extensions → Apps Script, paste `apps-script/income.gs`.
2. Project Settings → Script properties → add `KEY` with a long random secret.
3. Deploy → New deployment → Web app → Execute as **Me**, access **Anyone** → copy the URL.
4. In the app: Settings → Income (DTR Sheet) → paste the URL and the same key.

A month you type income into yourself is never overwritten; clear the field to use the sheet again.
