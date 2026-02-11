MINIMAL E-INK PDF READER
========================

A private, offline-friendly, distraction-free PDF reader designed for deep reading.

HOW TO RUN
----------
1. Open the folder `ebook-reader`.
2. Double-click `index.html` to open it in your web browser (Chrome, Firefox, Edge, etc.).
3. Click "Open Book" and select a PDF file from your computer.

FEATURES
--------
- **Distraction-Free**: No ads, no social, no endless scrolling. Just pages.
- **E-ink Themes**: Light, Sepia, and Dark modes optimized for eye comfort.
- **Navigation**:
  - Arrow Keys or Spacebar to turn pages.
  - Click Left/Right side of screen to turn pages.
  - Click Center of screen to toggle the settings bar (Focus Mode).
- **Settings**:
  - Adjust Zoom (Size), Margins, Contrast, and Brightness.
  - Settings are saved automatically.
- **Privacy**: Your PDF stays on your computer. Nothing is uploaded to any server.

OFFLINE SETUP (OPTIONAL)
------------------------
By default, this reader fetches the PDF rendering engine (PDF.js) from a CDN (Internet required for first load).
To make it work 100% offline without internet:

1. Download these two files:
   - https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js
   - https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js

2. Place them in the `ebook-reader` folder.

3. Edit `index.html`:
   Change:
   <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
   To:
   <script src="pdf.min.js"></script>

   Change:
   pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
   To:
   pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdf.worker.min.js';

TROUBLESHOOTING
---------------
- If a PDF doesn't load, it might be password protected or corrupted.
- If pages look blurry, try increasing the Zoom level.
