from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.enums import TA_RIGHT, TA_CENTER
import io


VERDE_SOPHYFARM = colors.HexColor("#1D9E75")
GRIS_CLARO = colors.HexColor("#F1EFE8")
GRIS_OSCURO = colors.HexColor("#444441")


def generar_pdf_factura(factura_data: dict) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=2 * cm,
        leftMargin=2 * cm,
        topMargin=2 * cm,
        bottomMargin=2 * cm,
    )
    styles = getSampleStyleSheet()
    story = []

    # Encabezado
    header_data = [
        [
            Paragraph("<b>SophyFarm</b>", ParagraphStyle("titulo", fontSize=18, textColor=VERDE_SOPHYFARM, spaceAfter=4)),
            Paragraph(
                f"<b>FACTURA ELECTRÓNICA</b><br/>{factura_data['numero_factura']}<br/>Fecha: {factura_data['fecha']}",
                ParagraphStyle("num", fontSize=10, alignment=TA_RIGHT),
            ),
        ]
    ]
    header_table = Table(header_data, colWidths=[9 * cm, 9 * cm])
    header_table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 12),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 0.3 * cm))

    # Datos cliente
    cliente = factura_data["cliente"]
    cliente_data = [
        ["Cliente:", cliente.get("nombre", "")],
        ["NIT / Doc:", cliente.get("numero_documento", "")],
        ["Correo:", cliente.get("email", "")],
        ["Teléfono:", cliente.get("telefono", "")],
    ]
    t_cliente = Table(cliente_data, colWidths=[3 * cm, 15 * cm])
    t_cliente.setStyle(TableStyle([
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("TEXTCOLOR", (0, 0), (0, -1), GRIS_OSCURO),
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    story.append(t_cliente)
    story.append(Spacer(1, 0.5 * cm))

    # Tabla de productos
    col_headers = ["Producto", "Cant.", "Precio unit.", "Subtotal"]
    table_data = [col_headers]
    for item in factura_data["detalles"]:
        table_data.append([
            item["nombre_producto"],
            str(item["cantidad"]),
            f"${float(item['precio_unitario']):,.0f}",
            f"${float(item['subtotal']):,.0f}",
        ])

    col_widths = [9 * cm, 2 * cm, 3.5 * cm, 3.5 * cm]
    t_prod = Table(table_data, colWidths=col_widths)
    t_prod.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), VERDE_SOPHYFARM),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("ALIGN", (1, 0), (-1, -1), "RIGHT"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, GRIS_CLARO]),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#D3D1C7")),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
    ]))
    story.append(t_prod)
    story.append(Spacer(1, 0.4 * cm))

    # Totales
    totales_data = [
        ["", "Subtotal:", f"${float(factura_data['subtotal']):,.0f}"],
        ["", "IVA (19%):", f"${float(factura_data['iva']):,.0f}"],
        ["", "TOTAL:", f"${float(factura_data['total']):,.0f}"],
    ]
    t_totales = Table(totales_data, colWidths=[10 * cm, 4 * cm, 4 * cm])
    t_totales.setStyle(TableStyle([
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("ALIGN", (1, 0), (-1, -1), "RIGHT"),
        ("FONTNAME", (1, 2), (-1, 2), "Helvetica-Bold"),
        ("FONTSIZE", (1, 2), (-1, 2), 11),
        ("TEXTCOLOR", (1, 2), (-1, 2), VERDE_SOPHYFARM),
        ("LINEABOVE", (1, 2), (-1, 2), 1, VERDE_SOPHYFARM),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    story.append(t_totales)

    story.append(Spacer(1, 1 * cm))
    story.append(Paragraph(
        "Este documento es una factura electrónica generada por el sistema SophyFarm.",
        ParagraphStyle("footer", fontSize=8, textColor=colors.grey, alignment=TA_CENTER),
    ))

    doc.build(story)
    return buffer.getvalue()
