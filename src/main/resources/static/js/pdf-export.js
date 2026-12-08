/* =========================================================
   AgroGest Distribuciones - Exportador PDF (pdf-export.js)
   Usa jsPDF + jspdf-autotable para generar facturas,
   comprobantes, órdenes de pedido y reportes coherentes.
   ========================================================= */

(function () {
    "use strict";

    function createDoc(title, subtitle, metaPairs) {
        if (!window.jspdf || !window.jspdf.jsPDF) {
            if (window.AgroGest) {
                window.AgroGest.showToast("No se pudo cargar la librería PDF. Verifica tu conexión.", "error");
            }
            return null;
        }

        const doc = new window.jspdf.jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
        const pageW = doc.internal.pageSize.getWidth();

        // Encabezado corporativo AgroGest
        doc.setFillColor(11, 11, 11);
        doc.rect(0, 0, pageW, 28, "F");
        doc.setFillColor(216, 149, 0);
        doc.rect(0, 28, pageW, 2.5, "F");

        doc.setTextColor(216, 149, 0);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(17);
        doc.text("AgroGest Distribuciones", 14, 13);

        doc.setTextColor(220, 220, 220);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.text("Carrera 10 # 25-30, Pesca, Boyacá  |  Tel: +57 300 000 0000  |  contacto@agrogest.com", 14, 20);

        // Título del documento a la derecha
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(13);
        doc.text(title, pageW - 14, 13, { align: "right" });

        doc.setTextColor(216, 149, 0);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.text(subtitle || "", pageW - 14, 20, { align: "right" });

        let y = 39;

        // Bloque de metadatos (2 columnas)
        if (Array.isArray(metaPairs) && metaPairs.length > 0) {
            doc.setFillColor(250, 250, 250);
            doc.setDrawColor(230, 230, 230);
            const rows = Math.ceil(metaPairs.length / 2);
            const boxH = rows * 7 + 6;
            doc.roundedRect(14, y - 4, pageW - 28, boxH, 2, 2, "FD");

            metaPairs.forEach(function (pair, idx) {
                const colX = idx % 2 === 0 ? 18 : pageW / 2 + 4;
                const rowY = y + Math.floor(idx / 2) * 7 + 2;
                doc.setFont("helvetica", "bold");
                doc.setFontSize(8.5);
                doc.setTextColor(100, 110, 125);
                doc.text(pair[0] + ":", colX, rowY);

                doc.setFont("helvetica", "normal");
                doc.setTextColor(20, 25, 35);
                doc.text(String(pair[1] || "-"), colX + 34, rowY);
            });

            y += boxH + 4;
        }

        return { doc: doc, startY: y, pageW: pageW };
    }

    function addFooter(doc) {
        const pageCount = doc.internal.getNumberOfPages();
        const pageW = doc.internal.pageSize.getWidth();
        const pageH = doc.internal.pageSize.getHeight();
        const nowStr = new Date().toLocaleString("es-CO");

        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setDrawColor(230, 230, 230);
            doc.line(14, pageH - 14, pageW - 14, pageH - 14);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(8);
            doc.setTextColor(120, 125, 135);
            doc.text("AgroGest Distribuciones • Generado el " + nowStr, 14, pageH - 8);
            doc.text("Página " + i + " de " + pageCount, pageW - 14, pageH - 8, { align: "right" });
        }
    }

    function exportTablePdf(options) {
        const ctx = createDoc(options.title, options.subtitle, options.meta);
        if (!ctx) return false;
        const doc = ctx.doc;

        doc.autoTable({
            startY: ctx.startY,
            head: [options.head],
            body: options.body,
            theme: "grid",
            headStyles: {
                fillColor: [11, 11, 11],
                textColor: [216, 149, 0],
                fontStyle: "bold",
                fontSize: 9
            },
            bodyStyles: {
                fontSize: 8.5,
                textColor: [30, 36, 48]
            },
            alternateRowStyles: {
                fillColor: [250, 250, 250]
            },
            columnStyles: options.columnStyles || {},
            margin: { left: 14, right: 14 }
        });

        let finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 8 : ctx.startY + 20;

        // Bloque de totales / resumen opcional
        if (Array.isArray(options.totals) && options.totals.length > 0) {
            const boxW = 82;
            const startX = ctx.pageW - 14 - boxW;
            const boxH = options.totals.length * 7 + 6;
            doc.setFillColor(255, 246, 224);
            doc.setDrawColor(216, 149, 0);
            doc.roundedRect(startX, finalY, boxW, boxH, 2, 2, "FD");

            options.totals.forEach(function (t, i) {
                const ty = finalY + 6 + i * 7;
                doc.setFont("helvetica", t.bold ? "bold" : "normal");
                doc.setFontSize(t.bold ? 10 : 9);
                doc.setTextColor(20, 25, 35);
                doc.text(t.label, startX + 4, ty);
                doc.text(String(t.value), startX + boxW - 4, ty, { align: "right" });
            });
            finalY += boxH + 6;
        }

        if (options.note) {
            doc.setFont("helvetica", "italic");
            doc.setFontSize(8.5);
            doc.setTextColor(100, 110, 125);
            doc.text(options.note, 14, finalY + 2, { maxWidth: ctx.pageW - 28 });
        }

        addFooter(doc);
        doc.save(options.filename || "documento-agrogest.pdf");
        return true;
    }

    window.AgroGestPDF = {
        exportTablePdf: exportTablePdf
    };
})();
