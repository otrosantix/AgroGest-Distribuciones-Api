package com.sena.agrogest.dto;

import com.sena.agrogest.model.EstadoPedido;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PedidoResponse {
    private Long idPedido;
    private LocalDateTime fecha;
    private EstadoPedido estado;
    private LocalDate fechaEntrega;
    private Double total;
    private String observaciones;
    private Long idProveedor;
    private String nombreProveedor;
    private String nitProveedor;
    private String correoProveedor;
    private String telefonoProveedor;
    private Long idUsuario;
    private String nombreUsuario;
    private List<DetallePedidoResponse> detalles;
}
