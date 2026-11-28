package com.sena.agrogest.controller;

import com.sena.agrogest.dto.ContactoRequest;
import com.sena.agrogest.exception.ApiException;
import com.sena.agrogest.model.MensajeContacto;
import com.sena.agrogest.repository.MensajeContactoRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/contacto")
@RequiredArgsConstructor
public class ContactoController {

    private final MensajeContactoRepository mensajeContactoRepository;

    @GetMapping
    public ResponseEntity<List<MensajeContacto>> listarMensajes() {
        return ResponseEntity.ok(mensajeContactoRepository.findAllByOrderByFechaEnvioDesc());
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> enviarMensaje(@Valid @RequestBody ContactoRequest request) {
        MensajeContacto entity = new MensajeContacto();
        entity.setNombre(request.getNombre().trim());
        entity.setCorreo(request.getCorreo().trim().toLowerCase());
        entity.setAsunto(request.getAsunto().trim());
        entity.setMensaje(request.getMensaje().trim());
        entity.setFechaEnvio(LocalDateTime.now());
        entity.setLeido(false);

        MensajeContacto guardado = mensajeContactoRepository.save(entity);

        return new ResponseEntity<>(Map.of(
                "idMensaje", guardado.getIdMensaje(),
                "mensaje", "Gracias " + guardado.getNombre() + ", tu mensaje ha sido guardado y te responderemos pronto."
        ), HttpStatus.CREATED);
    }

    @PutMapping("/{id}/leido")
    public ResponseEntity<MensajeContacto> marcarLeido(@PathVariable Long id) {
        MensajeContacto msg = mensajeContactoRepository.findById(id)
                .orElseThrow(() -> new ApiException("Mensaje no encontrado", HttpStatus.NOT_FOUND));
        msg.setLeido(true);
        return ResponseEntity.ok(mensajeContactoRepository.save(msg));
    }
}
