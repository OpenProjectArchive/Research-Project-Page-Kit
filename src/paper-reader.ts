import {emptyMeta,identifySource,type Metadata,type SourcePage} from './paper-pipeline';
export type FigureCandidate={id:string;page:number;caption:string;image:string};
export type ReadResult={meta:Metadata;pages:SourcePage[];figures:FigureCandidate[];warnings:string[]};
const text=(s:string)=>s.replace(/\s+/g,' ').trim();
async function api(path:string){const r=await fetch(path,{signal:AbortSignal.timeout(35000)});if(!r.ok){let message='Request failed ('+r.status+')';try{message=(await r.json()).error||message}catch{}throw Error(message)}return r}
export async function readPdf(data:ArrayBuffer,meta:Metadata,progress:(s:string)=>void):Promise<ReadResult>{
 if(data.byteLength>20_000_000)throw Error('PDF must be below 20 MB');
 const [{getDocument,GlobalWorkerOptions},{default:workerUrl}]=await Promise.all([import('pdfjs-dist'),import('pdfjs-dist/build/pdf.worker.min.mjs?url')]);
 GlobalWorkerOptions.workerSrc=workerUrl;
 const doc=await getDocument({data:new Uint8Array(data),isEvalSupported:false}).promise;
 const pages:SourcePage[]=[],figures:FigureCandidate[]=[],warnings:string[]=[];
 try{
  const props=await doc.getMetadata().catch(()=>null),info=props?.info as Record<string,unknown>|undefined;
  const title=typeof info?.Title==='string'?text(info.Title):'',author=typeof info?.Author==='string'?text(info.Author):'';
  meta={...meta,title:meta.title||title,authors:meta.authors||author};
  const limit=Math.min(60,doc.numPages);
  if(limit<doc.numPages)warnings.push('Read the first 60 pages only.');
  for(let i=1;i<=limit;i++){
   progress('Reading page '+i+' / '+limit);
   const page=await doc.getPage(i),tc=await page.getTextContent();
   const lines:{value:string;x:number;y:number}[]=[];let line='',x=0,y=0;
   for(const item of tc.items){if(!('str' in item))continue;const tx=item.transform;if(!line){x=tx[4];y=tx[5]}else if(Math.abs(y-tx[5])>3){lines.push({value:line.trim(),x,y});line='';x=tx[4];y=tx[5]}line+=item.str+' ';if(item.hasEOL){lines.push({value:line.trim(),x,y});line=''}}
   if(line.trim())lines.push({value:line.trim(),x,y});
   pages.push({page:i,text:lines.map(l=>l.value).join('\n')});
   const caps=lines.filter(l=>/^\s*(?:figure|fig\.)\s*\d+[a-z]?\s*[.:]/i.test(l.value));
   if(caps.length&&figures.length<6){
    const vp=page.getViewport({scale:1.6}),canvas=document.createElement('canvas');canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);
    const ctx=canvas.getContext('2d');if(ctx){await page.render({canvas,canvasContext:ctx,viewport:vp}).promise;
     for(const cap of caps.slice(0,6-figures.length)){const [cx,cy]=vp.convertToViewportPoint(cap.x,cap.y),w=canvas.width,h=canvas.height;const bottom=Math.max(0,Math.min(h,Math.round(cy-7)));const top=Math.max(Math.round(h*.03),bottom-Math.round(h*.37));if(bottom-top<70)continue;
      const crop=document.createElement('canvas');const left=Math.max(0,Math.round(w*.04)),right=Math.round(w*.96);crop.width=right-left;crop.height=bottom-top;crop.getContext('2d')?.drawImage(canvas,left,top,crop.width,crop.height,0,0,crop.width,crop.height);
      figures.push({id:'figure-candidate-'+figures.length,page:i,caption:cap.value,image:crop.toDataURL('image/jpeg',.78)})
     }
    }
   }
  }
  if(!pages.some(p=>p.text.trim()))throw Error('No selectable text was detected. Scanned papers require OCR.');
  warnings.push('PDF reading order can differ from the visual document, especially for two-column papers.');
  if(figures.length)warnings.push('Figure crops are approximate regions above detected captions. Include only crops you verify.');
  return {meta,pages,figures,warnings};
 }finally{await doc.destroy()}
}
export async function readLink(input:string,progress:(s:string)=>void):Promise<ReadResult>{
 const src=identifySource(input);if(!src)throw Error('Use an arXiv abstract/PDF link, an arXiv identifier, or a DOI. Other sources can be imported as PDF.');
 let meta=emptyMeta();
 if(src.kind==='arxiv'){
  progress('Loading arXiv metadata');
  const r=await api('/api/arxiv?id='+encodeURIComponent(src.id)),xml=new DOMParser().parseFromString(await r.text(),'application/xml');
  const entry=xml.getElementsByTagName('entry')[0];if(!entry)throw Error('arXiv paper not found');
  const value=(name:string)=>text(entry.getElementsByTagName(name)[0]?.textContent||'');
  const title=value('title');if(!title||/error/i.test(title)&&!value('summary'))throw Error('arXiv paper not found');
  meta={...meta,title,abstract:value('summary'),authors:Array.from(entry.getElementsByTagName('author')).map(a=>text(a.getElementsByTagName('name')[0]?.textContent||'')).filter(Boolean).join(', '),date:value('published'),venue:'arXiv',url:'https://arxiv.org/abs/'+src.id,source:'arXiv metadata',doi:value('arxiv:doi')};
  try{progress('Downloading the arXiv PDF');return await readPdf(await (await api('/api/arxiv-pdf?id='+encodeURIComponent(src.id))).arrayBuffer(),meta,progress)}catch(e){return {meta,pages:[],figures:[],warnings:['Full-text import failed: '+(e instanceof Error?e.message:'unknown error')+'. Upload the PDF to complete the page.']}}
 }
 progress('Loading DOI metadata');
 const d=await (await api('/api/doi?id='+encodeURIComponent(src.id))).json();
 const strip=(s:string)=>text(new DOMParser().parseFromString(s,'text/html').body.textContent||'');
 const year=d.published?.['date-parts']?.[0]?.[0];
 meta={...meta,title:text(d.title?.[0]||''),authors:(d.author||[]).map((a:{given?:string;family?:string;name?:string})=>a.name||[a.given,a.family].filter(Boolean).join(' ')).join(', '),abstract:strip(d.abstract||''),venue:text(d['container-title']?.[0]||''),date:String(year||''),doi:src.id,url:'https://doi.org/'+src.id,source:'Crossref metadata'};
 return {meta,pages:[],figures:[],warnings:['DOI metadata may not contain the abstract or full text. Upload the paper PDF for methods, results and figure candidates.']}
}
