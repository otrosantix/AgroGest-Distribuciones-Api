package com.sena.agrogest.service;

import com.sena.agrogest.exception.ApiException;
import com.sena.agrogest.model.*;
import com.sena.agrogest.repository.CierreCajaRepository;
import com.sena.agrogest.repository.UsuarioRepository;
import com.sena.agrogest.repository.VentaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CierreCajaService {

    private final CierreCajaRepository cierreCajaRepository;
    private final VentaRepository ventaRepository;
    private final UsuarioRepository usuarioRepository;

    public List<CierreCaja> listarCierres() {
        return cierreCajaRepository.findAllByOrderByFechaDesc();
    }

    public CierreCaja generarCierreDelDia(Long idUsuario, Double baseInicial, String observaciones) {
        LocalDate hoy = LocalDate.now();
        if (cierreCajaRepository.findByFecha(hoy).isPresent()) {
            throw new ApiException("Ya existe un cierre de caja registrado para hoy (" + hoy + ").", HttpStatus.CONFLICT);
        }

        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new ApiException("Usuario no encontrado", HttpStatus.NOT_FOUND));

        List<Venta> ventasHoy = ventaRepository.findByFechaBetween(hoy.atStartOfDay(), hoy.atTime(LocalTime.MAX));

        double efectivo = 0.0;
        double nequi = 0.0;
        double transferencia = 0.0;
        int count = 0;

        for (Venta v : ventasHoy) {
            if (v.getEstado() != EstadoVenta.COMPLETADA) continue;
            count++;
            if (v.getMetodoPago() == MetodoPago.NEQUI) nequi += v.getTotal();
            else if (v.getMetodoPago() == MetodoPago.TRANSFERENCIA) transferencia += v.getTotal();
            else efectivo += v.getTotal();
        }

        CierreCaja cierre = new CierreCaja();
        cierre.setFecha(hoy);
        cierre.setFechaRegistro(LocalDateTime.now());
        cierre.setBaseInicial(baseInicial != null ? baseInicial : 0.0);
        cierre.setTotalEfectivo(efectivo);
        cierre.setTotalNequi(nequi);
        cierre.setTotalTransferencia(transferencia);
        cierre.setTotalDia(efectivo + nequi + transferencia);
        cierre.setCantidadVentas(count);
        cierre.setObservaciones(observaciones);
        cierre.setUsuario(usuario);

        return cierreCajaRepository.save(cierre);
    }
}
