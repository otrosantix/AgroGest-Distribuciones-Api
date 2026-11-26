package com.sena.agrogest.repository;

import com.sena.agrogest.model.EstadoVenta;
import com.sena.agrogest.model.Venta;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;

public interface VentaRepository extends JpaRepository<Venta, Long> {
    List<Venta> findByEstado(EstadoVenta estado);
    List<Venta> findByFechaBetween(LocalDateTime desde, LocalDateTime hasta);
    List<Venta> findByUsuarioIdUsuario(Long idUsuario);
}
