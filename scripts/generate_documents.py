"""
Generate three realistic Mexican business document PDFs and convert to PNG.
- Due Diligence: SAT Constancia de Situacion Fiscal
- Invoice: CFDI-style invoice
- Contract: Service agreement

Output: public/images/doc-*.png
"""

from reportlab.lib.pagesizes import letter
from reportlab.lib.units import mm, cm
from reportlab.lib.colors import HexColor
from reportlab.pdfgen import canvas
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_RIGHT
from pdf2image import convert_from_path
from pathlib import Path
import os

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "images"
TMP_DIR = Path(__file__).resolve().parent / "_tmp_pdfs"
TMP_DIR.mkdir(exist_ok=True)

# Brand-aligned colors
INK = HexColor("#1a1a2e")
MUTED = HexColor("#5c5c6e")
LIGHT_LINE = HexColor("#c8c8d0")
SURFACE = HexColor("#f0f0f4")
ACCENT = HexColor("#4a3370")


def draw_sat_document(pdf_path: str):
    """Due Diligence: SAT Constancia de Situacion Fiscal"""
    c = canvas.Canvas(pdf_path, pagesize=letter)
    w, h = letter

    # Header band
    c.setFillColor(INK)
    c.rect(0, h - 80, w, 80, fill=True, stroke=False)

    c.setFillColor(HexColor("#ffffff"))
    c.setFont("Helvetica-Bold", 11)
    c.drawString(30, h - 35, "SERVICIO DE ADMINISTRACION TRIBUTARIA")
    c.setFont("Helvetica", 9)
    c.drawString(30, h - 50, "Secretaria de Hacienda y Credito Publico")
    c.setFont("Helvetica-Bold", 9)
    c.drawString(30, h - 68, "CEDULA DE IDENTIFICACION FISCAL")

    # Timestamp
    c.setFont("Helvetica", 7)
    c.drawRightString(w - 30, h - 35, "Fecha de impresion: 15/03/2024")
    c.drawRightString(w - 30, h - 47, "Cadena original: ||SAT|CIF|APA190823KL5||")

    y = h - 110

    # RFC box
    c.setStrokeColor(LIGHT_LINE)
    c.setLineWidth(0.5)
    c.roundRect(30, y - 55, w - 60, 55, 3, fill=False, stroke=True)
    c.setFillColor(INK)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(45, y - 18, "Registro Federal de Contribuyentes:")
    c.setFont("Courier-Bold", 14)
    c.setFillColor(ACCENT)
    c.drawString(310, y - 18, "APA-190823-KL5")
    c.setFillColor(INK)
    c.setFont("Helvetica", 9)
    c.drawString(45, y - 35, "Denominacion / Razon Social:")
    c.setFont("Helvetica-Bold", 9)
    c.drawString(245, y - 35, "AGRICOLA DEL PACIFICO S.A. DE C.V.")
    c.setFont("Helvetica", 8)
    c.drawString(45, y - 48, "Nombre Comercial: AGRICOLA DEL PACIFICO")

    y -= 80

    # Section: Datos del contribuyente
    c.setFillColor(SURFACE)
    c.rect(30, y - 18, w - 60, 18, fill=True, stroke=False)
    c.setFillColor(INK)
    c.setFont("Helvetica-Bold", 8)
    c.drawString(35, y - 13, "DATOS DEL CONTRIBUYENTE")

    y -= 30
    fields = [
        ("Regimen Capital:", "Actividades Agricolas, Ganaderas, Silvicolas y Pesqueras"),
        ("Fecha de inicio de operaciones:", "23 de agosto de 2019"),
        ("Estatus en el padron:", "ACTIVO"),
        ("Fecha de ultimo cambio de estado:", "23/08/2019"),
        ("Domicilio fiscal:", "Blvd. Fundadores 1200, Col. Valle Alto"),
        ("", "Monterrey, Nuevo Leon, C.P. 64989"),
        ("Actividad economica:", "111219 — Cultivo de otras hortalizas no clasificadas"),
        ("Obligaciones fiscales:", "ISR personas morales del regimen general"),
        ("", "IVA — Actos o actividades gravados a la tasa del 16%"),
    ]

    c.setFont("Helvetica", 8)
    for label, value in fields:
        if label:
            c.setFillColor(MUTED)
            c.drawString(45, y, label)
            c.setFillColor(INK)
            c.drawString(245, y, value)
        else:
            c.setFillColor(INK)
            c.drawString(245, y, value)
        y -= 15

    y -= 15

    # Section: Cross-referenced data
    c.setFillColor(SURFACE)
    c.rect(30, y - 18, w - 60, 18, fill=True, stroke=False)
    c.setFillColor(INK)
    c.setFont("Helvetica-Bold", 8)
    c.drawString(35, y - 13, "DATOS DE VERIFICACION CRUZADA")

    y -= 30
    cross_fields = [
        ("Buro de Credito — Score:", "782 (Bajo Riesgo)"),
        ("Antiguedad crediticia:", "5 anos 7 meses"),
        ("Demandas civiles activas:", "0 registros"),
        ("Lista OFAC (SDN):", "No listado"),
        ("Registro Publico de Comercio:", "Folio mercantil N-2019-045892"),
        ("Representante legal:", "Ing. Roberto Garza Trevino"),
    ]

    c.setFont("Helvetica", 8)
    for label, value in cross_fields:
        c.setFillColor(MUTED)
        c.drawString(45, y, label)
        c.setFillColor(INK)
        c.drawString(245, y, value)
        y -= 15

    y -= 25

    # Footer
    c.setStrokeColor(LIGHT_LINE)
    c.setLineWidth(0.5)
    c.line(30, y, w - 30, y)
    y -= 12
    c.setFillColor(MUTED)
    c.setFont("Helvetica", 6.5)
    c.drawString(30, y, "Cadena original del complemento de certificacion digital del SAT")
    y -= 10
    c.setFont("Courier", 5.5)
    c.drawString(30, y, "||1.1|5ED4B3C2-9A7F-4E8D-B6C1-3F2A8D9E7B4C|2024-03-15T10:23:45|SAT970701NN3|xKj8mN2pQ...")
    y -= 12
    c.setFont("Courier", 5.5)
    c.drawString(30, y, "rV5wY3zA+bC7dE9fG1hI/jK3lM5nO7pQ9rS1tU3vW5xY7zA9bC1dE3fG5hI7jK9lM1nO3pQ5rS...")

    # QR placeholder
    c.setStrokeColor(LIGHT_LINE)
    c.roundRect(w - 100, y - 10, 65, 65, 2, fill=False, stroke=True)
    c.setFillColor(MUTED)
    c.setFont("Helvetica", 5)
    c.drawCentredString(w - 67.5, y + 22, "Codigo QR")
    c.drawCentredString(w - 67.5, y + 14, "de verificacion")

    c.save()


