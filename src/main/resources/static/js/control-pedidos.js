/* =========================================================
   AgroGest Distribuciones - Control de Pedidos (control-pedidos.js)
   ========================================================= */

(function () {
    "use strict";

    const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

    const STATUS_META = {
        cotizado:    { label: "Cotizado",    cls: "cotizado",    icon: "fa-regular fa-file" },
        transito:    { label: "En tránsito", cls: "en-transito", icon: "fa-solid fa-truck" },
        entregado:   { label: "Recibido",    cls: "recibido",    icon: "fa-solid fa-check" },
        cancelado:   { label: "Cancelado",   cls: "cancelado",   icon: "fa-regular fa-circle-xmark" }
    };

    const API_ESTADO_MAP = {
        COTIZADO: "cotizado",
        EN_TRANSITO: "transito",
        RECIBIDO: "entregado",
        CANCELADO: "cancelado"
    };

    function statusKeyFromClass(span) {
        if (!span) return "cotizado";
        if (span.classList.contains("en-transito")) return "transito";
        if (span.classList.contains("recibido")) return "entregado";
        if (span.classList.contains("cancelado")) return "cancelado";
        return "cotizado";
    }

    function formatApiOrder(o) {
        const d = new Date(o.fecha);
        const day = String(d.getDate()).padStart(2, "0");
        const fechaStr = day + " " + MESES[d.getMonth()] + " " + d.getFullYear();
        const horaStr = d.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
        return {
            id: "PED-" + String(o.idPedido).padStart(5, "0"),
            idPedido: o.idPedido,
            proveedor: o.nombreProveedor || "Proveedor",
            nit: o.nitProveedor || ("ID #" + (o.idProveedor || "-")),
            fecha: fechaStr,
            hora: horaStr,
            estado: API_ESTADO_MAP[o.estado] || "cotizado",
            insumos: Array.isArray(o.detalles) ? o.detalles : [],
            total: Number(o.total) || 0
        };
    }

    function createExtraOrderRow(order) {
        const meta = STATUS_META[order.estado] || STATUS_META.cotizado;
        const tr = document.createElement("tr");
        const detailId = order.idPedido ? String(order.idPedido) : order.id;
        tr.dataset.id = detailId;
        tr.dataset.estado = meta.cls;

        tr.innerHTML =
            '<td class="num-pedido">#' + order.id + '</td>' +
            '<td>' +
                '<span class="dato-fuerte">' + order.proveedor + '</span>' +
                '<span class="dato-suave">NIT: ' + (order.nit || "900.000.000-1") + '</span>' +
            '</td>' +
            '<td>' +
                '<span class="dato-fuerte">' + order.fecha + '</span>' +
                '<span class="dato-suave">' + order.hora + '</span>' +
            '</td>' +
            '<td>' +
                '<span class="dato-fuerte">' + order.insumos.length + (order.insumos.length === 1 ? ' insumo' : ' insumos') + '</span>' +
                '<a href="detalle-pedido.html?id=' + encodeURIComponent(detailId) + '" class="ver-detalle">Ver detalle</a>' +
            '</td>' +
            '<td class="total">' + window.AgroGest.formatCOP(order.total) + '</td>' +
            '<td><span class="estado-pedido ' + meta.cls + '"><i class="' + meta.icon + '"></i> ' + meta.label + '</span></td>' +
            '<td class="col-acciones"><a href="detalle-pedido.html?id=' + encodeURIComponent(detailId) + '" class="btn-ver"><i class="fa-regular fa-eye"></i> Ver</a></td>';

        return tr;
    }

    document.addEventListener("DOMContentLoaded", async function () {
        const campoBusqueda = document.getElementById("campo-busqueda");
        const botonesFiltro = document.querySelectorAll(".chip-filtro");
        const mensajeVacio = document.getElementById("sin-resultados");
        const tbody = document.querySelector("#tabla-pedidos tbody");
        const formulario = campoBusqueda ? campoBusqueda.closest("form") : null;

        if (!tbody) return;

        let apiProducts = [];
        let apiProviders = [];
        try {
            const [resOrders, resProvs, resProds] = await Promise.all([
                fetch("/api/pedidos"),
                fetch("/api/proveedores"),
                fetch("/api/productos")
            ]);
            if (resOrders.ok) {
                const orders = await resOrders.json();
                if (Array.isArray(orders)) {
                    orders.slice().reverse().forEach(function (o) {
                        tbody.insertBefore(createExtraOrderRow(formatApiOrder(o)), tbody.firstChild);
                    });
                }
            }
            if (resProvs.ok) apiProviders = await resProvs.json();
            if (resProds.ok) apiProducts = await resProds.json();
        } catch (_) {
            const extraOrders = window.AgroGest.getStore("agrogest_pedidos_extra", []);
            if (Array.isArray(extraOrders)) {
                extraOrders.slice().reverse().forEach(function (order) {
                    tbody.insertBefore(createExtraOrderRow(order), tbody.firstChild);
                });
            }
        }

        const savedStates = window.AgroGest.getStore("agrogest_pedidos_estados", {});
        tbody.querySelectorAll("tr").forEach(function (tr) {
            const id = tr.dataset.id;
            if (id && savedStates[id] && STATUS_META[savedStates[id]]) {
                const meta = STATUS_META[savedStates[id]];
                const span = tr.querySelector(".estado-pedido");
                if (span) {
                    span.className = "estado-pedido " + meta.cls;
                    span.innerHTML = '<i class="' + meta.icon + '"></i> ' + meta.label;
                    tr.dataset.estado = meta.cls;
                }
            }
        });

        let activeFilter = "todos";

        function updateCounters() {
            const rows = Array.from(tbody.querySelectorAll("tr"));
            let pendientes = 0;
            let transito = 0;
            let recibidos = 0;

            rows.forEach(function (row) {
                const key = statusKeyFromClass(row.querySelector(".estado-pedido"));
                if (key === "cotizado") pendientes += 1;
                else if (key === "transito") transito += 1;
                else if (key === "entregado") recibidos += 1;
            });

            const elPend = document.getElementById("statPendientes");
            const elTran = document.getElementById("statTransito");
            const elReci = document.getElementById("statRecibidos");
            const elTotal = document.getElementById("statTotal");

            if (elPend) elPend.textContent = pendientes;
            if (elTran) elTran.textContent = transito;
            if (elReci) elReci.textContent = recibidos;
            if (elTotal) elTotal.textContent = rows.length;
        }

        function filtrarPedidos() {
            const texto = campoBusqueda ? campoBusqueda.value.toLowerCase().trim() : "";
            const filas = tbody.querySelectorAll("tr");
            let visibles = 0;

            filas.forEach(function (fila) {
                const matchText = !texto || fila.textContent.toLowerCase().includes(texto);
                const rowEstado = fila.dataset.estado || "";
                const matchEstado = activeFilter === "todos" || rowEstado === activeFilter;
                const coincide = matchText && matchEstado;

                fila.style.display = coincide ? "" : "none";
                if (coincide) visibles += 1;
            });

            if (mensajeVacio) {
                mensajeVacio.hidden = visibles > 0;
            }
        }

        if (formulario) {
            formulario.addEventListener("submit", function (evento) {
                evento.preventDefault();
                filtrarPedidos();
            });
        }

        if (campoBusqueda) {
            campoBusqueda.addEventListener("input", filtrarPedidos);
        }

        botonesFiltro.forEach(function (btn) {
            btn.addEventListener("click", function () {
                botonesFiltro.forEach(function (b) { b.classList.remove("active"); });
                btn.classList.add("active");
                activeFilter = btn.dataset.filtro || "todos";
                if (activeFilter === "todos" && campoBusqueda) {
                    campoBusqueda.value = "";
                }
                filtrarPedidos();
            });
        });

        // -------- Modal Nuevo Pedido (productos reales filtrados por proveedor) --------
        const formNuevoPedido = document.getElementById("formNuevoPedido");
        const modalEl = document.getElementById("modalNuevoPedido");
        const selectProv = document.getElementById("pedidoProveedor");
        const selectProd = document.getElementById("pedidoProducto");
        const inputCant = document.getElementById("pedidoCantidad");
        const inputPrecio = document.getElementById("pedidoPrecio");
        const btnAddItem = document.getElementById("btnAgregarProductoPedido");
        const tablaItems = document.getElementById("tablaItemsPedido");
        const emptyItemsMsg = document.getElementById("sinItemsPedido");
        const totalTexto = document.getElementById("pedidoTotalTexto");
        const ayudaProv = document.getElementById("ayudaProductosProveedor");
        const inputFechaEntrega = document.getElementById("pedidoFechaEntrega");
        const inputObs = document.getElementById("pedidoObservaciones");

        let orderItems = [];

        if (inputFechaEntrega) {
            inputFechaEntrega.min = new Date().toISOString().split("T")[0];
        }

        if (selectProv && Array.isArray(apiProviders) && apiProviders.length > 0) {
            selectProv.innerHTML = '<option value="" selected disabled>Selecciona un proveedor...</option>';
            apiProviders.forEach(function (p) {
                const opt = document.createElement("option");
                opt.value = String(p.idProveedor);
                opt.dataset.nombre = p.nombreEmpresa;
                opt.dataset.nit = p.nit || "";
                opt.textContent = p.nombreEmpresa + (p.nit ? " (NIT: " + p.nit + ")" : "");
                selectProv.appendChild(opt);
            });
        }

        function renderOrderItems() {
            if (!tablaItems) return;
            tablaItems.innerHTML = "";
            let total = 0;

            orderItems.forEach(function (it, idx) {
                const sub = it.cantidad * it.precioUnitario;
                total += sub;
                const tr = document.createElement("tr");
                tr.innerHTML =
                    '<td><strong class="d-block small">' + it.nombre + '</strong><small class="text-muted">' + it.codigo + '</small></td>' +
                    '<td class="text-center">' + it.cantidad + '</td>' +
                    '<td class="text-end">' + window.AgroGest.formatShortCOP(it.precioUnitario) + '</td>' +
                    '<td class="text-end fw-bold">' + window.AgroGest.formatShortCOP(sub) + '</td>' +
                    '<td class="text-center"><button type="button" class="btn btn-sm btn-outline-danger btn-quitar-item" data-idx="' + idx + '"><i class="bi bi-trash3"></i></button></td>';
                tablaItems.appendChild(tr);
            });

            if (emptyItemsMsg) emptyItemsMsg.hidden = orderItems.length > 0;
            if (totalTexto) totalTexto.textContent = window.AgroGest.formatCOP(total);

            tablaItems.querySelectorAll(".btn-quitar-item").forEach(function (btn) {
                btn.addEventListener("click", function () {
                    orderItems.splice(Number(btn.dataset.idx), 1);
                    renderOrderItems();
                });
            });
        }

        if (selectProv && selectProd) {
            selectProv.addEventListener("change", function () {
                const provId = Number(selectProv.value);
                orderItems = [];
                renderOrderItems();

                const prodsDelProveedor = apiProducts.filter(function (pr) {
                    return Number(pr.idProveedor) === provId;
                });

                selectProd.innerHTML = "";
                if (prodsDelProveedor.length === 0) {
                    selectProd.innerHTML = '<option value="" selected disabled>Este proveedor no tiene productos registrados</option>';
                    selectProd.disabled = true;
                    if (btnAddItem) btnAddItem.disabled = true;
                    if (inputPrecio) inputPrecio.value = "";
                    if (ayudaProv) ayudaProv.textContent = "Este proveedor aún no tiene productos asociados en tu catálogo.";
                    return;
                }

                selectProd.innerHTML = '<option value="" selected disabled>Selecciona un producto...</option>';
                prodsDelProveedor.forEach(function (pr) {
                    const opt = document.createElement("option");
                    opt.value = String(pr.idProducto);
                    opt.dataset.codigo = pr.codigo;
                    opt.dataset.nombre = pr.nombre;
                    opt.dataset.precioCompra = String(pr.precioCompra || 0);
                    opt.textContent = pr.codigo + " - " + pr.nombre + " (Stock actual: " + (pr.stockActual || 0) + ")";
                    selectProd.appendChild(opt);
                });

                selectProd.disabled = false;
                if (btnAddItem) btnAddItem.disabled = false;
                if (inputPrecio) inputPrecio.value = "";
                if (ayudaProv) ayudaProv.textContent = "Mostrando " + prodsDelProveedor.length + " producto(s) suministrados por este proveedor.";
            });

            selectProd.addEventListener("change", function () {
                const opt = selectProd.options[selectProd.selectedIndex];
                if (opt && opt.dataset.precioCompra && inputPrecio) {
                    inputPrecio.value = opt.dataset.precioCompra;
                }
            });
        }

        if (btnAddItem) {
            btnAddItem.addEventListener("click", function () {
                if (!selectProd || !selectProd.value) {
                    window.AgroGest.showToast("Selecciona un producto del proveedor.", "error");
                    return;
                }
                const opt = selectProd.options[selectProd.selectedIndex];
                const idProducto = Number(selectProd.value);
                const cantidad = Number(inputCant ? inputCant.value : 0);
                const precioUnitario = Number(inputPrecio ? inputPrecio.value : 0);

                if (cantidad <= 0 || precioUnitario <= 0) {
                    window.AgroGest.showToast("Ingresa una cantidad y precio unitario válidos.", "error");
                    return;
                }

                const existing = orderItems.find(function (it) { return it.idProducto === idProducto; });
                if (existing) {
                    existing.cantidad += cantidad;
                    existing.precioUnitario = precioUnitario;
                } else {
                    orderItems.push({
                        idProducto: idProducto,
                        codigo: opt.dataset.codigo || "",
                        nombre: opt.dataset.nombre || opt.textContent,
                        cantidad: cantidad,
                        precioUnitario: precioUnitario
                    });
                }

                renderOrderItems();
                selectProd.selectedIndex = 0;
                if (inputCant) inputCant.value = "10";
                if (inputPrecio) inputPrecio.value = "";
            });
        }

        if (formNuevoPedido && modalEl) {
            formNuevoPedido.addEventListener("submit", async function (event) {
                event.preventDefault();
                if (!selectProv || !selectProv.value) {
                    formNuevoPedido.classList.add("was-validated");
                    window.AgroGest.showToast("Selecciona un proveedor.", "error");
                    return;
                }

                if (orderItems.length === 0) {
                    window.AgroGest.showToast("Agrega al menos un producto del proveedor al pedido.", "error");
                    return;
                }

                const idProveedor = Number(selectProv.value);
                const idUsuario = Number(sessionStorage.getItem("agrogest_usuario_id") || "1");

                try {
                    const res = await fetch("/api/pedidos", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            idProveedor: idProveedor,
                            idUsuario: idUsuario,
                            fechaEntrega: inputFechaEntrega && inputFechaEntrega.value ? inputFechaEntrega.value : null,
                            observaciones: inputObs ? inputObs.value.trim() : "",
                            detalles: orderItems.map(function (it) {
                                return {
                                    idProducto: it.idProducto,
                                    cantidad: it.cantidad,
                                    precioUnitario: it.precioUnitario
                                };
                            })
                        })
                    });

                    if (!res.ok) {
                        const err = await res.json().catch(function () { return {}; });
                        window.AgroGest.showToast(err.message || "Error al registrar el pedido.", "error");
                        return;
                    }

                    const created = await res.json();
                    const formatted = formatApiOrder(created);
                    tbody.insertBefore(createExtraOrderRow(formatted), tbody.firstChild);
                    updateCounters();
                    filtrarPedidos();

                    orderItems = [];
                    renderOrderItems();
                    formNuevoPedido.reset();
                    formNuevoPedido.classList.remove("was-validated");
                    if (selectProd) {
                        selectProd.innerHTML = '<option value="" selected>Primero selecciona un proveedor...</option>';
                        selectProd.disabled = true;
                    }
                    if (btnAddItem) btnAddItem.disabled = true;
                    bootstrap.Modal.getInstance(modalEl).hide();
                    window.AgroGest.showToast("Pedido #" + formatted.id + " guardado en MySQL.", "success");
                } catch (_) {
                    window.AgroGest.showToast("No se pudo conectar con el servidor para guardar el pedido.", "error");
                }
            });
        }

        renderOrderItems();
        updateCounters();
    });
})();
