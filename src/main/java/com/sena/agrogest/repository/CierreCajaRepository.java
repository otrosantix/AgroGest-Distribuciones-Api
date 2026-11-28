package com.sena.agrogest.repository;

import com.sena.agrogest.model.CierreCaja;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface CierreCajaRepository extends JpaRepository<CierreCaja, Long> {
    Optional<CierreCaja> findByFecha(LocalDate fecha);
    List<CierreCaja> findAllByOrderByFechaDesc();
}
