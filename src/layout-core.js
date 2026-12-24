export const bases = ['symposium','journal','atlas','monograph','nocturne','classic','minimal','showcase','benchmark','notebook','feature','workshop'];
export const palettes = ['original','slate','ocean','plum','forest','clay'];
export const widths = ['reading','standard','wide'];
export const densities = ['balanced','compact','airy'];
export const fonts = ['theme','sans','serif','google','system'];
export const licenses = ['CC-BY-4.0','CC0-1.0','MIT'];
export function validLayout(x) {
 if (!x || typeof x !== 'object') return false;
 const str=(v,min,max)=>typeof v==='string'&&v.trim().length>=min&&v.length<=max;
 return x.schema===1 && str(x.id,1,80) && /^[a-z0-9-]+$/.test(x.id) && str(x.name,2,70) && str(x.author,2,70) && str(x.description,0,220) &&
 (x.profile==='' || (str(x.profile,1,300) && /^https:\/\/[^\s]+$/i.test(x.profile))) &&
 bases.includes(x.base) && palettes.includes(x.palette) && widths.includes(x.width) && densities.includes(x.density) && fonts.includes(x.font) && licenses.includes(x.license);
}
export function newLayout() { return {schema:1,id:'layout-'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)),name:'',author:'',profile:'',description:'',base:'symposium',palette:'original',width:'standard',density:'balanced',font:'theme',license:'CC-BY-4.0'}; }
export function layoutClasses(x) { return x ? ' contributed-layout palette-'+x.palette+' width-'+x.width+' density-'+x.density : ''; }
export function readLayouts() { try {const x=JSON.parse(localStorage.getItem('rpps-layouts-v1')||'[]');return Array.isArray(x)?x.filter(validLayout).slice(0,100):[]} catch{return []} }
export function saveLayouts(x) { try {localStorage.setItem('rpps-layouts-v1',JSON.stringify(x));return true}catch{return false} }
export function mergeLayout(list,x) {return [...list.filter(y=>y.id!==x.id),x].slice(-100)}
export function downloadLayout(x) {const url=URL.createObjectURL(new Blob([JSON.stringify(x,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=x.id+'.layout.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
