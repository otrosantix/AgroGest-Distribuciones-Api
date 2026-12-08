/* =========================================================
   AgroGest Distribuciones - Nueva Venta (nueva-venta.js)
   ========================================================= */

(function () {
    "use strict";

    const DEFAULT_CLIENTS = [
        { idCliente: null, nombre: "Carlos Rodríguez", documento: "CC 1.234.567.890", telefono: "300 123 4567", correo: "carlos.rodriguez@gmail.com" },
        { idCliente: null, nombre: "María González", documento: "CC 1.098.765.432", telefono: "310 456 7890", correo: "maria.gonzalez@gmail.com" },
        { idCliente: null, nombre: "Pedro Martínez", documento: "CC 1.112.223.334", telefono: "312 789 0123", correo: "pedro.martinez@gmail.com" },
        { idCliente: null, nombre: "Laura Hernández", documento: "CC 1.024.568.789", telefono: "315 321 6549", correo: "laura.hernandez@gmail.com" },
        { idCliente: null, nombre: "Jorge Ramírez", documento: "CC 1.045.667.889", telefono: "320 654 9871", correo: "jorge.ramirez@gmail.com" }
    ];

    async function loadClients() {
        try {
            const res = await fetch("/api/clientes");
            if (res.ok) {
                const apiList = await res.json();
                if (Array.isArray(apiList) && apiList.length > 0) {
                    return apiList.map(function (c) {
                        return {
                            idCliente: c.idCliente,
                            nombre: (c.nombres + " " + c.apellidos).trim(),
                            documento: (c.tipoDocumento || "CC") + " " + (c.numeroDocumento || ""),
                            telefono: c.celular || "Sin teléfono",
                            correo: c.correo || "Sin correo"
                        };
                    });
                }
            }
        } catch (_) { /* fallback local */ }

        const extraClients = window.AgroGest.getStore("agrogest_clientes", []);
        return DEFAULT_CLIENTS.concat(Array.isArray(extraClients) ? extraClients : []);
    }

    async function loadCatalog() {
        try {
            const res = await fetch("/api/productos");
            if (res.ok) {
                const apiList = await res.json();
                if (Array.isArray(apiList) && apiList.length > 0) {
                    return apiList.map(function (p) {
                        const rawCat = (p.categoria || "GENERAL").toLowerCase();
                        return {
                            idProducto: p.idProducto,
                            codigo: p.codigo,
                            nombre: p.nombre,
                            categoria: rawCat.charAt(0).toUpperCase() + rawCat.slice(1),
                            precio: Number(p.precioVenta) || 0,
                            disponibles: Number(p.stockActual) || 0,
                            unidad: p.unidad || "Unidad",
                            icono: p.icono || "bi-box-seam"
                        };
                    });
                }
            }
        } catch (_) { /* fallback local */ }

        const stockMap = window.AgroGest.getStockMap();
        const baseMap = window.AgroGest.DEFAULT_INVENTORY || {};
        return Object.keys(baseMap).map(function (code) {
            const p = baseMap[code];
            const rawCat = (p.categoria || "GENERAL").toLowerCase();
            return {
                idProducto: null,
                codigo: p.codigo,
                nombre: p.nombre,
                categoria: rawCat.charAt(0).toUpperCase() + rawCat.slice(1),
                precio: p.precio,
                disponibles: stockMap[code] !== undefined ? Number(stockMap[code]) : p.stockInicial,
                unidad: p.unidad,
                icono: p.icono
            };
        });
    }

    document.addEventListener("DOMContentLoaded", async function () {
        const selectCliente = document.getElementById("selectCliente");
        const tarjetaCliente = document.getElementById("clienteElegido");
        const btnQuitarCliente = document.getElementById("btnQuitarCliente");
        const tbody = document.getElementById("tablaProductosVenta");
        const emptyRowsMsg = document.getElementById("sinProductosVenta");
        const inputBuscarProd = document.getElementById("buscarProductoVenta");
        const selectCat = document.getElementById("categoriaProductoVenta");
        const selectProd = document.getElementById("selectProductoVenta");
        const btnAgregarProd = document.getElementById("btnAgregarProducto");
        const inputDescuento = document.getElementById("descuento");
        const inputObs = document.getElementById("observaciones");
        const btnGuardarTop = document.getElementById("btnGuardarVentaTop");
        const btnConfirmar = document.getElementById("btnConfirmarVenta");

        if (!tbody) return;

        // Pantalla arranca completamente limpia (sin cliente ni productos preseleccionados)
        let selectedClient = null;
        const clients = await loadClients();
        const catalog = await loadCatalog();

        // Verificar si la caja de hoy está cerrada
        try {
            const resCaja = await fetch("/api/cierres-caja/estado");
            if (resCaja.ok) {
                const estadoCaja = await resCaja.json();
                if (estadoCaja.cerrada) {
                    if (btnGuardarTop) btnGuardarTop.disabled = true;
                    if (btnConfirmar) btnConfirmar.disabled = true;
                    window.AgroGest.showToast("La caja de hoy está cerrada. Reábrela en Control de Ventas para vender.", "error");
                }
            }
        } catch (_) { /* sin servidor */ }

        if (selectCliente) {
            selectCliente.innerHTML = '<option value="" selected>Buscar cliente por nombre o documento...</option>';
            clients.forEach(function (c, idx) {
                const opt = document.createElement("option");
                opt.value = String(idx);
                opt.textContent = c.nombre + " - " + c.documento;
                selectCliente.appendChild(opt);
            });

            selectCliente.addEventListener("change", function () {
                if (selectCliente.value === "") {
                    selectedClient = null;
                } else {
                    selectedClient = clients[Number(selectCliente.value)] || null;
                }
                renderSelectedClient();
            });
        }

        function renderSelectedClient() {
            if (!tarjetaCliente) return;
            if (!selectedClient) {
                tarjetaCliente.hidden = true;
                return;
            }
            tarjetaCliente.hidden = false;
            document.getElementById("clienteNombre").textContent = selectedClient.nombre;
            document.getElementById("clienteDoc").textContent = selectedClient.documento;
            document.getElementById("clienteTel").innerHTML = '<i class="bi bi-telephone me-1"></i> ' + (selectedClient.telefono || "Sin teléfono");
            document.getElementById("clienteCorreo").innerHTML = '<i class="bi bi-envelope me-1"></i> ' + (selectedClient.correo || "Sin correo");
        }

        if (btnQuitarCliente) {
            btnQuitarCliente.addEventListener("click", function () {
                selectedClient = null;
                if (selectCliente) selectCliente.value = "";
                renderSelectedClient();
            });
        }

        renderSelectedClient();

        function recalcTotals() {
            const rows = tbody.querySelectorAll("tr");
            let subtotal = 0;

            rows.forEach(function (row) {
                const price = Number(row.dataset.precio || 0);
                const qty = Number(row.querySelector(".stepper-valor").textContent || 1);
                const rowSub = price * qty;
                row.querySelector(".celda-subtotal").textContent = window.AgroGest.formatShortCOP(rowSub);
                subtotal += rowSub;
            });

            if (emptyRowsMsg) {
                emptyRowsMsg.hidden = rows.length > 0;
            }

            let pct = Number(inputDescuento ? inputDescuento.value : 0);
            if (Number.isNaN(pct) || pct < 0) pct = 0;
            if (pct > 100) pct = 100;

            const discountAmt = Math.round(subtotal * (pct / 100));
            const finalTotal = Math.max(0, subtotal - discountAmt);

            document.getElementById("totalProductosTexto").textContent = "Total de productos: " + rows.length;
            document.getElementById("resumenSubtotal").textContent = window.AgroGest.formatCOP(subtotal);
            document.getElementById("resumenDescuento").textContent = "-" + window.AgroGest.formatCOP(discountAmt);
            document.getElementById("resumenTotal").textContent = window.AgroGest.formatCOP(finalTotal);
        }

        function syncCartFromTable() {
            const rows = Array.from(tbody.querySelectorAll("tr"));
            const updatedCart = rows.map(function (row) {
                return {
                    id: row.dataset.idProducto ? Number(row.dataset.idProducto) : null,
                    codigo: row.dataset.codigo || "",
                    nombre: row.querySelector(".nombre-producto").textContent.trim(),
                    precio: Number(row.dataset.precio) || 0,
                    cantidad: Number(row.querySelector(".stepper-valor").textContent) || 1
                };
            });
            window.AgroGest.setStore("agrogest_carrito", updatedCart);
        }

        function wireRow(row) {
            const btnMinus = row.querySelector(".btn-restar-prod");
            const btnPlus = row.querySelector(".btn-sumar-prod");
            const btnDel = row.querySelector(".btn-eliminar");
            const qtyEl = row.querySelector(".stepper-valor");
            const maxStock = Number(row.dataset.max || 0);

            btnMinus.addEventListener("click", function () {
                const current = Number(qtyEl.textContent) || 1;
                if (current > 1) {
                    qtyEl.textContent = current - 1;
                    recalcTotals();
                    syncCartFromTable();
                }
            });

            btnPlus.addEventListener("click", function () {
                const current = Number(qtyEl.textContent) || 1;
                if (current < maxStock) {
                    qtyEl.textContent = current + 1;
                    recalcTotals();
                    syncCartFromTable();
                } else {
                    window.AgroGest.showToast("No hay más unidades disponibles en stock.", "error");
                }
            });

            btnDel.addEventListener("click", function () {
                row.remove();
                recalcTotals();
                syncCartFromTable();
            });
        }

        function appendProductRow(prod, initialQty) {
            if (prod.disponibles <= 0) {
                window.AgroGest.showToast("Producto agotado: no hay unidades disponibles en inventario.", "error");
                return false;
            }

            const existing = tbody.querySelector('tr[data-codigo="' + prod.codigo + '"]');
            if (existing) {
                const qtyEl = existing.querySelector(".stepper-valor");
                const max = Number(existing.dataset.max || 0);
                const current = Number(qtyEl.textContent) || 1;
                if (current >= max) {
                    window.AgroGest.showToast("Ya alcanzaste el máximo stock disponible para " + prod.nombre + ".", "error");
                    return false;
                }
                qtyEl.textContent = Math.min(max, current + (initialQty || 1));
                recalcTotals();
                return true;
            }

            const tr = document.createElement("tr");
            tr.dataset.codigo = prod.codigo;
            if (prod.idProducto) tr.dataset.idProducto = String(prod.idProducto);
            tr.dataset.precio = prod.precio;
            tr.dataset.max = prod.disponibles;

            tr.innerHTML =
                '<td>' +
                    '<div class="d-flex align-items-center gap-3">' +
                        '<span class="icono-producto"><i class="bi ' + prod.icono + '"></i></span>' +
                        '<div>' +
                            '<span class="nombre-producto d-block">' + prod.nombre + '</span>' +
                            '<span class="detalle-producto">Código: ' + prod.codigo + '</span>' +
                            '<span class="disponibles ms-1">Disponibles: ' + prod.disponibles + ' ' + prod.unidad + '</span>' +
                        '</div>' +
                    '</div>' +
                '</td>' +
                '<td>' +
                    '<span class="fw-bold d-block">' + window.AgroGest.formatShortCOP(prod.precio) + '</span>' +
                    '<span class="por-unidad">por ' + prod.unidad + '</span>' +
                '</td>' +
                '<td>' +
                    '<div class="d-flex align-items-center gap-2">' +
                        '<div class="stepper">' +
                            '<button type="button" class="stepper-btn btn-restar-prod" aria-label="Disminuir cantidad"><i class="bi bi-dash"></i></button>' +
                            '<span class="stepper-valor">' + (initialQty || 1) + '</span>' +
                            '<button type="button" class="stepper-btn btn-sumar-prod" aria-label="Aumentar cantidad"><i class="bi bi-plus"></i></button>' +
                        '</div>' +
                        '<span class="unidad">' + prod.unidad + '</span>' +
                    '</div>' +
                '</td>' +
                '<td class="fw-bold celda-subtotal">' + window.AgroGest.formatShortCOP(prod.precio * (initialQty || 1)) + '</td>' +
                '<td class="text-center">' +
                    '<button type="button" class="btn-eliminar" aria-label="Eliminar ' + prod.nombre + '"><i class="bi bi-trash3"></i></button>' +
                '</td>';

            tbody.appendChild(tr);
            wireRow(tr);
            recalcTotals();
            return true;
        }

        function renderProductOptions() {
            if (!selectProd) return;
            const query = inputBuscarProd ? inputBuscarProd.value.trim().toLowerCase() : "";
            const cat = selectCat ? selectCat.value : "Todas";

            const filtered = catalog.filter(function (p) {
                const isInactive = (p.estado || "Activo").toLowerCase() === "inactivo";
                if (isInactive) return false;
                const matchCat = !cat || cat === "Todas" || cat === "Seleccionar categoría" || p.categoria.toLowerCase() === cat.toLowerCase();
                const matchText = !query || p.nombre.toLowerCase().includes(query) || p.codigo.toLowerCase().includes(query);
                return matchCat && matchText;
            });

            selectProd.innerHTML = "";
            if (filtered.length === 0) {
                selectProd.innerHTML = '<option value="" selected disabled>Sin productos coincidentes</option>';
                return;
            }

            const defaultOpt = document.createElement("option");
            defaultOpt.value = "";
            defaultOpt.selected = true;
            defaultOpt.textContent = "Selecciona un producto (" + filtered.length + ")...";
            selectProd.appendChild(defaultOpt);

            filtered.forEach(function (p) {
                const opt = document.createElement("option");
                opt.value = p.codigo;
                opt.textContent = p.nombre + " — " + window.AgroGest.formatShortCOP(p.precio) + " (Disp: " + p.disponibles + ")";
                selectProd.appendChild(opt);
            });
        }

        renderProductOptions();
        if (selectCat) selectCat.addEventListener("change", renderProductOptions);
        if (inputBuscarProd) inputBuscarProd.addEventListener("input", renderProductOptions);

        function parseScannedCode(rawText) {
            const clean = String(rawText || "").trim();
            if (!clean) return "";
            if (clean.startsWith("{")) {
                try {
                    const obj = JSON.parse(clean);
                    return String(obj.codigo || obj.code || obj.id || clean).trim();
                } catch (_) { /* texto normal */ }
            }
            return clean;
        }

        function findAndAddProduct(rawQuery, cat, selectedCode) {
            if (selectedCode) {
                const byCode = catalog.find(function (p) { return p.codigo === selectedCode; });
                if (byCode && appendProductRow(byCode, 1)) {
                    syncCartFromTable();
                    if (selectProd) selectProd.value = "";
                    window.AgroGest.showToast("Producto agregado: " + byCode.nombre, "success");
                    return true;
                }
            }

            const query = parseScannedCode(rawQuery).toLowerCase();
            if (!query) {
                window.AgroGest.showToast("Selecciona un producto de la lista o escribe/escanea su código.", "error");
                return false;
            }

            // 1. Priorizar coincidencia exacta por código (ideal para lector USB y QR)
            let match = catalog.find(function (p) {
                return p.codigo && p.codigo.toLowerCase() === query;
            });

            // 2. Si no hay coincidencia exacta, buscar en el texto dentro de la categoría actual
            if (!match) {
                match = catalog.find(function (p) {
                    const matchCat = !cat || cat === "Todas" || cat === "Seleccionar categoría" || p.categoria.toLowerCase() === cat.toLowerCase();
                    const matchText = p.nombre.toLowerCase().includes(query) || p.codigo.toLowerCase().includes(query);
                    return matchCat && matchText;
                });
            }

            if (!match) {
                window.AgroGest.showToast("No se encontró un producto con el código/texto: " + rawQuery, "error");
                return false;
            }

            if (appendProductRow(match, 1)) {
                if (inputBuscarProd) inputBuscarProd.value = "";
                renderProductOptions();
                syncCartFromTable();
                window.AgroGest.showToast("Producto agregado: " + match.nombre, "success");
                return true;
            }
            return false;
        }

        if (btnAgregarProd) {
            btnAgregarProd.addEventListener("click", function () {
                const query = inputBuscarProd ? inputBuscarProd.value : "";
                const cat = selectCat ? selectCat.value : "Todas";
                const chosenCode = selectProd ? selectProd.value : "";
                findAndAddProduct(query, cat, chosenCode);
            });
        }

        // Lector USB (emula teclado y envía Enter al finalizar el escaneo)
        if (inputBuscarProd) {
            inputBuscarProd.focus();
            inputBuscarProd.addEventListener("keydown", function (event) {
                if (event.key === "Enter") {
                    event.preventDefault();
                    const cat = selectCat ? selectCat.value : "";
                    findAndAddProduct(inputBuscarProd.value, cat);
                    inputBuscarProd.value = "";
                    inputBuscarProd.focus();
                }
            });
        }

        // Escáner QR / Código de barras con cámara (html5-qrcode)
        const btnEscanearQR = document.getElementById("btnEscanearQR");
        const modalQR = document.getElementById("modalEscanerQR");
        const qrEstado = document.getElementById("qrEstado");
        let html5QrInstance = null;

        async function stopQrScanner() {
            if (html5QrInstance) {
                try {
                    await html5QrInstance.stop();
                    await html5QrInstance.clear();
                } catch (_) { /* ignorar si ya estaba detenido */ }
                html5QrInstance = null;
            }
        }

        if (btnEscanearQR && modalQR) {
            btnEscanearQR.addEventListener("click", function () {
                if (typeof window.Html5Qrcode === "undefined") {
                    window.AgroGest.showToast("No se pudo cargar el escáner de cámara. Puedes usar el lector USB en el buscador.", "error");
                    return;
                }

                const modalInstance = bootstrap.Modal.getOrCreateInstance(modalQR);
                modalInstance.show();

                if (qrEstado) qrEstado.textContent = "Iniciando cámara...";

                setTimeout(async function () {
                    await stopQrScanner();
                    html5QrInstance = new window.Html5Qrcode("qrReader");
                    try {
                        await html5QrInstance.start(
                            { facingMode: "environment" },
                            { fps: 10, qrbox: { width: 240, height: 240 } },
                            async function (decodedText) {
                                await stopQrScanner();
                                modalInstance.hide();
                                findAndAddProduct(decodedText, "");
                            }
                        );
                        if (qrEstado) qrEstado.textContent = "Apunta la cámara al código QR o de barras del producto.";
                    } catch (err) {
                        if (qrEstado) {
                            qrEstado.textContent = "No se pudo acceder a la cámara. Verifica permisos o usa tu lector USB.";
                        }
                    }
                }, 250);
            });

            modalQR.addEventListener("hidden.bs.modal", function () {
                stopQrScanner();
                if (inputBuscarProd) inputBuscarProd.focus();
            });
        }

        // Cargar productos agregados al carrito desde productos.html (si existen)
        const cartItems = window.AgroGest.getStore("agrogest_carrito", []);
        if (Array.isArray(cartItems) && cartItems.length > 0) {
            cartItems.forEach(function (item) {
                const prodMatch = catalog.find(function (p) {
                    if (item.id && p.idProducto && String(p.idProducto) === String(item.id)) return true;
                    if (item.codigo && p.codigo && p.codigo === item.codigo) return true;
                    return item.nombre && p.nombre && p.nombre.toLowerCase() === item.nombre.toLowerCase();
                });
                if (prodMatch) {
                    const qty = Math.max(1, Math.min(prodMatch.disponibles, Number(item.cantidad) || 1));
                    appendProductRow(prodMatch, qty);
                }
            });
        }

        if (inputDescuento) {
            inputDescuento.addEventListener("input", recalcTotals);
        }

        async function saveSale() {
            if (!selectedClient) {
                window.AgroGest.showToast("Selecciona un cliente antes de guardar la venta.", "error");
                return;
            }

            const rows = Array.from(tbody.querySelectorAll("tr"));
            if (rows.length === 0) {
                window.AgroGest.showToast("Agrega al menos un producto a la venta.", "error");
                return;
            }

            const items = rows.map(function (row) {
                return {
                    idProducto: row.dataset.idProducto ? Number(row.dataset.idProducto) : null,
                    codigo: row.dataset.codigo,
                    nombre: row.querySelector(".nombre-producto").textContent.trim(),
                    cantidad: Number(row.querySelector(".stepper-valor").textContent) || 1,
                    precio: Number(row.dataset.precio) || 0
                };
            });

            const pct = Math.min(100, Math.max(0, Number(inputDescuento ? inputDescuento.value : 0) || 0));
            const methodRadio = document.querySelector('input[name="metodo-pago"]:checked');
            const pagoApiMap = { "pago-efectivo": "EFECTIVO", "pago-nequi": "NEQUI", "pago-transferencia": "TRANSFERENCIA" };
            const pagoUiMap = { "pago-efectivo": "Efectivo", "pago-nequi": "Nequi", "pago-transferencia": "Transferencia" };
            const metodoPagoApi = methodRadio ? (pagoApiMap[methodRadio.id] || "EFECTIVO") : "EFECTIVO";
            const pago = methodRadio ? (pagoUiMap[methodRadio.id] || "Efectivo") : "Efectivo";

            // Si tenemos cliente y productos reales de MySQL, guardar directo en /api/ventas
            const allHaveIds = selectedClient.idCliente && items.every(function (it) { return it.idProducto !== null; });
            if (allHaveIds) {
                const idUsuario = Number(sessionStorage.getItem("agrogest_usuario_id") || "1");
                try {
                    const res = await fetch("/api/ventas", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            idCliente: selectedClient.idCliente,
                            idUsuario: idUsuario,
                            metodoPago: metodoPagoApi,
                            descuentoPorcentaje: pct,
                            observaciones: inputObs ? inputObs.value.trim() : "",
                            detalles: items.map(function (it) {
                                return { idProducto: it.idProducto, cantidad: it.cantidad };
                            })
                        })
                    });

                    if (!res.ok) {
                        const err = await res.json().catch(function () { return {}; });
                        window.AgroGest.showToast(err.message || "Error al registrar la venta.", "error");
                        return;
                    }

                    window.AgroGest.setStore("agrogest_carrito", []);
                    window.location.href = "ventas.html";
                    return;
                } catch (_) {
                    // Fallback offline si no hay servidor
                }
            }

            // Fallback offline en localStorage
            const deduction = window.AgroGest.deductStockAtomic(items);
            if (!deduction.ok) {
                window.AgroGest.showToast(deduction.error, "error");
                return;
            }

            const subtotal = items.reduce(function (s, it) { return s + it.cantidad * it.precio; }, 0);
            const descuento = Math.round(subtotal * (pct / 100));
            const total = Math.max(0, subtotal - descuento);

            try {
                const extraSales = window.AgroGest.getStore("agrogest_ventas_extra", []);
                const nextNum = 126 + extraSales.length;
                const now = new Date();
                const months = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
                const fechaStr = String(now.getDate()).padStart(2, "0") + " " + months[now.getMonth()] + " " + now.getFullYear();

                extraSales.push({
                    id: "VEN-00" + nextNum,
                    cliente: selectedClient.nombre,
                    documento: selectedClient.documento,
                    correo: selectedClient.correo || "cliente@agrogest.com",
                    telefono: selectedClient.telefono || "300 000 0000",
                    fecha: fechaStr,
                    fechaDia: window.AgroGest.getLocalDateKey(now),
                    fechaISO: now.toISOString(),
                    hora: now.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" }),
                    pago: pago,
                    estado: "Completada",
                    subtotal: subtotal,
                    descuento: descuento,
                    total: total,
                    productos: items
                });

                window.AgroGest.setStore("agrogest_ventas_extra", extraSales);
                window.AgroGest.setStore("agrogest_carrito", []);
                window.location.href = "ventas.html";
            } catch (err) {
                window.AgroGest.setStore("agrogest_inventario_stock", deduction.snapshot || {});
                window.AgroGest.showToast("Error al registrar la venta. El stock no fue modificado.", "error");
            }
        }

        if (btnGuardarTop) btnGuardarTop.addEventListener("click", saveSale);
        if (btnConfirmar) btnConfirmar.addEventListener("click", saveSale);

        recalcTotals();
    });
})();
