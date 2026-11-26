package com.sena.agrogest.service;

import com.sena.agrogest.dto.UsuarioRequest;
import com.sena.agrogest.dto.UsuarioResponse;
import com.sena.agrogest.exception.ApiException;
import com.sena.agrogest.model.Usuario;
import com.sena.agrogest.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;

    public List<UsuarioResponse> listarTodos() {
        return usuarioRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public UsuarioResponse obtenerPorId(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new ApiException("Usuario no encontrado", HttpStatus.NOT_FOUND));
        return toResponse(usuario);
    }

    public UsuarioResponse crear(UsuarioRequest req) {
        String correo = req.getCorreo().trim().toLowerCase();
        if (usuarioRepository.existsByCorreo(correo)) {
            throw new ApiException("Ya existe un usuario con ese correo.", HttpStatus.CONFLICT);
        }
        if (req.getPassword() == null || req.getPassword().length() < 8) {
            throw new ApiException("La contraseña debe tener al menos 8 caracteres.", HttpStatus.BAD_REQUEST);
        }

        Usuario usuario = new Usuario();
        mapRequestToEntity(req, usuario);
        usuario.setCorreo(correo);
        usuario.setPassword(req.getPassword());

        return toResponse(usuarioRepository.save(usuario));
    }

    public UsuarioResponse actualizar(Long id, UsuarioRequest req) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new ApiException("Usuario no encontrado", HttpStatus.NOT_FOUND));

        String correo = req.getCorreo().trim().toLowerCase();
        usuarioRepository.findByCorreo(correo).ifPresent(existente -> {
            if (!existente.getIdUsuario().equals(id)) {
                throw new ApiException("El correo ya está en uso por otro usuario.", HttpStatus.CONFLICT);
            }
        });

        mapRequestToEntity(req, usuario);
        usuario.setCorreo(correo);
        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            if (req.getPassword().length() < 8) {
                throw new ApiException("La contraseña debe tener al menos 8 caracteres.", HttpStatus.BAD_REQUEST);
            }
            usuario.setPassword(req.getPassword());
        }

        return toResponse(usuarioRepository.save(usuario));
    }

    public void eliminar(Long id) {
        if (id == 1L) {
            throw new ApiException("No se puede eliminar al administrador principal.", HttpStatus.FORBIDDEN);
        }
        if (!usuarioRepository.existsById(id)) {
            throw new ApiException("Usuario no encontrado", HttpStatus.NOT_FOUND);
        }
        usuarioRepository.deleteById(id);
    }

    private void mapRequestToEntity(UsuarioRequest req, Usuario u) {
        u.setTipoDocumento(req.getTipoDocumento());
        u.setNumeroDocumento(req.getNumeroDocumento());
        u.setNombres(req.getNombres());
        u.setApellidos(req.getApellidos());
        u.setGenero(req.getGenero());
        u.setCelular(req.getCelular());
        u.setTelefonoFijo(req.getTelefonoFijo());
        u.setDireccion(req.getDireccion());
        u.setCiudad(req.getCiudad());
        u.setRol(req.getRol());
        u.setFechaNacimiento(req.getFechaNacimiento());
    }

    private UsuarioResponse toResponse(Usuario u) {
        return new UsuarioResponse(
                u.getIdUsuario(), u.getTipoDocumento(), u.getNumeroDocumento(),
                u.getNombres(), u.getApellidos(), u.getGenero(), u.getCelular(),
                u.getTelefonoFijo(), u.getDireccion(), u.getCiudad(), u.getCorreo(),
                u.getRol(), u.getFechaNacimiento()
        );
    }
}
