package com.sena.agrogest.service;

import com.sena.agrogest.dto.ReporteResponse;
import com.sena.agrogest.model.EstadoVenta;
import com.sena.agrogest.model.Producto;
import com.sena.agrogest.model.Venta;
import com.sena.agrogest.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReporteService {

    private final VentaRepository ventaRepository;
    private final ProductoRepository productoRepository;
    private final ClienteRepository clienteRepository;
    private final PedidoRepository pedidoRepository;

    public ReporteResponse generarResumen() {
        List<Venta> ventas = ventaRepository.findByEstado(EstadoVenta.COMPLETADA);
        double ingresos = ventas.stream().mapToDouble(Venta::getTotal).sum();

        List<Producto> productos = productoRepository.findAll();
        long bajoStock = productos.stream()
                .filter(p -> p.getStockActual() <= p.getStockMinimo())
                .count();

        Map<String, Long> porCategoria = productos.stream()
                .collect(Collectors.groupingBy(p -> p.getCategoria().name(), Collectors.counting()));

        return new ReporteResponse(
                ventas.size(),
                ingresos,
                productos.size(),
                bajoStock,
                clienteRepository.count(),
                pedidoRepository.count(),
                porCategoria
        );
    }
}
