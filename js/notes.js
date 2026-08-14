/**
 * StudyMate - Smart Notes Notebook Module
 * Handles note creation, editing, category tag filtering, quick search & export
 */

const NotesModule = (() => {
  let activeNoteId = null;

  function init() {
    setupEventListeners();
    renderNotesList();
    if (window.AppState.notes.length > 0) {
      selectNote(window.AppState.notes[0].id);
    }
  }

  function setupEventListeners() {
    const newNoteBtn = document.getElementById('newNoteBtn');
    const deleteNoteBtn = document.getElementById('deleteNoteBtn');
    const exportNoteBtn = document.getElementById('exportNoteBtn');
    const searchInput = document.getElementById('searchNotesInput');

    const titleInput = document.getElementById('editorNoteTitle');
    const bodyInput = document.getElementById('editorNoteBody');

    if (newNoteBtn) newNoteBtn.addEventListener('click', createNewNote);
    if (deleteNoteBtn) deleteNoteBtn.addEventListener('click', deleteActiveNote);
    if (exportNoteBtn) exportNoteBtn.addEventListener('click', exportActiveNote);

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        renderNotesList(e.target.value.toLowerCase());
      });
    }

    // Auto-save on typing
    if (titleInput) {
      titleInput.addEventListener('input', () => {
        const note = window.AppState.notes.find(n => n.id === activeNoteId);
        if (note) {
          note.title = titleInput.value;
          note.updatedAt = new Date().toISOString().split('T')[0];
          updateNoteListItemUI(note);
          window.saveStateToStorage();
        }
      });
    }

    if (bodyInput) {
      bodyInput.addEventListener('input', () => {
        const note = window.AppState.notes.find(n => n.id === activeNoteId);
        if (note) {
          note.content = bodyInput.value;
          note.updatedAt = new Date().toISOString().split('T')[0];
          updateNoteListItemUI(note);
          window.saveStateToStorage();
        }
      });
    }
  }

  function renderNotesList(filterQuery = '') {
    const container = document.getElementById('notesListContainer');
    if (!container) return;

    container.innerHTML = '';
    const filtered = window.AppState.notes.filter(note => {
      return note.title.toLowerCase().includes(filterQuery) || 
             note.content.toLowerCase().includes(filterQuery) ||
             (note.category && note.category.toLowerCase().includes(filterQuery));
    });

    if (filtered.length === 0) {
      container.innerHTML = '<div style="padding: 1rem; color: var(--text-muted); font-size: 0.85rem; text-align: center;">No notes found</div>';
      return;
    }

    filtered.forEach(note => {
      const item = document.createElement('div');
      item.className = `note-item ${note.id === activeNoteId ? 'active' : ''}`;
      item.setAttribute('data-id', note.id);

      const snippet = note.content ? note.content.substring(0, 50).replace(/[#*`]/g, '') : 'Empty note';
      item.innerHTML = `
        <div class="note-item-title">${escapeHtml(note.title || 'Untitled Note')}</div>
        <div class="note-item-snippet">${escapeHtml(snippet)}...</div>
      `;

      item.addEventListener('click', () => selectNote(note.id));
      container.appendChild(item);
    });
  }

  function selectNote(noteId) {
    activeNoteId = noteId;
    const note = window.AppState.notes.find(n => n.id === noteId);

    const titleInput = document.getElementById('editorNoteTitle');
    const bodyInput = document.getElementById('editorNoteBody');

    if (note && titleInput && bodyInput) {
      titleInput.value = note.title;
      bodyInput.value = note.content;
    }

    // Update active highlight in sidebar
    document.querySelectorAll('.note-item').forEach(item => {
      item.classList.remove('active');
      if (item.getAttribute('data-id') === noteId) {
        item.classList.add('active');
      }
    });
  }

  function updateNoteListItemUI(note) {
    const item = document.querySelector(`.note-item[data-id="${note.id}"]`);
    if (item) {
      const titleEl = item.querySelector('.note-item-title');
      const snippetEl = item.querySelector('.note-item-snippet');
      if (titleEl) titleEl.innerText = note.title || 'Untitled Note';
      if (snippetEl) {
        const snippet = note.content ? note.content.substring(0, 50).replace(/[#*`]/g, '') : 'Empty note';
        snippetEl.innerText = `${snippet}...`;
      }
    }
  }

  function createNewNote() {
    const newId = `note-${Date.now()}`;
    const newNote = {
      id: newId,
      title: '📝 New Study Note',
      category: 'General',
      updatedAt: new Date().toISOString().split('T')[0],
      content: '# Title\n\nWrite your study key points, formulas, or summaries here...'
    };

    window.AppState.notes.unshift(newNote);
    window.saveStateToStorage();
    renderNotesList();
    selectNote(newId);
    window.showToast('Created new note', 'success');
  }

  function deleteActiveNote() {
    if (!activeNoteId) return;

    window.AppState.notes = window.AppState.notes.filter(n => n.id !== activeNoteId);
    window.saveStateToStorage();

    if (window.AppState.notes.length > 0) {
      selectNote(window.AppState.notes[0].id);
    } else {
      activeNoteId = null;
      document.getElementById('editorNoteTitle').value = '';
      document.getElementById('editorNoteBody').value = '';
    }

    renderNotesList();
    window.showToast('Note deleted', 'info');
  }

  function exportActiveNote() {
    const note = window.AppState.notes.find(n => n.id === activeNoteId);
    if (!note) return;

    const blob = new Blob([note.content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${note.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(url);

    window.showToast('Exported note as Markdown file', 'success');
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, function(m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m];
    });
  }

  return {
    init,
    selectNote
  };
})();

window.NotesModule = NotesModule;
