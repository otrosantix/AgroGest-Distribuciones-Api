/* =========================================================
   AgroGest Distribuciones - Nuevo Cliente (nuevo-cliente.js)
   ========================================================= */

(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", function () {
        const form = document.getElementById("form-cliente");
        if (!form) return;

        const tipoDoc = document.getElementById("tipo-documento");
        const numDoc = document.getElementById("numero-documento");
        const fechaNac = document.getElementById("fecha-nacimiento");
        const nombres = document.getElementById("nombres");
        const apellidos = document.getElementById("apellidos");
        const genero = document.getElementById("genero");
        const celular = document.getElementById("telefono-celular");
        const fijo = document.getElementById("telefono-fijo");
        const correo = document.getElementById("correo");
        const direccion = document.getElementById("direccion");
        const ciudad = document.getElementById("ciudad");

        const resNombre = document.getElementById("resumenNombre");
        const resDoc = document.getElementById("resumenDoc");
        const resTel = document.getElementById("resumenTel");
        const resCorreo = document.getElementById("resumenCorreo");
        const resCiudad = document.getElementById("resumenCiudad");
        const resDireccion = document.getElementById("resumenDireccion");

        function setField(el, val, placeholder) {
            if (!el) return;
            const clean = (val || "").trim();
            if (clean) {
                el.textContent = clean;
                el.className = "dato-lleno";
            } else {
                el.textContent = placeholder || "-";
                el.className = "dato-vacio";
            }
        }

        function updateSummary() {
            const fullName = ((nombres ? nombres.value : "") + " " + (apellidos ? apellidos.value : "")).trim();
            if (resNombre) {
                resNombre.textContent = fullName || "Sin nombre registrado";
            }
            const docVal = numDoc && numDoc.value.trim()
                ? (tipoDoc ? tipoDoc.value + " " : "") + numDoc.value.trim()
                : "";
            setField(resDoc, docVal, "-");
            setField(resTel, celular ? celular.value : "", "-");
            setField(resCorreo, correo ? correo.value : "", "-");
            setField(resCiudad, ciudad ? ciudad.value : "", "-");
            setField(resDireccion, direccion ? direccion.value : "", "-");
        }

        [tipoDoc, numDoc, nombres, apellidos, celular, correo, direccion, ciudad].forEach(function (el) {
            if (!el) return;
            el.addEventListener("input", updateSummary);
            el.addEventListener("change", updateSummary);
        });

        updateSummary();

        form.addEventListener("submit", async function (event) {
            event.preventDefault();

            if (!form.checkValidity()) {
                form.classList.add("was-validated");
                window.AgroGest.showToast("Completa los campos obligatorios del cliente.", "error");
                return;
            }

            const apiPayload = {
                tipoDocumento: tipoDoc ? tipoDoc.value : "CC",
                numeroDocumento: numDoc.value.trim(),
                nombres: nombres.value.trim(),
                apellidos: apellidos.value.trim(),
                genero: genero ? genero.value : "",
                celular: celular.value.trim(),
                telefonoFijo: fijo ? fijo.value.trim() : "",
                correo: correo && correo.value.trim() ? correo.value.trim() : null,
                direccion: direccion.value.trim(),
                ciudad: ciudad.value.trim(),
                fechaNacimiento: fechaNac && fechaNac.value ? fechaNac.value : null
            };

            try {
                const res = await fetch("/api/clientes", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(apiPayload)
                });
                if (!res.ok) {
                    const err = await res.json().catch(function () { return {}; });
                    window.AgroGest.showToast(err.message || "Error al guardar el cliente.", "error");
                    return;
                }
                window.AgroGest.showToast("Cliente guardado en la base de datos.", "success");
            } catch (_) {
                // Fallback offline
                const list = window.AgroGest.getStore("agrogest_clientes", []);
                list.push({
                    nombre: (apiPayload.nombres + " " + apiPayload.apellidos).trim(),
                    documento: apiPayload.tipoDocumento + " " + apiPayload.numeroDocumento,
                    telefono: apiPayload.celular,
                    correo: apiPayload.correo || "Sin correo",
                    direccion: apiPayload.direccion,
                    ciudad: apiPayload.ciudad
                });
                window.AgroGest.setStore("agrogest_clientes", list);
            }

            window.location.href = "nueva-venta.html";
        });
    });
})();
