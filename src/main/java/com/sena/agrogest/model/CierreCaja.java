package com.sena.agrogest.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "cierres_caja")
public class CierreCaja {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_cierre")
    private Long idCierre;

    @Column(nullable = false)
    private LocalDate fecha;

    @Column(name = "fecha_registro", nullable = false)
    private LocalDateTime fechaRegistro;

    @Column(name = "base_inicial", nullable = false)
    private Double baseInicial;

    @Column(name = "total_efectivo", nullable = false)
    private Double totalEfectivo;

    @Column(name = "total_nequi", nullable = false)
    private Double totalNequi;

    @Column(name = "total_transferencia", nullable = false)
    private Double totalTransferencia;

    @Column(name = "total_dia", nullable = false)
    private Double totalDia;

    @Column(name = "cantidad_ventas", nullable = false)
    private Integer cantidadVentas;

    @Column(nullable = false)
    private Boolean cerrada = true;

    @Column(columnDefinition = "TEXT")
    private String observaciones;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_usuario", nullable = false)
    private Usuario usuario;
}
