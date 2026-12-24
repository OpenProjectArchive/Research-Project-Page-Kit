"""Generate a zero-dependency theme preview using the same paper.css as the React app.
This is a design-only preview, not the React editor runtime.
"""
from pathlib import Path
import math, html, re
root=Path(__file__).parent
esc=html.escape
css=(root/'src/styles/paper.css').read_text(encoding='utf-8-sig')
studio=(root/'src/styles/studio.css').read_text(encoding='utf-8-sig')
fonts=(root/'src/styles/fonts.css').read_text(encoding='utf-8-sig')
model=(root/'src/model.ts').read_text(encoding='utf-8-sig')
themes=re.findall(r"\{id:'([^']+)',name:'([^']+)',description:'([^']+)',tone:'([^']+)'\}",model)
assert len(themes)==12, themes
colors=['#5278a0','#d18a66','#7b9a8b']
def heat(shift=0):
    data=[]
    for i in range(270):
        x,y=i%27,i//27
        v=(math.sin(x*.31+y*.61+shift)+math.cos(y*.58-x*.19)+2)/4
        col=f'rgb({round(35+v*194)} {round(60+v*157)} {round(90+v*139)})'
        data.append(f'<i style="background:{col}"></i>')
    return '<div class="heatmap">'+''.join(data)+'</div>'
def cloud():
    data=[]
    for i in range(132):
        g,n=i%3,i//3;a=n*2.399;r=3+math.sqrt(n)*2.6;cx,cy=[(28,29),(69,32),(45,72)][g]
        data.append(f'<i style="left:{cx+math.cos(a)*r:.3f}%;top:{cy+math.sin(a)*r*.72:.3f}%;background:{colors[g]}"></i>')
    return '<div class="point-cloud">'+''.join(data)+'</div>'
def figpanel(name,sub,body,left,right):return f'<div class="figure-item"><div class="figure-label"><b>{name}</b><span>{sub}</span></div>{body}<div class="figure-axis"><span>{left}</span><span>{right}</span></div></div>'
figure='<div class="research-figure"><div class="figure-title"><span>Example methodology</span><span>Illustrative data</span></div><div class="figure-grid">'+ '<div class="flow-arrow">→</div>'.join([figpanel('Observations','Original feature space',heat(),'Sample','Features'),figpanel('Representation','Learned latent space',cloud(),'Latent dim. 1','Latent dim. 2'),figpanel('Prediction','Reconstructed features',heat(.23),'Sample','Features')])+'</div><div class="figure-legend">'+''.join(f'<span><i style="background:{c}"></i>Group {x}</span>' for c,x in zip(colors,'ABC'))+'</div></div>'
import json, csv
project=json.loads((root/'src/demo-project.json').read_text(encoding='utf-8-sig'))
def E(x): return esc(str(x or ''),quote=True)
def rows(s,sep='|'): return [r.split(sep) for r in s.splitlines() if r.strip()]
def caption(b): return '<p class="figure-caption">'+E(b['caption'])+'</p>' if b.get('caption') else ''
def results(items):
    maximum=max([1]+[abs(float(v)) for _,v in items])
    return '<div class="results-chart"><div class="chart-guide"><span>Synthetic score</span><span>Value</span></div>'+''.join(f'<div class="chart-row"><span>{E(n)}</span><div class="bar-track"><div style="width:{abs(float(v))/maximum*100}%;background:{"var(--accent)" if i==len(items)-1 else "#b2bcc7"}"></div></div><strong>{float(v):.2f}</strong></div>' for i,(n,v) in enumerate(items))+'</div>'
def tabs(items):
    return '<div data-tabset="true"><div class="research-tabs" role="tablist">'+''.join(f'<button role="tab" data-tab-key="{i}" class="{"active" if i==0 else ""}" aria-selected="{"true" if i==0 else "false"}">{E(n)}</button>' for i,(n,_) in enumerate(items))+'</div>'+''.join(f'<div data-tab-panel="{i}" {"hidden" if i else ""}>{v}</div>' for i,(_,v) in enumerate(items))+'</div>'
def citation(b):
    a=[]
    for name,label,val,tag in [('plain','Plain-text citation',b.get('data',''),'p'),('bibtex','BibTeX',b.get('text',''),'pre')]:
        a.append(f'<div class="citation-format"><div class="citation-top"><span>{label}</span><button class="copy-citation" data-copy="{name}">Copy {"citation" if name=="plain" else "BibTeX"}</button></div><{tag} class="citation-value">{E(val)}</{tag}></div>')
    return '<div class="citation-panel">'+''.join(a)+'</div>'
