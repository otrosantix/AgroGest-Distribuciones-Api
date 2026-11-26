package com.sena.agrogest.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ProveedorRequest {
    @NotBlank(message = "El nombre de la empresa es obligatorio")
    private String nombreEmpresa;

    @NotBlank(message = "El NIT es obligatorio")
    private String nit;

    private String telefono;

    @Email(message = "Correo inválido")
    private String correo;

    private String direccion;
    private String observaciones;
}
