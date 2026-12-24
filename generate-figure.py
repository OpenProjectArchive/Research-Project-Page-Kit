from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyArrowPatch
import base64, json
root=Path(__file__).parent
rng=np.random.default_rng(26)
plt.rcParams.update({"font.family":"DejaVu Sans","font.size":10,"text.color":"#263744","axes.labelcolor":"#53636d","axes.edgecolor":"#d0d6d8","xtick.color":"#53636d","ytick.color":"#53636d"})
fig=plt.figure(figsize=(12.6,3.75),dpi=170,facecolor="white")
# Each row describes the same synthetic population, with a masked observation stream.
n,m=36,28
x=np.linspace(-2.5,2.5,m); t=np.linspace(0,5,n)
signal=np.sin(x[None,:]*1.9+t[:,None])*.5+np.cos(x[None,:]*.65-t[:,None]*.8)*.4
a=signal+rng.normal(0,.075,(n,m))
b=np.cos(x[None,:]*.8+t[:,None]*1.8)*.45+signal*.5+rng.normal(0,.08,(n,m))
masked=b.copy(); masked[10:27,8:17]=np.nan
cmap=matplotlib.colormaps['RdBu_r'].copy(); cmap.set_bad('#e9eaeb')
def heat(rect,values,title=None,mask=False):
    ax=fig.add_axes(rect); ax.imshow(values,aspect='auto',cmap=cmap,vmin=-1.05,vmax=1.05,interpolation='nearest')
    ax.set_xticks([]);ax.set_yticks([])
    for s in ax.spines.values(): s.set_visible(False)
    if mask: ax.add_patch(Rectangle((7.5,9.5),9,17,fill=False,ls=(0,(4,3)),lw=1.1,edgecolor='#687984'))
    if title: ax.set_title(title,loc='left',fontsize=10,pad=6)
    return ax
def label(x,n,title):
    fig.text(x,.91,n,weight='bold',fontsize=13,color='#283d49')
    fig.text(x+.028,.91,title,weight='bold',fontsize=11.8,color='#192c38')
label(.034,'a','Partial observations')
label(.377,'b','Shared representation')
label(.725,'c','Feature recovery')
heat([.036,.50,.235,.27],a,'Modality A')
heat([.036,.115,.235,.27],masked,'Modality B (masked)',True)
ax=fig.add_axes([.377,.14,.25,.64])
for i,(cx,cy,col) in enumerate([(-.95,-.42,'#367a95'),(.82,-.32,'#bf7750'),(.02,.86,'#6f8f75')]):
    pts=rng.normal([cx,cy],[.30,.25],size=(39,2))
    ax.scatter(pts[:,0],pts[:,1],s=16,c=col,alpha=.73,edgecolors='none')
    ax.scatter(pts[::5,0]+.09,pts[::5,1]-.08,s=36,facecolors='none',edgecolors=col,lw=.9)
ax.set_xlim(-1.8,1.8);ax.set_ylim(-1.4,1.65);ax.set_xticks([-1,0,1]);ax.set_yticks([-1,0,1]);ax.tick_params(labelsize=8,length=2);ax.set_xlabel('Latent dimension 1',fontsize=9);ax.set_ylabel('Latent dimension 2',fontsize=9)
ax.spines[['top','right']].set_visible(False);ax.axhline(0,c='#edf0f1',lw=.7,zorder=0);ax.axvline(0,c='#edf0f1',lw=.7,zorder=0)
rec=b.copy();rec[10:27,8:17]=(.48*np.cos(x[None,:]*.8+t[:,None]*1.8)+signal*.5)[10:27,8:17]
heat([.728,.50,.235,.27],masked,'Observed input',True);heat([.728,.115,.235,.27],rec,'Recovered features')
for xpos in [.301,.662]:
    fig.add_artist(FancyArrowPatch((xpos,.45),(xpos+.046,.45),transform=fig.transFigure,arrowstyle='-|>',mutation_scale=13,color='#71818b',linewidth=1.25))
fig.text(.153,.035,'Samples x features',ha='center',fontsize=9,color='#5b6d78')
fig.text(.845,.035,'Illustrative reconstruction',ha='center',fontsize=9,color='#5b6d78')
dest=root/'src'/'figure-symposium.png'
fig.savefig(dest,dpi=170,bbox_inches=None,pad_inches=0);plt.close(fig)
data=json.loads((root/'src'/'demo-project.json').read_text(encoding='utf-8'))
# The single example is explicitly fictional, not a user's academic publication.
data.update(title="Learning shared representations from incomplete multimodal observations",subtitle="A controlled study of representation alignment and missing-feature recovery.", venue="Research project template / 2026",authorNote="* Equal contribution. Fictional research example; all figures and scores are synthetic.",links="Overview|#overview\nMethod|#method\nResults|#results\nCite|#citation")
for b in data['blocks']:
    if b['id']=='overview':
        b['title']='Overview'
        b['image']='data:image/png;base64,'+base64.b64encode(dest.read_bytes()).decode()
        b['caption']='Figure 1. An illustration of the study setup: partial paired observations are aligned in a common space, then used to recover missing features. All panels use generated data.'
    elif b['id']=='highlights':
        b['title']='Results at a glance'; b['data']='0.82|Complete observations|Synthetic evaluation score\n0.76|Missing observations|30% of features masked\n0.70|Shifted observations|Synthetic evaluation score'
        b['caption']=''
    elif b['id']=='abstract':
        b['text']='Multimodal learning typically assumes that complementary observations are available at inference time. In many settings, however, measurements are incomplete or corrupted. This illustrative study asks whether a shared latent space can preserve useful structure when part of the input is missing. We combine modality-specific tokenization with a common encoder, paired representation alignment, and masked feature prediction. We illustrate a controlled comparison under complete observations, missing features, and distribution shift. The accompanying synthetic experiment is designed to demonstrate how robustness, component contributions, and failure conditions can be communicated on a research project page. No empirical claim is made; all results are generated for this template.'
    elif b['id']=='motivation': b['title']='Learning under missing observations'
    elif b['id']=='citation':
        b['text']='@misc{example2026shared,\n  title = {Learning shared representations from incomplete multimodal observations},\n  author = {Example Research Group},\n  year = {2026},\n  note = {Fictional example for Research Project Page Studio}\n}'
        b['data']='Example Research Group. (2026). Learning shared representations from incomplete multimodal observations [Fictional template example].'
(root/'src'/'demo-project.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
print(dest.name, dest.stat().st_size, 'bytes')
