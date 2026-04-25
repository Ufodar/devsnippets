// DevSnippets - Popup Controller

document.addEventListener('DOMContentLoaded', async () => {
  // State
  let snippets = [];
  let filteredSnippets = [];
  let selectedCategory = 'all';
  let selectedIndex = -1;
  let editingSnippetId = null;

  // DOM Elements
  const searchInput = document.getElementById('search-input');
  const categoryBar = document.getElementById('category-bar');
  const snippetList = document.getElementById('snippet-list');
  const emptyState = document.getElementById('empty-state');
  const snippetCount = document.getElementById('snippet-count');
  const addBtn = document.getElementById('add-btn');
  const optionsBtn = document.getElementById('options-btn');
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
  const categoryDatalist = document.getElementById('category-list');
  const toast = document.getElementById('toast');

  // Load snippets
  async function loadSnippets() {
    const result = await chrome.storage.local.get('snippets');
    snippets = result.snippets || [];
    updateCategories();
    filterAndRender();
  }

  // Save snippets
  async function saveSnippets() {
    await chrome.storage.local.set({ snippets });
    updateCategories();
    filterAndRender();
  }

  // Update category buttons
  function updateCategories() {
    const categories = ['all', ...new Set(snippets.map(s => s.category).filter(Boolean))];
    // Preserve current selection
    const currentCategory = selectedCategory;

    categoryBar.innerHTML = '';
    categories.forEach(cat => {
      const btn = document.createElement('button');
      btn.className = `category-btn${cat === currentCategory ? ' active' : ''}`;
      btn.dataset.category = cat;
      btn.textContent = cat === 'all' ? 'All' : cat;
      btn.addEventListener('click', () => selectCategory(cat));
      categoryBar.appendChild(btn);
    });

    // Update category datalist for the form
    categoryDatalist.innerHTML = '';
    const uniqueCats = [...new Set(snippets.map(s => s.category).filter(Boolean))];
    uniqueCats.forEach(cat => {
      const option = document.createElement('option');
      option.value = cat;
      categoryDatalist.appendChild(option);
    });
  }

  // Select category
  function selectCategory(category) {
    selectedCategory = category;
    selectedIndex = -1;
    categoryBar.querySelectorAll('.category-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.category === category);
    });
    filterAndRender();
  }

  // Filter and render snippets
  function filterAndRender() {
    const query = searchInput.value.toLowerCase().trim();

    filteredSnippets = snippets.filter(snippet => {
      const matchesCategory = selectedCategory === 'all' || snippet.category === selectedCategory;
      const matchesSearch = !query ||
        snippet.title.toLowerCase().includes(query) ||
        snippet.code.toLowerCase().includes(query) ||
        snippet.description?.toLowerCase().includes(query) ||
        snippet.language.toLowerCase().includes(query) ||
        snippet.category?.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });

    renderSnippets();
    updateSnippetCount();
  }

  // Render snippet list
  function renderSnippets() {
    if (filteredSnippets.length === 0) {
      snippetList.style.display = 'none';
      emptyState.style.display = 'flex';
      return;
    }

    snippetList.style.display = 'block';
    emptyState.style.display = 'none';

    snippetList.innerHTML = filteredSnippets.map((snippet, index) => `
      <div class="snippet-item${index === selectedIndex ? ' selected' : ''}"
           data-index="${index}" data-id="${snippet.id}">
        <div class="snippet-header">
          <span class="snippet-title">${escapeHtml(snippet.title)}</span>
          <span class="snippet-lang">${escapeHtml(snippet.language)}</span>
        </div>
        ${snippet.description ? `<div class="snippet-description">${escapeHtml(snippet.description)}</div>` : ''}
        <div class="snippet-code">${Highlighter.highlight(snippet.code, snippet.language)}</div>
        <div class="snippet-actions">
          <button class="snippet-action-btn copy-btn" data-id="${snippet.id}" title="Copy to clipboard">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
            Copy
          </button>
          <button class="snippet-action-btn edit-btn" data-id="${snippet.id}" title="Edit snippet">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
            Edit
          </button>
          <button class="snippet-action-btn delete-btn" data-id="${snippet.id}" title="Delete snippet">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
            Delete
          </button>
        </div>
      </div>
    `).join('');

    // Attach event listeners
    snippetList.querySelectorAll('.snippet-item').forEach(item => {
      item.addEventListener('click', (e) => {
        // Don't select if clicking an action button
        if (e.target.closest('.snippet-action-btn')) return;
        const index = parseInt(item.dataset.index);
        selectedIndex = index;
        renderSnippets();
      });

      item.addEventListener('dblclick', () => {
        const id = item.dataset.id;
        copySnippet(id);
      });
    });

    snippetList.querySelectorAll('.copy-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        copySnippet(btn.dataset.id);
      });
    });

    snippetList.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openEditModal(btn.dataset.id);
      });
    });

    snippetList.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteSnippet(btn.dataset.id);
      });
    });
  }

  // Copy snippet to clipboard
  async function copySnippet(id) {
    const snippet = snippets.find(s => s.id === id);
    if (!snippet) return;

    try {
      await navigator.clipboard.writeText(snippet.code);
      showToast('Copied to clipboard!');
    } catch (e) {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = snippet.code;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      showToast('Copied to clipboard!');
    }
  }

  // Delete snippet
  function deleteSnippet(id) {
    snippets = snippets.filter(s => s.id !== id);
    if (selectedIndex >= filteredSnippets.length - 1) {
      selectedIndex = Math.max(0, selectedIndex - 1);
    }
    saveSnippets();
  }

  // Show toast notification
  function showToast(message) {
    toast.textContent = message;
    toast.style.display = 'flex';
    // Reset animation
    toast.style.animation = 'none';
    toast.offsetHeight; // Trigger reflow
    toast.style.animation = 'toastIn 200ms ease, toastOut 200ms ease 1.5s forwards';
    setTimeout(() => {
      toast.style.display = 'none';
    }, 1800);
  }

  // Open modal for new snippet
  function openNewModal() {
    editingSnippetId = null;
    modalTitle.textContent = 'New Snippet';
    formTitle.value = '';
    formLanguage.value = 'javascript';
    formCategory.value = '';
    formDescription.value = '';
    formCode.value = '';
    modalOverlay.style.display = 'flex';
    formTitle.focus();
  }

  // Open modal for editing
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

  // Handle form submit
  snippetForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = formTitle.value.trim();
    const language = formLanguage.value;
    const category = formCategory.value.trim() || 'Uncategorized';
    const description = formDescription.value.trim();
    const code = formCode.value;

    if (!title || !code) return;

    if (editingSnippetId) {
      // Update existing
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
      // Create new
      const newSnippet = {
        id: 'snippet-' + Date.now(),
        title,
        language,
        category,
        description,
        code,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      snippets.unshift(newSnippet);
    }

    saveSnippets();
    closeModal();
  });

  // Update snippet count
  function updateSnippetCount() {
    const total = snippets.length;
    const showing = filteredSnippets.length;
    if (total === showing) {
      snippetCount.textContent = `${total} snippet${total !== 1 ? 's' : ''}`;
    } else {
      snippetCount.textContent = `${showing} of ${total} snippet${total !== 1 ? 's' : ''}`;
    }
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

  // === Event Listeners ===

  // Search
  searchInput.addEventListener('input', () => {
    selectedIndex = -1;
    filterAndRender();
  });

  // Focus search on open
  searchInput.focus();

  // Add button
  addBtn.addEventListener('click', openNewModal);

  // Options button
  optionsBtn.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });

  // Modal close
  modalClose.addEventListener('click', closeModal);
  formCancel.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    // If modal is open, handle modal shortcuts
    if (modalOverlay.style.display === 'flex') {
      if (e.key === 'Escape') {
        closeModal();
        e.preventDefault();
      }
      return;
    }

    // Search focused
    const isSearchFocused = document.activeElement === searchInput;

    if (e.key === 'Escape') {
      if (isSearchFocused && searchInput.value) {
        searchInput.value = '';
        selectedIndex = -1;
        filterAndRender();
        e.preventDefault();
      }
      return;
    }

    // Arrow down
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedIndex = Math.min(selectedIndex + 1, filteredSnippets.length - 1);
      renderSnippets();
      scrollToSelected();
      return;
    }

    // Arrow up
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedIndex = Math.max(selectedIndex - 1, 0);
      renderSnippets();
      scrollToSelected();
      return;
    }

    // Enter - copy selected snippet
    if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault();
      copySnippet(filteredSnippets[selectedIndex].id);
      return;
    }

    // Ctrl/Cmd + N - new snippet
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
      e.preventDefault();
      openNewModal();
      return;
    }

    // Ctrl/Cmd + E - edit selected
    if ((e.ctrlKey || e.metaKey) && e.key === 'e' && selectedIndex >= 0) {
      e.preventDefault();
      openEditModal(filteredSnippets[selectedIndex].id);
      return;
    }

    // Delete - delete selected
    if (e.key === 'Delete' && selectedIndex >= 0 && !isSearchFocused) {
      e.preventDefault();
      deleteSnippet(filteredSnippets[selectedIndex].id);
      return;
    }
  });

  // Scroll selected item into view
  function scrollToSelected() {
    const selected = snippetList.querySelector('.snippet-item.selected');
    if (selected) {
      selected.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  // Initialize
  await loadSnippets();
});
