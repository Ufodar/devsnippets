# DevSnippets - Code Snippet Manager for Chrome

A quick-access code snippet manager that lives in your browser. Save, search, and paste code snippets from any webpage with a keyboard shortcut.

## Features

- **Quick Access**: Open with `Ctrl+Shift+S` (Windows/Linux) or `Cmd+Shift+S` (Mac)
- **Save from Anywhere**: Right-click selected text and choose "Save as DevSnippet", or use `Ctrl+Shift+X`
- **Instant Search**: Filter snippets by title, code, language, or category
- **One-Click Copy**: Click any snippet or press Enter to copy to clipboard
- **Syntax Highlighting**: Built-in lightweight highlighter for 14 languages
- **Category Organization**: Group snippets by category (Git, Docker, Python, etc.)
- **Import/Export**: Backup and transfer snippets as JSON files
- **Dark Mode**: Easy-on-the-eyes dark theme by default
- **Keyboard Navigation**: Arrow keys to browse, Enter to copy, Escape to clear
- **20 Starter Snippets**: Pre-loaded with useful git, docker, regex, and code patterns

## Installation

### From Source (Developer/Unpacked)

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked**
4. Select the `chrome-extension` directory (the one containing `manifest.json`)
5. The DevSnippets icon will appear in your toolbar

### From Chrome Web Store

*Coming soon*

## Usage

### Quick Start

1. Click the DevSnippets icon in your toolbar, or press `Ctrl+Shift+S`
2. Start typing to search your snippets
3. Use arrow keys to navigate, Enter to copy a snippet
4. Click "New" to add a custom snippet

### Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl+Shift+S` / `Cmd+Shift+S` | Open DevSnippets popup |
| `Ctrl+Shift+X` / `Cmd+Shift+X` | Save selected text as snippet |
| `Arrow Up/Down` | Navigate snippets |
| `Enter` | Copy selected snippet |
| `Escape` | Clear search / Close modal |
| `Ctrl+N` | New snippet |

### Context Menu

Select any text on a webpage, right-click, and choose **"Save as DevSnippet"**. The selected text will be saved as a new snippet with automatic language detection.

### Import/Export

1. Open the options page (click the gear icon or right-click the extension icon > Options)
2. Go to the **Import/Export** tab
3. Export downloads all snippets as a JSON file
4. Import lets you load snippets from a JSON file (merge or replace)

## Supported Languages

JavaScript, TypeScript, Python, Bash/Shell, CSS, HTML, SQL, Regex, Go, Rust, JSON, YAML, Dockerfile, Plain Text

## Privacy

DevSnippets stores all data locally in your browser using the Chrome Storage API. No data is ever sent to any server. Your snippets are completely private and remain on your device.

## Development

### Project Structure

```
chrome-extension/
  manifest.json           # Extension manifest (Manifest V3)
  popup/
    popup.html            # Main popup UI
    popup.css             # Popup styles
    popup.js              # Popup logic
  background/
    service-worker.js     # Background service worker
  options/
    options.html          # Settings and management page
    options.css           # Options page styles
    options.js            # Options page logic
  content/
    content.js            # Content script for page integration
  lib/
    highlighter.js        # Lightweight syntax highlighter
  data/
    starter-snippets.json # Pre-loaded starter snippets
  icons/
    icon16.png            # 16x16 toolbar icon
    icon48.png            # 48x48 extension page icon
    icon128.png           # 128x128 Chrome Web Store icon
    icon.svg              # Vector source file
```

### Making Changes

1. Edit the source files
2. Go to `chrome://extensions/`
3. Click the refresh icon on the DevSnippets card
4. Your changes will be loaded immediately

## License

MIT
