package com.sena.agrogest.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CierreCajaResponse {
    private Long idCierre;
    private LocalDate fecha;
    private LocalDateTime fechaRegistro;
    private Double baseInicial;
    private Double totalEfectivo;
    private Double totalNequi;
    private Double totalTransferencia;
    private Double totalDia;
    private Integer cantidadVentas;
    private Boolean cerrada;
    private String observaciones;
    private Long idUsuario;
    private String nombreUsuario;
}
