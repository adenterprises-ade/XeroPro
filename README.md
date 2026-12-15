# XeroPro by AD ENTERPRISES

Fresh repository starter. Responsive browser app with English/Hindi UI.

## Implemented in this starter
- Merge PDF
- Split PDF into page PDFs (ZIP)
- Rotate PDF
- Add page numbers
- Add text watermark
- Extract selected pages
- Images to PDF
- Re-save PDF (does not guarantee compression)

## Roadmap / not implemented yet
PDF-to-Word/Excel/PowerPoint, OCR, true compression, password tools, PDF editing/signing/redaction, passport photo, background removal, image editing, ID cards, resume, invoice, salary slips, agreement templates and bank application formats.

## Run locally
Serve this folder with `python -m http.server 8000`, then open `http://localhost:8000`.
For Cloudflare Pages static deployment, use this folder as the project root and no build command.

PDF-Lib and JSZip are loaded from public CDNs, so internet is needed to load those libraries. The PDF tools in this starter process files in the browser. Test with sample documents before customer use.
