package com.sena.agrogest.controller;

import com.sena.agrogest.dto.ContactoRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/contacto")
public class ContactoController {

    @PostMapping
    public ResponseEntity<Map<String, String>> enviarMensaje(@Valid @RequestBody ContactoRequest request) {
        return ResponseEntity.ok(Map.of(
                "mensaje", "Gracias " + request.getNombre() + ", tu mensaje ha sido recibido. Te responderemos pronto."
        ));
    }
}
