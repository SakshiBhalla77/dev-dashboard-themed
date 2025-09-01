// Dev Dashboard - Complete Implementation
class DevDashboard {
    constructor() {
        this.currentLogDate = new Date();
        this.searchTimeout = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadData();
        this.updateDateTime();
        this.setupTheme();
        this.loadDailyLog();
        
        // Update time every second
        setInterval(() => this.updateDateTime(), 1000);
        
        // Auto-save daily log every 30 seconds
        setInterval(() => this.saveDailyLog(true), 30000);
    }

    setupEventListeners() {
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());
        
        // Global search
        document.getElementById('globalSearch').addEventListener('input', (e) => this.handleGlobalSearch(e.target.value));
        document.getElementById('clearSearch').addEventListener('click', () => this.clearSearch());
        
        // Notes
        document.getElementById('addNote').addEventListener('click', () => this.addNote());
        document.getElementById('noteInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addNote();
        });
        
        // Todos
        document.getElementById('addTodo').addEventListener('click', () => this.addTodo());
        document.getElementById('todoInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });
        
        // Bookmarks
        document.getElementById('addBookmark').addEventListener('click', () => this.addBookmark());
        document.getElementById('bookmarkUrl').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addBookmark();
        });
        
        // Snippets
        document.getElementById('addSnippet').addEventListener('click', () => this.addSnippet());
        document.getElementById('snippetCode').addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) this.addSnippet();
        });
        
        // Daily Log
        document.getElementById('saveLog').addEventListener('click', () => this.saveDailyLog());
        document.getElementById('prevDay').addEventListener('click', () => this.navigateLog(-1));
        document.getElementById('nextDay').addEventListener('click', () => this.navigateLog(1));
        
        // Export/Import
        document.getElementById('exportData').addEventListener('click', () => this.exportData());
        document.getElementById('importData').addEventListener('click', () => document.getElementById('importFile').click());
        document.getElementById('importFile').addEventListener('change', (e) => this.importData(e));
        
        // Click outside to close search
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-container') && !e.target.closest('.search-results')) {
                this.hideSearchResults();
            }
        });
    }

    // Theme Management
    setupTheme() {
        const savedTheme = localStorage.getItem('devDashboard_theme') || 'light';
        document.body.setAttribute('data-theme', savedTheme);
        this.updateThemeIcon(savedTheme);
    }

    toggleTheme() {
        const currentTheme = document.body.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.body.setAttribute('data-theme', newTheme);
        localStorage.setItem('devDashboard_theme', newTheme);
        this.updateThemeIcon(newTheme);
    }

    updateThemeIcon(theme) {
        const icon = document.querySelector('#themeToggle i');
        icon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    }

    // DateTime Update
    updateDateTime() {
        const now = new Date();
        const options = { 
            weekday: 'short', 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        document.getElementById('currentDateTime').textContent = now.toLocaleDateString('en-US', options);
    }

    // Data Loading
    loadData() {
        this.renderNotes();
        this.renderTodos();
        this.renderBookmarks();
        this.renderSnippets();
        this.updateStats();
    }

    // Global Search
    handleGlobalSearch(query) {
        clearTimeout(this.searchTimeout);
        const clearBtn = document.getElementById('clearSearch');
        
        if (query.length === 0) {
            this.hideSearchResults();
            clearBtn.style.display = 'none';
            return;
        }
        
        clearBtn.style.display = 'block';
        
        this.searchTimeout = setTimeout(() => {
            this.performSearch(query);
        }, 300);
    }

    performSearch(query) {
        const results = {
            notes: this.searchNotes(query),
            todos: this.searchTodos(query),
            bookmarks: this.searchBookmarks(query),
            snippets: this.searchSnippets(query),
            logs: this.searchDailyLogs(query)
        };
        
        this.displaySearchResults(results, query);
    }

    searchNotes(query) {
        const notes = JSON.parse(localStorage.getItem('devDashboard_notes') || '[]');
        return notes.filter(note => note.text.toLowerCase().includes(query.toLowerCase()));
    }

    searchTodos(query) {
        const todos = JSON.parse(localStorage.getItem('devDashboard_todos') || '[]');
        return todos.filter(todo => todo.text.toLowerCase().includes(query.toLowerCase()));
    }

    searchBookmarks(query) {
        const bookmarks = JSON.parse(localStorage.getItem('devDashboard_bookmarks') || '[]');
        return bookmarks.filter(bookmark => 
            bookmark.title.toLowerCase().includes(query.toLowerCase()) ||
            bookmark.url.toLowerCase().includes(query.toLowerCase())
        );
    }

    searchSnippets(query) {
        const snippets = JSON.parse(localStorage.getItem('devDashboard_snippets') || '[]');
        return snippets.filter(snippet => 
            snippet.title.toLowerCase().includes(query.toLowerCase()) ||
            snippet.code.toLowerCase().includes(query.toLowerCase())
        );
    }

    searchDailyLogs(query) {
        const logs = JSON.parse(localStorage.getItem('devDashboard_dailyLogs') || '{}');
        const results = [];
        
        Object.entries(logs).forEach(([date, content]) => {
            if (content.toLowerCase().includes(query.toLowerCase())) {
                results.push({ date, content: content.substring(0, 100) + '...' });
            }
        });
        
        return results;
    }

    displaySearchResults(results, query) {
        const container = document.getElementById('searchResults');
        let html = '';

        const sections = [
            { key: 'notes', title: 'Notes', icon: 'sticky-note' },
            { key: 'todos', title: 'To-Dos', icon: 'check-square' },
            { key: 'bookmarks', title: 'Bookmarks', icon: 'bookmark' },
            { key: 'snippets', title: 'Snippets', icon: 'code' },
            { key: 'logs', title: 'Daily Logs', icon: 'calendar-day' }
        ];

        sections.forEach(section => {
            if (results[section.key].length > 0) {
                html += `<div class="search-section">
                    <h4><i class="fas fa-${section.icon}"></i> ${section.title}</h4>`;
                
                results[section.key].forEach(item => {
                    html += this.renderSearchItem(item, section.key, query);
                });
                
                html += '</div>';
            }
        });

        if (html === '') {
            html = '<div class="search-section"><p>No results found for "' + query + '"</p></div>';
        }

        container.innerHTML = html;
        container.style.display = 'block';
    }

    renderSearchItem(item, type, query) {
        const highlightText = (text) => {
            const regex = new RegExp(`(${query})`, 'gi');
            return text.replace(regex, '<mark>$1</mark>');
        };

        switch (type) {
            case 'notes':
                return `<div class="search-item">${highlightText(item.text)}</div>`;
            case 'todos':
                return `<div class="search-item">
                    ${item.completed ? '✓' : '○'} ${highlightText(item.text)}
                </div>`;
            case 'bookmarks':
                return `<div class="search-item">
                    <strong>${highlightText(item.title)}</strong><br>
                    <small>${highlightText(item.url)}</small>
                </div>`;
            case 'snippets':
                return `<div class="search-item">
                    <strong>${highlightText(item.title)}</strong><br>
                    <small>${highlightText(item.code.substring(0, 50))}...</small>
                </div>`;
            case 'logs':
                return `<div class="search-item">
                    <strong>${item.date}</strong><br>
                    <small>${highlightText(item.content)}</small>
                </div>`;
            default:
                return '';
        }
    }

    clearSearch() {
        document.getElementById('globalSearch').value = '';
        document.getElementById('clearSearch').style.display = 'none';
        this.hideSearchResults();
    }

    hideSearchResults() {
        document.getElementById('searchResults').style.display = 'none';
    }

    // Notes Management
    addNote() {
        const input = document.getElementById('noteInput');
        const text = input.value.trim();
        
        if (!text) return;
        
        const notes = JSON.parse(localStorage.getItem('devDashboard_notes') || '[]');
        const newNote = {
            id: Date.now(),
            text,
            timestamp: new Date().toISOString()
        };
        
        notes.unshift(newNote);
        localStorage.setItem('devDashboard_notes', JSON.stringify(notes));
        
        input.value = '';
        this.renderNotes();
    }

    renderNotes() {
        const notes = JSON.parse(localStorage.getItem('devDashboard_notes') || '[]');
        const container = document.getElementById('notesList');
        
        container.innerHTML = notes.map(note => `
            <div class="item">
                <div class="item-content">
                    <span>${note.text}</span>
                </div>
                <div class="item-actions">
                    <button class="item-btn delete-btn" onclick="dashboard.deleteNote(${note.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    deleteNote(id) {
        const notes = JSON.parse(localStorage.getItem('devDashboard_notes') || '[]');
        const filtered = notes.filter(note => note.id !== id);
        localStorage.setItem('devDashboard_notes', JSON.stringify(filtered));
        this.renderNotes();
    }

    // Todos Management
    addTodo() {
        const input = document.getElementById('todoInput');
        const text = input.value.trim();
        
        if (!text) return;
        
        const todos = JSON.parse(localStorage.getItem('devDashboard_todos') || '[]');
        const newTodo = {
            id: Date.now(),
            text,
            completed: false,
            timestamp: new Date().toISOString()
        };
        
        todos.unshift(newTodo);
        localStorage.setItem('devDashboard_todos', JSON.stringify(todos));
        
        input.value = '';
        this.renderTodos();
        this.updateStats();
    }

    renderTodos() {
        const todos = JSON.parse(localStorage.getItem('devDashboard_todos') || '[]');
        const container = document.getElementById('todosList');
        
        container.innerHTML = todos.map(todo => `
            <div class="item todo-item ${todo.completed ? 'completed' : ''}">
                <div class="item-content">
                    <input type="checkbox" ${todo.completed ? 'checked' : ''} 
                           onchange="dashboard.toggleTodo(${todo.id})">
                    <span class="todo-text">${todo.text}</span>
                </div>
                <div class="item-actions">
                    <button class="item-btn delete-btn" onclick="dashboard.deleteTodo(${todo.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    toggleTodo(id) {
        const todos = JSON.parse(localStorage.getItem('devDashboard_todos') || '[]');
        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            localStorage.setItem('devDashboard_todos', JSON.stringify(todos));
            this.renderTodos();
            this.updateStats();
        }
    }

    deleteTodo(id) {
        const todos = JSON.parse(localStorage.getItem('devDashboard_todos') || '[]');
        const filtered = todos.filter(todo => todo.id !== id);
        localStorage.setItem('devDashboard_todos', JSON.stringify(filtered));
        this.renderTodos();
        this.updateStats();
    }

    // Bookmarks Management
    addBookmark() {
        const titleInput = document.getElementById('bookmarkTitle');
        const urlInput = document.getElementById('bookmarkUrl');
        const title = titleInput.value.trim();
        const url = urlInput.value.trim();
        
        if (!title || !url) return;
        
        const bookmarks = JSON.parse(localStorage.getItem('devDashboard_bookmarks') || '[]');
        const newBookmark = {
            id: Date.now(),
            title,
            url: url.startsWith('http') ? url : 'https://' + url,
            timestamp: new Date().toISOString()
        };
        
        bookmarks.unshift(newBookmark);
        localStorage.setItem('devDashboard_bookmarks', JSON.stringify(bookmarks));
        
        titleInput.value = '';
        urlInput.value = '';
        this.renderBookmarks();
    }

    renderBookmarks() {
        const bookmarks = JSON.parse(localStorage.getItem('devDashboard_bookmarks') || '[]');
        const container = document.getElementById('bookmarksList');
        
        container.innerHTML = bookmarks.map(bookmark => `
            <div class="item">
                <div class="item-content">
                    <a href="${bookmark.url}" target="_blank" class="bookmark-link">
                        ${bookmark.title}
                    </a>
                    <br><small style="color: var(--text-secondary);">${bookmark.url}</small>
                </div>
                <div class="item-actions">
                    <button class="item-btn" onclick="window.open('${bookmark.url}', '_blank')">
                        <i class="fas fa-external-link-alt"></i>
                    </button>
                    <button class="item-btn delete-btn" onclick="dashboard.deleteBookmark(${bookmark.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    deleteBookmark(id) {
        const bookmarks = JSON.parse(localStorage.getItem('devDashboard_bookmarks') || '[]');
        const filtered = bookmarks.filter(bookmark => bookmark.id !== id);
        localStorage.setItem('devDashboard_bookmarks', JSON.stringify(filtered));
        this.renderBookmarks();
    }

    // Snippets Management
    addSnippet() {
        const titleInput = document.getElementById('snippetTitle');
        const codeInput = document.getElementById('snippetCode');
        const title = titleInput.value.trim();
        const code = codeInput.value.trim();
        
        if (!title || !code) return;
        
        const snippets = JSON.parse(localStorage.getItem('devDashboard_snippets') || '[]');
        const newSnippet = {
            id: Date.now(),
            title,
            code,
            timestamp: new Date().toISOString()
        };
        
        snippets.unshift(newSnippet);
        localStorage.setItem('devDashboard_snippets', JSON.stringify(snippets));
        
        titleInput.value = '';
        codeInput.value = '';
        this.renderSnippets();
    }

    renderSnippets() {
        const snippets = JSON.parse(localStorage.getItem('devDashboard_snippets') || '[]');
        const container = document.getElementById('snippetsList');
        
        container.innerHTML = snippets.map(snippet => `
            <div class="item">
                <div class="item-content" style="flex-direction: column; align-items: flex-start;">
                    <strong>${snippet.title}</strong>
                    <pre class="snippet-code">${snippet.code}</pre>
                </div>
                <div class="item-actions">
                    <button class="item-btn" onclick="dashboard.copySnippet('${snippet.id}')">
                        <i class="fas fa-copy"></i>
                    </button>
                    <button class="item-btn delete-btn" onclick="dashboard.deleteSnippet(${snippet.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    copySnippet(id) {
        const snippets = JSON.parse(localStorage.getItem('devDashboard_snippets') || '[]');
        const snippet = snippets.find(s => s.id == id);
        if (snippet) {
            navigator.clipboard.writeText(snippet.code).then(() => {
                // Visual feedback
                const btn = event.target.closest('.item-btn');
                const originalHTML = btn.innerHTML;
                btn.innerHTML = '<i class="fas fa-check"></i>';
                btn.style.color = 'var(--success-color)';
                setTimeout(() => {
                    btn.innerHTML = originalHTML;
                    btn.style.color = '';
                }, 1000);
            });
        }
    }

    deleteSnippet(id) {
        const snippets = JSON.parse(localStorage.getItem('devDashboard_snippets') || '[]');
        const filtered = snippets.filter(snippet => snippet.id !== id);
        localStorage.setItem('devDashboard_snippets', JSON.stringify(filtered));
        this.renderSnippets();
    }

    // Daily Log Management
    loadDailyLog() {
        this.updateLogDate();
        const logs = JSON.parse(localStorage.getItem('devDashboard_dailyLogs') || '{}');
        const dateKey = this.currentLogDate.toISOString().split('T')[0];
        const content = logs[dateKey] || '';
        
        document.getElementById('dailyLogContent').innerHTML = content;
        this.updateNavigationButtons();
    }

    saveDailyLog(auto = false) {
        const content = document.getElementById('dailyLogContent').innerHTML;
        const logs = JSON.parse(localStorage.getItem('devDashboard_dailyLogs') || '{}');
        const dateKey = this.currentLogDate.toISOString().split('T')[0];
        
        if (content.trim()) {
            logs[dateKey] = content;
        } else {
            delete logs[dateKey];
        }
        
        localStorage.setItem('devDashboard_dailyLogs', JSON.stringify(logs));
        
        if (!auto) {
            const status = document.getElementById('saveStatus');
            status.textContent = '✓ Saved';
            setTimeout(() => status.textContent = '', 2000);
        }
    }

    navigateLog(direction) {
        this.saveDailyLog(true); // Auto-save current log
        this.currentLogDate.setDate(this.currentLogDate.getDate() + direction);
        this.loadDailyLog();
    }

    updateLogDate() {
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        document.getElementById('currentLogDate').textContent = 
            this.currentLogDate.toLocaleDateString('en-US', options);
    }

    updateNavigationButtons() {
        const today = new Date();
        const nextBtn = document.getElementById('nextDay');
        
        // Disable next button if current date is today or future
        nextBtn.disabled = this.currentLogDate >= today;
        nextBtn.style.opacity = nextBtn.disabled ? '0.5' : '1';
    }

    // Stats Update
    updateStats() {
        const todos = JSON.parse(localStorage.getItem('devDashboard_todos') || '[]');
        const completedToday = todos.filter(todo => {
            return todo.completed && 
                   new Date(todo.timestamp).toDateString() === new Date().toDateString();
        }).length;
        
        document.getElementById('todayStats').textContent = 
            `📊 Today: ${completedToday} tasks done`;
    }

    // Export/Import
 exportData() {
    const data = {
        notes: JSON.parse(localStorage.getItem('devDashboard_notes') || '[]'),
        todos: JSON.parse(localStorage.getItem('devDashboard_todos') || '[]'),
        bookmarks: JSON.parse(localStorage.getItem('devDashboard_bookmarks') || '[]'),
        snippets: JSON.parse(localStorage.getItem('devDashboard_snippets') || '[]'),
        dailyLogs: JSON.parse(localStorage.getItem('devDashboard_dailyLogs') || '{}'),
        theme: localStorage.getItem('devDashboard_theme') || 'light',
        exportDate: new Date().toISOString()
    };

    // Convert the data into a string format suitable for a text file.
    let textData = "Dev Dashboard Data Export:\n\n";
    textData += "Export Date: " + data.exportDate + "\n\n";

    textData += "Notes:\n";
    data.notes.forEach(note => {
        textData += "- " + note.text + "\n";
    });
    textData += "\n";

    textData += "Todos:\n";
    data.todos.forEach(todo => {
        textData += "- " + todo.text + " (Completed: " + todo.completed + ")\n";
    });
    textData += "\n";

    textData += "Bookmarks:\n";
    data.bookmarks.forEach(bookmark => {
        textData += "- " + bookmark.title + ": " + bookmark.url + "\n";
    });
    textData += "\n";

    textData += "Snippets:\n";
    data.snippets.forEach(snippet => {
        textData += "- " + snippet.title + ":\n" + snippet.code + "\n";
    });
    textData += "\n";

    textData += "Daily Logs:\n";
    Object.entries(data.dailyLogs).forEach(([date, content]) => {
        textData += "- " + date + ":\n" + content + "\n";
    });
    textData += "\n";

    textData += "Theme: " + data.theme + "\n";

    const blob = new Blob([textData], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dev-dashboard-backup-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}

    importData(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                // Confirm import
                if (confirm('This will replace all current data. Continue?')) {
                    localStorage.setItem('devDashboard_notes', JSON.stringify(data.notes || []));
                    localStorage.setItem('devDashboard_todos', JSON.stringify(data.todos || []));
                    localStorage.setItem('devDashboard_bookmarks', JSON.stringify(data.bookmarks || []));
                    localStorage.setItem('devDashboard_snippets', JSON.stringify(data.snippets || []));
                    localStorage.setItem('devDashboard_dailyLogs', JSON.stringify(data.dailyLogs || {}));
                    
                    if (data.theme) {
                        localStorage.setItem('devDashboard_theme', data.theme);
                        this.setupTheme();
                    }
                    
                    this.loadData();
                    this.loadDailyLog();
                    alert('Data imported successfully!');
                }
            } catch (err) {
                alert('Invalid backup file format.');
            }
        };
        reader.readAsText(file);
        
        // Reset file input
        event.target.value = '';
    }
}

