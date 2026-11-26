package com.sena.agrogest.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.time.LocalDate;

@Data
public class ClienteRequest {
    private String tipoDocumento;
    private String numeroDocumento;

    @NotBlank(message = "Los nombres son obligatorios")
    private String nombres;

    @NotBlank(message = "Los apellidos son obligatorios")
    private String apellidos;

    private String genero;
    private String celular;
    private String telefonoFijo;

    @Email(message = "Correo inválido")
    private String correo;

    private String direccion;
    private String ciudad;
    private LocalDate fechaNacimiento;
}
