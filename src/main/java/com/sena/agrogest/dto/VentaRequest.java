package com.sena.agrogest.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.List;

@Data
public class VentaRequest {
    @NotNull(message = "El cliente es obligatorio")
    private Long idCliente;

    @NotNull(message = "El usuario es obligatorio")
    private Long idUsuario;

    @NotEmpty(message = "Debe incluir al menos un producto")
    @Valid
    private List<DetalleVentaRequest> detalles;
}