// Initialize Dashboard
const dashboard = new DevDashboard();




// =========================
// FULL-PAGE MODAL SYSTEM - FIXED VERSION
// =========================

class ModalSystem {
    constructor() {
        this.createModalHTML();
        this.setupModalEventListeners();
    }

    createModalHTML() {
        // Create modal overlay
        const modalHTML = `
            <div id="fullPageModal" class="modal-overlay">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2 id="modalTitle">
                            <i id="modalIcon"></i>
                            <span id="modalTitleText"></span>
                        </h2>
                        <button class="modal-close" id="closeModal">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body" id="modalBody">
                        <!-- Dynamic content goes here -->
                    </div>
                </div>
            </div>
        `;
        
        // Add to body
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    setupModalEventListeners() {
        // Close modal handlers
        document.getElementById('closeModal').addEventListener('click', () => this.closeModal());
        document.getElementById('fullPageModal').addEventListener('click', (e) => {
            if (e.target.id === 'fullPageModal') this.closeModal();
        });
        
        // ESC key to close
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.closeModal();
        });

        // Add click handlers to panel headers
        this.addPanelClickHandlers();
    }

    addPanelClickHandlers() {
        // Get all panel headers and add click listeners
        const panels = document.querySelectorAll('.panel-header h3');
        
        panels.forEach(header => {
            const text = header.textContent.trim();
            header.style.cursor = 'pointer';
            header.style.transition = 'color 0.2s';
            
            header.addEventListener('mouseover', () => {
                header.style.color = 'var(--accent-color)';
            });
            
            header.addEventListener('mouseout', () => {
                header.style.color = '';
            });
            
            header.addEventListener('click', (e) => {
                e.preventDefault();
                
                if (text.includes('Quick Notes')) {
                    this.openNotesModal();
                } else if (text.includes('To-Do List')) {
                    this.openTodosModal();
                } else if (text.includes('Bookmarks')) {
                    this.openBookmarksModal();
                } else if (text.includes('Snippets')) {
                    this.openSnippetsModal();
                }
                else if (text.includes('Daily Log')) {
    this.openDailyLogModal();
}
                
            });
        });
    }

    openModal(title, icon, content) {
        document.getElementById('modalTitleText').textContent = title;
        document.getElementById('modalIcon').className = `fas fa-${icon}`;
        document.getElementById('modalBody').innerHTML = content;
        document.getElementById('fullPageModal').style.display = 'block';
        document.body.style.overflow = 'hidden'; // Prevent background scroll
    }

    closeModal() {
        document.getElementById('fullPageModal').style.display = 'none';
        document.body.style.overflow = ''; // Restore scroll
    }

    // Helper function to add note from modal
    addNoteFromModal() {
        const input = document.getElementById('modalNoteInput');
        const text = input.value.trim();
        
        if (!text) return;
        
        const notes = JSON.parse(localStorage.getItem('devDashboard_notes') || '[]');
        const newNote = {
            id: Date.now(),
            text,
            timestamp: new Date().toISOString()
        };
        
        notes.unshift(newNote);
        localStorage.setItem('devDashboard_notes', JSON.stringify(notes));
        
        input.value = '';
        dashboard.renderNotes(); // Update main dashboard
        this.openNotesModal(); // Refresh modal
    }

    // Helper function to add todo from modal
    addTodoFromModal() {
        const input = document.getElementById('modalTodoInput');
        const text = input.value.trim();
        
        if (!text) return;
        
        const todos = JSON.parse(localStorage.getItem('devDashboard_todos') || '[]');
        const newTodo = {
            id: Date.now(),
            text,
            completed: false,
            timestamp: new Date().toISOString()
        };
        
        todos.unshift(newTodo);
        localStorage.setItem('devDashboard_todos', JSON.stringify(todos));
        
        input.value = '';
        dashboard.renderTodos(); // Update main dashboard
        dashboard.updateStats(); // Update stats
        this.openTodosModal(); // Refresh modal
    }

    // Helper function to add bookmark from modal
    addBookmarkFromModal() {
        const titleInput = document.getElementById('modalBookmarkTitle');
        const urlInput = document.getElementById('modalBookmarkUrl');
        const title = titleInput.value.trim();
        const url = urlInput.value.trim();
        
        if (!title || !url) return;
        
        const bookmarks = JSON.parse(localStorage.getItem('devDashboard_bookmarks') || '[]');
        const newBookmark = {
            id: Date.now(),
            title,
            url: url.startsWith('http') ? url : 'https://' + url,
            timestamp: new Date().toISOString()
        };
        
        bookmarks.unshift(newBookmark);
        localStorage.setItem('devDashboard_bookmarks', JSON.stringify(bookmarks));
        
        titleInput.value = '';
        urlInput.value = '';
        dashboard.renderBookmarks(); // Update main dashboard
        this.openBookmarksModal(); // Refresh modal
    }

    // Helper function to add snippet from modal
    addSnippetFromModal() {
        const titleInput = document.getElementById('modalSnippetTitle');
        const codeInput = document.getElementById('modalSnippetCode');
        const title = titleInput.value.trim();
        const code = codeInput.value.trim();
        
        if (!title || !code) return;
        
        const snippets = JSON.parse(localStorage.getItem('devDashboard_snippets') || '[]');
        const newSnippet = {
            id: Date.now(),
            title,
            code,
            timestamp: new Date().toISOString()
        };
        
        snippets.unshift(newSnippet);
        localStorage.setItem('devDashboard_snippets', JSON.stringify(snippets));
        
        titleInput.value = '';
        codeInput.value = '';
        dashboard.renderSnippets(); // Update main dashboard
        this.openSnippetsModal(); // Refresh modal
    }

    openNotesModal() {
        const notes = JSON.parse(localStorage.getItem('devDashboard_notes') || '[]');
        
        const content = `
            <div class="modal-input-section">
                <div class="input-group">
                    <input type="text" id="modalNoteInput" placeholder="Add a new note..." style="font-size: 16px; padding: 12px;">
                    <button id="modalAddNote" class="add-btn" style="padding: 12px 20px;">
                        <i class="fas fa-plus"></i> Add Note
                    </button>
                </div>
            </div>
            
            <div class="modal-items-grid">
                ${notes.map(note => `
                    <div class="modal-item">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                            <p style="margin: 0; flex: 1; font-size: 15px; line-height: 1.5;">${note.text}</p>
                            <button class="item-btn delete-btn" onclick="dashboard.deleteNote(${note.id}); modalSystem.openNotesModal();" style="margin-left: 12px;">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                        <small style="color: var(--text-secondary); margin-top: 8px; display: block;">
                            ${new Date(note.timestamp).toLocaleDateString('en-US', { 
                                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                            })}
                        </small>
                    </div>
                `).join('')}
            </div>
            
            ${notes.length === 0 ? '<p style="text-align: center; color: var(--text-secondary); font-size: 18px; margin-top: 3rem;">No notes yet. Add your first note above! 📝</p>' : ''}
        `;

        this.openModal('Quick Notes', 'sticky-note', content);

        // Add event listeners - FIXED VERSION
        document.getElementById('modalAddNote').addEventListener('click', () => {
            this.addNoteFromModal();
        });

        document.getElementById('modalNoteInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addNoteFromModal();
            }
        });

        // Focus the input
        setTimeout(() => document.getElementById('modalNoteInput').focus(), 100);
    }

    openTodosModal() {
        const todos = JSON.parse(localStorage.getItem('devDashboard_todos') || '[]');
        
        const content = `
            <div class="modal-input-section">
                <div class="input-group">
                    <input type="text" id="modalTodoInput" placeholder="Add a new task..." style="font-size: 16px; padding: 12px;">
                    <button id="modalAddTodo" class="add-btn" style="padding: 12px 20px;">
                        <i class="fas fa-plus"></i> Add Task
                    </button>
                </div>
            </div>
            
            <div class="modal-items-grid">
                ${todos.map(todo => `
                    <div class="modal-item modal-todo-item ${todo.completed ? 'completed' : ''}">
                        <input type="checkbox" ${todo.completed ? 'checked' : ''} 
                               onchange="dashboard.toggleTodo(${todo.id}); modalSystem.openTodosModal();"
                               style="margin-top: 2px;">
                        <div style="flex: 1;">
                            <p class="modal-todo-text" style="margin: 0; font-size: 15px;">${todo.text}</p>
                            <small style="color: var(--text-secondary); margin-top: 4px; display: block;">
                                ${new Date(todo.timestamp).toLocaleDateString('en-US', { 
                                    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                                })}
                            </small>
                        </div>
                        <button class="item-btn delete-btn" onclick="dashboard.deleteTodo(${todo.id}); modalSystem.openTodosModal();" style="margin-left: 12px;">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                `).join('')}
            </div>
            
            ${todos.length === 0 ? '<p style="text-align: center; color: var(--text-secondary); font-size: 18px; margin-top: 3rem;">No tasks yet. Add your first task above! ✅</p>' : ''}
        `;

        this.openModal('To-Do List', 'check-square', content);

        // Add event listeners - FIXED VERSION
        document.getElementById('modalAddTodo').addEventListener('click', () => {
            this.addTodoFromModal();
        });

        document.getElementById('modalTodoInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTodoFromModal();
            }
        });

        // Focus the input
        setTimeout(() => document.getElementById('modalTodoInput').focus(), 100);
    }

    openBookmarksModal() {
        const bookmarks = JSON.parse(localStorage.getItem('devDashboard_bookmarks') || '[]');
        
        const content = `
            <div class="modal-input-section">
                <div style="display: grid; grid-template-columns: 1fr 1fr auto; gap: 12px;">
                    <input type="text" id="modalBookmarkTitle" placeholder="Title..." style="font-size: 16px; padding: 12px;">
                    <input type="url" id="modalBookmarkUrl" placeholder="https://..." style="font-size: 16px; padding: 12px;">
                    <button id="modalAddBookmark" class="add-btn" style="padding: 12px 20px;">
                        <i class="fas fa-plus"></i> Add
                    </button>
                </div>
            </div>
            
            <div class="modal-items-grid">
                ${bookmarks.map(bookmark => `
                    <div class="modal-item">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                            <div style="flex: 1;">
                                <a href="${bookmark.url}" target="_blank" class="modal-bookmark-link">
                                    ${bookmark.title}
                                </a>
                                <p style="margin: 8px 0 0 0; font-size: 13px; color: var(--text-secondary); word-break: break-all;">
                                    ${bookmark.url}
                                </p>
                                <small style="color: var(--text-secondary); margin-top: 8px; display: block;">
                                    ${new Date(bookmark.timestamp).toLocaleDateString('en-US', { 
                                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                                    })}
                                </small>
                            </div>
                            <div style="margin-left: 12px; display: flex; gap: 4px;">
                                <button class="item-btn" onclick="window.open('${bookmark.url}', '_blank')">
                                    <i class="fas fa-external-link-alt"></i>
                                </button>
                                <button class="item-btn delete-btn" onclick="dashboard.deleteBookmark(${bookmark.id}); modalSystem.openBookmarksModal();">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
            
            ${bookmarks.length === 0 ? '<p style="text-align: center; color: var(--text-secondary); font-size: 18px; margin-top: 3rem;">No bookmarks yet. Add your first bookmark above! 🔖</p>' : ''}
        `;

        this.openModal('Bookmarks', 'bookmark', content);

        // Add event listeners - FIXED VERSION
        document.getElementById('modalAddBookmark').addEventListener('click', () => {
            this.addBookmarkFromModal();
        });

        document.getElementById('modalBookmarkUrl').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addBookmarkFromModal();
            }
        });

        // Focus the first input
        setTimeout(() => document.getElementById('modalBookmarkTitle').focus(), 100);
    }

    openSnippetsModal() {
        const snippets = JSON.parse(localStorage.getItem('devDashboard_snippets') || '[]');
        
        const content = `
            <div class="modal-input-section">
                <div style="display: grid; gap: 12px;">
                    <input type="text" id="modalSnippetTitle" placeholder="Snippet name..." style="font-size: 16px; padding: 12px;">
                    <textarea id="modalSnippetCode" placeholder="Paste your code here..." rows="4" 
                              style="font-size: 14px; padding: 12px; font-family: 'Courier New', monospace; resize: vertical;"></textarea>
                    <button id="modalAddSnippet" class="add-btn" style="padding: 12px 20px; justify-self: start;">
                        <i class="fas fa-plus"></i> Add Snippet
                    </button>
                </div>
            </div>
            
            <div class="modal-items-grid">
                ${snippets.map(snippet => `
                    <div class="modal-item">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
                            <h4 style="margin: 0; font-size: 16px; font-weight: 600;">${snippet.title}</h4>
                            <div style="display: flex; gap: 4px;">
                                <button class="item-btn" onclick="dashboard.copySnippet('${snippet.id}')" title="Copy code">
                                    <i class="fas fa-copy"></i>
                                </button>
                                <button class="item-btn delete-btn" onclick="dashboard.deleteSnippet(${snippet.id}); modalSystem.openSnippetsModal();">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                        <pre class="modal-snippet-code">${snippet.code}</pre>
                        <small style="color: var(--text-secondary); margin-top: 8px; display: block;">
                            ${new Date(snippet.timestamp).toLocaleDateString('en-US', { 
                                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                            })}
                        </small>
                    </div>
                `).join('')}
            </div>
            
            ${snippets.length === 0 ? '<p style="text-align: center; color: var(--text-secondary); font-size: 18px; margin-top: 3rem;">No snippets yet. Add your first code snippet above! 💻</p>' : ''}
        `;

        this.openModal('Code Snippets', 'code', content);

        // Add event listeners - FIXED VERSION
        document.getElementById('modalAddSnippet').addEventListener('click', () => {
            this.addSnippetFromModal();
        });

        document.getElementById('modalSnippetCode').addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                this.addSnippetFromModal();
            }
        });

        // Focus the first input
        setTimeout(() => document.getElementById('modalSnippetTitle').focus(), 100);
    }
    openDailyLogModal() {
    const logs = JSON.parse(localStorage.getItem('devDashboard_dailyLogs') || '{}');
    const dateKey = dashboard.currentLogDate.toISOString().split('T')[0];




    const content = logs[dateKey] || '';
    const dateString = dashboard.currentLogDate.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    const modalContent = `
        <div style="margin-bottom: 1rem; font-weight: 600; font-size: 17px;">${dateString}</div>
        <div id="modalDailyLogContent" contenteditable="true" class="rich-log" style="width: 100%; min-height: 200px; border-radius: 8px; padding: 1rem; font-size: 15px; border: 1px solid var(--border-color); background: var(--bg-secondary); color: var(--text-primary);">${content}</div>
        <div style="margin: 1rem 0 0; display: flex; gap: 8px;">
            <button id="modalSaveDailyLog" class="save-btn">Save Log</button>
            <button id="modalPrevDay" class="nav-btn">&lt; Prev</button>
            <button id="modalNextDay" class="nav-btn">Next &gt;</button>
        </div>
        <span id="modalSaveStatus" style="color: var(--success-color); margin-left:1rem;"></span>
    `;
    this.openModal('Daily Log', 'calendar-day', modalContent);

    // Event listeners for save and navigation
    document.getElementById('modalSaveDailyLog').onclick = () => {
        const value = document.getElementById('modalDailyLogContent').innerHTML; // use innerHTML!
        const logs = JSON.parse(localStorage.getItem('devDashboard_dailyLogs') || '{}');
        if (value.trim()) {
            logs[dateKey] = value;
        } else {
            delete logs[dateKey];
        }
        localStorage.setItem('devDashboard_dailyLogs', JSON.stringify(logs));
        dashboard.loadDailyLog(); // sync main panel
        const status = document.getElementById('modalSaveStatus');
        status.textContent = '✓ Saved';
        setTimeout(()=>{ status.textContent=''; }, 2000);
    };




    document.getElementById('modalPrevDay').onclick = () => {
        dashboard.saveDailyLog(true);
        dashboard.currentLogDate.setDate(dashboard.currentLogDate.getDate() - 1);
        this.openDailyLogModal(); // refresh modal for new date
    };
    document.getElementById('modalNextDay').onclick = () => {
        dashboard.saveDailyLog(true);
        dashboard.currentLogDate.setDate(dashboard.currentLogDate.getDate() + 1);
        this.openDailyLogModal();
    };
    // Disable next button if today or future
    const nextBtn = document.getElementById('modalNextDay');
    if (dashboard.currentLogDate >= new Date(new Date().toDateString())) {
        nextBtn.disabled = true;
        nextBtn.style.opacity = '.5';
    } else {
        nextBtn.disabled = false;
        nextBtn.style.opacity = '1';
    }
}
}



// Initialize Modal System
const modalSystem = new ModalSystem();
// =========================
// ENHANCED VOICE INPUT SYSTEM
// ========================= 

class EnhancedVoiceSystem {
    constructor() {
        this.recognition = null;
        this.isListening = false;
        this.isPaused = false;
        this.currentDraft = '';
        this.currentInputType = '';
        this.setupVoiceRecognition();
        this.addVoiceButtons();
        this.createVoiceDraftModal();
    }

   setupVoiceRecognition() {
    // Check for microphone permission first
    if (navigator.permissions) {
        navigator.permissions.query({ name: 'microphone' }).then((permissionStatus) => {
            if (permissionStatus.state === 'denied') {
                console.log('Microphone permission denied');
                return;
            }
        });
    }

    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';
        
        // Add this line to prevent repeated permission requests
        this.recognition.maxAlternatives = 1;
        
        this.recognition.onstart = () => {
            this.isListening = true;
            this.updateVoiceStatus('🎤 Listening... Speak now!');
        };
        
        this.recognition.onend = () => {
            if (this.isListening && !this.isPaused) {
                // Restart if we want to continue listening
                setTimeout(() => {
                    if (this.isListening && !this.isPaused) {
                        this.recognition.start();
                    }
                }, 100);
            }
        };
        
        this.recognition.onerror = (event) => {
            console.log('Speech recognition error:', event.error);
            
            // Handle permission errors specifically
            if (event.error === 'not-allowed') {
                this.updateVoiceStatus('❌ Microphone access denied. Please allow microphone permission.');
                this.stopListening();
                return;
            }
            
            if (event.error === 'no-speech') {
                this.updateVoiceStatus('⚠️ No speech detected. Try speaking louder.');
            } else {
                this.updateVoiceStatus('❌ Error occurred. Please try again.');
            }
        };
        
        this.recognition.onresult = (event) => {
            let interimTranscript = '';
            let finalTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }

            if (finalTranscript) {
                this.currentDraft += finalTranscript + ' ';
                this.updateDraftPreview();
            }

            // Show interim results
            if (interimTranscript) {
                this.updateVoiceStatus(`🎤 Listening: "${interimTranscript}"`);
            }
        };
    }
}

    createVoiceDraftModal() {
        const modalHTML = `
            <div id="voiceDraftOverlay" class="voice-draft-overlay">
                <div class="voice-draft-modal">
                    <div class="voice-draft-header">
                        <h3>
                            <i class="fas fa-microphone"></i>
                            <span id="voiceModalTitle">Voice Input</span>
                        </h3>
                        <button class="item-btn" onclick="enhancedVoiceSystem.closeDraftModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="voice-draft-body">
                        <div class="voice-controls">
                            <button id="startVoiceBtn" class="voice-control-btn start-btn">
                                <i class="fas fa-play"></i> Start
                            </button>
                            <button id="pauseVoiceBtn" class="voice-control-btn pause-btn" disabled>
                                <i class="fas fa-pause"></i> Pause
                            </button>
                            <button id="stopVoiceBtn" class="voice-control-btn stop-btn" disabled>
                                <i class="fas fa-stop"></i> Stop
                            </button>
                            <button id="clearVoiceBtn" class="voice-control-btn clear-btn">
                                <i class="fas fa-trash"></i> Clear
                            </button>
                        </div>
                        
                        <div id="voiceStatusDisplay" class="voice-status">
                            Ready to record. Click "Start" to begin.
                        </div>
                        
                        <div class="draft-preview">
                            <textarea id="voiceDraftText" placeholder="Your voice input will appear here..." readonly></textarea>
                            <div class="word-count" id="voiceWordCount">0 words</div>
                        </div>
                        
                        <div class="draft-actions">
                            <button class="draft-action-btn cancel-draft-btn" onclick="enhancedVoiceSystem.closeDraftModal()">
                                Cancel
                            </button>
                            <button id="confirmDraftBtn" class="draft-action-btn confirm-draft-btn" onclick="enhancedVoiceSystem.confirmDraft()">
                                Confirm & Add
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        this.setupModalEventListeners();
    }

    setupModalEventListeners() {
        document.getElementById('startVoiceBtn').addEventListener('click', () => this.startListening());
        document.getElementById('pauseVoiceBtn').addEventListener('click', () => this.pauseListening());
        document.getElementById('stopVoiceBtn').addEventListener('click', () => this.stopListening());
        document.getElementById('clearVoiceBtn').addEventListener('click', () => this.clearDraft());
        
        // Allow manual editing of draft
        document.getElementById('voiceDraftText').addEventListener('input', (e) => {
            this.currentDraft = e.target.value;
            this.updateWordCount();
        });

        // ESC key to close
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && document.getElementById('voiceDraftOverlay').style.display === 'block') {
                this.closeDraftModal();
            }
        });
    }
