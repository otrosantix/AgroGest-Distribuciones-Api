package com.sena.agrogest.service;

import com.sena.agrogest.dto.ReporteResponse;
import com.sena.agrogest.model.DetalleVenta;
import com.sena.agrogest.model.EstadoVenta;
import com.sena.agrogest.model.Producto;
import com.sena.agrogest.model.Venta;
import com.sena.agrogest.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashMap;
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
        return generarResumenParaFecha(LocalDate.now());
    }

    /**
     * Calcula los indicadores globales y los indicadores del día local indicado.
     * Al cambiar de día (medianoche local), los contadores diarios vuelven a 0
     * sin eliminar el historial de ventas anteriores.
     */
    public ReporteResponse generarResumenParaFecha(LocalDate fecha) {
        List<Venta> ventas = ventaRepository.findByEstado(EstadoVenta.COMPLETADA);
        double ingresosTotales = ventas.stream().mapToDouble(Venta::getTotal).sum();

        LocalDateTime inicioDia = fecha.atStartOfDay();
        LocalDateTime finDia = fecha.atTime(LocalTime.MAX);

        List<Venta> ventasDelDia = ventaRepository.findByFechaBetween(inicioDia, finDia).stream()
                .filter(v -> v.getEstado() == EstadoVenta.COMPLETADA)
                .collect(Collectors.toList());

        double ingresosHoy = ventasDelDia.stream().mapToDouble(Venta::getTotal).sum();

        Map<String, Long> unidadesPorProducto = new HashMap<>();
        for (Venta v : ventasDelDia) {
            if (v.getDetalles() == null) continue;
            for (DetalleVenta det : v.getDetalles()) {
                String nombre = det.getProducto().getNombre();
                unidadesPorProducto.merge(nombre, Long.valueOf(det.getCantidad()), Long::sum);
            }
        }

        String productoTop = "Sin ventas hoy";
        long maxUnidades = 0L;
        for (Map.Entry<String, Long> entry : unidadesPorProducto.entrySet()) {
            if (entry.getValue() > maxUnidades) {
                maxUnidades = entry.getValue();
                productoTop = entry.getKey();
            }
        }

        List<Producto> productos = productoRepository.findAll();
        long bajoStock = productos.stream()
                .filter(p -> p.getStockActual() <= p.getStockMinimo())
                .count();

        Map<String, Long> porCategoria = productos.stream()
                .collect(Collectors.groupingBy(p -> p.getCategoria().name(), Collectors.counting()));

        return new ReporteResponse(
                ventas.size(),
                ingresosTotales,
                ventasDelDia.size(),
                ingresosHoy,
                productoTop,
                maxUnidades,
                productos.size(),
                bajoStock,
                clienteRepository.count(),
                pedidoRepository.count(),
                porCategoria
        );
    }
}