def draw_invoice(pdf_path: str):
    """Invoice: CFDI-style Mexican invoice"""
    c = canvas.Canvas(pdf_path, pagesize=letter)
    w, h = letter

    # Header
    c.setFillColor(INK)
    c.rect(0, h - 65, w, 65, fill=True, stroke=False)
    c.setFillColor(HexColor("#ffffff"))
    c.setFont("Helvetica-Bold", 12)
    c.drawString(30, h - 30, "DISTRIBUIDORA DEL NORTE S.A. DE C.V.")
    c.setFont("Helvetica", 8)
    c.drawString(30, h - 44, "RFC: DNO-150312-AB9")
    c.drawString(30, h - 56, "Av. Industrial 4500, Parque PIIT, Apodaca, N.L. C.P. 66629")

    # Invoice number
    c.setFont("Helvetica-Bold", 9)
    c.drawRightString(w - 30, h - 30, "FACTURA")
    c.setFont("Courier-Bold", 12)
    c.setFillColor(ACCENT)
    c.drawRightString(w - 30, h - 45, "F-2024-0847")
    c.setFillColor(HexColor("#ffffff"))
    c.setFont("Helvetica", 7)
    c.drawRightString(w - 30, h - 56, "CFDI 4.0 — Ingreso")

    y = h - 90

    # Receptor info
    c.setFillColor(SURFACE)
    c.rect(30, y - 50, w - 60, 50, fill=True, stroke=False)
    c.setFillColor(INK)
    c.setFont("Helvetica-Bold", 8)
    c.drawString(40, y - 14, "DATOS DEL RECEPTOR")
    c.setFont("Helvetica", 8)
    c.setFillColor(MUTED)
    c.drawString(40, y - 28, "RFC:")
    c.setFillColor(INK)
    c.drawString(100, y - 28, "APA-190823-KL5")
    c.setFillColor(MUTED)
    c.drawString(250, y - 28, "Razon social:")
    c.setFillColor(INK)
    c.drawString(330, y - 28, "Agricola del Pacifico S.A. de C.V.")
    c.setFillColor(MUTED)
    c.drawString(40, y - 42, "Uso CFDI:")
    c.setFillColor(INK)
    c.drawString(100, y - 42, "G03 — Gastos en general")
    c.setFillColor(MUTED)
    c.drawString(300, y - 42, "Fecha:")
    c.setFillColor(INK)
    c.drawString(340, y - 42, "28/02/2024")

    y -= 70

    # Line items table header
    c.setFillColor(INK)
    c.rect(30, y - 16, w - 60, 16, fill=True, stroke=False)
    c.setFillColor(HexColor("#ffffff"))
    c.setFont("Helvetica-Bold", 7)
    c.drawString(40, y - 12, "CLAVE SAT")
    c.drawString(110, y - 12, "DESCRIPCION")
    c.drawRightString(380, y - 12, "CANTIDAD")
    c.drawRightString(440, y - 12, "P. UNITARIO")
    c.drawRightString(530, y - 12, "IMPORTE")

    y -= 16

    # Line items
    items = [
        ("10191509", "Fertilizante organico 50kg", "120", "$345.00", "$41,400.00"),
        ("10171502", "Semilla tomate certificada (sobre 500g)", "80", "$890.00", "$71,200.00"),
        ("21102301", "Sistema de riego por goteo — kit completo", "3", "$18,500.00", "$55,500.00"),
        ("24102004", "Contenedor refrigerado 20ft", "1", "$12,800.00", "$12,800.00"),
        ("10171504", "Semilla chile habanero certificada (sobre 250g)", "60", "$520.00", "$31,200.00"),
        ("10191501", "Insecticida biologico Bt 1L", "45", "$420.00", "$18,900.00"),
    ]

    c.setFont("Courier", 7.5)
    for i, (clave, desc, qty, unit, total) in enumerate(items):
        bg = SURFACE if i % 2 == 0 else HexColor("#ffffff")
        c.setFillColor(bg)
        c.rect(30, y - 14, w - 60, 14, fill=True, stroke=False)
        c.setFillColor(INK)
        c.setFont("Courier", 7)
        c.drawString(40, y - 10, clave)
        c.setFont("Helvetica", 7.5)
        c.drawString(110, y - 10, desc)
        c.setFont("Courier", 7.5)
        c.drawRightString(385, y - 10, qty)
        c.drawRightString(445, y - 10, unit)
        c.drawRightString(535, y - 10, total)
        y -= 14

    y -= 10

    # Totals
    c.setStrokeColor(LIGHT_LINE)
    c.setLineWidth(0.5)
    c.line(350, y, w - 30, y)

    totals = [
        ("Subtotal:", "$230,800.00"),
        ("IVA 16%:", "$36,928.00"),
        ("Retencion ISR:", "-$2,885.00"),
    ]

    c.setFont("Helvetica", 8)
    for label, val in totals:
        y -= 16
        c.setFillColor(MUTED)
        c.drawRightString(440, y, label)
        c.setFillColor(INK)
        c.setFont("Courier", 8.5)
        c.drawRightString(535, y, val)
        c.setFont("Helvetica", 8)

    y -= 5
    c.setStrokeColor(INK)
    c.setLineWidth(1)
    c.line(350, y, w - 30, y)
    y -= 18
    c.setFont("Helvetica-Bold", 10)
    c.setFillColor(INK)
    c.drawRightString(440, y, "TOTAL MXN:")
    c.setFont("Courier-Bold", 11)
    c.setFillColor(ACCENT)
    c.drawRightString(535, y, "$264,843.00")

    y -= 30

    # Payment info
    c.setFillColor(SURFACE)
    c.rect(30, y - 38, w - 60, 38, fill=True, stroke=False)
    c.setFillColor(INK)
    c.setFont("Helvetica-Bold", 7.5)
    c.drawString(40, y - 13, "INFORMACION DE PAGO")
    c.setFont("Helvetica", 7.5)
    c.setFillColor(MUTED)
    c.drawString(40, y - 26, "Forma de pago:")
    c.setFillColor(INK)
    c.drawString(130, y - 26, "03 — Transferencia electronica de fondos")
    c.setFillColor(MUTED)
    c.drawString(350, y - 26, "Moneda:")
    c.setFillColor(INK)
    c.drawString(400, y - 26, "MXN")
    c.setFillColor(MUTED)
    c.drawString(40, y - 36, "Metodo de pago:")
    c.setFillColor(INK)
    c.drawString(130, y - 36, "PUE — Pago en una sola exhibicion")

    y -= 60

    # Seal
    c.setStrokeColor(LIGHT_LINE)
    c.setLineWidth(0.5)
    c.line(30, y, w - 30, y)
    y -= 12
    c.setFillColor(MUTED)
    c.setFont("Helvetica", 6)
    c.drawString(30, y, "Sello digital del CFDI:")
    y -= 9
    c.setFont("Courier", 5)
    c.drawString(30, y, "kX9mN2pQ7rV5wY3zA+bC7dE9fG1hI/jK3lM5nO7pQ9rS1tU3vW5xY7zA9bC1dE3fG5hI7jK9lM1nO3pQ5rS7tU...")
    y -= 9
    c.setFillColor(MUTED)
    c.setFont("Helvetica", 6)
    c.drawString(30, y, "Sello del SAT:")
    y -= 9
    c.setFont("Courier", 5)
    c.drawString(30, y, "aB3cD5eF7gH9iJ1kL3mN5oP7qR9sT1uV3wX5yZ7aB9cD1eF3gH5iJ7kL9mN1oP3qR5sT7uV9wX1yZ3aB5cD...")

    # QR
    c.setStrokeColor(LIGHT_LINE)
    c.roundRect(w - 100, y - 5, 65, 65, 2, fill=False, stroke=True)
    c.setFillColor(MUTED)
    c.setFont("Helvetica", 5)
    c.drawCentredString(w - 67.5, y + 28, "Verificacion SAT")

    c.save()


