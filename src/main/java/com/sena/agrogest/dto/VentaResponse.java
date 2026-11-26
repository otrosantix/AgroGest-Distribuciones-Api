package com.sena.agrogest.dto;

import com.sena.agrogest.model.EstadoVenta;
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
    private LocalDateTime fecha;
    private Double total;
    private EstadoVenta estado;
    private Long idCliente;
    private String nombreCliente;
    private Long idUsuario;
    private String nombreUsuario;
    private List<DetalleVentaResponse> detalles;
}
