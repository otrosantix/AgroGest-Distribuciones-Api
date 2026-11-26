package com.sena.agrogest.repository;

import com.sena.agrogest.model.MovimientoInventario;
import com.sena.agrogest.model.TipoMovimiento;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MovimientoInventarioRepository extends JpaRepository<MovimientoInventario, Long> {
    List<MovimientoInventario> findByProductoIdProducto(Long idProducto);
    List<MovimientoInventario> findByTipo(TipoMovimiento tipo);
}