def block(b):
    t=b['type']; data=b.get('data','')
    if t=='figure': body='<img class="paper-image" src="'+E(b['image'])+'" alt="Scientific illustration showing partial observations, shared latent space and feature recovery">' if b.get('image') else figure
    elif t in ('abstract','text'): body=''.join('<p class="prose">'+E(p)+'</p>' for p in b.get('text','').split('\n\n'))
    elif t=='metrics':
        body='<div class="key-metrics">'+''.join(f'<div class="key-metric"><strong>{E(v)}</strong><div><b>{E(n)}</b><span>{E(d)}</span></div></div>' for v,n,d in rows(data))+'</div>'
    elif t in ('highlights','steps'):
        body='<div class="'+('method-steps' if t=='steps' else 'research-highlights')+'">'+''.join('<article class="research-highlight">'+(f'<span class="step-index">{i+1:02}</span>' if t=='steps' else '')+f'<div><h3>{E(n)}</h3><p>{E(d)}</p></div></article>' for i,(n,d) in enumerate(rows(data)))+'</div>'
    elif t=='equation':
        body='<div class="equation"><math display="block"><mrow><mi mathvariant="script">L</mi><mo>=</mo><msub><mi mathvariant="script">L</mi><mtext>pred</mtext></msub><mo>+</mo><msub><mi>&lambda;</mi><mtext>align</mtext></msub><msub><mi mathvariant="script">L</mi><mtext>align</mtext></msub><mo>+</mo><msub><mi>&lambda;</mi><mtext>mask</mtext></msub><msub><mi mathvariant="script">L</mi><mtext>mask</mtext></msub></mrow></math></div>'
    elif t=='table':
        body='<div class="table-scroll"><table><tbody>'+''.join('<tr>'+''.join(f'<{"th" if i==0 else "td"}>{E(c)}</{"th" if i==0 else "td"}>' for c in r)+'</tr>' for i,r in enumerate(csv.reader(data.splitlines())))+'</tbody></table></div>'
    elif t=='benchmark':
        r=rows(data,','); conditions=list(dict.fromkeys(x[1] for x in r)); body=tabs([(c,results([(n,v) for n,k,v in r if k==c])) for c in conditions])
    elif t=='results': body=results(rows(data,','))
    elif t=='tabs':
        body=tabs([(n,f'<figure class="gallery-media"><div class="qualitative-chart"><div class="qualitative-plot">{cloud() if i==1 else heat(.32 if i==2 else 0)}</div><span class="qualitative-note">Synthetic visualization</span></div><figcaption><b>{E(n)}</b><span>{E(d)}</span></figcaption></figure>') for i,(n,u,d) in enumerate(rows(data))])
    elif t=='comparison':
        body=f'<div class="comparison" data-comparison="true"><div class="compare-stage"><div class="compare-layer"><div class="compare-placeholder">{heat()}<span>Example A</span></div></div><div class="compare-layer compare-after" style="clip-path:inset(0 50% 0 0)"><div class="compare-placeholder">{heat(1.2)}<span>Example B</span></div></div><div class="compare-divider" style="left:50%"></div></div><label class="compare-control"><span>Compare images</span><input type="range" aria-label="Comparison position" min="0" max="100" value="50"></label></div>'
    elif t=='resources':
        body='<div class="resource-list">'+''.join(f'<div class="resource-row"><a href="{E(u)}">{E(n)}</a><p>{E(d)}</p></div>' for n,u,d in rows(data))+'</div>'
    elif t=='references':
        body='<ol class="reference-list">'+''.join(f'<li><span>{E(a)}. </span><a href="{E(u)}" target="_blank" rel="noreferrer">{E(n)}</a><span>. {E(v)}.</span></li>' for a,n,v,u in rows(data))+'</ol>'
    elif t=='citation': body=citation(b)
    else: body=''
    return f'<section id="{E(b["id"])}" class="paper-section block-{E(t)}"><h2>{E(b["title"])}</h2>{body}{caption(b)}</section>'
p=project
links=''.join(f'<a href="{E(u)}">{E(n)}</a>' for n,u in rows(p['links']))
nav=''.join(f'<a {"class=nav-cite" if k=="citation" else ""} href="#{k}">{n}</a>' for k,n in [('overview','Overview'),('abstract','Abstract'),('method','Method'),('results','Results'),('references','References'),('citation','Cite')])
visible=[b for b in p['blocks'] if b['visible']]
toc=''.join(f'<a href="#{E(b["id"])}">{E(b["title"])}</a>' for b in visible)
sections=''.join(map(block,visible))
paper=f'''<article class="paper theme-symposium font-theme heading-regular" id="page"><nav class="paper-nav"><span class="paper-nav-label">Project page</span><div>{nav}</div></nav><header class="paper-hero"><div class="paper-venue">{E(p["venue"])}</div><h1>{E(p["title"])}</h1><p class="paper-subtitle">{E(p["subtitle"])}</p><div class="paper-authors">{E(p["authors"])}</div><div class="paper-affiliations">{E(p["affiliations"])}</div><p class="author-note">{E(p["authorNote"])}</p><div class="paper-links">{links}</div></header><div class="paper-content"><aside class="paper-toc"><strong>Contents</strong>{toc}</aside><div class="paper-body">{sections}</div></div><footer class="paper-footer"><span>Built with Research Project Page Studio</span><a href="#citation">Cite this work</a></footer></article>'''

