// DevSnippets - Options Page Controller

document.addEventListener('DOMContentLoaded', async () => {
  let snippets = [];
  let editingSnippetId = null;

  // DOM Elements
  const navBtns = document.querySelectorAll('.nav-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  const searchInput = document.getElementById('search-input');
  const addSnippetBtn = document.getElementById('add-snippet-btn');
  const snippetTableBody = document.getElementById('snippet-table-body');
  const modalOverlay = document.getElementById('modal-overlay');
  const modalTitle = document.getElementById('modal-title');
  const modalClose = document.getElementById('modal-close');
  const snippetForm = document.getElementById('snippet-form');
  const formTitle = document.getElementById('form-title');
  const formLanguage = document.getElementById('form-language');
  const formCategory = document.getElementById('form-category');
  const formDescription = document.getElementById('form-description');
  const formCode = document.getElementById('form-code');
  const formCancel = document.getElementById('form-cancel');
  const exportBtn = document.getElementById('export-btn');
  const importBtn = document.getElementById('import-btn');
  const importFile = document.getElementById('import-file');
  const saveSettingsBtn = document.getElementById('save-settings-btn');
  const settingDefaultLanguage = document.getElementById('setting-default-language');
  const settingFontSize = document.getElementById('setting-font-size');
  const settingLineNumbers = document.getElementById('setting-line-numbers');
  const settingResetStarter = document.getElementById('setting-reset-starter');

  // Load snippets
  async function loadSnippets() {
    const result = await chrome.storage.local.get('snippets');
    snippets = result.snippets || [];
    renderTable();
  }

  // Save snippets
  async function saveSnippets() {
    await chrome.storage.local.set({ snippets });
    renderTable();
  }

  // Load settings
  async function loadSettings() {
    const result = await chrome.storage.local.get('settings');
    const settings = result.settings || {};
    settingDefaultLanguage.value = settings.defaultLanguage || 'javascript';
    settingFontSize.value = settings.fontSize || 13;
    settingLineNumbers.checked = settings.showLineNumbers || false;
    settingResetStarter.checked = false;
  }

  // Render snippet table
  function renderTable(filter = '') {
    const filtered = filter
      ? snippets.filter(s =>
          s.title.toLowerCase().includes(filter.toLowerCase()) ||
          s.code.toLowerCase().includes(filter.toLowerCase()) ||
          s.language.toLowerCase().includes(filter.toLowerCase()) ||
          (s.category || '').toLowerCase().includes(filter.toLowerCase())
        )
      : snippets;

    if (filtered.length === 0) {
      snippetTableBody.innerHTML = `
        <div class="table-row" style="justify-content: center; padding: 40px;">
          <span style="color: var(--text-muted); grid-column: 1/-1; text-align: center;">
            ${filter ? 'No matching snippets found' : 'No snippets yet. Create your first one!'}
          </span>
        </div>`;
      return;
    }

    snippetTableBody.innerHTML = filtered.map(snippet => `
      <div class="table-row" data-id="${snippet.id}">
        <span class="col-title" title="${escapeHtml(snippet.title)}">${escapeHtml(snippet.title)}</span>
        <span class="col-language">${escapeHtml(snippet.language)}</span>
        <span class="col-category">${escapeHtml(snippet.category || 'Uncategorized')}</span>
        <span class="col-date">${formatDate(snippet.updatedAt)}</span>
        <div class="col-actions">
          <button class="action-btn edit-btn" data-id="${snippet.id}">Edit</button>
          <button class="action-btn delete delete-btn" data-id="${snippet.id}">Delete</button>
        </div>
      </div>
    `).join('');

    // Attach listeners
    snippetTableBody.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', () => openEditModal(btn.dataset.id));
    });

    snippetTableBody.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', () => deleteSnippet(btn.dataset.id));
    });
  }

  // Format date
  function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  // Escape HTML
  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Delete snippet
  function deleteSnippet(id) {
    if (!confirm('Delete this snippet? This cannot be undone.')) return;
    snippets = snippets.filter(s => s.id !== id);
    saveSnippets();
  }

  // Open new snippet modal
  function openNewModal() {
    editingSnippetId = null;
    modalTitle.textContent = 'New Snippet';
    formTitle.value = '';
    formLanguage.value = settingDefaultLanguage.value || 'javascript';
    formCategory.value = '';
    formDescription.value = '';
    formCode.value = '';
    modalOverlay.style.display = 'flex';
    formTitle.focus();
  }

  // Open edit modal
  function openEditModal(id) {
    const snippet = snippets.find(s => s.id === id);
    if (!snippet) return;

    editingSnippetId = id;
    modalTitle.textContent = 'Edit Snippet';
    formTitle.value = snippet.title;
    formLanguage.value = snippet.language;
    formCategory.value = snippet.category || '';
    formDescription.value = snippet.description || '';
    formCode.value = snippet.code;
    modalOverlay.style.display = 'flex';
    formTitle.focus();
  }

  // Close modal
  function closeModal() {
    modalOverlay.style.display = 'none';
    editingSnippetId = null;
  }

  // Tab navigation
  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      navBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
    });
  });

  // Search
  searchInput.addEventListener('input', () => {
    renderTable(searchInput.value);
  });

  // Add snippet button
  addSnippetBtn.addEventListener('click', openNewModal);

  // Form submit
  snippetForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = formTitle.value.trim();
    const language = formLanguage.value;
    const category = formCategory.value.trim() || 'Uncategorized';
    const description = formDescription.value.trim();
    const code = formCode.value;

    if (!title || !code) return;

    if (editingSnippetId) {
      const index = snippets.findIndex(s => s.id === editingSnippetId);
      if (index !== -1) {
        snippets[index] = {
          ...snippets[index],
          title,
          language,
          category,
          description,
          code,
          updatedAt: new Date().toISOString()
        };
      }
    } else {
      snippets.unshift({
        id: 'snippet-' + Date.now(),
        title,
        language,
        category,
        description,
        code,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }

    saveSnippets();
    closeModal();
  });

  // Modal close
  modalClose.addEventListener('click', closeModal);
  formCancel.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.style.display === 'flex') {
      closeModal();
    }
  });

  // Export
  exportBtn.addEventListener('click', () => {
    const data = JSON.stringify(snippets, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `devsnippets-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  // Import
  importBtn.addEventListener('click', () => {
    importFile.click();
  });

  importFile.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const text = await file.text();
      const imported = JSON.parse(text);

      if (!Array.isArray(imported)) {
        throw new Error('Invalid format: expected an array of snippets');
      }

      // Validate structure
      const valid = imported.every(s => s.title && s.code);
      if (!valid) {
        throw new Error('Invalid format: each snippet must have title and code');
      }

      const mode = document.querySelector('input[name="import-mode"]:checked').value;

      if (mode === 'replace') {
        snippets = imported.map(s => ({
          ...s,
          id: s.id || 'snippet-' + Date.now() + Math.random().toString(36).slice(2, 7),
          createdAt: s.createdAt || new Date().toISOString(),
          updatedAt: s.updatedAt || new Date().toISOString(),
        }));
      } else {
        // Merge: add only snippets that don't exist by ID
        const existingIds = new Set(snippets.map(s => s.id));
        const newSnippets = imported
          .filter(s => !existingIds.has(s.id))
          .map(s => ({
            ...s,
            id: s.id || 'snippet-' + Date.now() + Math.random().toString(36).slice(2, 7),
            createdAt: s.createdAt || new Date().toISOString(),
            updatedAt: s.updatedAt || new Date().toISOString(),
          }));
        snippets = [...snippets, ...newSnippets];
      }

      await saveSnippets();
      showStatus('import-export', `Successfully imported ${imported.length} snippets.`, 'success');
    } catch (err) {
      showStatus('import-export', `Import failed: ${err.message}`, 'error');
    }

    // Reset file input
    importFile.value = '';
  });

  // Save settings
  saveSettingsBtn.addEventListener('click', async () => {
    // Check if we need to reload starter snippets
    if (settingResetStarter.checked) {
      try {
        const url = chrome.runtime.getURL('data/starter-snippets.json');
        const response = await fetch(url);
        const starterSnippets = await response.json();
        // Merge: add starter snippets that don't already exist by ID
        const existingIds = new Set(snippets.map(s => s.id));
        const newStarters = starterSnippets.filter(s => !existingIds.has(s.id));
        snippets = [...newStarters, ...snippets];
        await saveSnippets();
      } catch (e) {
        console.error('Failed to load starter snippets:', e);
      }
    }

    const settings = {
      defaultLanguage: settingDefaultLanguage.value,
      fontSize: parseInt(settingFontSize.value) || 13,
      showLineNumbers: settingLineNumbers.checked,
    };

    await chrome.storage.local.set({ settings });
    showStatus('settings', 'Settings saved successfully.', 'success');
    settingResetStarter.checked = false;
  });

  // Show status message
  function showStatus(tabId, message, type) {
    // Remove existing status
    const existing = document.querySelector(`#tab-${tabId} .status-msg`);
    if (existing) existing.remove();

    const status = document.createElement('div');
    status.className = `status-msg ${type}`;
    status.textContent = message;
    document.getElementById(`tab-${tabId}`).appendChild(status);

    setTimeout(() => status.remove(), 4000);
  }

  // Initialize
  await loadSnippets();
  await loadSettings();
});
