/* =========================================================
   AgroGest Distribuciones - Utilidades compartidas (common.js)
   ========================================================= */

(function () {
    "use strict";

    let toastTimer = null;

    function getOrCreateToast() {
        let el = document.getElementById("agroToast");
        if (!el) {
            el = document.createElement("div");
            el.id = "agroToast";
            el.className = "agro-toast";
            el.setAttribute("role", "status");
            el.setAttribute("aria-live", "polite");
            document.body.appendChild(el);
        }
        return el;
    }

    function showToast(message, type) {
        const el = getOrCreateToast();
        el.textContent = message;
        el.classList.remove("is-error", "is-success", "is-visible");
        if (type === "error") {
            el.classList.add("is-error");
        } else if (type === "success") {
            el.classList.add("is-success");
        }
        // Force reflow for repeated triggers
        void el.offsetWidth;
        el.classList.add("is-visible");

        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            el.classList.remove("is-visible");
        }, 2800);
    }

    function formatCOP(value) {
        const num = Math.round(Number(value) || 0);
        return "$" + num.toLocaleString("es-CO") + " COP";
    }

    function formatShortCOP(value) {
        const num = Math.round(Number(value) || 0);
        return "$" + num.toLocaleString("es-CO");
    }

    function getStore(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (err) {
            return fallback;
        }
    }

    function setStore(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (err) {
            // Ignora errores de almacenamiento en modo privado
        }
    }

    function initSessionMenu() {
        const savedName = sessionStorage.getItem("agrogest_usuario_nombre");
        const savedEmail = sessionStorage.getItem("agrogest_usuario_activo");
        const savedRol = sessionStorage.getItem("agrogest_usuario_rol");

        const btnSesion = document.querySelector(".btn-sesion");
        const header = document.querySelector(".dropdown-menu-agrogest .dropdown-header");

        if (btnSesion && savedName) {
            btnSesion.textContent = savedName;
        }
        if (header && savedEmail) {
            header.textContent = savedRol ? savedRol + " • " + savedEmail : savedEmail;
        }

        const logoutLink = document.querySelector('.dropdown-menu-agrogest a[href="index.html"]');
        if (logoutLink) {
            logoutLink.addEventListener("click", function () {
                sessionStorage.removeItem("agrogest_usuario_id");
                sessionStorage.removeItem("agrogest_usuario_activo");
                sessionStorage.removeItem("agrogest_usuario_nombre");
                sessionStorage.removeItem("agrogest_usuario_rol");
            });
        }
    }

    const DEFAULT_INVENTORY = {
        "PRO-0001": { codigo: "PRO-0001", nombre: "Semilla de Maíz Híbrido", categoria: "SEMILLAS", precio: 45000, stockInicial: 120, stockMinimo: 50, unidad: "Kg", icono: "bi-flower1" },
        "PRO-0103": { codigo: "PRO-0103", nombre: "Fertilizante Líquido", categoria: "FERTILIZANTES", precio: 32500, stockInicial: 25, stockMinimo: 40, unidad: "L", icono: "bi-droplet-fill" },
        "PRO-0052": { codigo: "PRO-0052", nombre: "Pulverizadora Manual", categoria: "HERRAMIENTAS", precio: 120000, stockInicial: 8, stockMinimo: 5, unidad: "Unidades", icono: "bi-tools" },
        "PRO-0084": { codigo: "PRO-0084", nombre: "Semilla de Trigo", categoria: "SEMILLAS", precio: 28000, stockInicial: 60, stockMinimo: 30, unidad: "Kg", icono: "bi-tree" }
    };

    function getLocalDateKey(dateInput) {
        const d = dateInput ? new Date(dateInput) : new Date();
        if (Number.isNaN(d.getTime())) return "";
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return y + "-" + m + "-" + day;
    }

    function getStockMap() {
        const stored = getStore("agrogest_inventario_stock", {});
        const result = {};
        Object.keys(DEFAULT_INVENTORY).forEach(function (code) {
            result[code] = DEFAULT_INVENTORY[code].stockInicial;
        });
        if (stored && typeof stored === "object") {
            Object.keys(stored).forEach(function (code) {
                const n = Number(stored[code]);
                if (!Number.isNaN(n) && n >= 0) {
                    result[code] = n;
                }
            });
        }
        return result;
    }

    function getProductStock(codigo) {
        const map = getStockMap();
        return map[codigo] !== undefined ? Number(map[codigo]) : 0;
    }

    /**
     * Descuenta stock de forma atómica: valida todos los productos antes de modificar ninguno.
     * Retorna { ok: true, stockMap } o { ok: false, error, snapshot }.
     */
    function deductStockAtomic(items) {
        if (!Array.isArray(items) || items.length === 0) {
            return { ok: false, error: "No hay productos para descontar." };
        }
        const currentStored = getStore("agrogest_inventario_stock", {});
        const snapshot = Object.assign({}, currentStored);
        const currentMap = getStockMap();
        const nextMap = Object.assign({}, currentStored);

        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            const code = item.codigo;
            const qty = Number(item.cantidad) || 0;
            if (qty <= 0) {
                return { ok: false, error: "Cantidad inválida para " + (item.nombre || code) + "." };
            }
            const available = currentMap[code] !== undefined ? Number(currentMap[code]) : 0;
            if (available < qty) {
                return {
                    ok: false,
                    error: "Stock insuficiente para " + (item.nombre || code) + " (disponible: " + available + ")."
                };
            }
            currentMap[code] = available - qty;
            nextMap[code] = available - qty;
        }

        setStore("agrogest_inventario_stock", nextMap);
        return { ok: true, stockMap: nextMap, snapshot: snapshot };
    }

    function computeDailyMetrics(sales, dateKey) {
        const targetDay = dateKey || getLocalDateKey();
        const targetMonth = targetDay.slice(0, 7);
        const list = Array.isArray(sales) ? sales : [];

        let ventasHoy = 0;
        let ingresosHoy = 0;
        let ventasMes = 0;
        const productCountsToday = {};

        list.forEach(function (sale) {
            const saleStatus = (sale.estado || "Completada").toLowerCase();
            if (saleStatus === "anulada") return;

            const saleDay = sale.fechaDia || (sale.fechaISO ? getLocalDateKey(sale.fechaISO) : "");
            const saleTotal = Number(sale.total) || 0;

            if (saleDay && saleDay.slice(0, 7) === targetMonth) {
                ventasMes += saleTotal;
            }

            if (saleDay === targetDay) {
                ventasHoy += 1;
                ingresosHoy += saleTotal;

                if (Array.isArray(sale.productos)) {
                    sale.productos.forEach(function (prod) {
                        const nombre = prod.nombre || prod.codigo || "Producto";
                        const qty = Number(prod.cantidad) || 0;
                        productCountsToday[nombre] = (productCountsToday[nombre] || 0) + qty;
                    });
                }
            }
        });

        let topProduct = "Sin ventas hoy";
        let topUnits = 0;
        Object.keys(productCountsToday).forEach(function (name) {
            if (productCountsToday[name] > topUnits) {
                topUnits = productCountsToday[name];
                topProduct = name;
            }
        });

        return {
            dateKey: targetDay,
            ventasHoy: ventasHoy,
            ingresosHoy: ingresosHoy,
            productoMasVendido: topProduct,
            unidadesMasVendido: topUnits,
            ventasMes: ventasMes
        };
    }

    if (typeof document !== "undefined") {
        document.addEventListener("DOMContentLoaded", function () {
            initSessionMenu();
        });
    }

    const api = {
        DEFAULT_INVENTORY: DEFAULT_INVENTORY,
        showToast: showToast,
        formatCOP: formatCOP,
        formatShortCOP: formatShortCOP,
        getStore: getStore,
        setStore: setStore,
        getLocalDateKey: getLocalDateKey,
        getStockMap: getStockMap,
        getProductStock: getProductStock,
        deductStockAtomic: deductStockAtomic,
        computeDailyMetrics: computeDailyMetrics
    };

    if (typeof window !== "undefined") {
        window.AgroGest = api;
    }
    if (typeof module !== "undefined" && module.exports) {
        module.exports = api;
    }
})();
