from PIL import Image
from zipfile import ZipFile,ZIP_DEFLATED
import json,io,datetime
file='航海技术专业群-V4.fig'
with ZipFile(file) as z: files={k:z.read(k) for k in z.namelist()}
im=Image.open('../preview/full1920.png').crop((0,0,1920,1080))
im.thumbnail((960,600))
buf=io.BytesIO()
im.save(buf,'PNG')
files['thumbnail.png']=buf.getvalue()
meta=json.loads(files['meta.json'])
meta['file_name']=file[:-4]
meta['exported_at']=datetime.datetime.now(datetime.timezone.utc).isoformat()
meta['client_meta']['thumbnail_size']=dict(width=im.width,height=im.height)
meta['client_meta']['render_coordinates']=dict(x=0,y=0,width=1920,height=1080)
files['meta.json']=json.dumps(meta,ensure_ascii=False).encode()
with ZipFile(file,'w',ZIP_DEFLATED) as z:
 for k,v in files.items():z.writestr(k,v)
