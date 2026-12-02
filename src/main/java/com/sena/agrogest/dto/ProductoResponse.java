package com.sena.agrogest.dto;

import com.sena.agrogest.model.Categoria;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductoResponse {
    private Long idProducto;
    private String codigo;
    private String nombre;
    private String marca;
    private Categoria categoria;
    private String presentacion;
    private String unidad;
    private String estado;
    private Double precioCompra;
    private Double precioVenta;
    private Integer stockActual;
    private Integer stockMinimo;
    private String icono;
    private String imagen;
    private String descripcion;
    private Long idProveedor;
    private String nombreProveedor;
    private String nitProveedor;
}
