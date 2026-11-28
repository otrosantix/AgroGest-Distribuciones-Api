/* =========================================================
   AgroGest Distribuciones - Crear o editar usuario (nuevo-usuario.js)
   Necesita que usuarios.js se cargue antes
   ========================================================= */

(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", async function () {
        const formulario = document.getElementById("formUsuario");
        const campoClave = document.getElementById("clave");
        const campoCorreo = document.getElementById("correo");
        const toggleClaveBtn = document.getElementById("toggleClaveUsuario");
        if (!formulario || !campoClave || !campoCorreo) return;

        const campos = [
            "tipoDoc", "numDoc", "fechaNac", "nombres", "apellidos", "genero",
            "celular", "fijo", "direccion", "ciudad", "correo", "rol"
        ];

        const parametros = new URLSearchParams(window.location.search);
        const idEditar = parametros.get("id");
        let usuarioEditar = null;

        if (idEditar !== null) {
            try {
                const res = await fetch("/api/usuarios/" + encodeURIComponent(idEditar));
                if (res.ok) {
                    const u = await res.json();
                    usuarioEditar = {
                        id: u.idUsuario,
                        tipoDoc: u.tipoDocumento || "CC",
                        numDoc: u.numeroDocumento || "",
                        fechaNac: u.fechaNacimiento || "",
                        nombres: u.nombres,
                        apellidos: u.apellidos,
                        genero: u.genero || "",
                        celular: u.celular || "",
                        fijo: u.telefonoFijo || "",
                        direccion: u.direccion || "",
                        ciudad: u.ciudad || "",
                        correo: u.correo,
                        rol: String(u.rol || "EMPLEADO").toLowerCase()
                    };
                }
            } catch (_) { /* fallback local */ }
            if (!usuarioEditar) {
                usuarioEditar = buscarUsuario(idEditar);
            }
        }

        document.getElementById("fechaNac").max = new Date().toISOString().split("T")[0];

        if (toggleClaveBtn) {
            toggleClaveBtn.addEventListener("click", function () {
                const isPass = campoClave.type === "password";
                campoClave.type = isPass ? "text" : "password";
                const icon = toggleClaveBtn.querySelector("i");
                if (icon) {
                    icon.className = isPass ? "bi bi-eye-slash" : "bi bi-eye";
                }
            });
        }

        if (usuarioEditar !== null) {
            document.title = "Editar usuario - AgroGest";
            document.getElementById("tituloAccion").textContent = "Editar";
            document.getElementById("subtitulo").textContent = "Modifica los datos de este usuario";
            document.getElementById("migaActual").textContent = "Editar usuario";
            document.getElementById("btnGuardar").innerHTML = '<i class="bi bi-floppy me-1"></i>Guardar cambios';

            campoClave.required = false;
            campoClave.placeholder = "Nueva contraseña (opcional)";
            document.getElementById("asteriscoClave").hidden = true;
            document.getElementById("ayudaClave").hidden = false;

            campos.forEach(function (nombre) {
                const input = document.getElementById(nombre);
                if (input) {
                    input.value = usuarioEditar[nombre] || "";
                }
            });
        }

        function correoRepetidoLocal(correo) {
            const lista = obtenerUsuarios();
            return lista.some(function (u) {
                const esOtroUsuario = !usuarioEditar || String(u.id) !== String(usuarioEditar.id);
                return esOtroUsuario && (u.correo || "").toLowerCase() === correo.toLowerCase();
            });
        }

        formulario.addEventListener("submit", async function (evento) {
            evento.preventDefault();

            if (campoClave.value.length > 0 && campoClave.value.length < 8) {
                campoClave.setCustomValidity("La contraseña debe tener mínimo 8 caracteres.");
            } else {
                campoClave.setCustomValidity("");
            }

            if (!formulario.checkValidity()) {
                formulario.classList.add("was-validated");
                if (window.AgroGest) {
                    window.AgroGest.showToast("Revisa los campos resaltados del formulario.", "error");
                }
                return;
            }

            const usuario = {};
            campos.forEach(function (nombre) {
                usuario[nombre] = document.getElementById(nombre).value.trim();
            });

            const apiPayload = {
                tipoDocumento: usuario.tipoDoc,
                numeroDocumento: usuario.numDoc,
                fechaNacimiento: usuario.fechaNac || null,
                nombres: usuario.nombres,
                apellidos: usuario.apellidos,
                genero: usuario.genero,
                celular: usuario.celular,
                telefonoFijo: usuario.fijo,
                direccion: usuario.direccion,
                ciudad: usuario.ciudad,
                correo: usuario.correo,
                rol: (usuario.rol || "EMPLEADO").toUpperCase(),
                password: campoClave.value || null
            };

            let savedUser = null;
            try {
                const url = usuarioEditar !== null ? "/api/usuarios/" + encodeURIComponent(usuarioEditar.id) : "/api/usuarios";
                const method = usuarioEditar !== null ? "PUT" : "POST";
                const res = await fetch(url, {
                    method: method,
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(apiPayload)
                });
                if (!res.ok) {
                    const err = await res.json().catch(function () { return {}; });
                    if (window.AgroGest) {
                        window.AgroGest.showToast(err.message || "Error al guardar el usuario.", "error");
                    }
                    return;
                }
                savedUser = await res.json();
            } catch (_) {
                if (correoRepetidoLocal(campoCorreo.value.trim())) {
                    campoCorreo.setCustomValidity("Repetido");
                    document.getElementById("errorCorreo").textContent = "Ya existe un usuario con este correo.";
                    formulario.classList.add("was-validated");
                    return;
                }
                const lista = obtenerUsuarios();
                if (usuarioEditar !== null) {
                    usuario.id = usuarioEditar.id;
                    usuario.clave = campoClave.value !== "" ? campoClave.value : (usuarioEditar.clave || "agrogest123");
                    const idx = lista.findIndex(function (u) { return String(u.id) === String(usuario.id); });
                    if (idx >= 0) lista[idx] = usuario;
                } else {
                    usuario.id = Date.now();
                    usuario.clave = campoClave.value;
                    lista.push(usuario);
                }
                guardarUsuarios(lista);
            }

            const activeId = sessionStorage.getItem("agrogest_usuario_id");
            const editedId = savedUser ? savedUser.idUsuario : (usuarioEditar ? usuarioEditar.id : null);
            if (activeId && editedId && String(activeId) === String(editedId)) {
                sessionStorage.setItem("agrogest_usuario_activo", usuario.correo);
                sessionStorage.setItem("agrogest_usuario_nombre", (usuario.nombres + " " + usuario.apellidos).trim());
                sessionStorage.setItem("agrogest_usuario_rol", nombreRol(usuario.rol));
            }

            window.location.href = "perfil.html";
        });
    });
})();
