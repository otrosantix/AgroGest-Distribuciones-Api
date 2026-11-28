package com.sena.agrogest.dto;

import com.sena.agrogest.model.MetodoPago;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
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

    private MetodoPago metodoPago;

    @Min(value = 0, message = "El descuento no puede ser negativo")
    @Max(value = 100, message = "El descuento no puede superar el 100%")
    private Double descuentoPorcentaje;

    private String observaciones;

    @NotEmpty(message = "Debe incluir al menos un producto")
    @Valid
    private List<DetalleVentaRequest> detalles;
}
