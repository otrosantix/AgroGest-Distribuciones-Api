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
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final ProveedorRepository proveedorRepository;
    private final UsuarioRepository usuarioRepository;
    private final ProductoRepository productoRepository;
    private final MovimientoInventarioRepository movimientoRepository;

    public List<PedidoResponse> listarTodos() {
        return pedidoRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public PedidoResponse obtenerPorId(Long id) {
        Pedido p = pedidoRepository.findById(id)
                .orElseThrow(() -> new ApiException("Pedido no encontrado", HttpStatus.NOT_FOUND));
        return toResponse(p);
    }

    @Transactional
    public PedidoResponse crear(PedidoRequest req) {
        Proveedor proveedor = proveedorRepository.findById(req.getIdProveedor())
                .orElseThrow(() -> new ApiException("Proveedor no encontrado", HttpStatus.NOT_FOUND));
        Usuario usuario = usuarioRepository.findById(req.getIdUsuario())
                .orElseThrow(() -> new ApiException("Usuario no encontrado", HttpStatus.NOT_FOUND));

        Pedido pedido = new Pedido();
        pedido.setFecha(LocalDateTime.now());
        pedido.setEstado(EstadoPedido.COTIZADO);
        pedido.setFechaEntrega(req.getFechaEntrega());
        pedido.setObservaciones(req.getObservaciones());
        pedido.setProveedor(proveedor);
        pedido.setUsuario(usuario);

        List<DetallePedido> detalles = new ArrayList<>();
        double total = 0.0;

        for (DetallePedidoRequest item : req.getDetalles()) {
            Producto prod = productoRepository.findById(item.getIdProducto())
                    .orElseThrow(() -> new ApiException("Producto no encontrado: " + item.getIdProducto(), HttpStatus.NOT_FOUND));

            DetallePedido det = new DetallePedido();
            det.setPedido(pedido);
            det.setProducto(prod);
            det.setCantidad(item.getCantidad());
            det.setPrecioUnitario(item.getPrecioUnitario());
            det.setSubtotal(item.getPrecioUnitario() * item.getCantidad());
            detalles.add(det);

            total += det.getSubtotal();
        }

        pedido.setTotal(total);
        pedido.setDetalles(detalles);
        return toResponse(pedidoRepository.save(pedido));
    }

    @Transactional
    public PedidoResponse cambiarEstado(Long id, EstadoPedido nuevoEstado) {
        Pedido pedido = pedidoRepository.findById(id)
                .orElseThrow(() -> new ApiException("Pedido no encontrado", HttpStatus.NOT_FOUND));

        EstadoPedido estadoAnterior = pedido.getEstado();
        pedido.setEstado(nuevoEstado);
        Pedido guardado = pedidoRepository.save(pedido);

        // Si pasa a RECIBIDO por primera vez, sumar stock al inventario
        if (nuevoEstado == EstadoPedido.RECIBIDO && estadoAnterior != EstadoPedido.RECIBIDO) {
            for (DetallePedido det : guardado.getDetalles()) {
                Producto prod = det.getProducto();
                prod.setStockActual(prod.getStockActual() + det.getCantidad());
                productoRepository.save(prod);

                MovimientoInventario mov = new MovimientoInventario();
                mov.setTipo(TipoMovimiento.ENTRADA);
                mov.setCantidad(det.getCantidad());
                mov.setFecha(LocalDateTime.now());
                mov.setReferencia("Pedido #" + guardado.getIdPedido());
                mov.setProducto(prod);
                mov.setUsuario(guardado.getUsuario());
                movimientoRepository.save(mov);
            }
        }

        return toResponse(guardado);
    }

    private PedidoResponse toResponse(Pedido p) {
        List<DetallePedidoResponse> detResp = p.getDetalles() == null ? List.of() :
                p.getDetalles().stream().map(d -> new DetallePedidoResponse(
                        d.getIdDetalle(),
                        d.getProducto().getIdProducto(),
                        d.getProducto().getCodigo(),
                        d.getProducto().getNombre(),
                        d.getCantidad(),
                        d.getPrecioUnitario(),
                        d.getSubtotal()
                )).collect(Collectors.toList());

        return new PedidoResponse(
                p.getIdPedido(), p.getFecha(), p.getEstado(), p.getFechaEntrega(),
                p.getTotal(), p.getObservaciones(),
                p.getProveedor() != null ? p.getProveedor().getIdProveedor() : null,
                p.getProveedor() != null ? p.getProveedor().getNombreEmpresa() : null,
                p.getProveedor() != null ? p.getProveedor().getNit() : null,
                p.getProveedor() != null ? p.getProveedor().getCorreo() : null,
                p.getProveedor() != null ? p.getProveedor().getTelefono() : null,
                p.getUsuario() != null ? p.getUsuario().getIdUsuario() : null,
                p.getUsuario() != null ? p.getUsuario().getNombres() + " " + p.getUsuario().getApellidos() : null,
                detResp
        );
    }
}
