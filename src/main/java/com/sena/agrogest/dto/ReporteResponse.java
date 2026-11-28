package com.sena.agrogest.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReporteResponse {
    private long totalVentas;
    private double ingresosTotales;
    private long ventasHoy;
    private double ingresosHoy;
    private String productoMasVendidoHoy;
    private long unidadesMasVendidoHoy;
    private long totalProductos;
    private long productosBajoStock;
    private long totalClientes;
    private long totalPedidos;
    private Map<String, Long> productosPorCategoria;
}