addVoiceButtons() {
    // Add voice button to notes input
    const noteInputGroup = document.querySelector('#noteInput').parentElement;
    noteInputGroup.insertAdjacentHTML('beforeend', `
        <button id="voiceNote" class="voice-btn" title="Voice input for notes">
            <i class="fas fa-microphone"></i>
        </button>
    `);
    
    // Add voice button to todo input
    const todoInputGroup = document.querySelector('#todoInput').parentElement;
    todoInputGroup.insertAdjacentHTML('beforeend', `
        <button id="voiceTodo" class="voice-btn" title="Voice input for todos">
            <i class="fas fa-microphone"></i>
        </button>
    `);
    
    // Add voice button to daily log
    const dailyLogActions = document.querySelector('.log-actions');
    dailyLogActions.insertAdjacentHTML('afterbegin', `
        <button id="voiceDailyLog" class="voice-btn" title="Voice input for daily log" style="margin-right: 12px;">
            <i class="fas fa-microphone"></i> Voice Log
        </button>
    `);

    // Add event listeners (removed bookmark and snippet)
    document.getElementById('voiceNote').addEventListener('click', () => this.openDraftModal('note'));
    document.getElementById('voiceTodo').addEventListener('click', () => this.openDraftModal('todo'));
    document.getElementById('voiceDailyLog').addEventListener('click', () => this.openDraftModal('dailylog'));
}
    
