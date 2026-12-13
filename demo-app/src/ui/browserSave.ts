// Save typed text in this browser only.
// Close the tab and come back: the text is still there.
// It stays on this device. It does not go to the server or to other browsers.

export function readSaved(key: string): string {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function saveText(key: string, value: string) {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    // Private mode or full storage. The site still works.
  }
}
