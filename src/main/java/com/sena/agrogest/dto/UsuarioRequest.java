package com.sena.agrogest.dto;

import com.sena.agrogest.model.Rol;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;

@Data
public class UsuarioRequest {
    private String tipoDocumento;
    private String numeroDocumento;

    @NotBlank(message = "Los nombres son obligatorios")
    private String nombres;

    @NotBlank(message = "Los apellidos son obligatorios")
    private String apellidos;

    private String genero;
    private String celular;
    private String telefonoFijo;
    private String direccion;
    private String ciudad;

    @NotBlank(message = "El correo es obligatorio")
    @Email(message = "Formato de correo inválido")
    private String correo;

    private String password;

    @NotNull(message = "El rol es obligatorio")
    private Rol rol;

    private LocalDate fechaNacimiento;
}
