(() => {
"use strict";
const PDFLib = window.PDFLib;
const PDFDocument = PDFLib?.PDFDocument;
const StandardFonts = PDFLib?.StandardFonts;
const rgb = PDFLib?.rgb;
const degrees = PDFLib?.degrees;
const $ = (selector) => document.querySelector(selector);

let category = "all";
let language = "en";
let current = null;

const tools = [
  ["Merge PDF","pdf","Combine two or more PDF files.","▤","merge"],
  ["Split PDF","pdf","Create one PDF per page in a ZIP file.","✂","split"],
  ["Rotate PDF","pdf","Rotate every page by 90°, 180° or 270°.","↻","rotate"],
  ["Add Page Numbers","pdf","Add sequential page numbers at the bottom.","№","numbers"],
  ["Add Watermark","pdf","Place a text watermark on every page.","◇","watermark"],
  ["Extract Pages","pdf","Save selected page numbers into a new PDF.","⇱","extract"],
  ["Images to PDF","pdf","Combine JPG and PNG images into a PDF.","▧","images"],
  ["Re-save PDF","pdf","Re-save a PDF; this does not guarantee compression.","⇩","resave"],
  ["PDF to Word","pdf","Not implemented in this release.","W","planned"],
  ["PDF to Excel","pdf","Not implemented in this release.","X","planned"],
  ["PDF to JPG","pdf","Not implemented in this release.","▧","planned"],
  ["OCR PDF","pdf","Not implemented in this release.","⌕","planned"],
  ["Edit / Sign PDF","pdf","Not implemented in this release.","✎","planned"],
  ["Password Tools","pdf","Not implemented in this release.","🔒","planned"],
  ["Passport Photo","photo","Not implemented in this release.","▣","planned"],
  ["Photo Cropper","photo","Not implemented in this release.","⌗","planned"],
  ["Background Remover","photo","Not implemented in this release.","◐","planned"],
  ["Photo Enhancer","photo","Not implemented in this release.","✧","planned"],
  ["Image Converter","photo","Not implemented in this release.","⇄","planned"],
  ["Photo + Signature","photo","Not implemented in this release.","✎","planned"],
  ["Student ID Card","photo","Not implemented in this release.","▤","planned"],
  ["PVC ID Card","photo","Not implemented in this release.","▣","planned"],
  ["Resume Maker","shop","Not implemented in this release.","▤","planned"],
  ["Invoice Generator","shop","Not implemented in this release.","₹","planned"],
  ["Salary Slip","shop","Not implemented in this release.","₹","planned"],
  ["Agreement Formats","shop","Not implemented in this release.","⚖","planned"],
  ["Bank Applications","shop","Not implemented in this release.","✉","planned"],
  ["Name Sticker","shop","Not implemented in this release.","▤","planned"]
];

const hindi = {
  "Merge PDF":"PDF जोड़ें","Split PDF":"PDF बाँटें","Rotate PDF":"PDF घुमाएँ",
  "Add Page Numbers":"पेज नंबर जोड़ें","Add Watermark":"वॉटरमार्क जोड़ें",
  "Extract Pages":"पेज निकालें","Images to PDF":"फोटो से PDF",
  "Re-save PDF":"PDF दोबारा सेव करें","PDF to Word":"PDF से Word",
  "PDF to Excel":"PDF से Excel","PDF to JPG":"PDF से JPG",
  "OCR PDF":"PDF OCR","Passport Photo":"पासपोर्ट फोटो",
  "Photo Cropper":"फोटो क्रॉपर","Background Remover":"बैकग्राउंड हटाएँ",
  "Photo Enhancer":"फोटो सुधारें","Image Converter":"इमेज कन्वर्टर",
  "Photo + Signature":"फोटो और हस्ताक्षर","Student ID Card":"स्टूडेंट ID कार्ड",
  "PVC ID Card":"PVC ID कार्ड","Resume Maker":"रिज्यूमे बनाएँ",
  "Invoice Generator":"इनवॉइस बनाएँ","Salary Slip":"सैलरी स्लिप",
  "Agreement Formats":"एग्रीमेंट फॉर्मेट","Bank Applications":"बैंक आवेदन",
  "Name Sticker":"नाम स्टिकर"
};

function notify(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function draw() {
  const query = ($("#search").value || "").trim().toLowerCase();
  const list = tools.filter(tool =>
    (category === "all" || tool[1] === category) &&
    (`${tool[0]} ${tool[2]}`).toLowerCase().includes(query)
  );
  $("#count").textContent = `${list.length} tools`;
  $("#cards").innerHTML = list.map(tool => `
    <button class="card" type="button" data-tool="${tool[4]}">
      <span class="ico">${tool[3]}</span>
      <b>${language === "hi" ? (hindi[tool[0]] || tool[0]) : tool[0]}</b>
      <small>${tool[2]}</small>
      ${tool[4] === "planned" ? '<em class="status-planned">Planned</em>' : '<em class="status-ready">Available in starter</em>'}
    </button>`).join("");
  $("#cards").classList.toggle("hidden", Boolean(current));
  $("#work").classList.toggle("hidden", !current);
}

function fileInput(accept = ".pdf", multiple = false) {
  return `<div class="drop">
    <b>Choose ${multiple ? "files" : "a file"}</b>
    <p class="hint">Files are processed locally in your browser.</p>
    <input id="files" type="file" accept="${accept}" ${multiple ? "multiple" : ""}>
    <div id="fileNames" class="hint"></div>
  </div>`;
}

function openTool(key) {
  current = tools.find(tool => tool[4] === key);
  if (!current) return;
  const [name, , description, , action] = current;
  let html = `<h2>${language === "hi" ? (hindi[name] || name) : name}</h2><p class="hint">${description}</p>`;

  if (["merge","split","rotate","numbers","watermark","extract","resave"].includes(action)) {
    html += fileInput(".pdf", action === "merge" || action === "split");
    if (action === "rotate") html += `<div class="field"><label for="angle">Rotation</label><select id="angle"><option value="90">90°</option><option value="180">180°</option><option value="270">270°</option></select></div>`;
    if (action === "numbers") html += `<div class="field"><label for="start">Starting number</label><input id="start" type="number" min="1" value="1"></div>`;
    if (action === "watermark") html += `<div class="field"><label for="mark">Watermark text</label><input id="mark" maxlength="80" value="XeroPro"></div>`;
    if (action === "extract") html += `<div class="field"><label for="ranges">Pages (example: 1,3-5)</label><input id="ranges" placeholder="1,3-5"></div>`;
    html += `<div class="actions"><button id="run" class="primary" type="button">Process &amp; Download</button></div><p id="status" class="hint" role="status"></p>`;
  } else if (action === "images") {
    html += fileInput("image/jpeg,image/png", true);
    html += `<div class="actions"><button id="run" class="primary" type="button">Create PDF</button></div><p id="status" class="hint" role="status"></p>`;
  } else {
    html += `<div class="notice"><b>Not available yet</b><br>This module is planned and is not implemented in this release.</div>`;
  }

  $("#panel").innerHTML = html;
  const picker = $("#files");
  if (picker) picker.addEventListener("change", () => {
    $("#fileNames").textContent = [...picker.files].map(file => file.name).join(" · ");
  });
  const runButton = $("#run");
  if (runButton) runButton.addEventListener("click", () => processFile(action));
  draw();
}

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function parsePageRanges(value, pageCount) {
  const pages = new Set();
  const chunks = value.split(",");
  if (!value.trim() || chunks.some(chunk => !chunk.trim())) {
    throw new Error("Enter pages like 1,3-5.");
  }
  for (const chunk of chunks) {
    const match = chunk.trim().match(/^(\d+)(?:-(\d+))?$/);
    if (!match) throw new Error("Use page format like 1,3-5.");
    const first = Number(match[1]);
    const last = Number(match[2] || match[1]);
    if (!Number.isInteger(first) || !Number.isInteger(last) || first < 1 || last < first || last > pageCount) {
      throw new Error(`Page range ${chunk.trim()} is outside this PDF (1-${pageCount}).`);
    }
    for (let page = first; page <= last; page++) pages.add(page - 1);
  }
  return [...pages].sort((a, b) => a - b);
}

async function processFile(action) {
  const status = $("#status");
  const say = message => { if (status) status.textContent = message; };
  const selected = [...($("#files")?.files || [])];

  try {
    if (!PDFDocument) throw new Error("PDF library did not load. Check your internet connection and reload.");
    if (!selected.length) throw new Error("Please select file(s) first.");
    if (["merge","split"].includes(action) && selected.length < 2 && action === "merge") {
      throw new Error("Select at least two PDF files to merge.");
    }
    if (action === "split" && !window.JSZip) throw new Error("ZIP library did not load. Check your internet connection and reload.");
    say("Processing…");

    if (action === "merge") {
      const output = await PDFDocument.create();
      for (const file of selected) {
        const source = await PDFDocument.load(await file.arrayBuffer());
        const pages = await output.copyPages(source, source.getPageIndices());
        pages.forEach(page => output.addPage(page));
      }
      download(new Blob([await output.save()], {type:"application/pdf"}), "XeroPro-Merged.pdf");
    } else if (action === "split") {
      const zip = new window.JSZip();
      for (const file of selected) {
        const source = await PDFDocument.load(await file.arrayBuffer());
        for (let index = 0; index < source.getPageCount(); index++) {
          const output = await PDFDocument.create();
          const [page] = await output.copyPages(source, [index]);
          output.addPage(page);
          zip.file(`${file.name}-page-${index + 1}.pdf`, await output.save());
        }
      }
      download(await zip.generateAsync({type:"blob"}), "XeroPro-Split.zip");
    } else if (action === "rotate") {
      const source = await PDFDocument.load(await selected[0].arrayBuffer());
      const angle = Number($("#angle").value);
      source.getPages().forEach(page => page.setRotation(degrees((page.getRotation().angle + angle) % 360)));
      download(new Blob([await source.save()], {type:"application/pdf"}), "XeroPro-Rotated.pdf");
    } else if (action === "numbers") {
      const source = await PDFDocument.load(await selected[0].arrayBuffer());
      const font = await source.embedFont(StandardFonts.Helvetica);
      const start = Math.max(1, Number($("#start").value) || 1);
      source.getPages().forEach((page, index) => {
        const {width} = page.getSize();
        page.drawText(String(start + index), {x:width / 2, y:18, size:10, font, color:rgb(.35,.35,.35)});
      });
      download(new Blob([await source.save()], {type:"application/pdf"}), "XeroPro-Numbered.pdf");
    } else if (action === "watermark") {
      const source = await PDFDocument.load(await selected[0].arrayBuffer());
      const font = await source.embedFont(StandardFonts.Helvetica);
      const text = $("#mark").value.trim() || "XeroPro";
      source.getPages().forEach(page => {
        const {width, height} = page.getSize();
        page.drawText(text, {x:width * .2, y:height * .5, size:32, font, color:rgb(.8,.8,.8), rotate:degrees(35), opacity:.35});
      });
      download(new Blob([await source.save()], {type:"application/pdf"}), "XeroPro-Watermark.pdf");
    } else if (action === "extract") {
      const source = await PDFDocument.load(await selected[0].arrayBuffer());
      const pageIndices = parsePageRanges($("#ranges").value, source.getPageCount());
      const output = await PDFDocument.create();
      const pages = await output.copyPages(source, pageIndices);
      pages.forEach(page => output.addPage(page));
      download(new Blob([await output.save()], {type:"application/pdf"}), "XeroPro-Extracted.pdf");
    } else if (action === "resave") {
      const source = await PDFDocument.load(await selected[0].arrayBuffer());
      download(new Blob([await source.save({useObjectStreams:true})], {type:"application/pdf"}), "XeroPro-Resaved.pdf");
    } else if (action === "images") {
      const output = await PDFDocument.create();
      for (const file of selected) {
        if (!["image/jpeg","image/png"].includes(file.type)) throw new Error("Only JPG and PNG images are supported.");
        const bytes = await file.arrayBuffer();
        const image = file.type === "image/png" ? await output.embedPng(bytes) : await output.embedJpg(bytes);
        const page = output.addPage([image.width, image.height]);
        page.drawImage(image, {x:0, y:0, width:image.width, height:image.height});
      }
      download(new Blob([await output.save()], {type:"application/pdf"}), "XeroPro-Images.pdf");
    } else {
      throw new Error("This tool is not available in this release.");
    }

    say("Finished. Check your downloads.");
    notify("Processing finished.");
  } catch (error) {
    const message = error?.message || "Something went wrong while processing the file.";
    say(message);
    notify(message);
  }
}

document.addEventListener("click", event => {
  const toolButton = event.target.closest("[data-tool]");
  if (toolButton) openTool(toolButton.dataset.tool);

  const categoryButton = event.target.closest("[data-category]");
  if (categoryButton) {
    category = categoryButton.dataset.category;
    document.querySelectorAll(".nav").forEach(button => button.classList.toggle("active", button === categoryButton));
    current = null;
    draw();
  }
});

$("#search").addEventListener("input", draw);
$("#back").addEventListener("click", () => { current = null; draw(); });
$("#language").addEventListener("click", () => {
  language = language === "en" ? "hi" : "en";
  $("#language").textContent = language === "en" ? "हिन्दी" : "English";
  document.querySelectorAll("[data-en][data-hi]").forEach(element => {
    element.textContent = element.dataset[language];
  });
  draw();
  if (current) openTool(current[4]);
});
$("#year").textContent = new Date().getFullYear();
draw();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
})();
