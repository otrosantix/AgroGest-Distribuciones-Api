package com.sena.agrogest.controller;

import com.sena.agrogest.model.CierreCaja;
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
    public ResponseEntity<List<CierreCaja>> listar() {
        return ResponseEntity.ok(cierreCajaService.listarCierres());
    }

    @PostMapping
    public ResponseEntity<CierreCaja> crear(@RequestBody Map<String, Object> body) {
        Long idUsuario = Long.valueOf(String.valueOf(body.getOrDefault("idUsuario", "1")));
        Double baseInicial = Double.valueOf(String.valueOf(body.getOrDefault("baseInicial", "0")));
        String observaciones = body.get("observaciones") != null ? String.valueOf(body.get("observaciones")) : "";
        return new ResponseEntity<>(
                cierreCajaService.generarCierreDelDia(idUsuario, baseInicial, observaciones),
                HttpStatus.CREATED
        );
    }
}
