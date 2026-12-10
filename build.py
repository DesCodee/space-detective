"""Build a portable single HTML with scripts and local evidence embedded."""
from pathlib import Path
import base64, mimetypes, re, shutil
ROOT=Path(__file__).resolve().parent
def build():
    html=(ROOT/'index.html').read_text(encoding='utf-8')
    files=['data.js','kk1.js','kk2.js','kk3.js','kk4.js']
    scripts='\n'.join((ROOT/f).read_text(encoding='utf-8') for f in files)
    tags='\n'.join('<script src="%s"></script>'%f for f in files)
    assert tags in html, 'Script entry points are missing'
    assets={p.relative_to(ROOT).as_posix(): 'data:'+ (mimetypes.guess_type(p.name)[0] or 'application/octet-stream')+';base64,'+base64.b64encode(p.read_bytes()).decode('ascii') for p in (ROOT/'assets/cases').glob('*') if p.is_file()}
    # Replace every image reference, including those held in the data objects.
    for path,uri in assets.items(): scripts=scripts.replace(path,uri)
    page=html.replace(tags,'<script>\n'+scripts+'\n</script>')
    # Card thumbnails use a runtime expression, so supply a tiny lookup for portable builds.
    import json
    lookup='<script>const BUILT_ASSETS='+json.dumps(assets)+';</script>'
    page=page.replace('<script>\n'+scripts,lookup+'\n<script>\n'+scripts,1)
    page=page.replace("url(assets/cases/${String(c.n).padStart(2,'0')}-a.svg)","url(${BUILT_ASSETS['assets/cases/'+String(c.n).padStart(2,'0')+'-a.svg']})")
    for name in ['space-detective.html','it-detective.html']:(ROOT/name).write_text(page,encoding='utf-8')
    for folder in ['site','deploy/railway']:
        out=ROOT/folder;out.mkdir(parents=True,exist_ok=True)
        (out/'index.html').write_text(page,encoding='utf-8')
        shutil.copytree(ROOT/'assets',out/'assets',dirs_exist_ok=True)
    print('Built space-detective.html, it-detective.html, site/index.html, deploy/railway/index.html')
if __name__=='__main__':build()
