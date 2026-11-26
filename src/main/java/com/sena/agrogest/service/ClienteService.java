package com.sena.agrogest.service;

import com.sena.agrogest.dto.ClienteRequest;
import com.sena.agrogest.dto.ClienteResponse;
import com.sena.agrogest.exception.ApiException;
import com.sena.agrogest.model.Cliente;
import com.sena.agrogest.repository.ClienteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ClienteService {

    private final ClienteRepository clienteRepository;

    public List<ClienteResponse> listarTodos() {
        return clienteRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public ClienteResponse obtenerPorId(Long id) {
        Cliente c = clienteRepository.findById(id)
                .orElseThrow(() -> new ApiException("Cliente no encontrado", HttpStatus.NOT_FOUND));
        return toResponse(c);
    }

    public ClienteResponse crear(ClienteRequest req) {
        Cliente c = new Cliente();
        mapRequestToEntity(req, c);
        return toResponse(clienteRepository.save(c));
    }

    public ClienteResponse actualizar(Long id, ClienteRequest req) {
        Cliente c = clienteRepository.findById(id)
                .orElseThrow(() -> new ApiException("Cliente no encontrado", HttpStatus.NOT_FOUND));
        mapRequestToEntity(req, c);
        return toResponse(clienteRepository.save(c));
    }

    private void mapRequestToEntity(ClienteRequest req, Cliente c) {
        c.setTipoDocumento(req.getTipoDocumento());
        c.setNumeroDocumento(req.getNumeroDocumento());
        c.setNombres(req.getNombres());
        c.setApellidos(req.getApellidos());
        c.setGenero(req.getGenero());
        c.setCelular(req.getCelular());
        c.setTelefonoFijo(req.getTelefonoFijo());
        c.setCorreo(req.getCorreo());
        c.setDireccion(req.getDireccion());
        c.setCiudad(req.getCiudad());
        c.setFechaNacimiento(req.getFechaNacimiento());
    }

    private ClienteResponse toResponse(Cliente c) {
        return new ClienteResponse(
                c.getIdCliente(), c.getTipoDocumento(), c.getNumeroDocumento(),
                c.getNombres(), c.getApellidos(), c.getGenero(), c.getCelular(),
                c.getTelefonoFijo(), c.getCorreo(), c.getDireccion(), c.getCiudad(),
                c.getFechaNacimiento()
        );
    }
}
