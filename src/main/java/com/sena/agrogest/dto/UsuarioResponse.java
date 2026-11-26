package com.sena.agrogest.dto;

import com.sena.agrogest.model.Rol;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UsuarioResponse {
    private Long idUsuario;
    private String tipoDocumento;
    private String numeroDocumento;
    private String nombres;
    private String apellidos;
    private String genero;
    private String celular;
    private String telefonoFijo;
    private String direccion;
    private String ciudad;
    private String correo;
    private Rol rol;
    private LocalDate fechaNacimiento;
}
