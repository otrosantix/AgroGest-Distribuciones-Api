package com.sena.agrogest.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ClienteResponse {
    private Long idCliente;
    private String tipoDocumento;
    private String numeroDocumento;
    private String nombres;
    private String apellidos;
    private String genero;
    private String celular;
    private String telefonoFijo;
    private String correo;
    private String direccion;
    private String ciudad;
    private LocalDate fechaNacimiento;
}
