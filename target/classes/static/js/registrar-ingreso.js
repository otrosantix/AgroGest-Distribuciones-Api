/* =========================================================
   AgroGest Distribuciones - Nuevo Ingreso (registrar-ingreso.js)
   ========================================================= */

(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", async function () {
        const form = document.getElementById("formNuevoIngreso");
        if (!form) return;

        const proveedorSelect = document.getElementById("ingresoProveedor");
        const facturaInput = document.getElementById("ingresoFactura");
        const productoSelect = document.getElementById("ingresoProducto");
        const cantidadInput = document.getElementById("ingresoCantidad");

        try {
            const [resProv, resProd] = await Promise.all([
                fetch("/api/proveedores"),
                fetch("/api/productos")
            ]);

            if (resProv.ok && proveedorSelect) {
                const apiProvs = await resProv.json();
                if (Array.isArray(apiProvs) && apiProvs.length > 0) {
                    proveedorSelect.innerHTML = '<option value="" selected disabled>Selecciona el proveedor</option>';
                    apiProvs.forEach(function (p) {
                        const opt = document.createElement("option");
                        opt.value = p.nombreEmpresa;
                        opt.textContent = p.nombreEmpresa;
                        proveedorSelect.appendChild(opt);
                    });
                }
            }

            if (resProd.ok && productoSelect) {
                const apiProds = await resProd.json();
                if (Array.isArray(apiProds) && apiProds.length > 0) {
                    productoSelect.innerHTML = '<option value="" selected disabled>Selecciona el producto</option>';
                    apiProds.forEach(function (p) {
                        const opt = document.createElement("option");
                        opt.value = p.codigo;
                        opt.dataset.idProducto = String(p.idProducto);
                        opt.textContent = p.nombre + " (" + (p.unidad || "Unidades") + ")";
                        productoSelect.appendChild(opt);
                    });
                }
            }
        } catch (_) {
            const extraProviders = window.AgroGest.getStore("agrogest_proveedores", []);
            if (proveedorSelect && Array.isArray(extraProviders)) {
                extraProviders.forEach(function (p) {
                    const opt = document.createElement("option");
                    opt.value = p.empresa;
                    opt.textContent = p.empresa;
                    proveedorSelect.appendChild(opt);
                });
            }
        }

        form.addEventListener("submit", async function (event) {
            event.preventDefault();

            const qty = Number(cantidadInput ? cantidadInput.value : 0);
            if (cantidadInput) {
                cantidadInput.setCustomValidity(qty > 0 ? "" : "Cantidad debe ser mayor a 0");
            }

            if (!form.checkValidity()) {
                form.classList.add("was-validated");
                window.AgroGest.showToast("Completa todos los campos obligatorios del ingreso.", "error");
                return;
            }

            const selectedOpt = productoSelect.options[productoSelect.selectedIndex];
            const idProducto = selectedOpt && selectedOpt.dataset.idProducto ? Number(selectedOpt.dataset.idProducto) : null;
            const factura = facturaInput ? facturaInput.value.trim() : "";

            if (idProducto) {
                const idUsuario = Number(sessionStorage.getItem("agrogest_usuario_id") || "1");
                try {
                    const res = await fetch("/api/inventario/movimiento", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            idProducto: idProducto,
                            idUsuario: idUsuario,
                            tipo: "ENTRADA",
                            cantidad: qty,
                            referencia: "Ingreso Factura " + factura
                        })
                    });
                    if (!res.ok) {
                        const err = await res.json().catch(function () { return {}; });
                        window.AgroGest.showToast(err.message || "Error al registrar el ingreso.", "error");
                        return;
                    }
                    window.location.href = "Inventario-admin.html";
                    return;
                } catch (_) { /* fallback local */ }
            }

            const prodCode = productoSelect.value;
            const stored = window.AgroGest.getStore("agrogest_inventario_stock", {});
            const current = window.AgroGest.getProductStock(prodCode);
            stored[prodCode] = current + qty;
            window.AgroGest.setStore("agrogest_inventario_stock", stored);

            window.location.href = "Inventario-admin.html";
        });
    });
})();
