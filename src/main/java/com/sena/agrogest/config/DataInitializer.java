package com.sena.agrogest.config;

import com.sena.agrogest.model.*;
import com.sena.agrogest.repository.ProductoRepository;
import com.sena.agrogest.repository.ProveedorRepository;
import com.sena.agrogest.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final ProveedorRepository proveedorRepository;
    private final ProductoRepository productoRepository;

    @Override
    public void run(String... args) {
        cargarUsuariosIniciales();
        cargarProveedoresYProductosIniciales();
    }

    private void cargarUsuariosIniciales() {
        if (usuarioRepository.count() > 0) return;

        crearUsuario("CC", "1000000000", "Administrador", "AgroGest", "3000000000", "Carrera 10 # 25-30", "Pesca", "admin@agrogest.com", "admin1234", Rol.ADMINISTRADOR);
        crearUsuario("CC", "1055227430", "Julian", "Morales", "3101234567", "Calle 5 # 8-20", "Pesca", "julian.morales@agrogest.com", "julian1234", Rol.ADMINISTRADOR);
        crearUsuario("CC", "1060123456", "Jhon", "Correa", "3112223344", "Sogamoso", "Sogamoso", "jhon.correa@agrogest.com", "jhon1234", Rol.ADMINISTRADOR);
        crearUsuario("CC", "1023456789", "Diego", "Sepulveda", "3207654321", "Vereda El Centro", "Pesca", "diego.sepulveda@agrogest.com", "diego1234", Rol.EMPLEADO);
    }

    private void crearUsuario(String tipoDoc, String numDoc, String nombres, String apellidos, String celular,
                              String direccion, String ciudad, String correo, String password, Rol rol) {
        Usuario u = new Usuario();
        u.setTipoDocumento(tipoDoc);
        u.setNumeroDocumento(numDoc);
        u.setNombres(nombres);
        u.setApellidos(apellidos);
        u.setCelular(celular);
        u.setDireccion(direccion);
        u.setCiudad(ciudad);
        u.setCorreo(correo);
        u.setPassword(password);
        u.setRol(rol);
        usuarioRepository.save(u);
    }

    private void cargarProveedoresYProductosIniciales() {
        if (productoRepository.count() > 0) return;

        Proveedor prov1 = proveedorRepository.findByNit("900.123.456-7").orElseGet(() -> {
            Proveedor p = new Proveedor();
            p.setNombreEmpresa("AgroPro S.A.S.");
            p.setNit("900.123.456-7");
            p.setTelefono("6015550101");
            p.setCorreo("ventas@agropro.com");
            p.setDireccion("Zona Industrial Bogotá");
            return proveedorRepository.save(p);
        });

        Proveedor prov2 = proveedorRepository.findByNit("800.456.789-1").orElseGet(() -> {
            Proveedor p = new Proveedor();
            p.setNombreEmpresa("Insumos del Campo S.A.");
            p.setNit("800.456.789-1");
            p.setTelefono("6015550202");
            p.setCorreo("contacto@insumosdelcampo.com");
            p.setDireccion("Tunja, Boyacá");
            return proveedorRepository.save(p);
        });

        crearProducto("PRO-0001", "Semilla de Maíz Híbrido", "Agroseed", Categoria.SEMILLAS, "Bolsa x 1 Kg", "Kilogramos (kg)", 35000.0, 45000.0, 120, 50, "bi-flower1", "Semilla de alta calidad, ideal para climas templados y cálidos.", prov1);
        crearProducto("PRO-0103", "Fertilizante Líquido", "AgroPlus", Categoria.FERTILIZANTES, "Garrafa x 5 L", "Litros (L)", 24000.0, 32500.0, 25, 40, "bi-droplet-fill", "Fertilizante foliar de rápida absorción.", prov1);
        crearProducto("PRO-0052", "Pulverizadora Manual", "CampoPro", Categoria.HERRAMIENTAS, "Unidad 20 L", "Unidades", 92000.0, 120000.0, 8, 5, "bi-tools", "Pulverizadora manual de espalda con boquilla regulable.", prov2);
        crearProducto("PRO-0084", "Semilla de Trigo", "Agroseed", Categoria.SEMILLAS, "Bolsa x 1 Kg", "Kilogramos (kg)", 20000.0, 28000.0, 60, 30, "bi-tree", "Semilla certificada de alto rendimiento.", prov1);
    }

    private void crearProducto(String codigo, String nombre, String marca, Categoria categoria, String presentacion,
                               String unidad, Double precioCompra, Double precioVenta, Integer stockActual,
                               Integer stockMinimo, String icono, String descripcion, Proveedor proveedor) {
        Producto p = new Producto();
        p.setCodigo(codigo);
        p.setNombre(nombre);
        p.setMarca(marca);
        p.setCategoria(categoria);
        p.setPresentacion(presentacion);
        p.setUnidad(unidad);
        p.setEstado("Activo");
        p.setPrecioCompra(precioCompra);
        p.setPrecioVenta(precioVenta);
        p.setStockActual(stockActual);
        p.setStockMinimo(stockMinimo);
        p.setIcono(icono);
        p.setDescripcion(descripcion);
        p.setProveedor(proveedor);
        p.setNitProveedor(proveedor != null ? proveedor.getNit() : null);
        productoRepository.save(p);
    }
}
