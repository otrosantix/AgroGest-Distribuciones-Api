package com.sena.agrogest.service;

import com.sena.agrogest.dto.CierreCajaResponse;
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
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CierreCajaService {

    private final CierreCajaRepository cierreCajaRepository;
    private final VentaRepository ventaRepository;
    private final UsuarioRepository usuarioRepository;

    public List<CierreCajaResponse> listarCierres() {
        return cierreCajaRepository.findAllByOrderByFechaDesc().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public Map<String, Object> obtenerEstadoHoy() {
        LocalDate hoy = LocalDate.now();
        Optional<CierreCaja> cierreOpt = cierreCajaRepository.findByFecha(hoy);
        boolean cerrada = cierreOpt.map(c -> Boolean.TRUE.equals(c.getCerrada())).orElse(false);

        double[] totales = calcularTotalesDelDia(hoy);

        Map<String, Object> resp = new HashMap<>();
        resp.put("fecha", hoy.toString());
        resp.put("cerrada", cerrada);
        resp.put("totalEfectivo", totales[0]);
        resp.put("totalNequi", totales[1]);
        resp.put("totalTransferencia", totales[2]);
        resp.put("totalDia", totales[0] + totales[1] + totales[2]);
        resp.put("cantidadVentas", (int) totales[3]);
        resp.put("cierreHoy", cierreOpt.map(this::toResponse).orElse(null));
        return resp;
    }

    public CierreCajaResponse generarCierreDelDia(Long idUsuario, Double baseInicial, String observaciones) {
        LocalDate hoy = LocalDate.now();
        Optional<CierreCaja> existenteOpt = cierreCajaRepository.findByFecha(hoy);

        if (existenteOpt.isPresent() && Boolean.TRUE.equals(existenteOpt.get().getCerrada())) {
            throw new ApiException("La caja de hoy (" + hoy + ") ya está cerrada. Reábrela si necesitas registrar más ventas.", HttpStatus.CONFLICT);
        }

        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new ApiException("Usuario no encontrado", HttpStatus.NOT_FOUND));

        double[] totales = calcularTotalesDelDia(hoy);

        CierreCaja cierre = existenteOpt.orElseGet(CierreCaja::new);
        cierre.setFecha(hoy);
        cierre.setFechaRegistro(LocalDateTime.now());
        cierre.setBaseInicial(baseInicial != null ? baseInicial : 0.0);
        cierre.setTotalEfectivo(totales[0]);
        cierre.setTotalNequi(totales[1]);
        cierre.setTotalTransferencia(totales[2]);
        cierre.setTotalDia(totales[0] + totales[1] + totales[2]);
        cierre.setCantidadVentas((int) totales[3]);
        cierre.setCerrada(true);
        cierre.setObservaciones(observaciones);
        cierre.setUsuario(usuario);

        return toResponse(cierreCajaRepository.save(cierre));
    }

    public CierreCajaResponse reabrirCajaDelDia(Long idUsuario) {
        LocalDate hoy = LocalDate.now();
        CierreCaja cierre = cierreCajaRepository.findByFecha(hoy)
                .orElseThrow(() -> new ApiException("No hay un cierre registrado para hoy (" + hoy + ").", HttpStatus.NOT_FOUND));

        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new ApiException("Usuario no encontrado", HttpStatus.NOT_FOUND));

        cierre.setCerrada(false);
        cierre.setUsuario(usuario);
        return toResponse(cierreCajaRepository.save(cierre));
    }

    private double[] calcularTotalesDelDia(LocalDate dia) {
        List<Venta> ventasHoy = ventaRepository.findByFechaBetween(dia.atStartOfDay(), dia.atTime(LocalTime.MAX));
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
        return new double[]{ efectivo, nequi, transferencia, count };
    }

    private CierreCajaResponse toResponse(CierreCaja c) {
        return new CierreCajaResponse(
                c.getIdCierre(),
                c.getFecha(),
                c.getFechaRegistro(),
                c.getBaseInicial(),
                c.getTotalEfectivo(),
                c.getTotalNequi(),
                c.getTotalTransferencia(),
                c.getTotalDia(),
                c.getCantidadVentas(),
                Boolean.TRUE.equals(c.getCerrada()),
                c.getObservaciones(),
                c.getUsuario() != null ? c.getUsuario().getIdUsuario() : null,
                c.getUsuario() != null ? (c.getUsuario().getNombres() + " " + c.getUsuario().getApellidos()).trim() : null
        );
    }
}
