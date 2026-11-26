package com.sena.agrogest.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class PedidoRequest {
    @NotNull(message = "El proveedor es obligatorio")
    private Long idProveedor;

    @NotNull(message = "El usuario es obligatorio")
    private Long idUsuario;

    private LocalDate fechaEntrega;
    private String observaciones;

    @NotEmpty(message = "Debe incluir al menos un producto")
    @Valid
    private List<DetallePedidoRequest> detalles;
}