openDraftModal(type) {
    if (!this.recognition) {
        alert('Speech recognition not supported in your browser. Try Chrome or Edge.');
        return;
    }

    this.currentInputType = type;
    this.currentDraft = '';
    
    const titles = {
        'note': ' Voice Note',
        'todo': 'Voice Todo',
        'dailylog': 'Voice Daily Log'  // Added this line, removed bookmark and snippet
    };

    const placeholders = {
        'note': 'Your voice note will appear here...',
        'todo': 'Your voice todo will appear here...',
        'dailylog': 'Your daily log entry will appear here...'  // Added this line
    };

    document.getElementById('voiceModalTitle').textContent = titles[type] || 'Voice Input';
    document.getElementById('voiceDraftText').placeholder = placeholders[type] || 'Your voice input will appear here...';
    document.getElementById('voiceDraftText').value = '';
    document.getElementById('voiceWordCount').textContent = '0 words';
    document.getElementById('voiceStatusDisplay').textContent = 'Ready to record. Click "Start" to begin.';
    document.getElementById('voiceStatusDisplay').className = 'voice-status';
    
    this.resetControlButtons();
    document.getElementById('voiceDraftOverlay').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

    closeDraftModal() {
        this.stopListening();
        document.getElementById('voiceDraftOverlay').style.display = 'none';
        document.body.style.overflow = '';
        this.currentDraft = '';
        this.currentInputType = '';
    }

    startListening() {
        if (!this.recognition) return;

        this.isListening = true;
        this.isPaused = false;
        
        document.getElementById('startVoiceBtn').disabled = true;
        document.getElementById('pauseVoiceBtn').disabled = false;
        document.getElementById('stopVoiceBtn').disabled = false;
        document.getElementById('voiceDraftText').readOnly = false;
        
        this.recognition.start();
        this.updateVoiceStatus(' Listening... Speak now!');
        document.getElementById('voiceStatusDisplay').className = 'voice-status listening';
    }

    pauseListening() {
        this.isListening = false;
        this.isPaused = true;
        
        this.recognition.stop();
        
        document.getElementById('startVoiceBtn').disabled = false;
        document.getElementById('startVoiceBtn').innerHTML = '<i class="fas fa-play"></i> Continue';
        document.getElementById('pauseVoiceBtn').disabled = true;
        
        this.updateVoiceStatus('⏸️ Paused');
        document.getElementById('voiceStatusDisplay').className = 'voice-status paused';
    }

    stopListening() {
        this.isListening = false;
        this.isPaused = false;
        
        if (this.recognition) {
            this.recognition.stop();
        }
        
        this.resetControlButtons();
        this.updateVoiceStatus('🛑 Recording stopped. Review your draft below.');
        document.getElementById('voiceStatusDisplay').className = 'voice-status stopped';
    }

    clearDraft() {
        if (confirm('Clear all recorded text?')) {
            this.currentDraft = '';
            document.getElementById('voiceDraftText').value = '';
            this.updateWordCount();
            this.updateVoiceStatus('🗑️ Draft cleared. Ready to start fresh.');
        }
    }

    resetControlButtons() {
        document.getElementById('startVoiceBtn').disabled = false;
        document.getElementById('startVoiceBtn').innerHTML = '<i class="fas fa-play"></i> Start';
        document.getElementById('pauseVoiceBtn').disabled = true;
        document.getElementById('stopVoiceBtn').disabled = true;
    }

    updateVoiceStatus(message) {
        document.getElementById('voiceStatusDisplay').textContent = message;
    }

    updateDraftPreview() {
        document.getElementById('voiceDraftText').value = this.currentDraft;
        this.updateWordCount();
    }

    updateWordCount() {
        const words = this.currentDraft.trim() ? this.currentDraft.trim().split(/\s+/).length : 0;
        document.getElementById('voiceWordCount').textContent = `${words} words`;
    }

    confirmDraft() {
    const finalText = document.getElementById('voiceDraftText').value.trim();
    
    if (!finalText) {
        alert('No text to add. Please record something first.');
        return;
    }

    // Add the content to the appropriate field
    switch (this.currentInputType) {
        case 'note':
            document.getElementById('noteInput').value = finalText;
            dashboard.addNote();
            break;
            
        case 'todo':
            document.getElementById('todoInput').value = finalText;
            dashboard.addTodo();
            break;
            
        case 'dailylog':
            const currentContent = document.getElementById('dailyLogContent').innerHTML;
            const timestamp = new Date().toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit' 
            });
            
            // Add voice input with timestamp to daily log
            const newContent = currentContent 
                ? currentContent + '\n\n' + `[${timestamp}] ${finalText}`
                : `[${timestamp}] ${finalText}`;
                
            document.getElementById('dailyLogContent').innerHTML = newContent;
            
            // Auto-save the daily log
            dashboard.saveDailyLog();
            break;
    }

    this.closeDraftModal();
    
    // Show success message
    const successMsg = document.createElement('div');
    successMsg.style.cssText = `
        position: fixed; 
        top: 20px; 
        right: 20px; 
        background: #38a169; 
        color: white; 
        padding: 12px 20px; 
        border-radius: 8px; 
        z-index: 3000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    `;
    
    const messages = {
        'note': '✅ Voice note added successfully!',
        'todo': '✅ Voice todo added successfully!',
        'dailylog': '✅ Voice log entry added successfully!'
    };
    
    successMsg.innerHTML = messages[this.currentInputType] || '✅ Voice input added successfully!';
    document.body.appendChild(successMsg);
    
    setTimeout(() => {
        document.body.removeChild(successMsg);
    }, 3000);
}
}

