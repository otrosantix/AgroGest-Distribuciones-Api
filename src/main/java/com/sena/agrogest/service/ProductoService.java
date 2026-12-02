package com.sena.agrogest.service;

import com.sena.agrogest.dto.ProductoRequest;
import com.sena.agrogest.dto.ProductoResponse;
import com.sena.agrogest.exception.ApiException;
import com.sena.agrogest.model.Categoria;
import com.sena.agrogest.model.HistorialPrecio;
import com.sena.agrogest.model.Producto;
import com.sena.agrogest.model.Proveedor;
import com.sena.agrogest.repository.HistorialPrecioRepository;
import com.sena.agrogest.repository.ProductoRepository;
import com.sena.agrogest.repository.ProveedorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductoService {

    private final ProductoRepository productoRepository;
    private final ProveedorRepository proveedorRepository;
    private final HistorialPrecioRepository historialPrecioRepository;

    public List<ProductoResponse> listarTodos(Categoria categoria) {
        List<Producto> lista = (categoria != null)
                ? productoRepository.findByCategoria(categoria)
                : productoRepository.findAll();
        return lista.stream().map(this::toResponse).collect(Collectors.toList());
    }

    public ProductoResponse obtenerPorId(Long id) {
        Producto p = productoRepository.findById(id)
                .orElseThrow(() -> new ApiException("Producto no encontrado", HttpStatus.NOT_FOUND));
        return toResponse(p);
    }

    public ProductoResponse crear(ProductoRequest req) {
        if (productoRepository.findByCodigo(req.getCodigo()).isPresent()) {
            throw new ApiException("Ya existe un producto con el código " + req.getCodigo(), HttpStatus.CONFLICT);
        }

        Producto p = new Producto();
        mapRequestToEntity(req, p);
        if (p.getEstado() == null || p.getEstado().isBlank()) {
            p.setEstado("Activo");
        }
        return toResponse(productoRepository.save(p));
    }

    @Transactional
    public ProductoResponse actualizar(Long id, ProductoRequest req) {
        Producto p = productoRepository.findById(id)
                .orElseThrow(() -> new ApiException("Producto no encontrado", HttpStatus.NOT_FOUND));

        Double precioAnterior = p.getPrecioVenta();
        mapRequestToEntity(req, p);
        Producto guardado = productoRepository.save(p);

        if (precioAnterior != null && !precioAnterior.equals(req.getPrecioVenta())) {
            HistorialPrecio historial = new HistorialPrecio();
            historial.setProducto(guardado);
            historial.setPrecioAnterior(precioAnterior);
            historial.setPrecioNuevo(req.getPrecioVenta());
            historial.setFecha(LocalDateTime.now());
            historialPrecioRepository.save(historial);
        }

        return toResponse(guardado);
    }

    public void eliminar(Long id) {
        if (!productoRepository.existsById(id)) {
            throw new ApiException("Producto no encontrado", HttpStatus.NOT_FOUND);
        }
        try {
            productoRepository.deleteById(id);
            productoRepository.flush();
        } catch (DataIntegrityViolationException ex) {
            throw new ApiException(
                    "No se puede eliminar este producto porque ya tiene ventas, pedidos o movimientos asociados. Puedes cambiar su estado a Inactivo.",
                    HttpStatus.CONFLICT
            );
        }
    }

    public List<HistorialPrecio> obtenerHistorialPrecios(Long idProducto) {
        return historialPrecioRepository.findByProductoIdProductoOrderByFechaDesc(idProducto);
    }

    private void mapRequestToEntity(ProductoRequest req, Producto p) {
        p.setCodigo(req.getCodigo());
        p.setNombre(req.getNombre());
        p.setMarca(req.getMarca());
        p.setCategoria(req.getCategoria());
        p.setPresentacion(req.getPresentacion());
        p.setUnidad(req.getUnidad());
        p.setEstado(req.getEstado() != null ? req.getEstado() : "Activo");
        p.setPrecioCompra(req.getPrecioCompra());
        p.setPrecioVenta(req.getPrecioVenta());
        p.setStockActual(req.getStockActual());
        p.setStockMinimo(req.getStockMinimo());
        p.setIcono(req.getIcono());
        p.setImagen(req.getImagen());
        p.setDescripcion(req.getDescripcion());

        if (req.getIdProveedor() != null) {
            Proveedor prov = proveedorRepository.findById(req.getIdProveedor())
                    .orElseThrow(() -> new ApiException("Proveedor no encontrado", HttpStatus.NOT_FOUND));
            p.setProveedor(prov);
            p.setNitProveedor(req.getNitProveedor() != null && !req.getNitProveedor().isBlank()
                    ? req.getNitProveedor()
                    : prov.getNit());
        } else {
            p.setProveedor(null);
            p.setNitProveedor(req.getNitProveedor());
        }
    }

    private ProductoResponse toResponse(Producto p) {
        String nitProv = p.getNitProveedor();
        if ((nitProv == null || nitProv.isBlank()) && p.getProveedor() != null) {
            nitProv = p.getProveedor().getNit();
        }
        return new ProductoResponse(
                p.getIdProducto(), p.getCodigo(), p.getNombre(), p.getMarca(),
                p.getCategoria(), p.getPresentacion(), p.getUnidad(), p.getEstado(),
                p.getPrecioCompra(), p.getPrecioVenta(), p.getStockActual(), p.getStockMinimo(),
                p.getIcono(), p.getImagen(), p.getDescripcion(),
                p.getProveedor() != null ? p.getProveedor().getIdProveedor() : null,
                p.getProveedor() != null ? p.getProveedor().getNombreEmpresa() : null,
                nitProv
        );
    }
}
