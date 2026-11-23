"""Interview Hub: nomzod ma'lumotlaridan AQSh uslubidagi inglizcha CV (PDF) yaratadi.

Ma'lumot tuzilmasi (dict):
  name, title, phone, email, city, linkedin, summary,
  exp:  [{role, company, place, start, end, bullets: [str]}]
  edu:  [{school, degree, start, end}]
  skills: [str], langs: [{name, level}], certs: [str]
"""
from fpdf import FPDF

RED = (194, 53, 54)
INK = (25, 25, 30)
MUTED = (95, 95, 105)
LINE = (215, 215, 220)

# Standart PDF shriftlari faqat Latin-1 ni qo'llaydi: tez-tez uchraydigan belgilarni almashtiramiz.
_MAP = {
    "‘": "'", "’": "'", "ʻ": "'", "ʼ": "'", "`": "'", "“": '"', "”": '"',
    "–": "-", "—": "-", "•": "-", "…": "...", " ": " ", "→": "->",
    "ı": "i", "ğ": "g", "ş": "s", "İ": "I", "Ğ": "G", "Ş": "S",
}


def clean(text):
    s = "".join(_MAP.get(ch, ch) for ch in str(text or "").strip())
    return s.encode("latin-1", "replace").decode("latin-1")


class CV(FPDF):
    def header(self):
        pass

    def footer(self):
        pass


def _section(pdf, title):
    pdf.ln(3)
    pdf.set_font("Helvetica", "B", 10.5)
    pdf.set_text_color(*RED)
    pdf.cell(0, 6, clean(title).upper(), new_x="LMARGIN", new_y="NEXT")
    y = pdf.get_y()
    pdf.set_draw_color(*LINE)
    pdf.set_line_width(0.3)
    pdf.line(pdf.l_margin, y, pdf.w - pdf.r_margin, y)
    pdf.ln(2.2)
    pdf.set_text_color(*INK)


def _bullet(pdf, text):
    pdf.set_font("Helvetica", "", 10)
    x = pdf.l_margin
    pdf.set_x(x + 3)
    pdf.cell(4, 5.2, "-")
    pdf.multi_cell(pdf.w - pdf.r_margin - (x + 7), 5.2, clean(text), new_x="LMARGIN", new_y="NEXT")


def _dates(a, b):
    a, b = clean(a), clean(b)
    if a and b:
        return f"{a} - {b}"
    return a or b


def build_cv(d):
    """CV PDF baytlarini qaytaradi."""
    pdf = CV(format="A4")
    pdf.set_margins(18, 16, 18)
    pdf.set_auto_page_break(True, margin=16)
    pdf.add_page()
    w = pdf.w - pdf.l_margin - pdf.r_margin

    # Ism va lavozim
    pdf.set_font("Helvetica", "B", 22)
    pdf.set_text_color(*INK)
    pdf.cell(0, 10, clean(d.get("name")) or "Your Name", new_x="LMARGIN", new_y="NEXT")
    if d.get("title"):
        pdf.set_font("Helvetica", "", 12)
        pdf.set_text_color(*RED)
        pdf.cell(0, 6.5, clean(d["title"]), new_x="LMARGIN", new_y="NEXT")
    contact = "   |   ".join(clean(x) for x in (d.get("phone"), d.get("email"), d.get("city"), d.get("linkedin")) if x)
    if contact:
        pdf.set_font("Helvetica", "", 9.5)
        pdf.set_text_color(*MUTED)
        pdf.multi_cell(w, 5, contact, new_x="LMARGIN", new_y="NEXT")
    pdf.ln(1)
    pdf.set_draw_color(*RED)
    pdf.set_line_width(0.8)
    pdf.line(pdf.l_margin, pdf.get_y() + 1, pdf.l_margin + 28, pdf.get_y() + 1)
    pdf.ln(3)

    if d.get("summary"):
        _section(pdf, "Professional Summary")
        pdf.set_font("Helvetica", "", 10)
        pdf.multi_cell(w, 5.3, clean(d["summary"]), align="L", new_x="LMARGIN", new_y="NEXT")

    skills = [clean(s) for s in d.get("skills") or [] if clean(s)]
    if skills:
        _section(pdf, "Skills")
        pdf.set_font("Helvetica", "", 10)
        pdf.multi_cell(w, 5.3, "  -  ".join(skills), align="L", new_x="LMARGIN", new_y="NEXT")

    exps = [e for e in d.get("exp") or [] if (e.get("role") or e.get("company"))]
    if exps:
        _section(pdf, "Experience")
        for e in exps:
            pdf.set_font("Helvetica", "B", 10.5)
            role = clean(e.get("role"))
            dates = _dates(e.get("start"), e.get("end"))
            pdf.cell(w - 45, 5.6, role)
            pdf.set_font("Helvetica", "", 9.5)
            pdf.set_text_color(*MUTED)
            pdf.cell(45, 5.6, dates, align="R", new_x="LMARGIN", new_y="NEXT")
            sub = ", ".join(x for x in (clean(e.get("company")), clean(e.get("place"))) if x)
            if sub:
                pdf.set_font("Helvetica", "I", 10)
                pdf.cell(0, 5.2, sub, new_x="LMARGIN", new_y="NEXT")
            pdf.set_text_color(*INK)
            for b in e.get("bullets") or []:
                if clean(b):
                    _bullet(pdf, b)
            pdf.ln(1.5)

    edus = [e for e in d.get("edu") or [] if e.get("school")]
    if edus:
        _section(pdf, "Education")
        for e in edus:
            pdf.set_font("Helvetica", "B", 10.5)
            pdf.cell(w - 45, 5.6, clean(e.get("school")))
            pdf.set_font("Helvetica", "", 9.5)
            pdf.set_text_color(*MUTED)
            pdf.cell(45, 5.6, _dates(e.get("start"), e.get("end")), align="R", new_x="LMARGIN", new_y="NEXT")
            pdf.set_text_color(*INK)
            if e.get("degree"):
                pdf.set_font("Helvetica", "", 10)
                pdf.cell(0, 5.2, clean(e["degree"]), new_x="LMARGIN", new_y="NEXT")
            pdf.ln(1)

    certs = [c for c in d.get("certs") or [] if clean(c)]
    if certs:
        _section(pdf, "Training & Certifications")
        for c in certs:
            _bullet(pdf, c)

    langs = [l for l in d.get("langs") or [] if clean(l.get("name"))]
    if langs:
        _section(pdf, "Languages")
        pdf.set_font("Helvetica", "", 10)
        pdf.multi_cell(w, 5.3, "   |   ".join(
            f"{clean(l['name'])}" + (f" ({clean(l.get('level'))})" if clean(l.get("level")) else "") for l in langs),
            new_x="LMARGIN", new_y="NEXT")

    return bytes(pdf.output())
