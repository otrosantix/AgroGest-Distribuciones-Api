package com.sena.agrogest.service;

import com.sena.agrogest.dto.*;
import com.sena.agrogest.exception.ApiException;
import com.sena.agrogest.model.*;
import com.sena.agrogest.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VentaService {

    private final VentaRepository ventaRepository;
    private final ClienteRepository clienteRepository;
    private final UsuarioRepository usuarioRepository;
    private final ProductoRepository productoRepository;
    private final MovimientoInventarioRepository movimientoRepository;
    private final CierreCajaRepository cierreCajaRepository;

    public List<VentaResponse> listarTodas() {
        return ventaRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public VentaResponse obtenerPorId(Long id) {
        Venta v = ventaRepository.findById(id)
                .orElseThrow(() -> new ApiException("Venta no encontrada", HttpStatus.NOT_FOUND));
        return toResponse(v);
    }

    @Transactional
    public VentaResponse crear(VentaRequest req) {
        java.time.LocalDate hoy = java.time.LocalDate.now();
        cierreCajaRepository.findByFecha(hoy).ifPresent(cierre -> {
            if (Boolean.TRUE.equals(cierre.getCerrada())) {
                throw new ApiException(
                        "La caja de hoy está cerrada. Reabre la caja desde Control de Ventas para registrar más ventas.",
                        HttpStatus.CONFLICT
                );
            }
        });

        Cliente cliente = clienteRepository.findById(req.getIdCliente())
                .orElseThrow(() -> new ApiException("Cliente no encontrado", HttpStatus.NOT_FOUND));
        Usuario usuario = usuarioRepository.findById(req.getIdUsuario())
                .orElseThrow(() -> new ApiException("Usuario no encontrado", HttpStatus.NOT_FOUND));

        Venta venta = new Venta();
        venta.setFecha(LocalDateTime.now());
        venta.setEstado(EstadoVenta.COMPLETADA);
        venta.setMetodoPago(req.getMetodoPago() != null ? req.getMetodoPago() : MetodoPago.EFECTIVO);
        venta.setObservaciones(req.getObservaciones());
        venta.setCliente(cliente);
        venta.setUsuario(usuario);

        List<DetalleVenta> detalles = new ArrayList<>();
        double subtotal = 0.0;

        for (DetalleVentaRequest item : req.getDetalles()) {
            Producto prod = productoRepository.findById(item.getIdProducto())
                    .orElseThrow(() -> new ApiException("Producto no encontrado: " + item.getIdProducto(), HttpStatus.NOT_FOUND));

            if (prod.getStockActual() < item.getCantidad()) {
                throw new ApiException("Stock insuficiente para " + prod.getNombre() + " (disponible: " + prod.getStockActual() + ")");
            }

            prod.setStockActual(prod.getStockActual() - item.getCantidad());
            productoRepository.save(prod);

            DetalleVenta det = new DetalleVenta();
            det.setVenta(venta);
            det.setProducto(prod);
            det.setCantidad(item.getCantidad());
            det.setPrecioUnitario(prod.getPrecioVenta());
            det.setSubtotal(prod.getPrecioVenta() * item.getCantidad());
            detalles.add(det);

            subtotal += det.getSubtotal();
        }

        double pct = req.getDescuentoPorcentaje() != null
                ? Math.min(100.0, Math.max(0.0, req.getDescuentoPorcentaje()))
                : 0.0;
        double descuentoMonto = Math.round(subtotal * (pct / 100.0));
        double total = Math.max(0.0, subtotal - descuentoMonto);

        venta.setSubtotal(subtotal);
        venta.setDescuento(descuentoMonto);
        venta.setTotal(total);
        venta.setDetalles(detalles);

        Venta guardada = ventaRepository.save(venta);
        if (guardada.getNumeroFactura() == null) {
            guardada.setNumeroFactura(String.format("VEN-%05d", guardada.getIdVenta()));
            guardada = ventaRepository.save(guardada);
        }

        for (DetalleVenta det : guardada.getDetalles()) {
            MovimientoInventario mov = new MovimientoInventario();
            mov.setTipo(TipoMovimiento.SALIDA);
            mov.setCantidad(det.getCantidad());
            mov.setFecha(LocalDateTime.now());
            mov.setReferencia("Venta " + guardada.getNumeroFactura());
            mov.setProducto(det.getProducto());
            mov.setUsuario(usuario);
            movimientoRepository.save(mov);
        }

        return toResponse(guardada);
    }

    private VentaResponse toResponse(Venta v) {
        List<DetalleVentaResponse> detResp = v.getDetalles() == null ? List.of() :
                v.getDetalles().stream().map(d -> new DetalleVentaResponse(
                        d.getIdDetalle(),
                        d.getProducto().getIdProducto(),
                        d.getProducto().getCodigo(),
                        d.getProducto().getNombre(),
                        d.getCantidad(),
                        d.getPrecioUnitario(),
                        d.getSubtotal()
                )).collect(Collectors.toList());

        return new VentaResponse(
                v.getIdVenta(),
                v.getNumeroFactura(),
                v.getFecha(),
                v.getSubtotal(),
                v.getDescuento(),
                v.getTotal(),
                v.getMetodoPago(),
                v.getEstado(),
                v.getObservaciones(),
                v.getCliente() != null ? v.getCliente().getIdCliente() : null,
                v.getCliente() != null ? v.getCliente().getNombres() + " " + v.getCliente().getApellidos() : null,
                v.getUsuario() != null ? v.getUsuario().getIdUsuario() : null,
                v.getUsuario() != null ? v.getUsuario().getNombres() + " " + v.getUsuario().getApellidos() : null,
                detResp
        );
    }
}
