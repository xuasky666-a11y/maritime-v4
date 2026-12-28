from PIL import Image
import json,os
os.makedirs('assets',exist_ok=True)
for w in ['1920','390']:
 shots={k:Image.open(w+'-'+k+'.png') for k in ('clean','card','bg')}
 for i,p in enumerate(json.load(open(w+'.json'))['parts']):
  for j,n in enumerate(p['nodes']):
   if n['kind']!='image' or n.get('src'):continue
   x,y=n['x'],n['y']
   im=shots[n['layer']].crop((round(x),round(y),round(x+n['width']),round(y+n['height'])))
   im.save('assets/%s-%s-%s.png'%(w,i,j))
