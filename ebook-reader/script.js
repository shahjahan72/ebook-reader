// DOM Elements
const uploadScreen = document.getElementById('upload-screen');
const readerView = document.getElementById('reader-view');
const fileInput = document.getElementById('file-upload');
const canvas = document.getElementById('pdf-render');
const ctx = canvas.getContext('2d');
const pageNumSpan = document.getElementById('page-num');
const footerBar = document.getElementById('footer-bar');
const prevBtn = document.getElementById('nav-prev');
const nextBtn = document.getElementById('nav-next');
const centerBtn = document.getElementById('nav-center');
const settingsPanel = document.getElementById('settings-panel');
const toggleSettingsBtn = document.getElementById('toggle-settings-btn');
const closeSettingsBtn = document.getElementById('close-settings-btn');
const changeFileBtn = document.getElementById('change-file-btn');

// Settings Inputs
const zoomSlider = document.getElementById('zoom-slider');
const marginSlider = document.getElementById('margin-slider');
const contrastSlider = document.getElementById('contrast-slider');
const brightnessSlider = document.getElementById('brightness-slider');
const themeBtns = document.querySelectorAll('.theme-btn');
const fontFamilySelect = document.getElementById('font-family-select');

// State
let pdfDoc = null;
let pageNum = 1;
let pageRendering = false;
let pageNumPending = null;
let scale = 1.0; // Default zoom
let currentFile = null;

// Default Settings
const defaultSettings = {
    theme: 'light',
    zoom: 1.0,
    margin: 20,
    contrast: 100,
    brightness: 100,
    fontFamily: "'Georgia', 'Times New Roman', serif"
};

// Load Settings from LocalStorage
let settings = JSON.parse(localStorage.getItem('ebook-settings')) || defaultSettings;

// Apply initial settings
applySettings();

// --- Initialization ---

fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
        currentFile = file;
        const fileReader = new FileReader();
        fileReader.onload = function() {
            const typedarray = new Uint8Array(this.result);
            loadPDF(typedarray, file.name);
        };
        fileReader.readAsArrayBuffer(file);
    }
});

changeFileBtn.addEventListener('click', () => {
    // Reset view
    pdfDoc = null;
    pageNum = 1;
    uploadScreen.style.display = 'flex';
    readerView.classList.add('hidden');
    fileInput.value = ''; // Clear input
});

// --- PDF Handling ---

function loadPDF(data, filename) {
    // Hide upload, show reader
    uploadScreen.style.display = 'none';
    readerView.classList.remove('hidden');

    // Load PDF
    pdfjsLib.getDocument(data).promise.then((pdf) => {
        pdfDoc = pdf;
        
        // Restore last page for this file if available
        const savedPage = localStorage.getItem(`ebook-page-${filename}`);
        pageNum = savedPage ? parseInt(savedPage) : 1;

        renderPage(pageNum);
    }).catch(err => {
        console.error('Error loading PDF:', err);
        alert('Error loading PDF. Please try another file.');
        uploadScreen.style.display = 'flex';
        readerView.classList.add('hidden');
    });
}

function renderPage(num) {
    pageRendering = true;
    
    // Fetch page
    pdfDoc.getPage(num).then((page) => {
        // Calculate scale based on container width vs page width, factoring in zoom
        // We want to fit width by default if zoom is 1.0
        const containerWidth = document.getElementById('canvas-wrapper').clientWidth - (settings.margin * 2);
        const unscaledViewport = page.getViewport({scale: 1});
        const fitScale = containerWidth / unscaledViewport.width;
        
        // Final scale is fitScale * userZoom
        // However, user might want fixed scale. Let's treat 'scale' as relative to 1.0 = fit-width.
        const viewport = page.getViewport({scale: fitScale * settings.zoom});

        canvas.height = viewport.height;
        canvas.width = viewport.width;

        // Render Context
        const renderContext = {
            canvasContext: ctx,
            viewport: viewport
        };
        
        const renderTask = page.render(renderContext);

        // Wait for render to finish
        renderTask.promise.then(() => {
            pageRendering = false;
            
            // Update Page Counters
            pageNumSpan.textContent = `Page ${num} / ${pdfDoc.numPages}`;
            
            // Save position
            if (currentFile) {
                localStorage.setItem(`ebook-page-${currentFile.name}`, num);
            }

            if (pageNumPending !== null) {
                renderPage(pageNumPending);
                pageNumPending = null;
            }
        });
    });
}

