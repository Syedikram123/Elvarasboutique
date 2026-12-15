from pathlib import Path
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer

src = Path(r'c:\Users\SYED SAHAB\Documents\Elavara\FORTNIGHTLY_REPORT.md')
out = src.with_suffix('.pdf')
text = src.read_text(encoding='utf-8')

styles = getSampleStyleSheet()
title_style = ParagraphStyle('TitleStyle', parent=styles['Title'], fontName='Helvetica-Bold', fontSize=20, leading=24, spaceAfter=18, alignment=1)
h1_style = ParagraphStyle('H1Style', parent=styles['Heading1'], fontName='Helvetica-Bold', fontSize=16, leading=20, spaceAfter=10, textColor='#111827')
h2_style = ParagraphStyle('H2Style', parent=styles['Heading2'], fontName='Helvetica-Bold', fontSize=12.5, leading=16, spaceAfter=8, textColor='#1f2937')
body_style = ParagraphStyle('BodyStyle', parent=styles['BodyText'], fontName='Helvetica', fontSize=10.5, leading=14, spaceAfter=7, textColor='#1f2937')
bullet_style = ParagraphStyle('BulletStyle', parent=styles['BodyText'], fontName='Helvetica', fontSize=10.5, leading=14, leftIndent=18, spaceAfter=5, textColor='#1f2937')

story = []
for raw_line in text.splitlines():
    line = raw_line.rstrip()
    if not line.strip():
        story.append(Spacer(1, 6))
        continue
    if line.startswith('# '):
        story.append(Paragraph(line[2:].strip(), title_style))
    elif line.startswith('## '):
        story.append(Paragraph(line[3:].strip(), h1_style))
    elif line.startswith('### '):
        story.append(Paragraph(line[4:].strip(), h2_style))
    elif line.startswith('- ') or line.startswith('* '):
        story.append(Paragraph('• ' + line[2:].strip(), bullet_style))
    else:
        story.append(Paragraph(line.strip(), body_style))

doc = SimpleDocTemplate(str(out), pagesize=A4, leftMargin=50, rightMargin=50, topMargin=45, bottomMargin=45)
doc.build(story)
print(f'Created PDF: {out}')
