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

    const reports = [
        {
            name: "Ventas del mes - Agosto 2026",
            desc: "Detalle de facturación y pagos",
            type: "Financiero",
            date: "2026-08-13T10:00",
            icon: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'
        },
        {
            name: "Inventario Crítico (Stock Bajo)",
            desc: "Productos por debajo del mínimo",
            type: "Inventario",
            date: "2026-08-12T15:30",
            icon: '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>'
        },
        {
            name: "Pedidos a Proveedores - Agosto",
            desc: "Estado de compras y entregas",
            type: "Compras",
            date: "2026-08-10T11:15",
            icon: '<path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/>'
        },
        {
            name: "Análisis de Clientes (Top 10)",
            desc: "Clientes con mayor facturación",
            type: "Clientes",
            date: "2026-08-08T09:00",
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
                window.AgroGest.showToast("Generando PDF: " + report.name, "success");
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
