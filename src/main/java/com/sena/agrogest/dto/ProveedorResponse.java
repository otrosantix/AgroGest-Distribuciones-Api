package com.sena.agrogest.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProveedorResponse {
    private Long idProveedor;
    private String nombreEmpresa;
    private String nit;
    private String telefono;
    private String correo;
    private String direccion;
    private String observaciones;
}
