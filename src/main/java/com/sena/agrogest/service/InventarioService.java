package com.sena.agrogest.service;

import com.sena.agrogest.dto.MovimientoInventarioRequest;
import com.sena.agrogest.dto.MovimientoInventarioResponse;
import com.sena.agrogest.exception.ApiException;
import com.sena.agrogest.model.*;
import com.sena.agrogest.repository.MovimientoInventarioRepository;
import com.sena.agrogest.repository.ProductoRepository;
import com.sena.agrogest.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InventarioService {

    private final MovimientoInventarioRepository movimientoRepository;
    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;

    public List<MovimientoInventarioResponse> listarMovimientos() {
        return movimientoRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public MovimientoInventarioResponse registrarMovimiento(MovimientoInventarioRequest req) {
        Producto prod = productoRepository.findById(req.getIdProducto())
                .orElseThrow(() -> new ApiException("Producto no encontrado", HttpStatus.NOT_FOUND));
        Usuario usuario = usuarioRepository.findById(req.getIdUsuario())
                .orElseThrow(() -> new ApiException("Usuario no encontrado", HttpStatus.NOT_FOUND));

        if (req.getTipo() == TipoMovimiento.ENTRADA) {
            prod.setStockActual(prod.getStockActual() + req.getCantidad());
        } else if (req.getTipo() == TipoMovimiento.SALIDA) {
            if (prod.getStockActual() < req.getCantidad()) {
                throw new ApiException("Stock insuficiente para realizar la salida.");
            }
            prod.setStockActual(prod.getStockActual() - req.getCantidad());
        } else if (req.getTipo() == TipoMovimiento.CORRECCION) {
            prod.setStockActual(req.getCantidad());
        }

        productoRepository.save(prod);

        MovimientoInventario mov = new MovimientoInventario();
        mov.setTipo(req.getTipo());
        mov.setCantidad(req.getCantidad());
        mov.setFecha(LocalDateTime.now());
        mov.setReferencia(req.getReferencia() != null ? req.getReferencia() : "Ajuste manual");
        mov.setProducto(prod);
        mov.setUsuario(usuario);

        return toResponse(movimientoRepository.save(mov));
    }

    private MovimientoInventarioResponse toResponse(MovimientoInventario m) {
        return new MovimientoInventarioResponse(
                m.getIdMovimiento(), m.getTipo(), m.getCantidad(), m.getFecha(),
                m.getReferencia(),
                m.getProducto().getIdProducto(), m.getProducto().getNombre(),
                m.getUsuario().getIdUsuario(), m.getUsuario().getNombres() + " " + m.getUsuario().getApellidos()
        );
    }
}