def draw_contract(pdf_path: str):
    """Contract: Technology services agreement"""
    c = canvas.Canvas(pdf_path, pagesize=letter)
    w, h = letter

    y = h - 50

    # Title block
    c.setFillColor(INK)
    c.setFont("Helvetica-Bold", 13)
    c.drawCentredString(w / 2, y, "CONTRATO DE PRESTACION DE SERVICIOS")
    y -= 16
    c.setFont("Helvetica-Bold", 10)
    c.drawCentredString(w / 2, y, "PROFESIONALES DE TECNOLOGIA")

    y -= 10
    c.setStrokeColor(INK)
    c.setLineWidth(1.5)
    c.line(w / 2 - 120, y, w / 2 + 120, y)

    y -= 25

    # Parties
    c.setFont("Helvetica", 8.5)
    c.setFillColor(INK)
    line_height = 13

    def write_paragraph(text, x=50, max_width=500):
        nonlocal y
        words = text.split()
        line = ""
        for word in words:
            test = f"{line} {word}".strip()
            if c.stringWidth(test, "Helvetica", 8.5) < max_width:
                line = test
            else:
                c.drawString(x, y, line)
                y -= line_height
                line = word
        if line:
            c.drawString(x, y, line)
            y -= line_height

    def write_bold_line(text, x=50):
        nonlocal y
        c.setFont("Helvetica-Bold", 8.5)
        c.drawString(x, y, text)
        y -= line_height
        c.setFont("Helvetica", 8.5)

    write_paragraph(
        'En la ciudad de Monterrey, Nuevo Leon, Mexico, a los 15 dias del mes de enero de 2024, '
        'comparecen por una parte:'
    )
    y -= 5

    # Party A
    c.setFillColor(SURFACE)
    c.rect(40, y - 30, w - 80, 32, fill=True, stroke=False)
    c.setFillColor(INK)
    c.setFont("Helvetica-Bold", 8.5)
    c.drawString(50, y - 10, '"EL PRESTADOR":')
    c.setFont("Helvetica", 8.5)
    c.drawString(155, y - 10, "OLIN TECHNOLOGIES S.A. DE C.V.")
    c.setFillColor(MUTED)
    c.setFont("Helvetica", 7.5)
    c.drawString(155, y - 23, "RFC: OTE-200115-QR7  |  Rep. Legal: Ing. Daniel Luque Martinez")
    y -= 42

    # Party B
    c.setFillColor(SURFACE)
    c.rect(40, y - 30, w - 80, 32, fill=True, stroke=False)
    c.setFillColor(INK)
    c.setFont("Helvetica-Bold", 8.5)
    c.drawString(50, y - 10, '"EL CLIENTE":')
    c.setFont("Helvetica", 8.5)
    c.drawString(155, y - 10, "AGRICOLA DEL PACIFICO S.A. DE C.V.")
    c.setFillColor(MUTED)
    c.setFont("Helvetica", 7.5)
    c.drawString(155, y - 23, "RFC: APA-190823-KL5  |  Rep. Legal: Ing. Roberto Garza Trevino")
    y -= 45

    c.setFillColor(INK)

    # Clauses
    clauses = [
        ("CLAUSULA PRIMERA — OBJETO", [
            'El Prestador se obliga a desarrollar e implementar un sistema de inteligencia artificial '
            'determinista para la extraccion automatizada de datos de documentos fiscales, comerciales '
            'y legales del Cliente, incluyendo pero no limitado a: facturas CFDI, constancias fiscales '
            'SAT, contratos mercantiles y reportes de buro de credito.'
        ]),
        ("CLAUSULA SEGUNDA — CONTRAPRESTACION", [
            'El Cliente pagara al Prestador la cantidad de $430,000.00 (cuatrocientos treinta mil '
            'pesos 00/100 M.N.) mas el Impuesto al Valor Agregado correspondiente, distribuidos de '
            'la siguiente forma:',
            '   a) 40% al inicio del proyecto: $172,000.00 + IVA',
            '   b) 30% al completar la fase de desarrollo: $129,000.00 + IVA',
            '   c) 30% a la entrega final y aceptacion: $129,000.00 + IVA',
        ]),
        ("CLAUSULA TERCERA — VIGENCIA", [
            'El presente contrato tendra una vigencia de 12 (doce) meses contados a partir de la '
            'fecha de firma, con renovacion automatica por periodos iguales salvo notificacion por '
            'escrito de cualquiera de las partes con 30 dias de anticipacion.',
            'Periodo de implementacion estimado: 8 (ocho) semanas a partir de la recepcion del '
            'primer pago parcial.'
        ]),
        ("CLAUSULA CUARTA — PROPIEDAD INTELECTUAL", [
            'Los modelos de extraccion, algoritmos y configuraciones desarrollados especificamente '
            'para el Cliente seran de propiedad exclusiva del Cliente. El Prestador retiene la '
            'propiedad de sus herramientas, frameworks y librerias preexistentes.'
        ]),
        ("CLAUSULA QUINTA — CONFIDENCIALIDAD", [
            'Ambas partes se obligan a mantener estricta confidencialidad sobre la informacion '
            'tecnica, comercial y financiera intercambiada durante la vigencia del presente contrato '
            'y por un periodo de 3 (tres) anos posteriores a su terminacion.'
        ]),
        ("CLAUSULA SEXTA — JURISDICCION", [
            'Para la interpretacion y cumplimiento del presente contrato, las partes se someten a '
            'la jurisdiccion de los tribunales competentes de la ciudad de Monterrey, Nuevo Leon, '
            'Mexico, renunciando a cualquier otro fuero que pudiere corresponderles.'
        ]),
    ]

    for title, paragraphs in clauses:
        # Section header
        c.setFillColor(INK)
        c.setFont("Helvetica-Bold", 8.5)
        c.drawString(50, y, title)
        y -= line_height + 2

        c.setFont("Helvetica", 8.5)
        for para in paragraphs:
            write_paragraph(para)
        y -= 8

        if y < 80:
            break

    # Signatures
    if y > 120:
        y -= 15
        c.setStrokeColor(LIGHT_LINE)
        c.setLineWidth(0.5)
        c.line(50, y, w - 50, y)
        y -= 40

        # Signature lines
        c.setStrokeColor(INK)
        c.setLineWidth(0.5)
        c.line(80, y, 250, y)
        c.line(330, y, 500, y)
        y -= 12
        c.setFillColor(INK)
        c.setFont("Helvetica-Bold", 7)
        c.drawCentredString(165, y, "EL PRESTADOR")
        c.drawCentredString(415, y, "EL CLIENTE")
        y -= 10
        c.setFont("Helvetica", 7)
        c.setFillColor(MUTED)
        c.drawCentredString(165, y, "Olin Technologies S.A. de C.V.")
        c.drawCentredString(415, y, "Agricola del Pacifico S.A. de C.V.")

    c.save()


def pdf_to_png(pdf_path: str, out_path: str, dpi: int = 200):
    """Convert first page of PDF to PNG."""
    images = convert_from_path(pdf_path, first_page=1, last_page=1, dpi=dpi)
    images[0].save(out_path, "PNG", optimize=True)


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    docs = [
        ("due-diligence", draw_sat_document),
        ("invoice", draw_invoice),
        ("contract", draw_contract),
    ]

    for name, draw_fn in docs:
        pdf_path = str(TMP_DIR / f"{name}.pdf")
        png_path = str(OUT_DIR / f"doc-{name}.png")

        print(f"Generating {name}...")
        draw_fn(pdf_path)
        pdf_to_png(pdf_path, png_path)
        print(f"  -> {png_path}")

    # Cleanup tmp
    import shutil
    shutil.rmtree(TMP_DIR)
    print("\nDone. Three document images generated.")


if __name__ == "__main__":
    main()
