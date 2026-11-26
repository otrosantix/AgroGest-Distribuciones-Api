package com.sena.agrogest.controller;

import com.sena.agrogest.dto.LoginRequest;
import com.sena.agrogest.dto.LoginResponse;
import com.sena.agrogest.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/recuperar")
    public ResponseEntity<Map<String, String>> recuperar(@RequestBody Map<String, String> body) {
        String correo = body.getOrDefault("correo", "");
        String msg = authService.solicitarRecuperacion(correo);
        return ResponseEntity.ok(Map.of("mensaje", msg));
    }
}
