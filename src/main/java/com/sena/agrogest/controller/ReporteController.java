package com.sena.agrogest.controller;

import com.sena.agrogest.dto.ReporteResponse;
import com.sena.agrogest.service.ReporteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reportes")
@RequiredArgsConstructor
public class ReporteController {

    private final ReporteService reporteService;

    @GetMapping
    public ResponseEntity<ReporteResponse> obtenerResumen() {
        return ResponseEntity.ok(reporteService.generarResumen());
    }
}
