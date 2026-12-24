import {validDesign,type Design} from './design-core.js';
import {validLayout,type Layout} from './layout-core.js';
import exampleProject from './demo-project.json' with { type: 'json' };
export type ThemeId = 'symposium' | 'journal' | 'atlas' | 'monograph' | 'nocturne' | 'classic' | 'minimal' | 'showcase' | 'benchmark' | 'notebook' | 'feature' | 'workshop';
export type BlockType = 'abstract' | 'figure' | 'text' | 'results' | 'table' | 'equation' | 'video' | 'citation' | 'callout' | 'comparison' | 'gallery' | 'tabs' | 'benchmark' | 'metrics' | 'highlights' | 'steps' | 'resources' | 'references';
export type Block = { id:string; type:BlockType; title:string; text?:string; image?:string; data?:string; caption?:string; url?:string; visible:boolean };
export type Project = { title:string; subtitle:string; authors:string; affiliations:string; authorNote?:string; venue:string; links:string; theme:ThemeId; design?:Design; layout?:Layout; typeface?:'theme'|'google'|'sans'|'serif'|'system'; headingScale?:'compact'|'regular'|'large'; blocks:Block[] };
export const themes: {id:ThemeId; name:string; description:string; tone:string}[] = [
  {id:'symposium',name:'Symposium',description:'Paper-first academic layout',tone:'#253b70'},
  {id:'journal',name:'Journal',description:'Editorial serif article',tone:'#304a40'},
  {id:'atlas',name:'Atlas',description:'Side-heading evidence layout',tone:'#176d78'},
  {id:'monograph',name:'Monograph',description:'Long-form chapters, right contents rail',tone:'#8b4838'},
  {id:'nocturne',name:'Nocturne',description:'High-contrast dark reading',tone:'#e3b684'},
  {id:'classic',name:'Classic',description:'Centered traditional paper',tone:'#26364d'},
  {id:'minimal',name:'Minimal',description:'Quiet narrow reading column',tone:'#292929'},
  {id:'showcase',name:'Showcase',description:'Wide visual research feature',tone:'#30575d'},
  {id:'benchmark',name:'Benchmark',description:'Evidence and benchmark report',tone:'#285478'},
  {id:'notebook',name:'Notebook',description:'Left contents and aligned article',tone:'#405f70'},
  {id:'feature',name:'Feature',description:'Asymmetric publication spread',tone:'#745b9a'},
  {id:'workshop',name:'Workshop',description:'Compact proceedings layout',tone:'#a34b3e'},
];
export const blockNames: Record<BlockType,string> = {abstract:'Abstract',figure:'Figure',text:'Text section',results:'Results chart',table:'Results table',equation:'Equation',video:'Video',citation:'Citation',callout:'Key contribution',comparison:'Image comparison',gallery:'Image gallery',tabs:'Media tabs',benchmark:'Benchmark explorer',metrics:'Key metrics',highlights:'Research highlights',steps:'Method steps',resources:'Resource links',references:'References'};
export const blockTypes = Object.keys(blockNames) as BlockType[];
export const newBlock = (type:BlockType):Block => ({id:crypto.randomUUID(),type,title:blockNames[type],visible:true,text:'',data:'',caption:'',image:'',url:''});
export const demo:Project = exampleProject as Project;
export function parseValues(data='') {return data.split('\n').map(l=>{const i=l.lastIndexOf(',');return {label:l.slice(0,i),value:Number(l.slice(i+1))}}).filter(x=>x.label&&Number.isFinite(x.value));}
export function safeUrl(url=''){return /^(https?:\/\/|#[\w-]+$)/i.test(url)||/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(url)?url:undefined;}
export function isProject(p:unknown):p is Project { if(!p||typeof p!=='object')return false;const q=p as Project;return ['title','subtitle','authors','affiliations','venue','links'].every(k=>typeof q[k as keyof Project]==='string')&&(q.authorNote===undefined||typeof q.authorNote==='string')&&(!q.typeface||['theme','google','sans','serif','system'].includes(q.typeface))&&(!q.headingScale||['compact','regular','large'].includes(q.headingScale))&&(!q.design||validDesign(q.design))&&(!q.layout||(validLayout(q.layout)&&q.layout.base===q.theme))&&themes.some(t=>t.id===q.theme)&&Array.isArray(q.blocks)&&q.blocks.length<=100&&q.blocks.every(b=>b&&typeof b.id==='string'&&typeof b.title==='string'&&blockTypes.includes(b.type)&&typeof b.visible==='boolean'&&['text','data','caption','url','image'].every(k=>b[k as keyof Block]===undefined||typeof b[k as keyof Block]==='string')); }
