"""Fit the supplied HSK writing field around live text without redrawing a form."""
from pathlib import Path
from PIL import Image,ImageChops
import json

root=Path(__file__).resolve().parent.parent
page=Image.open(root/'.build/hsk/blank-page-2.png').convert('RGB')
frame=page.crop((60,176,1025,493))
blank=page.crop((230,194,930,234)).resize((907,291),Image.Resampling.LANCZOS)
frame.paste(blank,(48,8))
frame=ImageChops.multiply(frame,Image.new('RGB',frame.size,(243,231,203)))
frame.save(root/'assets/hsk/hsk-text-frame.webp','WEBP',quality=95)
source=json.loads((root/'assets/hsk/source.json').read_text(encoding='utf-8'))
source['textFrame']={'crop':[60,176,1025,493],'blankCentreCrop':[230,194,930,234],'blankCentrePlacement':[48,8,955,299],'tint':[243,231,203],'borderSlices':[22,10,18,48],'purpose':'Nine-slice background fitted around live text and lesson files'}
(root/'assets/hsk/source.json').write_text(json.dumps(source,ensure_ascii=False,indent=2),encoding='utf-8')
print('HSK text background prepared from original scan.')
