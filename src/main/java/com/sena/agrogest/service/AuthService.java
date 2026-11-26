package com.sena.agrogest.service;

import com.sena.agrogest.dto.LoginRequest;
import com.sena.agrogest.dto.LoginResponse;
import com.sena.agrogest.exception.ApiException;
import com.sena.agrogest.model.Usuario;
import com.sena.agrogest.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarioRepository;

    public LoginResponse login(LoginRequest request) {
        Usuario usuario = usuarioRepository.findByCorreo(request.getCorreo().trim().toLowerCase())
                .orElseThrow(() -> new ApiException("Correo o contraseña incorrectos.", HttpStatus.UNAUTHORIZED));

        if (!usuario.getPassword().equals(request.getPassword())) {
            throw new ApiException("Correo o contraseña incorrectos.", HttpStatus.UNAUTHORIZED);
        }

        return new LoginResponse(
                usuario.getIdUsuario(),
                usuario.getNombres(),
                usuario.getApellidos(),
                usuario.getCorreo(),
                usuario.getRol(),
                "Inicio de sesión exitoso"
        );
    }

    public String solicitarRecuperacion(String correo) {
        usuarioRepository.findByCorreo(correo.trim().toLowerCase())
                .orElseThrow(() -> new ApiException("No existe una cuenta con ese correo.", HttpStatus.NOT_FOUND));
        return "Código de verificación enviado a " + correo;
    }
}
