// --- DOM elements
const textarea = document.getElementById('notepadText');
const newBtn = document.getElementById('newBtn');
const saveNowBtn = document.getElementById('saveNowBtn');
const copyBtn = document.getElementById('copyBtn');
const clearBtn = document.getElementById('clearBtn');
const wordCountBtn = document.getElementById('wordCountBtn');
const themeToggleBtn = document.getElementById('themeToggleBtn');
const saveStatusSpan = document.getElementById('saveStatus');
const wordCountDisplaySpan = document.getElementById('wordCountDisplay');
const charCountSpan = document.getElementById('charCount');
const lineCountSpan = document.getElementById('lineCount');
const autoSaveIconDiv = document.getElementById('autoSaveIcon');

// --- storage key
const STORAGE_KEY = 'nebulanotepad_content';

// --- theme management (default dark, but allows toggle)
let isDarkMode = true;

// apply theme function based on isDarkMode flag
function applyTheme() {
    if (isDarkMode) {
        // DARK THEME
        document.body.classList.remove('light-mode');
        themeToggleBtn.innerHTML = "☀️ Light";
    } else {
        // LIGHT THEME
        document.body.classList.add('light-mode');
        themeToggleBtn.innerHTML = "🌙 Dark";
    }
}

// toggle theme handler
function toggleTheme() {
    isDarkMode = !isDarkMode;
    applyTheme();
    // store theme preference
    localStorage.setItem('notepad_theme_pref', isDarkMode ? 'dark' : 'light');
}

// load theme preference from localStorage if exists
function loadThemePreference() {
    const savedTheme = localStorage.getItem('notepad_theme_pref');
    if (savedTheme === 'light') {
        isDarkMode = false;
    } else if (savedTheme === 'dark') {
        isDarkMode = true;
    } else {
        // default = dark mode background requirement satisfied
        isDarkMode = true;
    }
    applyTheme();
}

// ---- Helper: update stats (word, char, line) and word count badge
function updateStats() {
    const text = textarea.value;
    const charCountRaw = text.length;
    charCountSpan.innerText = charCountRaw;

    // line count (split by newline, even empty lines counted)
    const lines = text === "" ? 0 : text.split(/\r?\n/).length;
    lineCountSpan.innerText = lines;

    // word count (non-space sequences)
    let wordCount = 0;
    if (text.trim() !== "") {
        wordCount = text.trim().split(/\s+/).filter(w => w.length > 0).length;
    } else {
        wordCount = 0;
    }
    wordCountDisplaySpan.innerText = `${wordCount} word${wordCount !== 1 ? 's' : ''}`;
    return { wordCount, charCountRaw, lines };
}

// ---- save content to localStorage
function saveToLocalStorage() {
    const content = textarea.value;
    localStorage.setItem(STORAGE_KEY, content);
    // flash auto-save status feedback
    saveStatusSpan.innerHTML = "💾 saved just now";
    autoSaveIconDiv.style.opacity = "0.7";
    setTimeout(() => {
        if (saveStatusSpan.innerHTML === "💾 saved just now") {
            saveStatusSpan.innerHTML = "💾 auto-save ON";
        }
        autoSaveIconDiv.style.opacity = "1";
    }, 1500);
    // update word & stats again for consistency
    updateStats();
}

// ---- load content from localStorage
function loadFromLocalStorage() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) {
        textarea.value = saved;
    } else {
        // default placeholder message
        textarea.value = "Welcome to Nebula Notepad ✨\nDark mode enabled · Auto-save every few seconds.\n\n📌 Standard Notepad features:\n- New / Clear / Copy\n- Word & character count\n- Manual Save (but auto-save backs up everything)\n- Lines & Chars counter\n- Local storage persistence\n- Theme toggle (light/dark) with dark default\n\nStart typing — everything stays in your browser.";
    }
    updateStats();
    // after loading, ensure any trailing changes
    textarea.dispatchEvent(new Event('input'));
}

// ----- clear editor
function clearEditor() {
    if (textarea.value.trim() !== "" && confirm("⚠️ Clear all text? This action cannot be undone.")) {
        textarea.value = "";
        updateStats();
        saveToLocalStorage();
    } else if (textarea.value.trim() === "") {
        textarea.value = "";
        updateStats();
        saveToLocalStorage();
    }
}

// new file: clear and reset
function newFile() {
    if (textarea.value.trim() !== "" && !confirm("Create new file? Current content will be lost. You can cancel.")) {
        return;
    }
    textarea.value = "";
    updateStats();
    saveToLocalStorage();
}

// copy entire content to clipboard
async function copyAllText() {
    const text = textarea.value;
    if (!text) {
        alert("Nothing to copy — editor is empty.");
        return;
    }
    try {
        await navigator.clipboard.writeText(text);
        // temporary visual feedback
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = "✅ Copied!";
        setTimeout(() => {
            copyBtn.innerHTML = originalText;
        }, 1200);
    } catch (err) {
        alert("Unable to copy: " + err);
    }
}

// manual save (explicit)
function manualSave() {
    saveToLocalStorage();
    saveStatusSpan.innerHTML = "💾 manual save ✓";
    setTimeout(() => {
        if (saveStatusSpan.innerHTML === "💾 manual save ✓") {
            saveStatusSpan.innerHTML = "💾 auto-save ON";
        }
    }, 1500);
}

// word count alert — show detailed stats
function showWordCountDialog() {
    const text = textarea.value;
    const words = text.trim() === "" ? 0 : text.trim().split(/\s+/).filter(w => w.length > 0).length;
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, '').length;
    const lines = text === "" ? 0 : text.split(/\r?\n/).length;
    alert(`📊 Document Statistics\n\n📝 Words: ${words}\n🔤 Characters (with spaces): ${chars}\n✂️ Characters (no spaces): ${charsNoSpace}\n📄 Lines: ${lines}\n💾 Auto-save: Active\n🌙 Dark mode: ${isDarkMode ? 'Enabled' : 'Light theme'}`);
}

// ---- AUTO-SAVE CORE: debounced input event
let autoSaveTimer = null;
function triggerAutoSave() {
    if (autoSaveTimer) clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => {
        saveToLocalStorage();
        updateStats();
    }, 800);
}

// input event handler: update live stats + schedule auto-save
function onEditorInput() {
    updateStats();
    triggerAutoSave();
}

// before unload event to guarantee latest save
window.addEventListener('beforeunload', () => {
    localStorage.setItem(STORAGE_KEY, textarea.value);
});

// force refresh stats
function forceRefreshStats() {
    updateStats();
}

// ---- set up event listeners
function bindEvents() {
    textarea.addEventListener('input', onEditorInput);
    newBtn.addEventListener('click', newFile);
    saveNowBtn.addEventListener('click', manualSave);
    copyBtn.addEventListener('click', copyAllText);
    clearBtn.addEventListener('click', clearEditor);
    wordCountBtn.addEventListener('click', showWordCountDialog);
    themeToggleBtn.addEventListener('click', toggleTheme);
}

// ---- initialization
function init() {
    loadThemePreference();   // ensures dark background by default
    loadFromLocalStorage();  // load existing notes from storage
    bindEvents();
    updateStats();
    saveStatusSpan.innerHTML = "💾 auto-save ON";

    // ensure default content saved if first time
    const existing = localStorage.getItem(STORAGE_KEY);
    if (existing === null && textarea.value.length > 0) {
        saveToLocalStorage();
    }
}

// start the app when DOM is ready
document.addEventListener('DOMContentLoaded', init);