import {useEffect,useRef,useState} from 'react';
import {newBlock,type Block} from '../model';

const IMAGE_TYPES=new Set(['image/png','image/jpeg','image/webp','image/gif']);
const MAX_IMAGE_BYTES=2_500_000;
export const MAX_PROJECT_CHARS=3_500_000;
type LocalImage={name:string;url:string;bytes:number};
const fileData=(f:File)=>new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(Error('File could not be read'));reader.readAsDataURL(f)});
type Props={onClose:()=>void;onAdd:(blocks:Block[])=>boolean};
export default function AssetPanel({onClose,onAdd}:Props){
 const [tab,setTab]=useState<'images'|'pdf'>('images'),[images,setImages]=useState<LocalImage[]>([]),[pdf,setPdf]=useState<{name:string;text:string;total:number;read:number}|null>(null),[status,setStatus]=useState(''),[busy,setBusy]=useState(false);
 const input=useRef<HTMLInputElement>(null),pdfInput=useRef<HTMLInputElement>(null),dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const node=dialog.current;if(node&&!node.open)node.showModal();return()=>{if(node?.open)node.close()}},[]);
 async function addImages(files:File[]){
  setBusy(true);setStatus('');const accepted:LocalImage[]=[];const rejected:string[]=[];
  try{for(const f of files.slice(0,20)){
   if(!IMAGE_TYPES.has(f.type)||f.size>MAX_IMAGE_BYTES){rejected.push(f.name);continue}
   try{const url=await fileData(f);const img=new Image();img.src=url;await img.decode();accepted.push({name:f.name,url,bytes:f.size})}catch{rejected.push(f.name)}
  }setImages(old=>[...old,...accepted].slice(0,20));setStatus(rejected.length?'Skipped unsupported, unreadable or oversized files: '+rejected.join(', '):accepted.length+' image(s) selected.')}finally{setBusy(false)}
 }
 async function readPdf(f:File){
   setPdf(null);setStatus('');if(f.type!=='application/pdf'&& !f.name.toLowerCase().endsWith('.pdf')){setStatus('Choose a PDF file.');return}if(f.size>20_000_000){setStatus('Choose a PDF smaller than 20 MB.');return}
   setBusy(true);
   try{
     const [{getDocument,GlobalWorkerOptions},{default:workerUrl}]=await Promise.all([import('pdfjs-dist'),import('pdfjs-dist/build/pdf.worker.min.mjs?url')]);
     GlobalWorkerOptions.workerSrc=workerUrl;
     const task=getDocument({data:new Uint8Array(await f.arrayBuffer()),isEvalSupported:false});
     const doc=await task.promise;
     try{const pages:string[]=[];const limit=Math.min(doc.numPages,60);
       for(let i=1;i<=limit;i++){setStatus('Reading page '+i+' of '+limit);const page=await doc.getPage(i);const content=await page.getTextContent();pages.push(content.items.map(item=>'str' in item?item.str+(item.hasEOL?'\n':' '):'').join('').trim())}
       const full=pages.join('\n\n').trim();const text=full.slice(0,100_000);setPdf({name:f.name,text,total:doc.numPages,read:limit});setStatus(!text?'No selectable text found. Scanned PDFs require OCR.':(doc.numPages>limit?'First '+limit+' pages extracted. ':limit+' pages extracted. ')+(full.length>text.length?'Text limited to 100,000 characters. ':'')+'Review before adding. Text order and math may need correction.')
     }finally{await doc.destroy()}
   }catch{setStatus('Unable to read this PDF. It may be password-protected, corrupt, or unsupported.')}finally{setBusy(false)}
 }
 function addFigures(){const blocks=images.map(i=>({...newBlock('figure'),title:i.name.replace(/\.[^.]+$/,'').replace(/[_-]/g,' '),image:i.url,caption:''}));if(onAdd(blocks)){setImages([]);setStatus('Figures added to the draft.')}else setStatus('The draft is too large for local saving. Remove images or use smaller files.')}
 return <dialog ref={dialog} onCancel={e=>{e.preventDefault();if(!busy)onClose()}} aria-label="Add research files" className="asset-panel">
  <header><div><h2>Add research files</h2><p>Files are processed in your browser, not uploaded to a server.</p></div><button type="button" className="btn outline" onClick={onClose} disabled={busy}>Close</button></header>
  <div className="asset-tabs" role="tablist" aria-label="File type"><button role="tab" aria-selected={tab==='images'} onClick={()=>setTab('images')} disabled={busy}>Images</button><button role="tab" aria-selected={tab==='pdf'} onClick={()=>setTab('pdf')} disabled={busy}>Paper PDF</button></div>
  {tab==='images'?<><div className="asset-drop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(!busy)void addImages(Array.from(e.dataTransfer.files))}}><strong>Drop your research figures here</strong><p>PNG, JPEG, WebP or GIF · up to 2.5 MB each</p><button className="btn primary" onClick={()=>input.current?.click()} disabled={busy}>Choose images</button><input hidden ref={input} type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif" onChange={e=>{void addImages(Array.from(e.target.files||[]));e.target.value=''}}/></div><div className="asset-thumbs">{images.map((img,i)=><div className="asset-thumb" key={i}><img src={img.url} alt={img.name}/><span title={img.name}>{img.name}</span><small>{Math.ceil(img.bytes/1024)} KB</small><button className="btn ghost" onClick={()=>setImages(old=>old.filter((_,j)=>i!==j))}>Remove</button></div>)}</div><div className="asset-actions"><button className="btn primary" disabled={busy||!images.length} onClick={addFigures}>Add {images.length||''} {images.length===1?'figure':'figures'}</button></div></>:<><div className="asset-drop"><strong>Extract text from your manuscript</strong><p>PDF up to 20 MB · up to 60 pages · no external AI service</p><button className="btn primary" disabled={busy} onClick={()=>pdfInput.current?.click()}>Choose PDF</button><input hidden type="file" ref={pdfInput} accept="application/pdf,.pdf" onChange={e=>{const f=e.target.files?.[0];if(f)void readPdf(f);e.target.value=''}}/></div>{pdf&&<><label className="asset-extract"><span>{pdf.name} — {pdf.read} of {pdf.total} pages</span><textarea value={pdf.text} onChange={e=>setPdf({...pdf,text:e.target.value})} rows={10}/></label><div className="asset-actions"><button className="btn primary" disabled={busy||!pdf.text.trim()} onClick={()=>{if(onAdd([{...newBlock('text'),title:'Extracted manuscript text',text:pdf.text,caption:''}])){setStatus('Text added to your draft.');setPdf(null)}else setStatus('Draft is too large to save locally.')}}>Add reviewed text</button></div></>}</>}
  <p role="status" aria-live="polite" className="asset-status">{status}</p>
 </dialog>
}
