import urllib.request,json,re
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
rows=[
('e-dump','1669348849154-25e23e2ccf05','3K6Qcxm6Jig','Andy Wang','Library and shared study materials'),
('fast-lahore-3d-game','1771322159307-f4ecd79d8263','tYWDC6qZaNw','Jiawei Gao','Campus architecture and exploration'),
('pocket-campus','1733727584002-e64f62fc1095','DQmsz4OZXqg','Jakub Zerdzicki','Student budgets and personal finance'),
('unilens','1741528804373-2bedeb308ce1','s2GGXQ4oF8Y','Zoshua Colah','University discovery'),
('barq-ai-assistant','1652127691413-6cb8c0304aba','UrW0_hewv_Q','Andrea De Santis','Robotics and AI assistance'),
('ai-clipping-tool-fast-whisper','1778052404716-b39eef1f17c6','MEPpAPCXUL8','Rohit Kumar','Video editing timeline'),
('sleek-solar-bot','1711214622639-42bb82a167e8','U0ys6tX7UMU','Michael Roberts','Solar power monitoring'),
('rag-document','1583521214690-73421a1829a9','snNHKZ-mGfE','Wesley Tingey','Document retrieval and organisation'),
('automated-transit-route-monitoring','1507578125715-2c3ab41491a1','M5iGCNl92gM','Ivy Barn','Metro transit and routes'),
('gmail-auto-categorizer','1762427354358-b3e63aa7b308','7Z4_ITHEUic','Cht Gsml','Mail sorting and communication'),
('ai-notes-summarizer','1772340163724-86568d76e296','BojZnvNHZmg','Osmany M Leyva Aldana','Written notes and summarisation'),
('oop-project-rpg-game','1659700785595-cf5907e6146f','5N4OLt99xcQ','Onur Binay','Interactive gaming'),
('ai-background-remover','1662556224725-48a9d346ffca','KgeHN4nP1n4','Hans','Photography and image tools')]
manifest=[]
def fetch(row):
 slug,photo,ident,author,subject=row
 url=f'https://images.unsplash.com/photo-{photo}?auto=format&fit=crop&w=1600&q=85&fm=jpg'
 data=urllib.request.urlopen(url,timeout=45).read()
 assert data[:2]==b'\xff\xd8',(slug,data[:50])
 target=Path('public/projects')/(slug+'-cover.jpg');target.write_bytes(data)
 return dict(slug=slug,asset='/projects/'+target.name,source='https://unsplash.com/photos/'+ident,photographer=author,subject=subject,license='Unsplash License',licenseUrl='https://unsplash.com/license',imageUrl=url,usage='Thematic editorial cover, not a project screenshot')
with ThreadPoolExecutor(max_workers=5) as pool:
 for record in pool.map(fetch,rows):
  manifest.append(record);print('Saved',record['slug'],flush=True)
Path('public/projects/image-credits.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf-8')
p=Path('src/lib/projects.ts');s=p.read_text(encoding='utf-8')
for record in manifest:
 pattern=r'(slug: "'+re.escape(record['slug'])+r'",)([\s\S]*?)(?=\n  \},)'
 m=re.search(pattern,s);assert m,record['slug']
 block=m.group(0)
 if re.search(r'    image: "[^"]+",',block): block=re.sub(r'    image: "[^"]+",','    image: "'+record['asset']+'",',block)
 else:block=block.replace('    accent:', '    image: "'+record['asset']+'",\n    accent:')
 s=s[:m.start()]+block+s[m.end():]
p.write_text(s,encoding='utf-8')
