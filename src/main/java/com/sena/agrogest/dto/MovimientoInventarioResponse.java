package com.sena.agrogest.dto;

import com.sena.agrogest.model.TipoMovimiento;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MovimientoInventarioResponse {
    private Long idMovimiento;
    private TipoMovimiento tipo;
    private Integer cantidad;
    private LocalDateTime fecha;
    private String referencia;
    private Long idProducto;
    private String nombreProducto;
    private Long idUsuario;
    private String nombreUsuario;
}
