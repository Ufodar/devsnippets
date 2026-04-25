// DevSnippets - Background Service Worker (Manifest V3)

// Initialize extension on install
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    // Load starter snippets
    await initializeStarterSnippets();
    // Set default settings
    await chrome.storage.local.set({
      settings: {
        theme: 'dark',
        defaultLanguage: 'javascript',
        showLineNumbers: false,
        fontSize: 13,
      }
    });
  }

  // Create context menu
  chrome.contextMenus.create({
    id: 'save-as-snippet',
    title: 'Save as DevSnippet',
    contexts: ['selection']
  });
});

// Context menu click handler
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'save-as-snippet' && info.selectionText) {
    const snippet = {
      id: 'snippet-' + Date.now(),
      title: 'Snippet from ' + new URL(tab.url).hostname,
      language: detectLanguage(info.selectionText),
      category: 'Uncategorized',
      description: 'Saved from: ' + tab.url,
      code: info.selectionText,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const result = await chrome.storage.local.get('snippets');
    const snippets = result.snippets || [];
    snippets.unshift(snippet);
    await chrome.storage.local.set({ snippets });

    // Notify user
    chrome.notifications?.create({
      type: 'basic',
      iconUrl: '../icons/icon128.png',
      title: 'DevSnippets',
      message: `Saved: "${snippet.title}"`
    });
  }
});

// Keyboard shortcut handler
chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'save_selection') {
    // Get the active tab and save selected text
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab) {
      try {
        const results = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => window.getSelection().toString()
        });
        const selectedText = results?.[0]?.result;
        if (selectedText) {
          const snippet = {
            id: 'snippet-' + Date.now(),
            title: 'Quick Save - ' + new Date().toLocaleDateString(),
            language: detectLanguage(selectedText),
            category: 'Uncategorized',
            description: 'Quick saved via keyboard shortcut',
            code: selectedText,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };

          const result = await chrome.storage.local.get('snippets');
          const snippets = result.snippets || [];
          snippets.unshift(snippet);
          await chrome.storage.local.set({ snippets });
        }
      } catch (e) {
        // Scripting may fail on restricted pages
        console.warn('Could not save selection:', e.message);
      }
    }
  }
});

// Simple language detection from code content
function detectLanguage(code) {
  const trimmed = code.trim();

  if (/^\s*\/\*|^\s*\*\s|^\s*\/\/|^\s*#\s*include|^\s*#define/.test(trimmed)) return 'c';
  if (/^\s*(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP)\s/i.test(trimmed)) return 'sql';
  if (/^\s*(FROM|RUN|COPY|WORKDIR|EXPOSE|CMD|ENTRYPOINT)\s/i.test(trimmed)) return 'dockerfile';
  if (/^\s*git\s/.test(trimmed)) return 'bash';
  if (/^\s*docker\s/.test(trimmed)) return 'bash';
  if (/^\s*npm\s|^\s*npx\s/.test(trimmed)) return 'bash';
  if (/^\s*pip\s|^\s*python\s/.test(trimmed)) return 'python';
  if (/^\s*curl\s/.test(trimmed)) return 'bash';
  if (/^\s*import\s.*from\s|^\s*export\s|=>\s*{|const\s.*=\s*\(|async\s+function/.test(trimmed)) return 'javascript';
  if (/^\s*interface\s|^\s*type\s|<\w+>/.test(trimmed)) return 'typescript';
  if (/^\s*\{|^\s*\.[a-z-]+\s*\{|display:\s*flex/.test(trimmed)) return 'css';
  if (/^\s*<!DOCTYPE|^\s*<html|^\s*<div|^\s*<script/.test(trimmed)) return 'html';
  if (/^\s*func\s|^\s*package\s|^\s*import\s*\("/.test(trimmed)) return 'go';
  if (/^\s*fn\s|^\s*let\s+mut|^\s*use\s/.test(trimmed)) return 'rust';

  return 'text';
}

// Load starter snippets on first install
async function initializeStarterSnippets() {
  try {
    const url = chrome.runtime.getURL('data/starter-snippets.json');
    const response = await fetch(url);
    const starterSnippets = await response.json();
    await chrome.storage.local.set({ snippets: starterSnippets });
  } catch (e) {
    console.error('Failed to load starter snippets:', e);
    await chrome.storage.local.set({ snippets: [] });
  }
}

// Message handler for communication with popup and options
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_SNIPPETS') {
    chrome.storage.local.get('snippets').then(result => {
      sendResponse({ snippets: result.snippets || [] });
    });
    return true; // Keep channel open for async response
  }

  if (message.type === 'SAVE_SNIPPETS') {
    chrome.storage.local.set({ snippets: message.snippets }).then(() => {
      sendResponse({ success: true });
    });
    return true;
  }

  if (message.type === 'GET_SETTINGS') {
    chrome.storage.local.get('settings').then(result => {
      sendResponse({ settings: result.settings || {} });
    });
    return true;
  }

  if (message.type === 'SAVE_SETTINGS') {
    chrome.storage.local.set({ settings: message.settings }).then(() => {
      sendResponse({ success: true });
    });
    return true;
  }
});
