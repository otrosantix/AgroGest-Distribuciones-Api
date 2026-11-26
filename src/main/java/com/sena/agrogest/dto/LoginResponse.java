package com.sena.agrogest.dto;

import com.sena.agrogest.model.Rol;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponse {
    private Long idUsuario;
    private String nombres;
    private String apellidos;
    private String correo;
    private Rol rol;
    private String mensaje;
}
