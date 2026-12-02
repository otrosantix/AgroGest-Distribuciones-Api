package com.sena.agrogest.dto;

import com.sena.agrogest.model.Categoria;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Data;

@Data
public class ProductoRequest {
    @NotBlank(message = "El código es obligatorio")
    private String codigo;

    @NotBlank(message = "El nombre es obligatorio")
    private String nombre;

    private String marca;

    @NotNull(message = "La categoría es obligatoria")
    private Categoria categoria;

    private String presentacion;
    private String unidad;
    private String estado;

    @NotNull(message = "El precio de compra es obligatorio")
    @PositiveOrZero
    private Double precioCompra;

    @NotNull(message = "El precio de venta es obligatorio")
    @PositiveOrZero
    private Double precioVenta;

    @NotNull
    @PositiveOrZero
    private Integer stockActual;

    @NotNull
    @PositiveOrZero
    private Integer stockMinimo;

    private String icono;
    private String imagen;
    private String nitProveedor;
    private String descripcion;
    private Long idProveedor;
}
