/* =========================================================
   AgroGest Distribuciones - Centro de Reportes (reportes.js)
   ========================================================= */

(function () {
    "use strict";

    function buildLiveStats() {
        const salesExtra = window.AgroGest.getStore("agrogest_ventas_extra", []);
        const ordersExtra = window.AgroGest.getStore("agrogest_pedidos_extra", []);
        const orderStates = window.AgroGest.getStore("agrogest_pedidos_estados", {});
        const stockMap = window.AgroGest.getStockMap();
        const baseInv = window.AgroGest.DEFAULT_INVENTORY || {};
        const todayKey = window.AgroGest.getLocalDateKey();
        const metrics = window.AgroGest.computeDailyMetrics(salesExtra, todayKey);

        let totalUnits = 0;
        const catUnits = { FERTILIZANTES: 0, SEMILLAS: 0, HERRAMIENTAS: 0 };

        Object.keys(baseInv).forEach(function (code) {
            const qty = stockMap[code] !== undefined ? Number(stockMap[code]) : baseInv[code].stockInicial;
            totalUnits += qty;
            const cat = (baseInv[code].categoria || "SEMILLAS").toUpperCase();
            if (catUnits[cat] !== undefined) catUnits[cat] += qty;
        });

        let recibidosCount = 1; // 1 pedido recibido en la tabla base
        Object.keys(orderStates).forEach(function (id) {
            if (orderStates[id] === "entregado") recibidosCount += 1;
        });

        const totalPedidos = 4 + (Array.isArray(ordersExtra) ? ordersExtra.length : 0);

        const kpis = [
            {
                label: "Ventas de Hoy",
                value: window.AgroGest.formatShortCOP(metrics.ingresosHoy),
                note: metrics.ventasHoy + (metrics.ventasHoy === 1 ? " venta hoy" : " ventas hoy"),
                up: metrics.ventasHoy > 0,
                icon: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'
            },
            {
                label: "Ventas del Mes",
                value: window.AgroGest.formatShortCOP(metrics.ventasMes),
                note: "Mes " + todayKey.slice(0, 7),
                up: metrics.ventasMes > 0,
                icon: '<path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>'
            },
            {
                label: "Productos en inventario",
                value: String(totalUnits),
                note: "Unidades totales",
                icon: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>'
            },
            {
                label: "Pedidos a proveedores",
                value: String(totalPedidos),
                note: recibidosCount + " recibidos",
                up: true,
                icon: '<path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/>'
            }
        ];

        const safeTotal = totalUnits > 0 ? totalUnits : 1;
        const pctFert = Math.round((catUnits.FERTILIZANTES / safeTotal) * 100);
        const pctSem = Math.round((catUnits.SEMILLAS / safeTotal) * 100);
        const pctHerr = Math.max(0, 100 - pctFert - pctSem);

        const inventory = [
            { name: "Fertilizantes", percent: pctFert, color: "#D98B00" },
            { name: "Semillas",      percent: pctSem,  color: "#2F80ED" },
            { name: "Herramientas",  percent: pctHerr, color: "#EF4444" }
        ];

        return { kpis: kpis, inventory: inventory, totalItems: totalUnits };
    }

    const sales = [
        { month: "Feb", value: 2.4 },
        { month: "Mar", value: 3.1 },
        { month: "Abr", value: 4.6 },
        { month: "May", value: 3.3 },
        { month: "Jun", value: 5.2 },
        { month: "Jul", value: 5.8, current: true }
    ];

    const todayIso = new Date().toISOString().slice(0, 16);

    const reports = [
        {
            key: "ventas",
            name: "Ventas y Facturación",
            desc: "Detalle de facturación y pagos",
            type: "Financiero",
            date: todayIso,
            icon: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'
        },
        {
            key: "inventario",
            name: "Inventario Crítico (Stock Bajo)",
            desc: "Productos por debajo del mínimo",
            type: "Inventario",
            date: todayIso,
            icon: '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>'
        },
        {
            key: "pedidos",
            name: "Pedidos a Proveedores",
            desc: "Estado de compras y entregas",
            type: "Compras",
            date: todayIso,
            icon: '<path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/>'
        },
        {
            key: "clientes",
            name: "Análisis de Clientes",
            desc: "Clientes registrados y facturación",
            type: "Clientes",
            date: todayIso,
            icon: '<circle cx="9" cy="8" r="3.5"/><path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1"/><path d="M17 4.5a3.5 3.5 0 0 1 0 7M22 21v-1a6 6 0 0 0-4-5.6"/>'
        }
    ];

    const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

    function svg(paths, size, stroke) {
        return '<svg viewBox="0 0 24 24" width="' + (size || 16) + '" height="' + (size || 16) + '" fill="none" stroke="' + (stroke || "currentColor") + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + "</svg>";
    }

    function formatDate(iso) {
        const d = new Date(iso);
        const day = String(d.getDate()).padStart(2, "0");
        let h = d.getHours();
        const min = String(d.getMinutes()).padStart(2, "0");
        const suffix = h >= 12 ? "pm" : "am";
        h = h % 12 || 12;
        return day + " " + MESES[d.getMonth()] + " " + d.getFullYear() + " • " + String(h).padStart(2, "0") + ":" + min + " " + suffix;
    }

    function renderKpis(live) {
        document.getElementById("kpis").innerHTML = live.kpis.map(function (k) {
            return (
                '<article class="reportes-card kpi">' +
                    '<div class="kpi__icon">' + svg(k.icon, 18) + "</div>" +
                    "<div>" +
                        '<div class="kpi__label">' + k.label + "</div>" +
                        '<div class="kpi__value">' + k.value + "</div>" +
                        '<div class="kpi__note ' + (k.up ? "is-up" : "") + '">' + k.note + "</div>" +
                    "</div>" +
                "</article>"
            );
        }).join("");
    }

    function renderBars() {
        const max = Math.max.apply(null, sales.map(function (s) { return s.value; }));
        const chartHeight = 130;

        document.getElementById("barChart").innerHTML = sales.map(function (s, i) {
            return (
                '<div class="bar ' + (s.current ? "is-current" : "") + '">' +
                    '<span class="bar__tag">$' + s.value.toFixed(1) + "M</span>" +
                    '<div class="bar__fill" style="height:' + Math.round((s.value / max) * chartHeight) + 'px; animation-delay:' + (i * 60) + 'ms"></div>' +
                    '<span class="bar__label">' + s.month + "</span>" +
                "</div>"
            );
        }).join("");
    }

    function renderDonut(live) {
        let acc = 0;
        const stops = live.inventory.map(function (item) {
            const from = acc;
            acc += item.percent;
            return item.color + " " + from + "% " + acc + "%";
        });

        const donut = document.getElementById("donut");
        donut.style.background = "conic-gradient(" + stops.join(", ") + ")";
        donut.innerHTML = '<div class="donut__center"><strong>' + live.totalItems + "</strong><small>ítems</small></div>";

        document.getElementById("donutLegend").innerHTML = live.inventory.map(function (item) {
            return '<li><i style="background:' + item.color + '"></i>' + item.name + " (" + item.percent + "%)</li>";
        }).join("");
    }

    async function exportReportPdf(report) {
        if (!window.AgroGestPDF) {
            window.AgroGest.showToast("Exportador PDF no disponible.", "error");
            return;
        }

        const todayStr = window.AgroGest.getLocalDateKey();

        if (report.key === "ventas") {
            let list = [];
            try {
                const res = await fetch("/api/ventas");
                if (res.ok) list = await res.json();
            } catch (_) { list = window.AgroGest.getStore("agrogest_ventas_extra", []); }

            let totalSum = 0;
            const rows = (Array.isArray(list) ? list : []).map(function (v) {
                const tot = Number(v.total) || 0;
                totalSum += tot;
                return [
                    v.numeroFactura || v.id || "-",
                    v.nombreCliente || v.cliente || "-",
                    (v.fecha || "").slice(0, 10),
                    v.metodoPago || v.pago || "Efectivo",
                    v.estado || "Completada",
                    window.AgroGest.formatShortCOP(tot)
                ];
            });

            window.AgroGestPDF.exportTablePdf({
                title: "REPORTE DE VENTAS",
                subtitle: "Corte: " + todayStr,
                filename: "reporte-ventas-" + todayStr + ".pdf",
                meta: [["Tipo", "Financiero"], ["Total facturas", String(rows.length)]],
                head: ["Factura", "Cliente", "Fecha", "Pago", "Estado", "Total"],
                body: rows.length ? rows : [["-", "Sin ventas registradas", "-", "-", "-", "$0"]],
                columnStyles: { 5: { halign: "right" } },
                totals: [{ label: "TOTAL FACTURADO:", value: window.AgroGest.formatCOP(totalSum), bold: true }]
            });
            window.AgroGest.showToast("PDF descargado: reporte-ventas-" + todayStr + ".pdf", "success");
            return;
        }

        if (report.key === "inventario") {
            let prods = [];
            try {
                const res = await fetch("/api/productos");
                if (res.ok) prods = await res.json();
            } catch (_) { /* fallback abajo */ }

            const criticos = (Array.isArray(prods) ? prods : []).filter(function (p) {
                return Number(p.stockActual) <= Math.round((Number(p.stockMinimo) || 0) * 1.6);
            });

            const rows = criticos.map(function (p) {
                const act = Number(p.stockActual) || 0;
                const min = Number(p.stockMinimo) || 0;
                const est = act < min ? "Bajo stock" : "Próximo a agotar";
                return [p.codigo, p.nombre, p.categoria, String(act), String(min), est];
            });

            window.AgroGestPDF.exportTablePdf({
                title: "INVENTARIO CRÍTICO",
                subtitle: "Corte: " + todayStr,
                filename: "reporte-inventario-critico-" + todayStr + ".pdf",
                meta: [["Tipo", "Inventario"], ["Productos en alerta", String(rows.length)]],
                head: ["Código", "Producto", "Categoría", "Stock Actual", "Stock Mín.", "Estado"],
                body: rows.length ? rows : [["-", "Todos los productos tienen stock estable", "-", "-", "-", "OK"]],
                columnStyles: { 3: { halign: "center" }, 4: { halign: "center" } }
            });
            window.AgroGest.showToast("PDF descargado: reporte-inventario-critico-" + todayStr + ".pdf", "success");
            return;
        }

        if (report.key === "pedidos") {
            let orders = [];
            try {
                const res = await fetch("/api/pedidos");
                if (res.ok) orders = await res.json();
            } catch (_) { /* fallback */ }

            let totalSum = 0;
            const rows = (Array.isArray(orders) ? orders : []).map(function (o) {
                const tot = Number(o.total) || 0;
                totalSum += tot;
                return [
                    "PED-" + String(o.idPedido).padStart(5, "0"),
                    o.nombreProveedor || "-",
                    (o.fecha || "").slice(0, 10),
                    o.estado || "-",
                    window.AgroGest.formatShortCOP(tot)
                ];
            });

            window.AgroGestPDF.exportTablePdf({
                title: "PEDIDOS A PROVEEDORES",
                subtitle: "Corte: " + todayStr,
                filename: "reporte-pedidos-" + todayStr + ".pdf",
                meta: [["Tipo", "Compras"], ["Total pedidos", String(rows.length)]],
                head: ["Pedido", "Proveedor", "Fecha", "Estado", "Total"],
                body: rows.length ? rows : [["-", "Sin pedidos registrados", "-", "-", "$0"]],
                columnStyles: { 4: { halign: "right" } },
                totals: [{ label: "TOTAL COMPRAS:", value: window.AgroGest.formatCOP(totalSum), bold: true }]
            });
            window.AgroGest.showToast("PDF descargado: reporte-pedidos-" + todayStr + ".pdf", "success");
            return;
        }

        if (report.key === "clientes") {
            let clientes = [];
            let ventas = [];
            try {
                const [rC, rV] = await Promise.all([fetch("/api/clientes"), fetch("/api/ventas")]);
                if (rC.ok) clientes = await rC.json();
                if (rV.ok) ventas = await rV.json();
            } catch (_) { /* fallback */ }

            const totalsByClient = {};
            const countByClient = {};
            (Array.isArray(ventas) ? ventas : []).forEach(function (v) {
                if (!v.idCliente) return;
                totalsByClient[v.idCliente] = (totalsByClient[v.idCliente] || 0) + (Number(v.total) || 0);
                countByClient[v.idCliente] = (countByClient[v.idCliente] || 0) + 1;
            });

            const rows = (Array.isArray(clientes) ? clientes : []).map(function (c) {
                return [
                    (c.tipoDocumento || "CC") + " " + (c.numeroDocumento || ""),
                    (c.nombres + " " + c.apellidos).trim(),
                    c.celular || "-",
                    String(countByClient[c.idCliente] || 0),
                    window.AgroGest.formatShortCOP(totalsByClient[c.idCliente] || 0)
                ];
            });

            window.AgroGestPDF.exportTablePdf({
                title: "ANÁLISIS DE CLIENTES",
                subtitle: "Corte: " + todayStr,
                filename: "reporte-clientes-" + todayStr + ".pdf",
                meta: [["Tipo", "Clientes"], ["Clientes registrados", String(rows.length)]],
                head: ["Documento", "Nombre completo", "Celular", "Compras", "Facturado"],
                body: rows.length ? rows : [["-", "Sin clientes registrados", "-", "0", "$0"]],
                columnStyles: { 3: { halign: "center" }, 4: { halign: "right" } }
            });
            window.AgroGest.showToast("PDF descargado: reporte-clientes-" + todayStr + ".pdf", "success");
        }
    }

    function renderReports(list) {
        const body = document.getElementById("reportsBody");
        const empty = document.getElementById("emptyMsg");

        empty.hidden = list.length > 0;

        body.innerHTML = list.map(function (r, i) {
            return (
                "<tr>" +
                    "<td>" +
                        '<div class="report">' +
                            '<div class="report__icon">' + svg(r.icon, 15) + "</div>" +
                            "<div>" +
                                '<div class="report__name">' + r.name + "</div>" +
                                '<div class="report__desc">' + r.desc + "</div>" +
                            "</div>" +
                        "</div>" +
                    "</td>" +
                    '<td><span class="badge-reporte">' + r.type + "</span></td>" +
                    '<td class="td-date">' + formatDate(r.date) + "</td>" +
                    '<td class="td-actions">' +
                        '<button type="button" class="btn-pdf" data-index="' + i + '" aria-label="Descargar ' + r.name + ' en PDF">' +
                            svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>', 12) +
                            " PDF" +
                        "</button>" +
                    "</td>" +
                "</tr>"
            );
        }).join("");

        body.querySelectorAll(".btn-pdf").forEach(function (btn) {
            btn.addEventListener("click", function () {
                const report = list[btn.dataset.index];
                exportReportPdf(report);
            });
        });
    }

    function applyFilter() {
        const from = document.getElementById("dateFrom").value;
        const to = document.getElementById("dateTo").value;

        if (from && to && from > to) {
            window.AgroGest.showToast("La fecha inicial no puede ser posterior a la final.", "error");
            return;
        }

        const filtered = reports.filter(function (r) {
            const day = r.date.slice(0, 10);
            return (!from || day >= from) && (!to || day <= to);
        });

        renderReports(filtered);
    }

    async function fetchLiveStatsFromApi() {
        try {
            const [resRep, resProds] = await Promise.all([
                fetch("/api/reportes"),
                fetch("/api/productos")
            ]);
            if (resRep.ok && resProds.ok) {
                const rep = await resRep.json();
                const prods = await resProds.json();
                let totalUnits = 0;
                const catUnits = { FERTILIZANTES: 0, SEMILLAS: 0, HERRAMIENTAS: 0 };
                if (Array.isArray(prods)) {
                    prods.forEach(function (p) {
                        const qty = Number(p.stockActual) || 0;
                        totalUnits += qty;
                        const cat = (p.categoria || "SEMILLAS").toUpperCase();
                        if (catUnits[cat] !== undefined) catUnits[cat] += qty;
                    });
                }
                const safeTotal = totalUnits > 0 ? totalUnits : 1;
                const pctFert = Math.round((catUnits.FERTILIZANTES / safeTotal) * 100);
                const pctSem = Math.round((catUnits.SEMILLAS / safeTotal) * 100);
                const pctHerr = Math.max(0, 100 - pctFert - pctSem);

                return {
                    kpis: [
                        {
                            label: "Ventas de Hoy",
                            value: window.AgroGest.formatShortCOP(rep.ingresosHoy || 0),
                            note: (rep.ventasHoy || 0) + ((rep.ventasHoy || 0) === 1 ? " venta hoy" : " ventas hoy"),
                            up: (rep.ventasHoy || 0) > 0,
                            icon: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'
                        },
                        {
                            label: "Ingresos Totales",
                            value: window.AgroGest.formatShortCOP(rep.ingresosTotales || 0),
                            note: (rep.totalVentas || 0) + " ventas registradas",
                            up: (rep.totalVentas || 0) > 0,
                            icon: '<path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>'
                        },
                        {
                            label: "Unidades en inventario",
                            value: String(totalUnits),
                            note: (rep.productosBajoStock || 0) + " con bajo stock",
                            icon: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>'
                        },
                        {
                            label: "Pedidos a proveedores",
                            value: String(rep.totalPedidos || 0),
                            note: "Clientes registrados: " + (rep.totalClientes || 0),
                            up: true,
                            icon: '<path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/>'
                        }
                    ],
                    inventory: [
                        { name: "Fertilizantes", percent: pctFert, color: "#D98B00" },
                        { name: "Semillas",      percent: pctSem,  color: "#2F80ED" },
                        { name: "Herramientas",  percent: pctHerr, color: "#EF4444" }
                    ],
                    totalItems: totalUnits
                };
            }
        } catch (_) { /* fallback local */ }
        return buildLiveStats();
    }

    document.addEventListener("DOMContentLoaded", async function () {
        const dateToEl = document.getElementById("dateTo");
        if (dateToEl) dateToEl.value = window.AgroGest.getLocalDateKey();

        const live = await fetchLiveStatsFromApi();
        renderKpis(live);
        renderBars();
        renderDonut(live);
        renderReports(reports);

        document.getElementById("filtersForm").addEventListener("submit", function (e) {
            e.preventDefault();
            applyFilter();
        });
    });
})();
