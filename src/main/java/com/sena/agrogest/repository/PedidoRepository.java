package com.sena.agrogest.repository;

import com.sena.agrogest.model.EstadoPedido;
import com.sena.agrogest.model.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
    List<Pedido> findByEstado(EstadoPedido estado);
    List<Pedido> findByProveedorIdProveedor(Long idProveedor);
}
