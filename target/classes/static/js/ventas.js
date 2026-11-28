/* =========================================================
   AgroGest Distribuciones - Control de Ventas (ventas.js)
   ========================================================= */

(function () {
    "use strict";

    const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

    function formatApiVenta(v) {
        const d = new Date(v.fecha);
        const day = String(d.getDate()).padStart(2, "0");
        const fechaStr = day + " " + MESES[d.getMonth()] + " " + d.getFullYear();
        const horaStr = d.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
        const pagoMap = { EFECTIVO: "Efectivo", NEQUI: "Nequi", TRANSFERENCIA: "Transferencia" };
        const estadoMap = { COMPLETADA: "Completada", PENDIENTE: "Pendiente", ANULADA: "Anulada" };

        return {
            id: v.numeroFactura || ("VEN-" + String(v.idVenta).padStart(5, "0")),
            idVenta: v.idVenta,
            cliente: v.nombreCliente || "Cliente",
            documento: "ID #" + (v.idCliente || "-"),
            fecha: fechaStr,
            fechaDia: window.AgroGest.getLocalDateKey(d),
            fechaISO: v.fecha,
            hora: horaStr,
            pago: pagoMap[v.metodoPago] || "Efectivo",
            estado: estadoMap[v.estado] || "Completada",
            total: Number(v.total) || 0,
            productos: Array.isArray(v.detalles) ? v.detalles.map(function (det) {
                return { nombre: det.nombreProducto, cantidad: det.cantidad, precio: det.precioUnitario };
            }) : []
        };
    }

    function resolveSaleDateKey(v) {
        if (v.fechaDia) return v.fechaDia;
        if (v.fechaISO) return window.AgroGest.getLocalDateKey(v.fechaISO);
        return window.AgroGest.getLocalDateKey();
    }

    function createExtraRow(v) {
        const tr = document.createElement("tr");
        const dateKey = resolveSaleDateKey(v);
        tr.dataset.estado = (v.estado || "Completada").toLowerCase();
        tr.dataset.fechaDia = dateKey;

        const pagoClass = v.pago === "Nequi" ? "etiqueta-morado" : (v.pago === "Transferencia" ? "etiqueta-azul" : "etiqueta-verde");
        const pagoIcon = v.pago === "Nequi" ? "bi-phone" : (v.pago === "Transferencia" ? "bi-bank" : "bi-cash-stack");
        const estadoClass = v.estado === "Pendiente" ? "etiqueta-amarillo" : "etiqueta-verde";
        const estadoIcon = v.estado === "Pendiente" ? "bi-clock" : "bi-check-circle";
        const detailParam = v.idVenta ? String(v.idVenta) : v.id;

        tr.innerHTML =
            '<td>' +
                '<div class="d-flex align-items-center gap-3">' +
                    '<span class="icono-doc"><i class="bi bi-file-earmark-text"></i></span>' +
                    '<span class="fw-bold">' + v.id + '</span>' +
                '</div>' +
            '</td>' +
            '<td>' +
                '<span class="fw-bold d-block">' + v.cliente + '</span>' +
                '<span class="cedula">' + v.documento + '</span>' +
            '</td>' +
            '<td>' +
                '<span class="d-block texto-suave">' + v.fecha + '</span>' +
                '<span class="hora">' + v.hora + '</span>' +
            '</td>' +
            '<td>' +
                '<span class="d-block">' + v.productos.length + (v.productos.length === 1 ? ' producto' : ' productos') + '</span>' +
                '<a href="detalle-venta.html?id=' + encodeURIComponent(detailParam) + '" class="ver-detalle">Ver detalle</a>' +
            '</td>' +
            '<td class="fw-bold">' + window.AgroGest.formatCOP(v.total) + '</td>' +
            '<td><span class="etiqueta ' + pagoClass + '"><i class="bi ' + pagoIcon + '"></i> ' + v.pago + '</span></td>' +
            '<td><span class="etiqueta ' + estadoClass + '"><i class="bi ' + estadoIcon + '"></i> ' + v.estado + '</span></td>' +
            '<td class="text-center"><a href="detalle-venta.html?id=' + encodeURIComponent(detailParam) + '" class="btn btn-ver"><i class="bi bi-eye me-1"></i> Ver</a></td>';

        return tr;
    }

    function updateDailyKPIs(sales, todayKey) {
        const metrics = window.AgroGest.computeDailyMetrics(sales, todayKey);

        const elVentasHoy = document.getElementById("statVentasHoy");
        const elVentasHoyNota = document.getElementById("statVentasHoyNota");
        const elIngresosHoy = document.getElementById("statIngresosHoy");
        const elIngresosHoyNota = document.getElementById("statIngresosHoyNota");
        const elProdTop = document.getElementById("statProductoTop");
        const elProdTopNota = document.getElementById("statProductoTopNota");
        const elVentasMes = document.getElementById("statVentasMes");
        const elVentasMesNota = document.getElementById("statVentasMesNota");

        if (elVentasHoy) elVentasHoy.textContent = String(metrics.ventasHoy);
        if (elVentasHoyNota) elVentasHoyNota.textContent = "Fecha: " + metrics.dateKey;
        if (elIngresosHoy) elIngresosHoy.textContent = window.AgroGest.formatCOP(metrics.ingresosHoy);
        if (elIngresosHoyNota) elIngresosHoyNota.textContent = "Acumulado de hoy";
        if (elProdTop) elProdTop.textContent = metrics.productoMasVendido;
        if (elProdTopNota) {
            elProdTopNota.textContent = metrics.unidadesMasVendido === 1
                ? "1 unidad vendida"
                : metrics.unidadesMasVendido + " unidades vendidas";
        }
        if (elVentasMes) elVentasMes.textContent = window.AgroGest.formatCOP(metrics.ventasMes);
        if (elVentasMesNota) elVentasMesNota.textContent = "Mes " + metrics.dateKey.slice(0, 7);
    }

    function isSameWeek(dateKey, todayKey) {
        if (!dateKey || !todayKey) return false;
        const d1 = new Date(dateKey + "T00:00:00");
        const d2 = new Date(todayKey + "T00:00:00");
        if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return false;
        const diffDays = Math.floor((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
        return diffDays >= 0 && diffDays < 7;
    }

    async function fetchSales() {
        try {
            const res = await fetch("/api/ventas");
            if (res.ok) {
                const apiSales = await res.json();
                if (Array.isArray(apiSales)) {
                    return apiSales.map(formatApiVenta);
                }
            }
        } catch (_) { /* fallback local */ }
        return window.AgroGest.getStore("agrogest_ventas_extra", []);
    }

    document.addEventListener("DOMContentLoaded", async function () {
        const tbody = document.getElementById("tablaVentasBody");
        const searchInput = document.getElementById("buscarVenta");
        const emptyMsg = document.getElementById("sinVentas");
        const statusBtns = document.querySelectorAll(".btn-filtro-venta");
        const dateLinks = document.querySelectorAll(".filtro-fecha-opcion");
        const dateLabel = document.getElementById("labelFiltroFecha");

        if (!tbody) return;

        let allSales = await fetchSales();
        if (Array.isArray(allSales) && allSales.length > 0) {
            allSales.slice().reverse().forEach(function (venta) {
                tbody.insertBefore(createExtraRow(venta), tbody.firstChild);
            });
        }

        let currentDayKey = window.AgroGest.getLocalDateKey();
        updateDailyKPIs(allSales, currentDayKey);

        let activeStatus = "todos";
        let activeDate = "todas";

        function applyFilters() {
            const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
            const rows = tbody.querySelectorAll("tr");
            let visible = 0;

            rows.forEach(function (row) {
                const matchText = !query || row.textContent.toLowerCase().includes(query);
                const rowEstado = (row.dataset.estado || "").toLowerCase();
                const rowDay = row.dataset.fechaDia || "";

                const matchStatus = activeStatus === "todos" || rowEstado === activeStatus;
                let matchDate = true;
                if (activeDate === "hoy") matchDate = rowDay === currentDayKey;
                else if (activeDate === "semana") matchDate = isSameWeek(rowDay, currentDayKey);
                else if (activeDate === "mes") matchDate = rowDay.slice(0, 7) === currentDayKey.slice(0, 7);

                const show = matchText && matchStatus && matchDate;
                row.style.display = show ? "" : "none";
                if (show) visible += 1;
            });

            if (emptyMsg) emptyMsg.hidden = visible > 0;
        }

        setInterval(async function () {
            const nowKey = window.AgroGest.getLocalDateKey();
            if (nowKey !== currentDayKey) {
                currentDayKey = nowKey;
                allSales = await fetchSales();
                updateDailyKPIs(allSales, currentDayKey);
                applyFilters();
            }
        }, 30000);

        if (searchInput) {
            searchInput.addEventListener("input", applyFilters);
        }

        statusBtns.forEach(function (btn) {
            btn.addEventListener("click", function () {
                statusBtns.forEach(function (b) {
                    b.classList.remove("btn-agro", "active");
                    b.classList.add("btn-filtro");
                });
                btn.classList.remove("btn-filtro");
                btn.classList.add("btn-agro", "active");
                activeStatus = (btn.dataset.estado || "todos").toLowerCase();
                applyFilters();
            });
        });

        dateLinks.forEach(function (link) {
            link.addEventListener("click", function (event) {
                event.preventDefault();
                activeDate = link.dataset.rango || "todas";
                if (dateLabel) dateLabel.textContent = link.textContent.trim();
                applyFilters();
            });
        });
    });
})();
