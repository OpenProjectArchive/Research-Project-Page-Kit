import type {Block,Project,ThemeId} from './model';
export type SourcePage={page:number;text:string};
export type Metadata={title:string;authors:string;affiliations:string;abstract:string;venue:string;date:string;doi:string;url:string;source:string};
export type Evidence={id:string;label:string;page:number|null;quote:string;source:string};
export type Draft={project:Project;evidence:Evidence[];warnings:string[]};
export const emptyMeta=():Metadata=>({title:'',authors:'',affiliations:'',abstract:'',venue:'',date:'',doi:'',url:'',source:''});
const clean=(s:string)=>s.replace(/\s+/g,' ').trim();
const HEAD=/^\s*(?:(?:\d+(?:\.\d+)*|[IVX]+)[.)]?\s+)?(abstract|introduction|background|motivation|related work|materials and methods|methods? and materials|methods?|methodology|approach|model architecture|experimental setup|experiments?|evaluation|results?(?: and discussion)?|discussion|limitations?|conclusions?|acknowledg(?:e)?ments?|references|bibliography|appendix)\s*[:.]?\s*$/i;
const INLINE=/^\s*(abstract)\s*[:—–.\-]\s*(.+)$/i;
const category=(h:string)=>/abstract/i.test(h)?'Abstract':/intro|background|motivation/i.test(h)?'Overview':/method|approach|architecture/i.test(h)?'Methodology':/experiment|evaluation/i.test(h)?'Experiments':/result/i.test(h)?'Results':/discussion|limitation|conclusion/i.test(h)?'Discussion':'Skip';
function excerpt(text:string,length:number){const s=clean(text);if(s.length<=length)return s;const stop=Math.max(s.lastIndexOf('. ',length),s.lastIndexOf('? ',length),s.lastIndexOf('! ',length));return s.slice(0,stop>length*.5?stop+1:length).trim()+' …'}
const bib=(v:string)=>v.replace(/[{}\\]/g,'').replace(/\s+/g,' ').trim();
export function identifySource(raw:string):{kind:'arxiv'|'doi';id:string}|null{
 const s=raw.trim(),ar=s.match(/^(?:(?:https?:\/\/(?:www\.)?arxiv\.org\/(?:abs|pdf)\/)|(?:arxiv:\s*))?((?:\d{4}\.\d{4,5}|[a-z-]+(?:\.[a-z]{2})?\/\d{7})(?:v\d+)?)(?:\.pdf)?(?:[?#].*)?$/i);
 if(ar)return {kind:'arxiv',id:ar[1]};const doi=s.match(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)?(10\.\d{4,9}\/\S{1,200})$/i);return doi?{kind:'doi',id:doi[1]}:null
}
export function assembleDraft(meta:Metadata,pages:SourcePage[],theme:ThemeId='symposium'):Draft{
 const blocks:Block[]=[],evidence:Evidence[]=[],warnings:string[]=[];
 const add=(id:string,label:string,text:string,page:number|null,source:string)=>{if(!text.trim())return;blocks.push({id,type:id==='abstract'?'abstract':'text',title:label,text,visible:true});evidence.push({id,label,page,quote:text,source})};
 const sections:{heading:string;page:number;lines:string[]}[]=[];let current:{heading:string;page:number;lines:string[]}|null=null;
 for(const p of pages){for(const line of p.text.split(/\r?\n/)){const m=line.match(HEAD),inline=line.match(INLINE);if(m||inline){current={heading:(m||inline)![1],page:p.page,lines:inline?[inline[2]]:[]};sections.push(current)}else if(current&&line.trim())current.lines.push(line.trim())}}
 const title=clean(meta.title)||pages[0]?.text.split(/\n/).map(clean).find(s=>s.length>=10&&!/arxiv|^\d|^doi/i.test(s))||'Untitled research project';
 const first=pages[0]?.text||'';const abstract=sections.find(x=>category(x.heading)==='Abstract');
 const abstractText=meta.abstract?clean(meta.abstract):abstract?excerpt(abstract.lines.join(' '),2600):'';
 if(meta.abstract)add('abstract','Abstract',abstractText,null,meta.source||'Paper metadata');else if(abstract)add('abstract','Abstract',abstractText,abstract.page,'PDF');
 if(!abstractText)warnings.push('No reliable abstract found; add it during review.');
 if(!meta.title)warnings.push('Title was inferred from page 1; verify it.');
 if(!meta.authors)warnings.push('No reliable author list was available; enter or verify authors.');
 if(first&&!meta.affiliations)warnings.push('Affiliations were not inferred from the PDF.');
 for(const label of ['Overview','Methodology','Experiments','Results','Discussion']){
  const section=sections.find(x=>category(x.heading)===label&&clean(x.lines.join(' ')).length>70);
  if(section)add(label.toLowerCase(),label,excerpt(section.lines.join(' '),label==='Results'?1400:1100),section.page,'PDF')
 }
 if(!pages.length)warnings.push('Metadata-only import. Upload the full paper to extract methods and results.');
 else if(!blocks.some(b=>b.id==='results'))warnings.push('No reliable results section detected; no metrics were fabricated.');
 const captions:Evidence[]=[];
 for(const p of pages)for(const line of p.text.split(/\n/)){if(/^\s*(fig(?:ure)?\.?|table)\s+\d+[a-z]?\s*[.:]/i.test(line)&&line.trim().length>14)captions.push({id:'caption-'+captions.length,label:'Figure / table candidate',quote:clean(line).slice(0,500),page:p.page,source:'PDF'})}
 evidence.push(...captions.slice(0,20));
 const year=(meta.date.match(/\b(?:19|20)\d{2}\b/)||[])[0]||'',authors=clean(meta.authors),venue=clean(meta.venue);
 const citeText=[authors,year?'('+year+').':'',title,venue,meta.doi?'https://doi.org/'+meta.doi:meta.url].filter(Boolean).join(' ');
 const fields=[['title',title],['author',authors],['year',year],['journal',venue],['doi',meta.doi],['url',meta.url]].filter(([,v])=>v);
 blocks.push({id:'citation',type:'citation',title:'Cite this work',text:'@misc{paper'+year+',\n'+fields.map(([k,v])=>'  '+k+' = {'+bib(v)+'}').join(',\n')+'\n}',data:citeText,url:meta.doi?'https://doi.org/'+meta.doi:meta.url,visible:true});
 const links=[meta.url?'Paper|'+meta.url:'',meta.doi?'DOI|https://doi.org/'+meta.doi:'',blocks.some(b=>b.id==='abstract')?'Abstract|#abstract':'','Cite|#citation'].filter(Boolean).join('\n');
 return {project:{title,subtitle:'',authors,affiliations:meta.affiliations,venue:[venue,year].filter(Boolean).join(' · '),links,theme,blocks},evidence,warnings};
}
