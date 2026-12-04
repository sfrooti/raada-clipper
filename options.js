const tokenInput = document.getElementById("token");
const dbInput = document.getElementById("dbid");
const status = document.getElementById("status");

// Load existing values
chrome.storage.sync.get(["notionToken", "databaseId"], (data) => {
  if (data.notionToken) tokenInput.value = data.notionToken;
  if (data.databaseId) dbInput.value = data.databaseId;
});

document.getElementById("save").addEventListener("click", () => {
  // Normalize the database ID: accept a full URL pasted in, strip dashes/query.
  let dbid = dbInput.value.trim();
  const urlMatch = dbid.match(/([0-9a-f]{32})/i);
  if (!urlMatch) {
    const dashed = dbid.replace(/-/g, "");
    if (/^[0-9a-f]{32}$/i.test(dashed)) {
      dbid = dashed;
    } else {
      status.textContent = "That database ID doesn't look right.";
      return;
    }
  } else {
    dbid = urlMatch[1];
  }

  chrome.storage.sync.set(
    { notionToken: tokenInput.value.trim(), databaseId: dbid },
    () => {
      status.textContent = "Saved ✓";
      setTimeout(() => (status.textContent = ""), 2500);
    }
  );
});