options=''.join(f'<option value="{id}">{name}</option>' for id,name,_,_ in themes)
import json
theme_data=json.dumps([dict(id=id,name=name,description=description,tone=tone) for id,name,description,tone in themes])
extra_css=""".fullpage .studio-header,.fullpage .canvas-toolbar .design-selector,.fullpage .device-toggle{display:none}.fullpage .workbench{height:100vh}.fullpage .canvas-toolbar{justify-content:flex-end;height:40px}.fullpage .canvas-scroll{padding:0;background:var(--page,#fff)}.fullpage .paper-frame{max-width:none;width:100%;box-shadow:none;border:0}.fullpage .paper{min-height:100vh}.canvas-toolbar .cite-shortcut{font-size:12px;text-decoration:none;color:#34455a;border:1px solid #dbe1e8;padding:5px 8px;border-radius:4px}.fullpage .cite-shortcut{display:none} .studio-header{justify-content:space-between}.preview-status{font-size:12px;color:#737f8d}.preview-controls{display:flex;gap:10px;align-items:center}.preview-controls select{border:1px solid #dbe1e8;background:white;border-radius:4px;padding:7px 8px;color:#34455a;font-size:12px}.preview-controls label{font-size:11px;color:#657382;display:flex;align-items:center;gap:6px}.gallery-dialog{max-width:min(1500px,96vw);width:100%;padding:0;border:1px solid #d7dfe6;border-radius:6px;max-height:94vh;overflow:auto;background:#f6f7f8}.gallery-dialog::backdrop{background:#1c2c3c91}.gallery-header{display:flex;align-items:center;justify-content:space-between;padding:24px 28px;border-bottom:1px solid #dfe3e8;gap:15px}.gallery-header h1{font-size:24px;letter-spacing:-.6px;font-weight:650;margin:0}.gallery-dialog .templates-grid{padding:24px 28px}.gallery-dialog .template-mini{transform-origin:0 0;transform:scale(.34)}.gallery-dialog .template-card{cursor:default;box-shadow:none;border-radius:4px}.gallery-dialog .template-visual{aspect-ratio:1.2}.gallery-dialog .template-info{padding:12px 14px;gap:9px}.gallery-dialog .template-info strong{font-size:14px;letter-spacing:0}.gallery-dialog .template-info span{font-size:11px}.gallery-dialog .template-action{font-size:11px;white-space:nowrap}.gallery-dialog .templates-grid{gap:17px}.gallery-dialog .gallery-header{position:sticky;top:0;background:#f6f7f8;z-index:2}.gallery-dialog .template-card:hover{border-color:#8ca2be}.gallery-dialog .template-visual{pointer-events:none}.preview-label{color:#6b7987;font-size:11px}.paper-frame{border-radius:0}.paper .paper-nav{font-size:12px}@media(max-width:900px){.studio-header{flex-wrap:wrap;height:auto;padding:10px 13px}.preview-controls{order:3;width:100%;overflow:auto}.preview-control-label{display:none}.preview-status{display:none}.workbench{height:calc(100vh - 105px)}}@media(max-width:600px){.gallery-dialog .templates-grid{padding:14px}.gallery-header{padding:16px}.gallery-header h1{font-size:19px}.preview-controls select{font-size:10px}.preview-controls label{font-size:10px}.preview-controls{gap:5px}}"""
preview=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Research Project Page Studio — Template collection</title><style>{fonts}
{studio}
{css}
{extra_css}</style></head><body><header class="studio-header"><div class="studio-brand"><div class="brand-symbol"><i></i><i></i><i></i></div>Research Project Page Studio</div><div class="preview-controls"><label>Template <select id="theme">{options}</select></label><label>Font <select id="font"><option value="theme">Theme default</option><option value="google">Google Sans Flex</option><option value="sans">Studio Sans</option><option value="serif">Studio Serif</option><option value="system">System sans-serif</option></select></label><label>Title <select id="scale"><option value="regular">Regular</option><option value="compact">Compact</option><option value="large">Large</option></select></label></div><button class="btn outline" id="gallery">12 templates</button></header><main class="workbench"><section class="canvas-panel"><div class="canvas-toolbar"><div class="design-selector"><span class="theme-dot" id="dot" style="background:#334d83"></span><span id="themeName">Symposium</span></div><div class="device-toggle">{''.join(f'<button data-device="{d}" class="{"on" if d=="desktop" else ""}">{d.title()}</button>' for d in ['desktop','tablet','mobile'])}</div><a class="cite-shortcut" href="#citation">Cite</a><button class="btn ghost" id="full">Full page</button></div><div class="canvas-scroll"><div class="paper-frame device-desktop" id="frame">{paper}</div></div></section></main><dialog class="gallery-dialog" id="galleryDialog"><div class="gallery-header"><h1>Project page templates</h1><button class="btn outline" id="closeGallery">Close</button></div><div id="galleryGrid" class="templates-grid"></div></dialog><script>
const THEMES={theme_data};const page=document.getElementById('page'),frame=document.getElementById('frame'),theme=document.getElementById('theme'),font=document.getElementById('font'),scale=document.getElementById('scale');function apply(){{const t=THEMES.find(t=>t.id===theme.value);page.className='paper theme-'+t.id+' font-'+font.value+' heading-'+scale.value;document.getElementById('themeName').textContent=t.name;document.getElementById('dot').style.background=t.tone}};theme.onchange=font.onchange=scale.onchange=apply;document.querySelectorAll('[data-device]').forEach(b=>b.onclick=()=>{{frame.className='paper-frame device-'+b.dataset.device;document.querySelectorAll('[data-device]').forEach(x=>x.classList.toggle('on',x===b))}});
const modal=document.getElementById('galleryDialog'),grid=document.getElementById('galleryGrid');let observers=[];function openGallery(){{grid.innerHTML='';for(const t of THEMES){{const card=document.createElement('article');card.className='template-card'+(t.id===theme.value?' active':'');const visual=document.createElement('div');visual.className='template-visual';visual.inert=true;const mini=document.createElement('div');mini.className='template-mini';const clone=page.cloneNode(true);clone.querySelectorAll(".paper-section:not(.block-figure):not(.block-metrics)").forEach(n=>n.remove());clone.querySelector(".paper-footer")?.remove();clone.removeAttribute('id');clone.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));clone.className='paper theme-'+t.id+' font-theme heading-regular';clone.setAttribute('aria-hidden','true');mini.append(clone);visual.append(mini);card.append(visual);const info=document.createElement('div');info.className='template-info';const left=document.createElement('div'),strong=document.createElement('strong'),desc=document.createElement('span');strong.textContent=t.name;desc.textContent=t.description;left.append(strong,desc);const action=document.createElement('button');action.className='btn outline template-action';action.textContent=t.id===theme.value?'View selected':'Preview';info.append(left,action);card.append(info);action.onclick=()=>{{theme.value=t.id;font.value='theme';scale.value='regular';apply();document.querySelector(".canvas-scroll").scrollTop=0;modal.close()}};grid.append(card);const fit=()=>mini.style.transform='scale('+visual.clientWidth/1020+')';const ro=new ResizeObserver(fit);ro.observe(visual);observers.push(ro)}}modal.showModal()}}document.getElementById('gallery').onclick=openGallery;document.getElementById('closeGallery').onclick=()=>modal.close();modal.onclose=()=>{{observers.forEach(x=>x.disconnect());observers=[]}};
function attachTabs(root){{root.querySelectorAll('[data-tabset]').forEach(set=>set.querySelectorAll('[data-tab-key]').forEach(b=>b.addEventListener('click',()=>{{set.querySelectorAll('[data-tab-key]').forEach(x=>{{x.classList.toggle('active',x===b);x.setAttribute('aria-selected',String(x===b))}});set.querySelectorAll('[data-tab-panel]').forEach(p=>p.hidden=p.dataset.tabPanel!==b.dataset.tabKey)}})))}}attachTabs(page);document.getElementById('full').onclick=()=>{{document.body.classList.toggle('fullpage');document.getElementById('full').textContent=document.body.classList.contains('fullpage')?'Return to studio':'Full page'}};page.querySelectorAll('[data-comparison]').forEach(c=>c.querySelector('input').oninput=e=>{{const v=Number(e.target.value);c.querySelector('.compare-after').style.clipPath='inset(0 '+(100-v)+'% 0 0)';c.querySelector('.compare-divider').style.left=v+'%'}});page.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{{const value=b.closest('.citation-format').querySelector('.citation-value').textContent;const label=b.textContent;let ok=false;try{{await navigator.clipboard.writeText(value);ok=true}}catch{{const t=document.createElement('textarea');t.value=value;document.body.append(t);t.select();try{{ok=document.execCommand('copy')}}catch{{}}t.remove()}}b.textContent=ok?'Copied':'Select and copy';setTimeout(()=>b.textContent=label,2000)}});openGallery();
</script></body></html>'''
(root/'design-preview.html').write_text(preview,encoding='utf-8')
print('Design preview generated:', (root/'design-preview.html').stat().st_size, 'bytes,',len(themes),'themes')
