# Raada Clipper

A small Chrome extension that saves highlighted text from any web page straight into a Notion database, with the page title and link attached.

Highlight a passage, right-click → **Save to Notion Library** (or press **Alt+Shift+S**), and it lands in your Notion inbox as a new entry. No copy-pasting, no switching tabs.

![Raada Clipper demo: a line from an op-ed is highlighted, saved with a right-click, and appears in a Notion Library database](docs/demo.gif)

## What it saves

Each clip creates one new page in your Notion database:

| Notion property | Type    | What goes in it                         |
|-----------------|---------|-----------------------------------------|
| `Title`         | Title   | The web page's title                    |
| `URL`           | URL     | The web page's address                  |
| `Highlight`     | Text    | The text you selected                   |
| `Status`        | Status  | Set to `Inbox`                          |
| `Type`          | Select  | Set to `article`                        |

Long selections are split automatically to fit Notion's 2,000-character limit per text block.

## Install

The extension isn't on the Chrome Web Store, so you load it directly from this folder:

1. Download this repository (**Code → Download ZIP**) and unzip it, or clone it.
2. In Chrome, go to `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the folder that contains `manifest.json`.

It also works in other Chromium browsers (Edge, Brave, Arc).

## Set up Notion

You need two things from Notion: an integration token and the ID of the database you want to save to.

**1. Create an integration**

- Go to [notion.so/my-integrations](https://www.notion.so/my-integrations) and create a new **internal** integration.
- Copy its **Internal Integration Secret**. It starts with `ntn_` or `secret_`.

**2. Prepare your database**

- Create a database, or use an existing one, with these properties, named exactly as written:
  - `Title` (title)
  - `URL` (URL)
  - `Highlight` (text)
  - `Status` (status) with an option called `Inbox`
  - `Type` (select) with an option called `article`
- Share the database with your integration: open the database, click **•••** → **Connections**, and add your integration.

**3. Find the database ID**

Open the database as a full page. The ID is the 32-character string in the address bar, between the last `/` and the `?`:

```
https://www.notion.so/yourworkspace/1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d?v=...
                                    └──────────── database ID ────────────┘
```

You can also paste the whole URL into the settings page; the extension pulls the ID out for you.

**4. Connect the extension**

Right-click the Raada Clipper icon → **Options** (or click **Details → Extension options** on `chrome://extensions`). Paste in the token and the database ID, then click **Save settings**.

## Use

- **Right-click:** select text, right-click, choose **Save to Notion Library**.
- **Keyboard:** select text, press **Alt+Shift+S**. You can change the shortcut at `chrome://extensions/shortcuts`.

A notification confirms each save, or tells you what went wrong.

Chrome doesn't allow extensions to run on its own pages (`chrome://…`, the Chrome Web Store), so clipping won't work there.

## Privacy

- Your Notion token and database ID are stored in Chrome's extension storage (`chrome.storage.sync`). If Chrome sync is on, they sync across your own signed-in Chrome browsers.
- The extension talks to one server only: `api.notion.com`. There are no analytics, no tracking and no other network requests.
- Nothing is read from a page unless you choose to clip a selection.

## Troubleshooting

| Notification            | Likely cause |
|-------------------------|--------------|
| **Setup needed**        | The token or database ID hasn't been saved yet. The Options page opens for you. |
| **Notion said no**      | Notion rejected the request. Most often: the database isn't shared with your integration, a property name doesn't match exactly (it's case-sensitive), or the `Inbox` / `article` options are missing. |
| **Nothing selected**    | The keyboard shortcut was pressed without any text highlighted. |
| **Can't clip here**     | The page is one Chrome doesn't let extensions read (see above). |
| **Network error**       | Notion couldn't be reached. Check your connection. |

## Adapting it

Property names and default values live in `background.js`, in the `saveToNotion` function. Change them there to match a different database layout.

## License

[MIT](LICENSE) © 2026 Sfurti (Studio Raada)
