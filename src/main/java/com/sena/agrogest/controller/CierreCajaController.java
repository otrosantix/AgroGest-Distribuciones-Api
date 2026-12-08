package com.sena.agrogest.controller;

import com.sena.agrogest.dto.CierreCajaResponse;
import com.sena.agrogest.service.CierreCajaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cierres-caja")
@RequiredArgsConstructor
public class CierreCajaController {

    private final CierreCajaService cierreCajaService;

    @GetMapping
    public ResponseEntity<List<CierreCajaResponse>> listar() {
        return ResponseEntity.ok(cierreCajaService.listarCierres());
    }

    @GetMapping("/estado")
    public ResponseEntity<Map<String, Object>> estadoHoy() {
        return ResponseEntity.ok(cierreCajaService.obtenerEstadoHoy());
    }

    @PostMapping
    public ResponseEntity<CierreCajaResponse> crear(@RequestBody Map<String, Object> body) {
        Long idUsuario = Long.valueOf(String.valueOf(body.getOrDefault("idUsuario", "1")));
        Double baseInicial = Double.valueOf(String.valueOf(body.getOrDefault("baseInicial", "0")));
        String observaciones = body.get("observaciones") != null ? String.valueOf(body.get("observaciones")) : "";
        return new ResponseEntity<>(
                cierreCajaService.generarCierreDelDia(idUsuario, baseInicial, observaciones),
                HttpStatus.CREATED
        );
    }

    @PostMapping("/reabrir")
    public ResponseEntity<CierreCajaResponse> reabrir(@RequestBody(required = false) Map<String, Object> body) {
        Long idUsuario = (body != null && body.get("idUsuario") != null)
                ? Long.valueOf(String.valueOf(body.get("idUsuario")))
                : 1L;
        return ResponseEntity.ok(cierreCajaService.reabrirCajaDelDia(idUsuario));
    }
}
