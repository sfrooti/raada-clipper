// Raada Clipper — background service worker
// Flow: user selects text -> right-click "Save to Notion Library" OR presses Alt+Shift+S
// -> we grab selection + page title + URL -> one POST to Notion's API -> toast notification.

const NOTION_VERSION = "2022-06-28";

// ---------- Context menu ----------
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "save-to-notion",
    title: "Save to Notion Library",
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "save-to-notion" && info.selectionText) {
    saveToNotion(info.selectionText, tab ? tab.title : "", tab ? tab.url : "");
  }
});

// ---------- Keyboard shortcut (Alt+Shift+S) ----------
chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "save-selection") return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) return;

  // Chrome pages (chrome://, web store) can't be scripted — fail gracefully.
  let results;
  try {
    results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => window.getSelection().toString()
    });
  } catch (e) {
    notify("Can't clip here", "This page doesn't allow extensions to read selections.");
    return;
  }

  const selection = results && results[0] ? results[0].result : "";
  if (!selection || !selection.trim()) {
    notify("Nothing selected", "Highlight some text first, then press Alt+Shift+S.");
    return;
  }
  saveToNotion(selection, tab.title || "", tab.url || "");
});

// ---------- Core: send to Notion ----------
async function saveToNotion(selectionText, pageTitle, pageUrl) {
  const { notionToken, databaseId } = await chrome.storage.sync.get([
    "notionToken",
    "databaseId"
  ]);

  if (!notionToken || !databaseId) {
    notify(
      "Setup needed",
      "Open the extension's Options page and add your Notion token and database ID."
    );
    chrome.runtime.openOptionsPage();
    return;
  }

  const body = {
    parent: { database_id: databaseId },
    properties: {
      // Property names must match your Library database exactly.
      Title: {
        title: [{ text: { content: truncate(pageTitle || "Untitled", 200) } }]
      },
      URL: { url: pageUrl || null },
      Highlight: { rich_text: chunkRichText(selectionText.trim()) },
      Status: { status: { name: "Inbox" } },
      Type: { select: { name: "article" } }
    }
  };

  try {
    const res = await fetch("https://api.notion.com/v1/pages", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${notionToken}`,
        "Notion-Version": NOTION_VERSION,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });

    if (res.ok) {
      notify("Saved to Library", firstWords(selectionText, 8));
    } else {
      const err = await res.json().catch(() => ({}));
      notify(
        "Notion said no",
        err.message
          ? shorten(err.message, 120)
          : `HTTP ${res.status}. Check token, database ID, and property names.`
      );
    }
  } catch (e) {
    notify("Network error", "Couldn't reach Notion. Check your connection.");
  }
}

// ---------- Helpers ----------

// Notion caps each rich_text item at 2000 characters; split long selections.
function chunkRichText(text) {
  const chunks = [];
  for (let i = 0; i < text.length && chunks.length < 90; i += 2000) {
    chunks.push({ text: { content: text.slice(i, i + 2000) } });
  }
  return chunks;
}

function truncate(s, n) {
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}

function shorten(s, n) {
  return truncate(String(s), n);
}

function firstWords(s, n) {
  const words = s.trim().split(/\s+/);
  return words.slice(0, n).join(" ") + (words.length > n ? "…" : "");
}

function notify(title, message) {
  chrome.notifications.create({
    type: "basic",
    iconUrl: "icons/icon128.png",
    title,
    message
  });
}
