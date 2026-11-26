package com.sena.agrogest.service;

import com.sena.agrogest.dto.ProveedorRequest;
import com.sena.agrogest.dto.ProveedorResponse;
import com.sena.agrogest.exception.ApiException;
import com.sena.agrogest.model.Proveedor;
import com.sena.agrogest.repository.ProveedorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProveedorService {

    private final ProveedorRepository proveedorRepository;

    public List<ProveedorResponse> listarTodos() {
        return proveedorRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public ProveedorResponse obtenerPorId(Long id) {
        Proveedor prov = proveedorRepository.findById(id)
                .orElseThrow(() -> new ApiException("Proveedor no encontrado", HttpStatus.NOT_FOUND));
        return toResponse(prov);
    }

    public ProveedorResponse crear(ProveedorRequest req) {
        if (proveedorRepository.existsByNit(req.getNit())) {
            throw new ApiException("Ya existe un proveedor con el NIT " + req.getNit(), HttpStatus.CONFLICT);
        }
        Proveedor prov = new Proveedor();
        mapRequestToEntity(req, prov);
        return toResponse(proveedorRepository.save(prov));
    }

    public ProveedorResponse actualizar(Long id, ProveedorRequest req) {
        Proveedor prov = proveedorRepository.findById(id)
                .orElseThrow(() -> new ApiException("Proveedor no encontrado", HttpStatus.NOT_FOUND));
        mapRequestToEntity(req, prov);
        return toResponse(proveedorRepository.save(prov));
    }

    public void eliminar(Long id) {
        if (!proveedorRepository.existsById(id)) {
            throw new ApiException("Proveedor no encontrado", HttpStatus.NOT_FOUND);
        }
        proveedorRepository.deleteById(id);
    }

    private void mapRequestToEntity(ProveedorRequest req, Proveedor prov) {
        prov.setNombreEmpresa(req.getNombreEmpresa());
        prov.setNit(req.getNit());
        prov.setTelefono(req.getTelefono());
        prov.setCorreo(req.getCorreo());
        prov.setDireccion(req.getDireccion());
        prov.setObservaciones(req.getObservaciones());
    }

    private ProveedorResponse toResponse(Proveedor p) {
        return new ProveedorResponse(
                p.getIdProveedor(), p.getNombreEmpresa(), p.getNit(),
                p.getTelefono(), p.getCorreo(), p.getDireccion(), p.getObservaciones()
        );
    }
}
