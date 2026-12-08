/* =========================================================
   AgroGest Distribuciones - Detalle de Venta (detalle-venta.js)
   ========================================================= */

(function () {
    "use strict";

    const DEFAULT_SALES = {
        "VEN-00125": {
            id: "VEN-00125",
            cliente: "Carlos Rodríguez",
            documento: "1.234.567.890",
            correo: "carlos.r@gmail.com",
            telefono: "+57 320 123 4567",
            fecha: "14 Ago 2026",
            hora: "10:35 AM",
            pago: "Efectivo",
            transaccion: "#ST-132",
            estado: "Completada",
            subtotal: 165000,
            descuento: 0,
            total: 165000,
            productos: [
                { nombre: "Semilla de Maíz Híbrido", codigo: "PRO-005", cantidad: 2, precio: 45000, icono: "bi-flower1" },
                { nombre: "Fertilizante Líquido", codigo: "PRO-002", cantidad: 1, precio: 32500, icono: "bi-droplet" },
                { nombre: "Pulverizador Manual", codigo: "PRO-023", cantidad: 1, precio: 42500, icono: "bi-box" }
            ]
        },
        "VEN-00124": {
            id: "VEN-00124",
            cliente: "María González",
            documento: "1.098.765.432",
            correo: "maria.g@gmail.com",
            telefono: "+57 310 456 7890",
            fecha: "14 Ago 2026",
            hora: "09:15 AM",
            pago: "Nequi",
            transaccion: "#NQ-884",
            estado: "Completada",
            subtotal: 78500,
            descuento: 0,
            total: 78500,
            productos: [
                { nombre: "Semilla de Trigo", codigo: "PRO-008", cantidad: 2, precio: 28000, icono: "bi-tree" },
                { nombre: "Fertilizante Foliar", codigo: "PRO-014", cantidad: 1, precio: 22500, icono: "bi-droplet" }
            ]
        },
        "VEN-00123": {
            id: "VEN-00123",
            cliente: "Pedro Martínez",
            documento: "1.112.223.334",
            correo: "pedro.m@gmail.com",
            telefono: "+57 312 789 0123",
            fecha: "13 Ago 2026",
            hora: "05:45 PM",
            pago: "Transferencia",
            transaccion: "#TR-419",
            estado: "Completada",
            subtotal: 250000,
            descuento: 0,
            total: 250000,
            productos: [
                { nombre: "Pulverizadora Manual", codigo: "PRO-023", cantidad: 2, precio: 120000, icono: "bi-box" },
                { nombre: "Guantes Agrícolas", codigo: "PRO-031", cantidad: 1, precio: 10000, icono: "bi-shield-check" }
            ]
        },
        "VEN-00122": {
            id: "VEN-00122",
            cliente: "Laura Hernández",
            documento: "1.024.568.789",
            correo: "laura.h@gmail.com",
            telefono: "+57 315 321 6549",
            fecha: "13 Ago 2026",
            hora: "03:20 PM",
            pago: "Efectivo",
            transaccion: "#ST-119",
            estado: "Pendiente",
            subtotal: 34000,
            descuento: 0,
            total: 34000,
            productos: [
                { nombre: "Fertilizante Líquido", codigo: "PRO-002", cantidad: 1, precio: 34000, icono: "bi-droplet" }
            ]
        },
        "VEN-00121": {
            id: "VEN-00121",
            cliente: "Jorge Ramírez",
            documento: "1.045.667.889",
            correo: "jorge.r@gmail.com",
            telefono: "+57 320 654 9871",
            fecha: "12 Ago 2026",
            hora: "11:10 AM",
            pago: "Efectivo",
            transaccion: "#ST-105",
            estado: "Completada",
            subtotal: 312500,
            descuento: 0,
            total: 312500,
            productos: [
                { nombre: "Semilla de Maíz Híbrido", codigo: "PRO-005", cantidad: 5, precio: 45000, icono: "bi-flower1" },
                { nombre: "Fertilizante Líquido", codigo: "PRO-002", cantidad: 2, precio: 32500, icono: "bi-droplet" },
                { nombre: "Boquilla Aspersora", codigo: "PRO-019", cantidad: 1, precio: 22500, icono: "bi-tools" }
            ]
        }
    };

    const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

    async function fetchApiSale(id) {
        try {
            const res = await fetch("/api/ventas/" + encodeURIComponent(id));
            if (!res.ok) return null;
            const v = await res.json();

            let clienteDoc = "ID #" + (v.idCliente || "-");
            let clienteCorreo = "Sin correo";
            let clienteTel = "Sin teléfono";
            if (v.idCliente) {
                try {
                    const resCli = await fetch("/api/clientes/" + encodeURIComponent(v.idCliente));
                    if (resCli.ok) {
                        const c = await resCli.json();
                        clienteDoc = (c.tipoDocumento || "CC") + " " + (c.numeroDocumento || "");
                        clienteCorreo = c.correo || "Sin correo";
                        clienteTel = c.celular || "Sin teléfono";
                    }
                } catch (_) { /* opcional */ }
            }

            const d = new Date(v.fecha);
            const fechaStr = String(d.getDate()).padStart(2, "0") + " " + MESES[d.getMonth()] + " " + d.getFullYear();
            const horaStr = d.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
            const pagoMap = { EFECTIVO: "Efectivo", NEQUI: "Nequi", TRANSFERENCIA: "Transferencia" };
            const estadoMap = { COMPLETADA: "Completada", PENDIENTE: "Pendiente", ANULADA: "Anulada" };

            return {
                id: v.numeroFactura || ("VEN-" + String(v.idVenta).padStart(5, "0")),
                cliente: v.nombreCliente || "Cliente",
                documento: clienteDoc,
                correo: clienteCorreo,
                telefono: clienteTel,
                fecha: fechaStr,
                hora: horaStr,
                pago: pagoMap[v.metodoPago] || "Efectivo",
                transaccion: "#" + (v.numeroFactura || v.idVenta),
                estado: estadoMap[v.estado] || "Completada",
                subtotal: Number(v.subtotal) || 0,
                descuento: Number(v.descuento) || 0,
                total: Number(v.total) || 0,
                observaciones: v.observaciones || "",
                productos: Array.isArray(v.detalles) ? v.detalles.map(function (det) {
                    return {
                        nombre: det.nombreProducto,
                        codigo: det.codigoProducto,
                        cantidad: det.cantidad,
                        precio: det.precioUnitario,
                        icono: "bi-box-seam"
                    };
                }) : []
            };
        } catch (_) {
            return null;
        }
    }

    document.addEventListener("DOMContentLoaded", async function () {
        const params = new URLSearchParams(window.location.search);
        const requestedId = (params.get("id") || "VEN-00125").replace("#", "");

        let sale = null;
        if (/^\d+$/.test(requestedId)) {
            sale = await fetchApiSale(requestedId);
        }

        if (!sale) {
            const extraSales = window.AgroGest.getStore("agrogest_ventas_extra", []);
            const extraMatch = Array.isArray(extraSales)
                ? extraSales.find(function (s) { return s.id === requestedId; })
                : null;
            sale = extraMatch || DEFAULT_SALES[requestedId] || DEFAULT_SALES["VEN-00125"];
        }

        document.title = "AgroGest - Detalle de Venta #" + sale.id;
        document.getElementById("migaVentaId").textContent = "Detalle de venta: #" + sale.id;
        document.getElementById("tituloVentaId").textContent = "#" + sale.id;

        const badge = document.getElementById("badgeEstadoVenta");
        const isPending = sale.estado === "Pendiente";
        badge.className = "etiqueta " + (isPending ? "etiqueta-amarillo" : "etiqueta-verde");
        badge.innerHTML = '<i class="bi bi-circle-fill"></i> ' + sale.estado;

        document.getElementById("ventaFecha").textContent = sale.fecha;
        document.getElementById("ventaHora").textContent = sale.hora;
        document.getElementById("ventaPago").textContent = sale.pago;
        document.getElementById("ventaTransaccion").textContent = "Transacción " + (sale.transaccion || "#AG-2026");

        const totalUnits = sale.productos.reduce(function (s, p) { return s + (p.cantidad || 1); }, 0);
        document.getElementById("ventaTotalProductos").textContent = sale.productos.length + (sale.productos.length === 1 ? " producto" : " productos");
        document.getElementById("ventaTotalUnidades").textContent = totalUnits + " unidades en total";
        document.getElementById("ventaEstadoCard").textContent = sale.estado;
        document.getElementById("ventaEstadoNota").textContent = isPending ? "Pendiente de pago" : "Entregado al cliente";

        document.getElementById("ventaClienteNombre").textContent = sale.cliente;
        document.getElementById("ventaClienteDoc").textContent = String(sale.documento).replace(/^CC\s*/i, "");
        document.getElementById("ventaClienteCorreo").textContent = sale.correo;
        document.getElementById("ventaClienteTel").textContent = sale.telefono;
        document.getElementById("ventaTotalCancelado").textContent = isPending ? "$0 COP" : window.AgroGest.formatCOP(sale.total);
        document.getElementById("ventaPendiente").textContent = isPending ? window.AgroGest.formatCOP(sale.total) : "$0 COP";

        const tbody = document.getElementById("ventaProductosBody");
        tbody.innerHTML = "";
        sale.productos.forEach(function (p) {
            const tr = document.createElement("tr");
            const sub = (p.cantidad || 1) * (p.precio || 0);
            tr.innerHTML =
                '<td>' +
                    '<div class="d-flex align-items-center gap-3">' +
                        '<span class="icono-producto"><i class="bi ' + (p.icono || "bi-box") + '"></i></span>' +
                        '<div>' +
                            '<span class="nombre-producto d-block">' + p.nombre + '</span>' +
                            '<span class="codigo-producto">COD: ' + (p.codigo || "PRO-001") + '</span>' +
                        '</div>' +
                    '</div>' +
                '</td>' +
                '<td class="text-center fw-bold">' + p.cantidad + '</td>' +
                '<td class="text-end">' + window.AgroGest.formatShortCOP(p.precio) + '</td>' +
                '<td class="text-end fw-bold">' + window.AgroGest.formatShortCOP(sub) + '</td>';
            tbody.appendChild(tr);
        });

        document.getElementById("ventaSubtotal").textContent = window.AgroGest.formatShortCOP(sale.subtotal);
        document.getElementById("ventaDescuento").textContent = "-" + window.AgroGest.formatShortCOP(sale.descuento || 0);
        document.getElementById("ventaTotalFinal").textContent = window.AgroGest.formatCOP(sale.total);

        const btnImprimir = document.getElementById("btnImprimirFactura");
        const btnDescargar = document.getElementById("btnDescargarComprobante");

        if (btnImprimir) {
            btnImprimir.addEventListener("click", function () {
                window.print();
            });
        }

        if (btnDescargar) {
            btnDescargar.addEventListener("click", function (event) {
                event.preventDefault();
                if (!window.AgroGestPDF) {
                    window.print();
                    return;
                }

                const bodyRows = sale.productos.map(function (p) {
                    const qty = Number(p.cantidad) || 1;
                    const price = Number(p.precio) || 0;
                    return [
                        p.codigo || "-",
                        p.nombre,
                        String(qty),
                        window.AgroGest.formatShortCOP(price),
                        window.AgroGest.formatShortCOP(qty * price)
                    ];
                });

                const ok = window.AgroGestPDF.exportTablePdf({
                    title: "COMPROBANTE DE VENTA",
                    subtitle: "Factura #" + sale.id,
                    filename: "comprobante-" + sale.id + ".pdf",
                    meta: [
                        ["N.º Factura", "#" + sale.id],
                        ["Fecha / Hora", sale.fecha + " " + sale.hora],
                        ["Cliente", sale.cliente],
                        ["Documento", sale.documento],
                        ["Teléfono", sale.telefono],
                        ["Correo", sale.correo],
                        ["Método de pago", sale.pago],
                        ["Estado", sale.estado]
                    ],
                    head: ["Código", "Producto", "Cant.", "Precio Unit.", "Subtotal"],
                    body: bodyRows,
                    columnStyles: {
                        2: { halign: "center" },
                        3: { halign: "right" },
                        4: { halign: "right" }
                    },
                    totals: [
                        { label: "Subtotal:", value: window.AgroGest.formatShortCOP(sale.subtotal) },
                        { label: "Descuento:", value: "-" + window.AgroGest.formatShortCOP(sale.descuento || 0) },
                        { label: "IVA (19%):", value: "Incluido" },
                        { label: "TOTAL PAGADO:", value: window.AgroGest.formatCOP(sale.total), bold: true }
                    ],
                    note: sale.observaciones ? "Observaciones: " + sale.observaciones : "Gracias por su compra en AgroGest Distribuciones."
                });

                if (ok) {
                    window.AgroGest.showToast("Comprobante PDF descargado: comprobante-" + sale.id + ".pdf", "success");
                }
            });
        }
    });
})();
