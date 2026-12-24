import {useEffect,useRef} from 'react';
import {themes,type ThemeId} from '../model';
import type {Layout} from '../layout-core.js';
import {PreviewSpecimen} from './Home';
type Props={theme:ThemeId;layout?:Layout;onClose:()=>void;onImport:()=>void;onBlank:()=>void};
export default function TemplateStart({theme,layout,onClose,onImport,onBlank}:Props){
 const ref=useRef<HTMLDialogElement>(null),selected=themes.find(t=>t.id===theme)!;
 useEffect(()=>{const d=ref.current;if(d&&!d.open)d.showModal();return()=>{if(d?.open)d.close()}},[]);
 return <dialog ref={ref} className="template-start-dialog" onCancel={e=>{e.preventDefault();onClose()}} aria-label="Create project with selected template">
 <header><div><h2>{layout?.name||selected.name}</h2><p>{layout?.description||selected.description}</p></div><button className="btn outline" onClick={onClose}>Close</button></header>
 <div className="template-start-body"><div className="template-start-specimen"><PreviewSpecimen theme={theme} layout={layout} prefix="start-template"/></div><div className="template-start-options"><h3>How would you like to begin?</h3><button className="template-start-option" onClick={onImport}><strong>Import a paper</strong><small>Upload a PDF or paste an arXiv or DOI link.</small><span aria-hidden="true">→</span></button><button className="template-start-option" onClick={onBlank}><strong>Create a blank project</strong><small>Build your page with the selected design.</small><span aria-hidden="true">→</span></button></div></div></dialog>
}