function queueRenderPage(num) {
    if (pageRendering) {
        pageNumPending = num;
    } else {
        renderPage(num);
    }
}

function onPrevPage() {
    if (pageNum <= 1) return;
    pageNum--;
    queueRenderPage(pageNum);
}

function onNextPage() {
    if (pdfDoc && pageNum >= pdfDoc.numPages) return;
    pageNum++;
    queueRenderPage(pageNum);
}

// --- Navigation Events ---

prevBtn.addEventListener('click', onPrevPage);
nextBtn.addEventListener('click', onNextPage);

centerBtn.addEventListener('click', () => {
    footerBar.classList.toggle('hidden');
    // If we hide the footer, we should also ensure settings are hidden
    if (footerBar.classList.contains('hidden')) {
        settingsPanel.classList.add('hidden');
    }
});

document.addEventListener('keydown', (e) => {
    if (readerView.classList.contains('hidden')) return;

    if (e.key === 'ArrowLeft') {
        onPrevPage();
    } else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault(); // Prevent scroll on space
        onNextPage();
    }
});

// --- Settings Handling ---

function applySettings() {
    // Apply Theme
    document.body.setAttribute('data-theme', settings.theme);
    
    // Update active button state
    themeBtns.forEach(btn => {
        if (btn.dataset.theme === `theme-${settings.theme}`) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Apply CSS Variables
    document.documentElement.style.setProperty('--page-margin', `${settings.margin}px`);
    document.documentElement.style.setProperty('--contrast', `${settings.contrast}%`);
    document.documentElement.style.setProperty('--brightness', `${settings.brightness}%`);
    document.documentElement.style.setProperty('--font-family', settings.fontFamily);

    // Update Input Values
    zoomSlider.value = settings.zoom;
    marginSlider.value = settings.margin;
    contrastSlider.value = settings.contrast;
    brightnessSlider.value = settings.brightness;
    fontFamilySelect.value = settings.fontFamily;

    // Re-render if document is loaded (for Zoom/Margin changes)
    if (pdfDoc && !pageRendering) {
        queueRenderPage(pageNum);
    }
}

function saveSettings() {
    localStorage.setItem('ebook-settings', JSON.stringify(settings));
    applySettings();
}

// Event Listeners for Settings
toggleSettingsBtn.addEventListener('click', () => {
    settingsPanel.classList.toggle('hidden');
});

closeSettingsBtn.addEventListener('click', () => {
    settingsPanel.classList.add('hidden');
});

themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Strip 'theme-' prefix
        settings.theme = btn.dataset.theme.replace('theme-', '');
        saveSettings();
    });
});

zoomSlider.addEventListener('input', (e) => {
    settings.zoom = parseFloat(e.target.value);
    saveSettings();
});

marginSlider.addEventListener('input', (e) => {
    settings.margin = parseInt(e.target.value);
    saveSettings();
});

contrastSlider.addEventListener('input', (e) => {
    settings.contrast = parseInt(e.target.value);
    saveSettings();
});

brightnessSlider.addEventListener('input', (e) => {
    settings.brightness = parseInt(e.target.value);
    saveSettings();
});

fontFamilySelect.addEventListener('change', (e) => {
    settings.fontFamily = e.target.value;
    saveSettings();
});

// Auto-hide settings when clicking outside
document.addEventListener('click', (e) => {
    if (!settingsPanel.contains(e.target) && 
        !toggleSettingsBtn.contains(e.target) && 
        !settingsPanel.classList.contains('hidden')) {
        settingsPanel.classList.add('hidden');
    }
});

// Window resize handling
window.addEventListener('resize', () => {
    if (pdfDoc && !pageRendering) {
        renderPage(pageNum);
    }
});
