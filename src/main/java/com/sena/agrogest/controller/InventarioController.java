package com.sena.agrogest.controller;

import com.sena.agrogest.dto.MovimientoInventarioRequest;
import com.sena.agrogest.dto.MovimientoInventarioResponse;
import com.sena.agrogest.service.InventarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/inventario")
@RequiredArgsConstructor
public class InventarioController {

    private final InventarioService inventarioService;

    @GetMapping("/movimientos")
    public ResponseEntity<List<MovimientoInventarioResponse>> listarMovimientos() {
        return ResponseEntity.ok(inventarioService.listarMovimientos());
    }

    @PostMapping("/movimiento")
    public ResponseEntity<MovimientoInventarioResponse> registrarMovimiento(
            @Valid @RequestBody MovimientoInventarioRequest request) {
        return new ResponseEntity<>(inventarioService.registrarMovimiento(request), HttpStatus.CREATED);
    }
}
