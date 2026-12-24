from pathlib import Path
import runpy, re
root=Path(__file__).parent
v=runpy.run_path(str(root/'generate-preview.py'))
style=v['fonts']+"\n"+v['css']+"\nbody{margin:0;background:#fff}html{scroll-behavior:smooth} [hidden]{display:none!important}"
preview=(root/'design-preview.html').read_text(encoding='utf-8')
script=preview.rsplit('<script>',1)[1].split('</script>',1)[0]
start=script.index('function attachTabs')
script=script[start:].replace("document.getElementById('full').onclick=()=>{document.body.classList.toggle('fullpage');document.getElementById('full').textContent=document.body.classList.contains('fullpage')?'Return to studio':'Full page'};","")
script=script.replace("openGallery();","")
html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Symposium | Research Project</title><style>'+style+'</style></head><body>'+v['paper']+'<script>const page=document.getElementById("page");'+script+'</script></body></html>'
(root/'symposium-preview.html').write_text(html,encoding='utf-8')
