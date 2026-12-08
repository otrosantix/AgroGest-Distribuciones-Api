/* =========================================================
   AgroGest Distribuciones - Detalle de Pedido (detalle-pedido.js)
   ========================================================= */

(function () {
    "use strict";

    const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

    const DEFAULT_ORDERS = {
        "PED-0052": {
            id: "PED-0052",
            proveedor: "AgroPro S.A.S.",
            nit: "901.234.567-8",
            correo: "compras@agropro.com",
            telefono: "+57 601 555 2020",
            fecha: "15 Ago 2026",
            hora: "10:20 AM",
            entrega: "22 Ago 2026",
            estado: "pendiente",
            insumos: [
                { nombre: "Fertilizante NPK 15-15-15", codigo: "PRO-010", cantidad: 50, unidad: "Kg", precio: 25000, icono: "fa-droplet" },
                { nombre: "Semilla de Maíz Híbrida", codigo: "PRO-001", cantidad: 240, unidad: "Kg", precio: 5000, icono: "fa-seedling" }
            ]
        },
        "PED-0051": {
            id: "PED-0051",
            proveedor: "Semillas del Campo",
            nit: "800.123.456-3",
            correo: "ventas@semillascampo.com",
            telefono: "+57 601 555 1212",
            fecha: "12 Ago 2026",
            hora: "04:15 PM",
            entrega: "19 Ago 2026",
            estado: "transito",
            insumos: [
                { nombre: "Semilla de Maíz Híbrida", codigo: "PRO-001", cantidad: 150, unidad: "Kg", precio: 5000, icono: "fa-seedling" },
                { nombre: "Abono Orgánico", codigo: "PRO-002", cantidad: 40, unidad: "Kg", precio: 2500, icono: "fa-leaf" }
            ]
        },
        "PED-0049": {
            id: "PED-0049",
            proveedor: "Fertilizantes Nacionales",
            nit: "903.987.654-3",
            correo: "contacto@fertinacionales.com",
            telefono: "+57 601 555 9090",
            fecha: "08 Ago 2026",
            hora: "09:00 AM",
            entrega: "12 Ago 2026",
            estado: "entregado",
            insumos: [
                { nombre: "Fertilizante Líquido", codigo: "PRO-013", cantidad: 100, unidad: "L", precio: 24500, icono: "fa-droplet" },
                { nombre: "Urea Agrícola", codigo: "PRO-018", cantidad: 70, unidad: "Kg", precio: 10000, icono: "fa-box" }
            ]
        },
        "PED-0047": {
            id: "PED-0047",
            proveedor: "AgroPro S.A.S.",
            nit: "901.234.567-8",
            correo: "compras@agropro.com",
            telefono: "+57 601 555 2020",
            fecha: "28 Jul 2026",
            hora: "11:30 AM",
            entrega: "Cancelado",
            estado: "cancelado",
            insumos: [
                { nombre: "Pulverizadora Manual", codigo: "PRO-052", cantidad: 10, unidad: "Unidades", precio: 92000, icono: "fa-spray-can" },
                { nombre: "Kit de Boquillas", codigo: "PRO-055", cantidad: 35, unidad: "Unidades", precio: 10000, icono: "fa-toolbox" }
            ]
        }
    };

    const STATUS_BADGE = {
        pendiente: { cls: "estado-pendiente", icon: "fa-regular fa-clock",        text: "Pendiente" },
        cotizado:  { cls: "estado-pendiente", icon: "fa-regular fa-file",         text: "Cotizado" },
        transito:  { cls: "estado-transito",  icon: "fa-solid fa-truck-fast",     text: "En tránsito" },
        entregado: { cls: "estado-entregado", icon: "fa-solid fa-check",          text: "Entregado" },
        cancelado: { cls: "estado-cancelado", icon: "fa-regular fa-circle-xmark", text: "Cancelado" }
    };

    const API_TO_UI_STATUS = {
        COTIZADO: "pendiente",
        EN_TRANSITO: "transito",
        RECIBIDO: "entregado",
        CANCELADO: "cancelado"
    };

    const UI_TO_API_STATUS = {
        pendiente: "COTIZADO",
        cotizado: "COTIZADO",
        transito: "EN_TRANSITO",
        entregado: "RECIBIDO",
        cancelado: "CANCELADO"
    };

    function applyStatusBadge(statusKey) {
        const meta = STATUS_BADGE[statusKey] || STATUS_BADGE.transito;
        const badge = document.getElementById("badge-estado");
        const icon = document.getElementById("badge-icono");
        const text = document.getElementById("badge-texto");

        if (badge) badge.className = "badge-estado " + meta.cls;
        if (icon) icon.className = meta.icon;
        if (text) text.textContent = meta.text;
    }

    function formatApiOrder(o) {
        const d = new Date(o.fecha);
        const day = String(d.getDate()).padStart(2, "0");
        const fechaStr = day + " " + MESES[d.getMonth()] + " " + d.getFullYear();
        const horaStr = d.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
        return {
            idPedido: o.idPedido,
            id: "PED-" + String(o.idPedido).padStart(5, "0"),
            proveedor: o.nombreProveedor || "Proveedor",
            nit: o.nitProveedor || ("ID #" + (o.idProveedor || "-")),
            correo: o.correoProveedor || "Sin correo",
            telefono: o.telefonoProveedor || "Sin teléfono",
            fecha: fechaStr,
            hora: horaStr,
            entrega: o.fechaEntrega || "Por confirmar",
            estado: API_TO_UI_STATUS[o.estado] || "pendiente",
            insumos: Array.isArray(o.detalles) ? o.detalles.map(function (det) {
                return {
                    nombre: det.nombreProducto,
                    codigo: det.codigoProducto,
                    cantidad: det.cantidad,
                    unidad: "Unidades",
                    precio: det.precioUnitario,
                    icono: "fa-box"
                };
            }) : []
        };
    }

    document.addEventListener("DOMContentLoaded", async function () {
        const params = new URLSearchParams(window.location.search);
        const requestedId = (params.get("id") || "PED-0051").replace("#", "");

        let order = null;
        if (/^\d+$/.test(requestedId)) {
            try {
                const res = await fetch("/api/pedidos/" + encodeURIComponent(requestedId));
                if (res.ok) {
                    const apiOrder = await res.json();
                    order = formatApiOrder(apiOrder);
                }
            } catch (_) { /* fallback local */ }
        }

        if (!order) {
            const extraOrders = window.AgroGest.getStore("agrogest_pedidos_extra", []);
            const extraMatch = Array.isArray(extraOrders)
                ? extraOrders.find(function (o) { return o.id === requestedId; })
                : null;
            order = extraMatch || DEFAULT_ORDERS[requestedId] || DEFAULT_ORDERS["PED-0051"];
        }

        const savedStates = window.AgroGest.getStore("agrogest_pedidos_estados", {});
        let currentStatus = order.idPedido ? order.estado : (savedStates[order.id] || order.estado || "transito");
        const normalizedSelectStatus = currentStatus === "cotizado" ? "pendiente" : currentStatus;

        document.title = "Detalle del pedido #" + order.id + " - AgroGest";
        document.getElementById("migaPedido").textContent = "Detalle de pedido #" + order.id;
        document.getElementById("tituloPedidoCodigo").textContent = "#" + order.id;
        document.getElementById("pedidoFecha").textContent = order.fecha;
        document.getElementById("pedidoHora").textContent = order.hora;
        document.getElementById("pedidoEntrega").textContent = order.entrega;
        document.getElementById("proveedorNombre").innerHTML = '<i class="fa-regular fa-building icono-dorado"></i> ' + order.proveedor;
        document.getElementById("proveedorNit").textContent = "NIT: " + order.nit;
        document.getElementById("proveedorCorreo").textContent = order.correo;
        document.getElementById("proveedorTelefono").textContent = order.telefono;

        const tbody = document.querySelector("#tabla-insumos tbody");
        tbody.innerHTML = "";

        let total = 0;
        order.insumos.forEach(function (item) {
            const sub = (item.cantidad || 0) * (item.precio || 0);
            total += sub;

            const tr = document.createElement("tr");
            tr.dataset.cantidad = item.cantidad;
            tr.dataset.precio = item.precio;

            tr.innerHTML =
                '<td>' +
                    '<div class="insumo">' +
                        '<div class="icono-insumo"><i class="fa-solid ' + (item.icono || "fa-box") + '"></i></div>' +
                        '<div>' +
                            '<strong>' + item.nombre + '</strong>' +
                            '<small>Cód: ' + (item.codigo || "PRO-001") + '</small>' +
                        '</div>' +
                    '</div>' +
                '</td>' +
                '<td class="num">' + item.cantidad + ' ' + (item.unidad || "Unidades") + '</td>' +
                '<td class="num">' + window.AgroGest.formatShortCOP(item.precio) + '</td>' +
                '<td class="num subtotal"><strong>' + window.AgroGest.formatShortCOP(sub) + '</strong></td>';

            tbody.appendChild(tr);
        });

        document.getElementById("total-productos").textContent = order.insumos.length + (order.insumos.length === 1 ? " producto" : " productos");
        document.getElementById("total-tarjeta").textContent = window.AgroGest.formatCOP(total);
        document.getElementById("subtotal-general").textContent = window.AgroGest.formatShortCOP(total);
        document.getElementById("total-final").textContent = window.AgroGest.formatCOP(total);

        const selectEstado = document.getElementById("estado-pedido");
        const btnVolver = document.getElementById("btn-volver");
        const btnExportar = document.getElementById("btn-exportar");
        const btnGuardar = document.getElementById("btn-guardar");

        function lockIfFinalized(statusKey) {
            if (statusKey === "entregado" || statusKey === "cancelado") {
                if (selectEstado) selectEstado.disabled = true;
                if (btnGuardar) btnGuardar.disabled = true;
            }
        }

        if (selectEstado) {
            selectEstado.value = normalizedSelectStatus;
        }
        applyStatusBadge(currentStatus);
        lockIfFinalized(currentStatus);

        if (btnVolver) {
            btnVolver.addEventListener("click", function () {
                window.location.href = "control-pedidos.html";
            });
        }

        if (btnExportar) {
            btnExportar.addEventListener("click", function () {
                if (!window.AgroGestPDF) {
                    window.print();
                    return;
                }

                const bodyRows = order.insumos.map(function (it) {
                    const qty = Number(it.cantidad) || 0;
                    const price = Number(it.precio) || 0;
                    return [
                        it.codigo || "-",
                        it.nombre,
                        qty + " " + (it.unidad || "Uds"),
                        window.AgroGest.formatShortCOP(price),
                        window.AgroGest.formatShortCOP(qty * price)
                    ];
                });

                const ok = window.AgroGestPDF.exportTablePdf({
                    title: "ORDEN DE PEDIDO",
                    subtitle: "Pedido #" + order.id,
                    filename: "orden-pedido-" + order.id + ".pdf",
                    meta: [
                        ["N.º Pedido", "#" + order.id],
                        ["Estado", (STATUS_BADGE[currentStatus] && STATUS_BADGE[currentStatus].text) || currentStatus],
                        ["Proveedor", order.proveedor],
                        ["NIT", order.nit],
                        ["Correo", order.correo],
                        ["Teléfono", order.telefono],
                        ["Fecha solicitud", order.fecha + " " + order.hora],
                        ["Entrega estimada", order.entrega]
                    ],
                    head: ["Código", "Insumo / Producto", "Cantidad", "Precio Unit.", "Subtotal"],
                    body: bodyRows,
                    columnStyles: {
                        2: { halign: "center" },
                        3: { halign: "right" },
                        4: { halign: "right" }
                    },
                    totals: [
                        { label: "Subtotal:", value: window.AgroGest.formatShortCOP(total) },
                        { label: "IVA (19%):", value: "Incluido" },
                        { label: "TOTAL PEDIDO:", value: window.AgroGest.formatCOP(total), bold: true }
                    ],
                    note: "Documento generado desde AgroGest Distribuciones."
                });

                if (ok) {
                    window.AgroGest.showToast("PDF exportado: orden-pedido-" + order.id + ".pdf", "success");
                }
            });
        }

        if (btnGuardar && selectEstado) {
            btnGuardar.addEventListener("click", async function () {
                const chosen = selectEstado.value;
                const apiEstado = UI_TO_API_STATUS[chosen] || "COTIZADO";

                if (order.idPedido) {
                    try {
                        const res = await fetch(
                            "/api/pedidos/" + encodeURIComponent(order.idPedido) + "/estado?estado=" + encodeURIComponent(apiEstado),
                            { method: "PUT" }
                        );
                        if (!res.ok) {
                            const err = await res.json().catch(function () { return {}; });
                            window.AgroGest.showToast(err.message || "Error al actualizar el estado del pedido.", "error");
                            return;
                        }
                        applyStatusBadge(chosen);
                        lockIfFinalized(chosen);
                        if (chosen === "entregado") {
                            window.AgroGest.showToast("Pedido marcado como Entregado. Los productos se sumaron automáticamente al inventario.", "success");
                        } else {
                            window.AgroGest.showToast("Estado del pedido actualizado a: " + STATUS_BADGE[chosen].text, "success");
                        }
                        return;
                    } catch (_) { /* fallback local */ }
                }

                applyStatusBadge(chosen);
                const map = window.AgroGest.getStore("agrogest_pedidos_estados", {});
                map[order.id] = chosen;
                window.AgroGest.setStore("agrogest_pedidos_estados", map);
                window.AgroGest.showToast("Estado del pedido actualizado a: " + STATUS_BADGE[chosen].text, "success");
            });
        }
    });
})();
