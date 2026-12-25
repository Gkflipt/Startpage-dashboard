# StartPage Dashboard

A new tab page for Google Chrome: clock, date, Google search with suggestions from your history, bookmarks, tasks, a note, weather and US stocks. Widgets can be hidden, rearranged and resized. Light and dark themes are available.

This is a Manifest V3 extension. It runs directly from the repository files: no build step, Node.js or package installation is needed.

## Installing in Google Chrome

1. Open the [Startpage-dashboard](https://github.com/Gkflipt/Startpage-dashboard) repository page.
2. Click the green **Code** button → **Download ZIP**.
3. Extract the downloaded ZIP to a permanent folder, for example Documents/StartPage. Don't leave the extension inside the ZIP, and don't delete the folder after installation.
4. Open `chrome://extensions` in Chrome.
5. Turn on **Developer mode** in the top right corner.
6. Click **Load unpacked** and select the folder that contains `manifest.json`. After extracting the GitHub archive, this is usually the `Startpage-dashboard-main` folder.
7. Open a new tab. StartPage will appear instead of the standard Chrome page.

If Chrome says it can't find `manifest.json`, you have selected the outer folder. Open it and select the inner folder containing `manifest.json`, `app.js`, `styles.css` and `StartPage-dashboard-v2.html`.

GitHub stores the source files; it doesn't install the extension automatically. For now, the extension is distributed by loading the folder in developer mode. It has not been published in the Chrome Web Store yet.

## Enabling history suggestions

1. On a new tab, click the **Search Google** bar.
2. In the window that appears, click **Enable suggestions from Chrome history**.
3. Confirm the permission request in Chrome.

An empty search bar will now show recently visited pages, and as you type, matches from your history will appear. ↑/↓ select a page, Enter opens it, and Esc closes the list. If nothing is selected, Enter runs a regular Google search.

Permission to access history is not granted automatically. Chrome may describe it as the ability to read and change your browsing history, including synced history. StartPage only uses history search (`chrome.history.search`); the extension code does not change your history or send it to a server. If you don't want to grant the permission, simply don't enable suggestions. Google search will keep working. You can revoke the permission in Chrome's extension settings.

## Removing the "StartPage Dashboard / Customize Chrome" bar at the bottom

Chrome adds this bar itself. It is not part of the StartPage page.

1. Open a new tab with StartPage.
2. Right-click the bottom bar.
3. Select **Hide footer on New Tab page**.

Alternatively: **Customize Chrome** in the bottom right corner → **Footer** section → turn off the footer. This setting applies to the current Chrome profile; there is no need to change the extension files.

## Usage

- **Search:** click the search bar, or press `/` or `Ctrl+K`. A Google search opens in a new tab; selecting a history suggestion opens that page.
- **Widgets:** the **+ Widgets** button lets you show or hide cards, choose a background, reset the layout and save a backup of your settings as JSON. Cards can be dragged, and resized by their corner.
- **Bookmarks:** the **+ Add** button creates your own link. These are StartPage's own bookmarks, not imported Chrome bookmarks.
- **Tasks, note, widgets and theme:** saved locally in your browser profile. You can export a backup and restore it through the widgets window.
- **Weather:** data comes from Open-Meteo. You can change the city in the weather card.
- **Stocks:** AAPL, MSFT, NVDA and TSLA are loaded from Yahoo Finance. Quotes may be delayed; on weekends and holidays, the latest available data is shown. If the service is unavailable, StartPage shows that there is no data rather than a made-up price.

## Updating

To update, download the new version of the repository, extract it to the same folder, replacing the files, then open `chrome://extensions` and click **Reload** on the StartPage Dashboard card. If you chose a new folder instead of the previous one, remove the old installed copy and load the new one, so that you don't end up with two new tab pages.

Before reinstalling or clearing browser data, save your settings via **+ Widgets** → **Export JSON**. Local data is tied to your Chrome profile and the installed extension; if you reinstall it with a different ID, the data may not transfer automatically.

## Project files

| File | Purpose |
|---|---|
| `manifest.json` | Manifest V3, new tab override and required permissions. |
| `StartPage-dashboard-v2.html` | Page markup. |
| `styles.css` | Themes, glass surfaces and responsive grid. |
| `app.js` | Clock, search, widgets, local settings and data requests. |

To review the code in this repository, you only need to open the files in any text editor. The extension has no background service and no access to all websites: network permissions are limited to Open-Meteo and Yahoo Finance, and history access is requested separately.

Official instructions: [loading an extension from a folder](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world/#load-an-unpacked-extension), [hiding the bottom bar in Chrome](https://support.google.com/chrome/answer/11032183), [Chrome History API](https://developer.chrome.com/docs/extensions/reference/api/history).
<img width="1344" height="756" alt="image" src="https://github.com/user-attachments/assets/2982985f-6d3c-4fc3-b98f-70d2ef68f6d1" />
<img width="1344" height="756" alt="image" src="https://github.com/user-attachments/assets/4c0e9bbe-900a-448c-8ebd-752a78c83cc0" />


