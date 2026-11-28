/* =========================================================
   AgroGest Distribuciones - Nuevo Proveedor (nuevo-proveedor.js)
   ========================================================= */

(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", function () {
        const form = document.getElementById("formNuevoProveedor");
        if (!form) return;

        form.addEventListener("submit", async function (event) {
            event.preventDefault();

            if (!form.checkValidity()) {
                form.classList.add("was-validated");
                window.AgroGest.showToast("Completa los campos obligatorios del proveedor.", "error");
                return;
            }

            const payload = {
                nombreEmpresa: document.getElementById("nombre-empresa").value.trim(),
                nit: document.getElementById("nit").value.trim(),
                telefono: document.getElementById("telefono").value.trim(),
                correo: document.getElementById("correo").value.trim(),
                direccion: document.getElementById("direccion").value.trim(),
                observaciones: document.getElementById("observaciones").value.trim()
            };

            try {
                const res = await fetch("/api/proveedores", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload)
                });
                if (!res.ok) {
                    const err = await res.json().catch(function () { return {}; });
                    window.AgroGest.showToast(err.message || "No se pudo guardar el proveedor.", "error");
                    return;
                }
                window.AgroGest.showToast("Proveedor guardado en la base de datos.", "success");
            } catch (_) {
                const proveedores = window.AgroGest.getStore("agrogest_proveedores", []);
                proveedores.push({
                    empresa: payload.nombreEmpresa,
                    nit: payload.nit,
                    telefono: payload.telefono,
                    correo: payload.correo,
                    direccion: payload.direccion,
                    observaciones: payload.observaciones
                });
                window.AgroGest.setStore("agrogest_proveedores", proveedores);
            }

            window.location.href = "control-pedidos.html";
        });
    });
})();
