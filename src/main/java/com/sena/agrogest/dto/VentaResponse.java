package com.sena.agrogest.dto;

import com.sena.agrogest.model.EstadoVenta;
import com.sena.agrogest.model.MetodoPago;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VentaResponse {
    private Long idVenta;
    private String numeroFactura;
    private LocalDateTime fecha;
    private Double subtotal;
    private Double descuento;
    private Double total;
    private MetodoPago metodoPago;
    private EstadoVenta estado;
    private String observaciones;
    private Long idCliente;
    private String nombreCliente;
    private Long idUsuario;
    private String nombreUsuario;
    private List<DetalleVentaResponse> detalles;
}
