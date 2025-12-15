// Unique Visitor Tracker - Set-Based Implementation
// Time Complexity: O(1) for add/check operations using Set
// Space Complexity: O(n) where n is number of unique visitors

class UniqueVisitorTracker {
    constructor() {
        // Set automatically handles duplicates - O(1) lookup and insertion
        this.uniqueVisitors = new Set();
        this.duplicateCount = 0;
        this.loadFromStorage();
    }

    /**
     * Add a visitor to the tracking set
     * Time Complexity: O(1)
     * @param {string} visitorId - Email, ID, or IP address
     * @returns {boolean} - true if new visitor, false if duplicate
     */
    addVisitor(visitorId) {
        if (!visitorId || typeof visitorId !== 'string') {
            return false;
        }

        const trimmedId = visitorId.trim();
        
        // Check if visitor already exists - O(1) operation
        if (this.uniqueVisitors.has(trimmedId)) {
            this.duplicateCount++;
            this.saveToStorage();
            return false; // Duplicate
        }

        // Add new visitor - O(1) operation
        this.uniqueVisitors.add(trimmedId);
        this.saveToStorage();
        return true; // New visitor
    }

    /**
     * Get total unique visitors
     * Time Complexity: O(1)
     */
    getTotalUnique() {
        return this.uniqueVisitors.size;
    }

    /**
     * Get all visitors as array
     * Time Complexity: O(n) where n is number of unique visitors
     */
    getAllVisitors() {
        return Array.from(this.uniqueVisitors).sort();
    }

    /**
     * Get duplicate count
     * Time Complexity: O(1)
     */
    getDuplicateCount() {
        return this.duplicateCount;
    }

    /**
     * Clear all tracked visitors
     * Time Complexity: O(1)
     */
    clearAll() {
        this.uniqueVisitors.clear();
        this.duplicateCount = 0;
        this.saveToStorage();
    }

    /**
     * Save data to localStorage
     * Time Complexity: O(n) where n is number of unique visitors
     */
    saveToStorage() {
        const data = {
            visitors: Array.from(this.uniqueVisitors),
            duplicateCount: this.duplicateCount
        };
        localStorage.setItem('visitorData', JSON.stringify(data));
    }

    /**
     * Load data from localStorage
     * Time Complexity: O(n) where n is number of unique visitors
     */
    loadFromStorage() {
        const stored = localStorage.getItem('visitorData');
        if (stored) {
            try {
                const data = JSON.parse(stored);
                this.uniqueVisitors = new Set(data.visitors || []);
                this.duplicateCount = data.duplicateCount || 0;
            } catch (e) {
                console.error('Error loading from storage:', e);
            }
        }
    }
}

// Initialize tracker
const tracker = new UniqueVisitorTracker();

// DOM Elements
const visitorInput = document.getElementById('visitorInput');
const addBtn = document.getElementById('addBtn');
const clearBtn = document.getElementById('clearBtn');
const totalCountEl = document.getElementById('totalCount');
const duplicateCountEl = document.getElementById('duplicateCount');
const visitorsListEl = document.getElementById('visitorsList');

/**
 * Render the visitors list UI
 * Time Complexity: O(n) where n is number of unique visitors
 */
function renderVisitors() {
    const total = tracker.getTotalUnique();
    const visitors = tracker.getAllVisitors();

    // Update counts
    totalCountEl.textContent = total;
    duplicateCountEl.textContent = tracker.getDuplicateCount();

    // Render visitors list
    if (total === 0) {
        visitorsListEl.innerHTML = '<p class="text-muted text-center">No visitors tracked yet</p>';
        return;
    }

    const listHTML = visitors.map((visitor, index) => `
        <div class="visitor-item">
            <span class="badge bg-info me-2">${index + 1}</span>
            <span class="visitor-id">${escapeHtml(visitor)}</span>
        </div>
    `).join('');

    visitorsListEl.innerHTML = listHTML;
}

/**
 * Show toast notification
 * @param {string} message - Notification message
 * @param {string} type - 'success', 'error', 'warning', 'info'
 */
function showToast(message, type = 'info') {
    const typeConfig = {
        success: { background: '#198754', icon: '✓' },
        error: { background: '#dc3545', icon: '✕' },
        warning: { background: '#ffc107', icon: '⚠' },
        info: { background: '#0d6efd', icon: 'ℹ' }
    };

    const config = typeConfig[type] || typeConfig.info;

    Toastify({
        text: message,
        duration: 3000,
        gravity: 'top',
        position: 'right',
        backgroundColor: config.background,
        stopOnFocus: true,
        onClick: function () { this.hideToast(); }
    }).showToast();
}

/**
 * Escape HTML special characters for security
 * @param {string} text
 * @returns {string}
 */
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Handle adding a visitor
 */
function handleAddVisitor() {
    const visitorId = visitorInput.value;

    if (!visitorId.trim()) {
        showToast('Please enter a visitor ID/email', 'warning');
        visitorInput.focus();
        return;
    }

    const isNew = tracker.addVisitor(visitorId);

    if (!isNew) {
        showToast(`${visitorId} already exists!`, 'error');
        visitorInput.classList.add('is-invalid');
        setTimeout(() => visitorInput.classList.remove('is-invalid'), 1500);
    } else {
        showToast(`${visitorId} added successfully!`, 'success');
        visitorInput.classList.add('is-valid');
        setTimeout(() => visitorInput.classList.remove('is-valid'), 1500);
    }

    visitorInput.value = '';
    renderVisitors();
    visitorInput.focus();
}

/**
 * Handle clearing all data
 */
function handleClearAll() {
    // Create a temporary modal-like confirmation using Toastify with buttons
    const confirmDiv = document.createElement('div');
    confirmDiv.style.cssText = 'display: flex; gap: 10px;';
    
    const yesBtn = document.createElement('button');
    yesBtn.textContent = 'Yes, Clear';
    yesBtn.style.cssText = 'padding: 5px 12px; background: #198754; color: white; border: none; border-radius: 4px; cursor: pointer;';
    
    const noBtn = document.createElement('button');
    noBtn.textContent = 'Cancel';
    noBtn.style.cssText = 'padding: 5px 12px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer;';

    yesBtn.addEventListener('click', () => {
        tracker.clearAll();
        renderVisitors();
        showToast('All visitor data cleared!', 'success');
    });

    noBtn.addEventListener('click', () => {
        showToast('Clear cancelled', 'info');
    });

    confirmDiv.appendChild(yesBtn);
    confirmDiv.appendChild(noBtn);

    Toastify({
        node: confirmDiv,
        duration: -1,
        gravity: 'top',
        position: 'right',
        backgroundColor: '#ffc107',
        stopOnFocus: true
    }).showToast();
}

// Event Listeners
addBtn.addEventListener('click', handleAddVisitor);
clearBtn.addEventListener('click', handleClearAll);

// Add visitor on Enter key
visitorInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleAddVisitor();
    }
});

// Initial render
renderVisitors();
visitorInput.focus();