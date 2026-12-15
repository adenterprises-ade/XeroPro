(() => {
const {PDFDocument,StandardFonts,rgb,degrees}=window.PDFLib||{};
const $=s=>document.querySelector(s);
let category="all",language="en",current=null;
const tools=[
["Merge PDF","pdf","Combine several PDF files into one.","▤","merge"],
["Split PDF","pdf","Create one PDF per page in a ZIP file.","✂","split"],
["Rotate PDF","pdf","Rotate all pages by 90°, 180° or 270°.","↻","rotate"],
["Add Page Numbers","pdf","Stamp page numbers at the bottom.","№","numbers"],
["Add Watermark","pdf","Place text watermark on every page.","◇","watermark"],
["Extract Pages","pdf","Save selected page numbers into a new PDF.","⇱","extract"],
["Images to PDF","pdf","Combine JPG and PNG images into a PDF.","▧","images"],
["Re-save PDF","pdf","Re-save PDF; size reduction is not guaranteed.","⇩","resave"],
["PDF to Word","pdf","Advanced converter module planned for a later release.","W","planned"],
["PDF to Excel","pdf","Table extraction module planned for a later release.","X","planned"],
["PDF to JPG","pdf","PDF page image export module planned for a later release.","▧","planned"],
["OCR PDF","pdf","Scanned document text recognition module planned.","⌕","planned"],
["Edit / Sign PDF","pdf","PDF editor and signature module planned.","✎","planned"],
["Password Tools","pdf","PDF encryption and password removal planned.","🔒","planned"],
["Passport Photo","photo","Passport-size and joint photo layouts planned.","▣","planned"],
["Photo Cropper","photo","Crop and resize photos for printing.","⌗","planned"],
["Background Remover","photo","Photo background removal module planned.","◐","planned"],
["Photo Enhancer","photo","Improve photo brightness and clarity.","✧","planned"],
["Image Converter","photo","Convert common image formats.","⇄","planned"],
["Photo + Signature","photo","Join photo and signature for forms.","✎","planned"],
["Student ID Card","photo","Create student identity cards.","▤","planned"],
["PVC ID Card","photo","Prepare ID cards for PVC printing.","▣","planned"],
["Resume Maker","shop","Create a professional resume.","▤","planned"],
["Invoice Generator","shop","Create shop invoices and quotations.","₹","planned"],
["Salary Slip","shop","Generate salary slips.","₹","planned"],
["Agreement Formats","shop","Editable agreement templates planned.","⚖","planned"],
["Bank Applications","shop","Common bank application formats planned.","✉","planned"],
["Name Sticker","shop","Create notebook name stickers.","▤","planned"]
];
const hi={"Merge PDF":"PDF जोड़ें","Split PDF":"PDF बाँटें","Rotate PDF":"PDF घुमाएँ","Add Page Numbers":"पेज नंबर जोड़ें","Add Watermark":"वॉटरमार्क जोड़ें","Extract Pages":"पेज निकालें","Images to PDF":"फोटो से PDF","Re-save PDF":"PDF दोबारा सेव करें","Passport Photo":"पासपोर्ट फोटो","Photo Cropper":"फोटो क्रॉपर","Background Remover":"बैकग्राउंड हटाएँ","Photo Enhancer":"फोटो सुधारें","Resume Maker":"रिज्यूमे बनाएँ","Invoice Generator":"इनवॉइस बनाएँ"};
function notify(m){let t=$("#toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function draw(){let q=$("#search").value.toLowerCase();let list=tools.filter(t=>(category==="all"||t[1]===category)&&(`${t[0]} ${t[2]}`).toLowerCase().includes(q));$("#count").textContent=list.length+" tools";$("#cards").innerHTML=list.map(t=>`<button class="card" data-tool="${t[4]}"><span class="ico">${t[3]}</span><b>${language==="hi"?(hi[t[0]]||t[0]):t[0]}</b><small>${t[2]}</small></button>`).join("");$("#cards").classList.toggle("hidden",!!current);$("#work").classList.toggle("hidden",!current)}
function input(accept=".pdf",multiple=false){return `<div class="drop"><b>Choose file${multiple?"s":""}</b><p class="hint">Selected files are processed locally in your browser.</p><input id="files" type="file" accept="${accept}" ${multiple?"multiple":""}><div id="fileNames" class="hint"></div></div>`}
function open(key){current=tools.find(t=>t[4]===key);let [name,cat,desc,ico,action]=current;let html=`<h2>${language==="hi"?(hi[name]||name):name}</h2><p class="hint">${desc}</p>`;
if(["merge","split","rotate","numbers","watermark","extract","resave"].includes(action)){
html+=input(".pdf",action==="merge"||action==="split");
if(action==="rotate")html+=`<div class="field"><label>Rotation</label><select id="angle"><option value="90">90°</option><option value="180">180°</option><option value="270">270°</option></select></div>`;
if(action==="numbers")html+=`<div class="field"><label>Starting number</label><input id="start" type="number" min="1" value="1"></div>`;
if(action==="watermark")html+=`<div class="field"><label>Watermark text</label><input id="mark" value="XeroPro"></div>`;
if(action==="extract")html+=`<div class="field"><label>Pages (example 1,3-5)</label><input id="ranges" placeholder="1,3-5"></div>`;
html+=`<div class="actions"><button id="run" class="primary">Process & Download</button></div><p id="status" class="hint"></p>`;
}else if(action==="images"){html+=input("image/jpeg,image/png",true)+`<div class="actions"><button id="run" class="primary">Create PDF</button></div><p id="status" class="hint"></p>`}
else html+=`<div class="notice"><b>Planned module</b><br>This feature is part of the XeroPro roadmap. It is not yet implemented in this release, so it is not shown as a working tool.</div>`;
$("#panel").innerHTML=html;let f=$("#files");if(f)f.onchange=()=>$("#fileNames").textContent=[...f.files].map(x=>x.name).join(" · ");let run=$("#run");if(run)run.onclick=()=>process(action);draw()}
function download(blob,name){let a=document.createElement("a"),u=URL.createObjectURL(blob);a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1200)}
async function process(action){let fs=[...($("#files")?.files||[])],status=$("#status"),say=m=>status.textContent=m;try{if(!PDFDocument)throw Error("PDF library did not load. Connect to internet and reload.");if(!fs.length)throw Error("Select file(s) first.");say("Processing…");
if(action==="merge"){if(fs.length<2)throw Error("Select at least two PDFs.");let out=await PDFDocument.create();for(let f of fs){let src=await PDFDocument.load(await f.arrayBuffer());(await out.copyPages(src,src.getPageIndices())).forEach(p=>out.addPage(p))}download(new Blob([await out.save()],{type:"application/pdf"}),"XeroPro-Merged.pdf")}
if(action==="split"){let zip=new JSZip();for(let f of fs){let src=await PDFDocument.load(await f.arrayBuffer());for(let i=0;i<src.getPageCount();i++){let out=await PDFDocument.create();let [p]=await out.copyPages(src,[i]);out.addPage(p);zip.file(`${f.name}-page-${i+1}.pdf`,await out.save())}}download(await zip.generateAsync({type:"blob"}),"XeroPro-Split.zip")}
if(action==="rotate"){let src=await PDFDocument.load(await fs[0].arrayBuffer()),n=Number($("#angle").value);src.getPages().forEach(p=>p.setRotation(degrees((p.getRotation().angle+n)%360)));download(new Blob([await src.save()],{type:"application/pdf"}),"XeroPro-Rotated.pdf")}
if(action==="numbers"){let src=await PDFDocument.load(await fs[0].arrayBuffer()),font=await src.embedFont(StandardFonts.Helvetica),start=Math.max(1,Number($("#start").value)||1);src.getPages().forEach((p,i)=>{let {width}=p.getSize();p.drawText(String(start+i),{x:width/2,y:18,size:10,font,color:rgb(.35,.35,.35)})});download(new Blob([await src.save()],{type:"application/pdf"}),"XeroPro-Numbered.pdf")}
if(action==="watermark"){let src=await PDFDocument.load(await fs[0].arrayBuffer()),font=await src.embedFont(StandardFonts.Helvetica),txt=$("#mark").value||"XeroPro";src.getPages().forEach(p=>{let {width,height}=p.getSize();p.drawText(txt,{x:width*.2,y:height*.5,size:32,font,color:rgb(.8,.8,.8),rotate:degrees(35),opacity:.35})});download(new Blob([await src.save()],{type:"application/pdf"}),"XeroPro-Watermark.pdf")}
if(action==="extract"){let src=await PDFDocument.load(await fs[0].arrayBuffer()),out=await PDFDocument.create(),set=new Set();$("#ranges").value.split(",").forEach(s=>{let m=s.trim().match(/^(\\d+)(?:-(\\d+))?$/);if(!m)throw Error("Use page format 1,3-5.");let a=+m[1],b=+(m[2]||m[1]);if(a<1||b<a||b>src.getPageCount())throw Error("Page number out of range.");for(let n=a;n<=b;n++)set.add(n-1)});(await out.copyPages(src,[...set].sort((a,b)=>a-b))).forEach(p=>out.addPage(p));download(new Blob([await out.save()],{type:"application/pdf"}),"XeroPro-Extracted.pdf")}
if(action==="resave"){let src=await PDFDocument.load(await fs[0].arrayBuffer());download(new Blob([await src.save({useObjectStreams:true})],{type:"application/pdf"}),"XeroPro-Resaved.pdf")}
if(action==="images"){let out=await PDFDocument.create();for(let f of fs){let bytes=await f.arrayBuffer(),img;if(f.type==="image/png")img=await out.embedPng(bytes);else if(f.type==="image/jpeg")img=await out.embedJpg(bytes);else{let bmp=await createImageBitmap(f),c=document.createElement("canvas");c.width=bmp.width;c.height=bmp.height;c.getContext("2d").drawImage(bmp,0,0);let blob=await new Promise(r=>c.toBlob(r,"image/jpeg",.92));img=await out.embedJpg(await blob.arrayBuffer())}let p=out.addPage([img.width,img.height]);p.drawImage(img,{x:0,y:0,width:img.width,height:img.height})}download(new Blob([await out.save()],{type:"application/pdf"}),"XeroPro-Images.pdf")}
say("Finished. Check your downloads.");notify("Processing finished");
}catch(e){say(e.message);notify(e.message)}}
document.addEventListener("click",e=>{let c=e.target.closest("[data-tool]");if(c)open(c.dataset.tool);let n=e.target.closest("[data-category]");if(n){category=n.dataset.category;document.querySelectorAll(".nav").forEach(x=>x.classList.toggle("active",x===n));current=null;draw()}});
$("#search").addEventListener("input",draw);$("#back").onclick=()=>{current=null;draw()};$("#language").onclick=()=>{language=language==="en"?"hi":"en";$("#language").textContent=language==="en"?"हिन्दी":"English";document.querySelectorAll("[data-en][data-hi]").forEach(x=>x.textContent=x.dataset[language]);draw();if(current)open(current[4])};$("#year").textContent=new Date().getFullYear();draw();
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
})();