// Initialize Enhanced Voice System (replace the old one)
const enhancedVoiceSystem = new EnhancedVoiceSystem();


document.getElementById('dailyLogContent').addEventListener('keydown', function(e) {
    const sel = window.getSelection();
    if (!sel.rangeCount) return;
    const range = sel.getRangeAt(0);
    let node = sel.focusNode;
    // If selection is on image itself
    if (node && node.nodeType === Node.ELEMENT_NODE && node.tagName === 'IMG') {
        if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            node.remove();
        }
    }
    // If caret* is just after/before image
    if (node && node.nodeType === Node.TEXT_NODE) {
        let offset = sel.focusOffset;
        if (e.key === 'Backspace' && offset === 0 && node.previousSibling && node.previousSibling.tagName === 'IMG') {
            e.preventDefault();
            node.previousSibling.remove();
        }
        if (e.key === 'Delete' && offset === node.length && node.nextSibling && node.nextSibling.tagName === 'IMG') {
            e.preventDefault();
            node.nextSibling.remove();
        }
    }
});
function setupPasteAndResizeForLog(divId) {
    const logDiv = document.getElementById(divId);

    logDiv.addEventListener('paste', function(e) {
        let items = (e.clipboardData || e.originalEvent.clipboardData).items;
        for (let i = 0; i < items.length; i++) {
            if (items[i].type.indexOf('image') !== -1) {
                e.preventDefault();
                const file = items[i].getAsFile();
                const reader = new FileReader();
                reader.onload = function(event) {
                    const wrapper = document.createElement('span');
                    wrapper.className = 'img-resize-wrapper';
                    const img = document.createElement('img');
                    img.src = event.target.result;
                    img.style.width = "320px"; // Default width
                    img.style.maxWidth = "100%";
                    img.style.minWidth = "32px";
                    img.style.display = "block";
                    img.setAttribute("contenteditable", "false");
                    const handle = document.createElement('span');
                    handle.className = 'img-resize-handle';
                    handle.title = 'Drag to resize';
                    wrapper.appendChild(img);
                    wrapper.appendChild(handle);
                    // Insert at caret
                    const sel = window.getSelection();
                    if (sel.rangeCount > 0) {
                        const range = sel.getRangeAt(0);
                        range.deleteContents();
                        range.insertNode(wrapper);
                    } else {
                        logDiv.appendChild(wrapper);
                    }
                };
                reader.readAsDataURL(file);
            }
        }
    });
}

// Call after DOM is loaded
setupPasteAndResizeForLog('dailyLogContent');
// For modal, you must run this WHENEVER modal opens and DOM is available:
document.addEventListener('click', function(e){
    // Attach on modal opening
    if(document.getElementById('modalDailyLogContent')) {
        setupPasteAndResizeForLog('modalDailyLogContent');
    }
});
let isResizing = false, currentImg = null, startX = 0, startWidth = 0;
document.addEventListener('mousedown', function(e) {
    if (e.target.classList.contains('img-resize-handle')) {
        isResizing = true;
        currentImg = e.target.parentElement.querySelector('img');
        startX = e.clientX;
        startWidth = currentImg.width || currentImg.offsetWidth;
        e.preventDefault();
    }
});
document.addEventListener('mousemove', function(e) {
    if (isResizing && currentImg) {
        let dx = e.clientX - startX;
        let newWidth = Math.max(32, startWidth + dx);
        currentImg.style.width = newWidth + 'px';
        currentImg.style.height = 'auto';
    }
});



document.addEventListener('mouseup', function() {
    if (isResizing) {
        isResizing = false;
        currentImg = null;
    }
});








