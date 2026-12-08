/* =========================================================
   AgroGest Distribuciones - Inventario (inventario-modal-configurar-stock.js)
   ========================================================= */

document.addEventListener("DOMContentLoaded", async function () {
    "use strict";

    let filaActual = null;
    let stockActual = 0;

    const tbody = document.getElementById("tablaInventarioBody") || document.querySelector("#tablaInventario tbody");
    const elementoModal = document.getElementById("modalStock");
    const inputCantidad = document.getElementById("cantidad");
    const tipoAjuste = document.getElementById("tipoAjuste");
    const errorModal = document.getElementById("errorModalStock");
    const btnExportar = document.getElementById("btnExportarInventario");

    const CAT_ICON = {
        SEMILLAS: "fa-seedling",
        FERTILIZANTES: "fa-droplet",
        HERRAMIENTAS: "fa-spray-can"
    };

    function formatCategory(cat) {
        const raw = (cat || "GENERAL").toLowerCase();
        return raw.charAt(0).toUpperCase() + raw.slice(1);
    }

    function updateRowStatus(fila, nuevoStock) {
        const minStock = parseInt(fila.dataset.min || "0", 10);
        const estadoEl = fila.querySelector(".estado-texto");
        if (!estadoEl) return;

        estadoEl.classList.remove("verde", "rojo", "naranja");

        if (nuevoStock < minStock || (nuevoStock === 0 && minStock === 0)) {
            estadoEl.classList.add("rojo");
            estadoEl.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> ' + (nuevoStock === 0 ? "Sin stock" : "Bajo stock");
        } else if (nuevoStock <= Math.round(minStock * 1.6)) {
            estadoEl.classList.add("naranja");
            estadoEl.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> Próximo a agotar';
        } else {
            estadoEl.classList.add("verde");
            estadoEl.innerHTML = '<i class="fa-solid fa-check-circle"></i> Estable';
        }
    }

    function buildRow(prod) {
        const tr = document.createElement("tr");
        const code = prod.codigo || ("PRO-" + String(prod.idProducto || prod.id).padStart(4, "0"));
        const unidad = prod.unidad || "Unidades";
        const stockMin = Number(prod.stockMinimo) || 0;
        const stockVal = Number(prod.stockActual) || 0;
        const catUpper = (prod.categoria || "SEMILLAS").toUpperCase();
        const faIcon = CAT_ICON[catUpper] || "fa-box";

        tr.dataset.codigo = code;
        tr.dataset.min = String(stockMin);
        tr.dataset.unidad = unidad;
        if (prod.idProducto) tr.dataset.idProducto = String(prod.idProducto);

        tr.innerHTML =
            '<td>' +
                '<div class="d-flex align-items-center gap-3">' +
                    '<div class="icon-box"><i class="fa-solid ' + faIcon + '"></i></div>' +
                    '<div>' +
                        '<span class="producto-nombre"></span>' +
                        '<span class="producto-codigo"></span>' +
                    '</div>' +
                '</div>' +
            '</td>' +
            '<td>' + formatCategory(catUpper) + '</td>' +
            '<td class="fw-bold"><span class="stock-valor">' + stockVal + '</span> <small class="text-muted fw-normal">' + unidad + '</small></td>' +
            '<td class="text-muted">' + stockMin + ' ' + unidad + '</td>' +
            '<td><span class="estado-texto"></span></td>' +
            '<td><a href="#" class="btn-config"><i class="fa-solid fa-gear"></i> Configurar</a></td>';

        tr.querySelector(".producto-nombre").textContent = prod.nombre || "Producto";
        tr.querySelector(".producto-codigo").textContent = "Cod: " + code;
        updateRowStatus(tr, stockVal);
        return tr;
    }

    async function loadInventoryRows() {
        let products = null;

        try {
            const res = await fetch("/api/productos");
            if (res.ok) {
                const apiProds = await res.json();
                if (Array.isArray(apiProds)) {
                    products = apiProds;
                    const synced = {};
                    apiProds.forEach(function (p) {
                        synced[p.codigo] = Number(p.stockActual) || 0;
                    });
                    window.AgroGest.setStore("agrogest_inventario_stock", synced);
                }
            }
        } catch (_) { /* fallback local */ }

        if (!products) {
            const storedProds = window.AgroGest.getStore("agrogest_productos", null);
            const stockMap = window.AgroGest.getStockMap();
            const baseInv = window.AgroGest.DEFAULT_INVENTORY || {};

            if (Array.isArray(storedProds) && storedProds.length > 0) {
                products = storedProds.map(function (p) {
                    const code = p.codigo || ("PRO-" + String(p.id).padStart(4, "0"));
                    return {
                        codigo: code,
                        nombre: p.nombre,
                        categoria: p.categoria,
                        unidad: p.unidad || "Unidades",
                        stockMinimo: p.stockMinimo || 0,
                        stockActual: stockMap[code] !== undefined ? Number(stockMap[code]) : 0
                    };
                });
            } else {
                products = Object.keys(baseInv).map(function (code) {
                    const p = baseInv[code];
                    return {
                        codigo: p.codigo,
                        nombre: p.nombre,
                        categoria: p.categoria,
                        unidad: p.unidad,
                        stockMinimo: p.stockMinimo,
                        stockActual: stockMap[code] !== undefined ? Number(stockMap[code]) : p.stockInicial
                    };
                });
            }
        }

        if (tbody) {
            tbody.innerHTML = "";
            products.forEach(function (prod) {
                tbody.appendChild(buildRow(prod));
            });
        }
    }

    await loadInventoryRows();

    if (tbody) {
        tbody.addEventListener("click", function (evento) {
            const boton = evento.target.closest(".btn-config");
            if (!boton) return;
            evento.preventDefault();

            filaActual = boton.closest("tr");
            const nombre = filaActual.querySelector(".producto-nombre").textContent;
            const codigo = filaActual.dataset.codigo || "";
            const unidad = filaActual.dataset.unidad || "";
            const stockSpan = filaActual.querySelector(".stock-valor");
            stockActual = parseInt(stockSpan.textContent, 10) || 0;

            document.getElementById("modalNombre").textContent = nombre;
            document.getElementById("modalDetalle").textContent = "Código: " + codigo + " | Unidad: " + unidad;
            document.getElementById("modalStockActual").textContent = stockActual;

            inputCantidad.value = 0;
            tipoAjuste.selectedIndex = 0;
            if (errorModal) errorModal.hidden = true;

            bootstrap.Modal.getOrCreateInstance(elementoModal).show();
        });
    }

    const btnSumar = document.getElementById("btnSumar");
    const btnRestar = document.getElementById("btnRestar");
    const btnGuardar = document.getElementById("btnGuardar");

    if (btnSumar) {
        btnSumar.addEventListener("click", function () {
            inputCantidad.value = (Number(inputCantidad.value) || 0) + 1;
        });
    }

    if (btnRestar) {
        btnRestar.addEventListener("click", function () {
            const nuevo = Math.max(0, (Number(inputCantidad.value) || 0) - 1);
            inputCantidad.value = nuevo;
        });
    }

    if (btnGuardar) {
        btnGuardar.addEventListener("click", async function () {
            const cantidad = Number(inputCantidad.value);

            function fail(msg) {
                if (errorModal) {
                    errorModal.textContent = msg;
                    errorModal.hidden = false;
                } else {
                    window.AgroGest.showToast(msg, "error");
                }
            }

            if (tipoAjuste.value === "") {
                return fail("Selecciona el tipo de ajuste.");
            }
            if (inputCantidad.value === "" || Number.isNaN(cantidad) || cantidad < 0) {
                return fail("Escribe una cantidad válida.");
            }
            if (cantidad === 0 && tipoAjuste.value !== "correccion") {
                return fail("La cantidad debe ser mayor a 0.");
            }

            let nuevoStock = stockActual;
            if (tipoAjuste.value === "entrada") {
                nuevoStock = stockActual + cantidad;
            } else if (tipoAjuste.value === "salida") {
                nuevoStock = stockActual - cantidad;
            } else {
                nuevoStock = cantidad;
            }

            if (nuevoStock < 0) {
                return fail("El stock no puede quedar negativo.");
            }

            const idProducto = filaActual.dataset.idProducto ? Number(filaActual.dataset.idProducto) : null;
            if (idProducto) {
                const idUsuario = Number(sessionStorage.getItem("agrogest_usuario_id") || "1");
                try {
                    const res = await fetch("/api/inventario/movimiento", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            idProducto: idProducto,
                            idUsuario: idUsuario,
                            tipo: tipoAjuste.value.toUpperCase(),
                            cantidad: cantidad,
                            referencia: "Ajuste manual desde Inventario"
                        })
                    });
                    if (!res.ok) {
                        const err = await res.json().catch(function () { return {}; });
                        return fail(err.message || "Error al guardar el ajuste.");
                    }
                } catch (_) { /* fallback local */ }
            }

            const stockSpan = filaActual.querySelector(".stock-valor");
            if (stockSpan) stockSpan.textContent = nuevoStock;
            updateRowStatus(filaActual, nuevoStock);

            const code = filaActual.dataset.codigo;
            if (code) {
                const stored = window.AgroGest.getStore("agrogest_inventario_stock", {});
                stored[code] = nuevoStock;
                window.AgroGest.setStore("agrogest_inventario_stock", stored);
            }

            bootstrap.Modal.getInstance(elementoModal).hide();
            window.AgroGest.showToast("Stock actualizado correctamente.", "success");
        });
    }

    if (btnExportar) {
        btnExportar.addEventListener("click", function () {
            const rows = [["Codigo", "Producto", "Categoria", "Stock Actual", "Unidad", "Stock Minimo", "Estado"]];
            document.querySelectorAll("#tablaInventario tbody tr").forEach(function (tr) {
                const codigo = tr.dataset.codigo || "";
                const nombre = tr.querySelector(".producto-nombre").textContent.trim();
                const categoria = tr.cells[1].textContent.trim();
                const stock = tr.querySelector(".stock-valor").textContent.trim();
                const unidad = tr.dataset.unidad || "";
                const min = tr.dataset.min || "";
                const estado = tr.querySelector(".estado-texto").textContent.trim();
                rows.push([codigo, nombre, categoria, stock, unidad, min, estado]);
            });

            const csv = rows.map(function (r) {
                return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(",");
            }).join("\n");

            const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "inventario-agrogest.csv";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            window.AgroGest.showToast("Reporte de inventario descargado.", "success");
        });
    }
});
