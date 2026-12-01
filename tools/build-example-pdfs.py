"""Package the faithfully rendered slide images for optional PDF download."""
from pathlib import Path
from io import BytesIO
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
import json

root=Path(__file__).resolve().parent.parent/'examples'
for slug in ['fashion','boya']:
    folder=root/slug
    pages=json.loads((folder/'pages.json').read_text(encoding='utf-8'))
    def save_pdf(filename, sequence):
        pdf=canvas.Canvas(str(folder/filename))
        pdf.setTitle('Chinese lesson example')
        pdf.setAuthor('Maksim')
        for page in sequence:
            image=Image.open(folder/page['image']).convert('RGB')
            width,height=image.size
            pdf.setPageSize((width*.75,height*.75))
            buffer=BytesIO();image.save(buffer,'JPEG',quality=96)
            pdf.drawImage(ImageReader(BytesIO(buffer.getvalue())),0,0,width=width*.75,height=height*.75)
            pdf.showPage()
        pdf.save()
    save_pdf('lesson.pdf',pages)
    if slug=='fashion':save_pdf('homework.pdf',[pages[-1]])
    image=Image.open(folder/pages[0]['image']).convert('RGB');image.thumbnail((640,400));image.save(folder/'cover.webp','WEBP',quality=88)
print('Slide PDFs and covers prepared.')
