// DevSnippets - Content Script
// Handles integration with web pages (future: inline snippet insertion)

// Listen for messages from the extension
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_SELECTION') {
    const selection = window.getSelection().toString();
    sendResponse({ selection });
  }

  if (message.type === 'INSERT_SNIPPET') {
    // Insert snippet code at cursor position in active element
    const active = document.activeElement;
    if (active && (active.tagName === 'TEXTAREA' || active.tagName === 'INPUT')) {
      const start = active.selectionStart;
      const end = active.selectionEnd;
      const value = active.value;
      active.value = value.slice(0, start) + message.code + value.slice(end);
      active.selectionStart = active.selectionEnd = start + message.code.length;
      active.dispatchEvent(new Event('input', { bubbles: true }));
      sendResponse({ success: true });
    } else if (active && active.isContentEditable) {
      // For contenteditable elements
      document.execCommand('insertText', false, message.code);
      sendResponse({ success: true });
    } else {
      sendResponse({ success: false, reason: 'No editable element focused' });
    }
    return true;
  }
});
