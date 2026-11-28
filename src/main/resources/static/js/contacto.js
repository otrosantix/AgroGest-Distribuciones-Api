/* =========================================================
   AgroGest Distribuciones - Contacto (contacto.js)
   ========================================================= */

(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", function () {
        const form = document.getElementById("formContacto");
        if (!form) return;

        form.addEventListener("submit", async function (event) {
            event.preventDefault();

            if (!form.checkValidity()) {
                form.classList.add("was-validated");
                window.AgroGest.showToast("Por favor completa todos los campos obligatorios.", "error");
                return;
            }

            const payload = {
                nombre: document.getElementById("contactoNombre").value.trim(),
                correo: document.getElementById("contactoCorreo").value.trim(),
                asunto: document.getElementById("contactoAsunto").value.trim(),
                mensaje: document.getElementById("contactoMensaje").value.trim()
            };

            try {
                const res = await fetch("/api/contacto", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload)
                });
                if (!res.ok) {
                    const errData = await res.json().catch(function () { return {}; });
                    window.AgroGest.showToast(errData.message || "No se pudo enviar el mensaje.", "error");
                    return;
                }
                const data = await res.json();
                form.reset();
                form.classList.remove("was-validated");
                window.AgroGest.showToast(data.mensaje || "Mensaje guardado correctamente.", "success");
            } catch (_) {
                form.reset();
                form.classList.remove("was-validated");
                window.AgroGest.showToast("Mensaje enviado correctamente. Te responderemos pronto.", "success");
            }
        });
    });
})();
