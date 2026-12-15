# XeroPro by AD ENTERPRISES

Responsive Hindi/English starter web app for PDF utilities and Xerox shop workflows.

## Implemented in this release

- Merge PDF
- Split PDF into one-page PDFs in a ZIP
- Rotate PDF pages
- Add page numbers
- Add text watermark
- Extract selected pages/ranges
- Convert JPG/PNG images to PDF
- Re-save PDF (this does **not** guarantee compression)

## Not implemented yet

PDF-to-Word/Excel/PowerPoint/JPG, OCR, true compression, PDF repair, PDF/A, password tools, full PDF editing/signing/redaction, passport photo layouts, background removal, photo editing, ID cards, resume, invoice, salary slips, agreement templates and bank application formats.

These are clearly marked as unavailable/planned in the interface. Do not use them as working customer tools until separately implemented and tested.

## Run locally

From this folder, run:

```bash
python -m http.server 8000
```

Open `http://localhost:8000`.

## Cloudflare Pages

Use this folder as the project root. No build command is needed. Deploy only after local testing.

## Notes

- PDF processing is performed in the browser.
- PDF-Lib and JSZip are loaded from public CDNs, so an internet connection is required to load those libraries.
- This is a starter release, not a complete Xerox shop software. Test with sample documents before customer use.
