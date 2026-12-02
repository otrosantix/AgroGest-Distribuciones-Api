-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: agrogest_db
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `agrogest_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `agrogest_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `agrogest_db`;

--
-- Table structure for table `cierres_caja`
--

DROP TABLE IF EXISTS `cierres_caja`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cierres_caja` (
  `id_cierre` bigint NOT NULL AUTO_INCREMENT,
  `base_inicial` double NOT NULL,
  `cantidad_ventas` int NOT NULL,
  `fecha` date NOT NULL,
  `fecha_registro` datetime(6) NOT NULL,
  `observaciones` text,
  `total_dia` double NOT NULL,
  `total_efectivo` double NOT NULL,
  `total_nequi` double NOT NULL,
  `total_transferencia` double NOT NULL,
  `id_usuario` bigint NOT NULL,
  PRIMARY KEY (`id_cierre`),
  KEY `FKktg4jvwcvknkg2emblpo502kf` (`id_usuario`),
  CONSTRAINT `FKktg4jvwcvknkg2emblpo502kf` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cierres_caja`
--

LOCK TABLES `cierres_caja` WRITE;
/*!40000 ALTER TABLE `cierres_caja` DISABLE KEYS */;
/*!40000 ALTER TABLE `cierres_caja` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `clientes`
--

DROP TABLE IF EXISTS `clientes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `clientes` (
  `id_cliente` bigint NOT NULL AUTO_INCREMENT,
  `apellidos` varchar(100) NOT NULL,
  `celular` varchar(15) DEFAULT NULL,
  `ciudad` varchar(80) DEFAULT NULL,
  `correo` varchar(255) DEFAULT NULL,
  `direccion` varchar(255) DEFAULT NULL,
  `fecha_nacimiento` date DEFAULT NULL,
  `genero` varchar(20) DEFAULT NULL,
  `nombres` varchar(100) NOT NULL,
  `numero_documento` varchar(20) DEFAULT NULL,
  `telefono_fijo` varchar(15) DEFAULT NULL,
  `tipo_documento` varchar(10) DEFAULT NULL,
  PRIMARY KEY (`id_cliente`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `clientes`
--

LOCK TABLES `clientes` WRITE;
/*!40000 ALTER TABLE `clientes` DISABLE KEYS */;
INSERT INTO `clientes` VALUES (1,'Quintero','3115566323','Sogamoso','juanquintero@gmail.com','Sogamoso','2007-12-14','Masculino','Juan','1058354121','','CC'),(2,'Carreño','3213951594','Sogamoso',NULL,'Sogamoso','2007-05-24','Femenino','Isabella','1058038267','','CC');
/*!40000 ALTER TABLE `clientes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `detalles_pedido`
--

DROP TABLE IF EXISTS `detalles_pedido`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `detalles_pedido` (
  `id_detalle` bigint NOT NULL AUTO_INCREMENT,
  `cantidad` int NOT NULL,
  `precio_unitario` double NOT NULL,
  `subtotal` double NOT NULL,
  `id_pedido` bigint NOT NULL,
  `id_producto` bigint NOT NULL,
  PRIMARY KEY (`id_detalle`),
  KEY `FKrvkloxugyfhcls33cvc1no8rm` (`id_pedido`),
  KEY `FKpswk4x0p0wk0myw3f7penop0q` (`id_producto`),
  CONSTRAINT `FKpswk4x0p0wk0myw3f7penop0q` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`),
  CONSTRAINT `FKrvkloxugyfhcls33cvc1no8rm` FOREIGN KEY (`id_pedido`) REFERENCES `pedidos` (`id_pedido`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `detalles_pedido`
--

LOCK TABLES `detalles_pedido` WRITE;
/*!40000 ALTER TABLE `detalles_pedido` DISABLE KEYS */;
INSERT INTO `detalles_pedido` VALUES (1,50,35000,1750000,1,1);
/*!40000 ALTER TABLE `detalles_pedido` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `detalles_venta`
--

DROP TABLE IF EXISTS `detalles_venta`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `detalles_venta` (
  `id_detalle` bigint NOT NULL AUTO_INCREMENT,
  `cantidad` int NOT NULL,
  `precio_unitario` double NOT NULL,
  `subtotal` double NOT NULL,
  `id_producto` bigint NOT NULL,
  `id_venta` bigint NOT NULL,
  PRIMARY KEY (`id_detalle`),
  KEY `FKkjfngeq4lktx0kji13qwthihk` (`id_producto`),
  KEY `FK2fuu7ebh2xmy22qcxm7vhhmp8` (`id_venta`),
  CONSTRAINT `FK2fuu7ebh2xmy22qcxm7vhhmp8` FOREIGN KEY (`id_venta`) REFERENCES `ventas` (`id_venta`),
  CONSTRAINT `FKkjfngeq4lktx0kji13qwthihk` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `detalles_venta`
--

LOCK TABLES `detalles_venta` WRITE;
/*!40000 ALTER TABLE `detalles_venta` DISABLE KEYS */;
INSERT INTO `detalles_venta` VALUES (1,4,45000,180000,1,1),(2,4,32500,130000,2,1),(3,4,120000,480000,3,1);
/*!40000 ALTER TABLE `detalles_venta` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `historial_precios`
--

DROP TABLE IF EXISTS `historial_precios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `historial_precios` (
  `id_historial` bigint NOT NULL AUTO_INCREMENT,
  `fecha` datetime(6) NOT NULL,
  `precio_anterior` double NOT NULL,
  `precio_nuevo` double NOT NULL,
  `id_producto` bigint NOT NULL,
  `id_usuario` bigint DEFAULT NULL,
  PRIMARY KEY (`id_historial`),
  KEY `FK9dnayv6rucstftmhhh1hjncyt` (`id_producto`),
  KEY `FKnovcjb2257b9ixoanxvb4nkx4` (`id_usuario`),
  CONSTRAINT `FK9dnayv6rucstftmhhh1hjncyt` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`),
  CONSTRAINT `FKnovcjb2257b9ixoanxvb4nkx4` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `historial_precios`
--

LOCK TABLES `historial_precios` WRITE;
/*!40000 ALTER TABLE `historial_precios` DISABLE KEYS */;
INSERT INTO `historial_precios` VALUES (1,'2026-11-27 23:04:05.392293',45000,48000,1,NULL);
/*!40000 ALTER TABLE `historial_precios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mensajes_contacto`
--

DROP TABLE IF EXISTS `mensajes_contacto`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mensajes_contacto` (
  `id_mensaje` bigint NOT NULL AUTO_INCREMENT,
  `asunto` varchar(200) NOT NULL,
  `correo` varchar(150) NOT NULL,
  `fecha_envio` datetime(6) NOT NULL,
  `leido` bit(1) NOT NULL,
  `mensaje` text NOT NULL,
  `nombre` varchar(120) NOT NULL,
  PRIMARY KEY (`id_mensaje`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mensajes_contacto`
--

LOCK TABLES `mensajes_contacto` WRITE;
/*!40000 ALTER TABLE `mensajes_contacto` DISABLE KEYS */;
/*!40000 ALTER TABLE `mensajes_contacto` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `movimientos_inventario`
--

DROP TABLE IF EXISTS `movimientos_inventario`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `movimientos_inventario` (
  `id_movimiento` bigint NOT NULL AUTO_INCREMENT,
  `cantidad` int NOT NULL,
  `fecha` datetime(6) NOT NULL,
  `referencia` varchar(255) DEFAULT NULL,
  `tipo` enum('CORRECCION','ENTRADA','SALIDA') NOT NULL,
  `id_producto` bigint NOT NULL,
  `id_usuario` bigint NOT NULL,
  PRIMARY KEY (`id_movimiento`),
  KEY `FK7ttlcxcscpdu0wa9vhq6celdu` (`id_producto`),
  KEY `FKox35q6568f5qoh8ii09cihhqt` (`id_usuario`),
  CONSTRAINT `FK7ttlcxcscpdu0wa9vhq6celdu` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`),
  CONSTRAINT `FKox35q6568f5qoh8ii09cihhqt` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `movimientos_inventario`
--

LOCK TABLES `movimientos_inventario` WRITE;
/*!40000 ALTER TABLE `movimientos_inventario` DISABLE KEYS */;
INSERT INTO `movimientos_inventario` VALUES (1,4,'2026-11-27 22:42:42.777405','Venta VEN-00001','SALIDA',1,1),(2,4,'2026-11-27 22:42:42.785728','Venta VEN-00001','SALIDA',2,1),(3,4,'2026-11-27 22:42:42.792409','Venta VEN-00001','SALIDA',3,1);
/*!40000 ALTER TABLE `movimientos_inventario` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pedidos`
--

DROP TABLE IF EXISTS `pedidos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pedidos` (
  `id_pedido` bigint NOT NULL AUTO_INCREMENT,
  `estado` enum('CANCELADO','COTIZADO','EN_TRANSITO','RECIBIDO') NOT NULL,
  `fecha` datetime(6) NOT NULL,
  `fecha_entrega` date DEFAULT NULL,
  `observaciones` text,
  `total` double NOT NULL,
  `id_proveedor` bigint NOT NULL,
  `id_usuario` bigint NOT NULL,
  PRIMARY KEY (`id_pedido`),
  KEY `FK53l0o1yofnbp3m6qydx8mr0ej` (`id_proveedor`),
  KEY `FK4a0lfwlpmytywxpwjfa1a3ar2` (`id_usuario`),
  CONSTRAINT `FK4a0lfwlpmytywxpwjfa1a3ar2` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`),
  CONSTRAINT `FK53l0o1yofnbp3m6qydx8mr0ej` FOREIGN KEY (`id_proveedor`) REFERENCES `proveedores` (`id_proveedor`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pedidos`
--

LOCK TABLES `pedidos` WRITE;
/*!40000 ALTER TABLE `pedidos` DISABLE KEYS */;
INSERT INTO `pedidos` VALUES (1,'COTIZADO','2026-11-27 22:54:43.735874',NULL,'Insumo solicitado: Ferilizante Liquido',1750000,2,1);
/*!40000 ALTER TABLE `pedidos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `productos`
--

DROP TABLE IF EXISTS `productos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `productos` (
  `id_producto` bigint NOT NULL AUTO_INCREMENT,
  `categoria` enum('FERTILIZANTES','HERRAMIENTAS','SEMILLAS') NOT NULL,
  `codigo` varchar(20) NOT NULL,
  `descripcion` text,
  `estado` varchar(20) DEFAULT NULL,
  `icono` varchar(50) DEFAULT NULL,
  `marca` varchar(100) DEFAULT NULL,
  `nombre` varchar(150) NOT NULL,
  `precio_compra` double NOT NULL,
  `precio_venta` double NOT NULL,
  `presentacion` varchar(80) DEFAULT NULL,
  `stock_actual` int NOT NULL,
  `stock_minimo` int NOT NULL,
  `unidad` varchar(50) DEFAULT NULL,
  `id_proveedor` bigint DEFAULT NULL,
  PRIMARY KEY (`id_producto`),
  UNIQUE KEY `UKh04wpyqwddobltuqq56cp6s05` (`codigo`),
  KEY `FK146wfsn2op2nvbfuxae33xbim` (`id_proveedor`),
  CONSTRAINT `FK146wfsn2op2nvbfuxae33xbim` FOREIGN KEY (`id_proveedor`) REFERENCES `proveedores` (`id_proveedor`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `productos`
--

LOCK TABLES `productos` WRITE;
/*!40000 ALTER TABLE `productos` DISABLE KEYS */;
INSERT INTO `productos` VALUES (1,'SEMILLAS','PRO-0001','Semilla de alta calidad, ideal para climas templados y cálidos.','Activo','bi-flower1','Agroseed','Semilla de Maíz Híbrido',35000,48000,'Bolsa x 1 Kg',116,50,'Kilogramos (kg)',1),(2,'FERTILIZANTES','PRO-0103','Fertilizante foliar de rápida absorción.','Activo','bi-droplet-fill','AgroPlus','Fertilizante Líquido',24000,32500,'Garrafa x 5 L',21,40,'Litros (L)',1),(3,'HERRAMIENTAS','PRO-0052','Pulverizadora manual de espalda con boquilla regulable.','Activo','bi-tools','CampoPro','Pulverizadora Manual',92000,120000,'Unidad 20 L',4,5,'Unidades',2),(4,'SEMILLAS','PRO-0084','Semilla certificada de alto rendimiento.','Activo','bi-tree','Agroseed','Semilla de Trigo',20000,28000,'Bolsa x 1 Kg',60,30,'Kilogramos (kg)',1);
/*!40000 ALTER TABLE `productos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `proveedores`
--

DROP TABLE IF EXISTS `proveedores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `proveedores` (
  `id_proveedor` bigint NOT NULL AUTO_INCREMENT,
  `correo` varchar(255) DEFAULT NULL,
  `direccion` varchar(255) DEFAULT NULL,
  `nit` varchar(20) NOT NULL,
  `nombre_empresa` varchar(150) NOT NULL,
  `observaciones` text,
  `telefono` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`id_proveedor`),
  UNIQUE KEY `UK4viyt15dd71w7i0wu9684deq7` (`nit`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `proveedores`
--

LOCK TABLES `proveedores` WRITE;
/*!40000 ALTER TABLE `proveedores` DISABLE KEYS */;
INSERT INTO `proveedores` VALUES (1,'ventas@agropro.com','Zona Industrial Bogotá','900.123.456-7','AgroPro S.A.S.',NULL,'6015550101'),(2,'contacto@insumosdelcampo.com','Tunja, Boyacá','800.456.789-1','Insumos del Campo S.A.',NULL,'6015550202');
/*!40000 ALTER TABLE `proveedores` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id_usuario` bigint NOT NULL AUTO_INCREMENT,
  `apellidos` varchar(100) NOT NULL,
  `celular` varchar(15) DEFAULT NULL,
  `ciudad` varchar(80) DEFAULT NULL,
  `correo` varchar(255) NOT NULL,
  `direccion` varchar(255) DEFAULT NULL,
  `fecha_nacimiento` date DEFAULT NULL,
  `genero` varchar(20) DEFAULT NULL,
  `nombres` varchar(100) NOT NULL,
  `numero_documento` varchar(20) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `rol` enum('ADMINISTRADOR','EMPLEADO') NOT NULL,
  `telefono_fijo` varchar(15) DEFAULT NULL,
  `tipo_documento` varchar(10) DEFAULT NULL,
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `UKcdmw5hxlfj78uf4997i3qyyw5` (`correo`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (1,'AgroGest','3000000000','Pesca','admin@agrogest.com','Carrera 10 # 25-30',NULL,NULL,'Administrador','1000000000','admin1234','ADMINISTRADOR',NULL,'CC'),(2,'Morales','3101234567','Pesca','julian.morales@agrogest.com','Calle 5 # 8-20',NULL,NULL,'Julian','1055227430','julian1234','ADMINISTRADOR',NULL,'CC'),(3,'Correa','3112223344','Sogamoso','jhon.correa@agrogest.com','Sogamoso',NULL,NULL,'Jhon','1060123456','jhon1234','ADMINISTRADOR',NULL,'CC'),(4,'Sepulveda','3207654321','Pesca','diego.sepulveda@agrogest.com','Vereda El Centro',NULL,NULL,'Diego','1023456789','diego1234','EMPLEADO',NULL,'CC');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ventas`
--

DROP TABLE IF EXISTS `ventas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ventas` (
  `id_venta` bigint NOT NULL AUTO_INCREMENT,
  `descuento` double NOT NULL,
  `estado` enum('ANULADA','COMPLETADA','PENDIENTE') NOT NULL,
  `fecha` datetime(6) NOT NULL,
  `metodo_pago` enum('EFECTIVO','NEQUI','TRANSFERENCIA') NOT NULL,
  `numero_factura` varchar(25) DEFAULT NULL,
  `observaciones` text,
  `subtotal` double NOT NULL,
  `total` double NOT NULL,
  `id_cliente` bigint DEFAULT NULL,
  `id_usuario` bigint DEFAULT NULL,
  PRIMARY KEY (`id_venta`),
  UNIQUE KEY `UKnuq6ygsh3n3hrg6ff4qreefy0` (`numero_factura`),
  KEY `FKleerof1mym3gc1ah8hsarel3f` (`id_cliente`),
  KEY `FKngvsjlvvv240ohesoj9e87s3h` (`id_usuario`),
  CONSTRAINT `FKleerof1mym3gc1ah8hsarel3f` FOREIGN KEY (`id_cliente`) REFERENCES `clientes` (`id_cliente`),
  CONSTRAINT `FKngvsjlvvv240ohesoj9e87s3h` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ventas`
--

LOCK TABLES `ventas` WRITE;
/*!40000 ALTER TABLE `ventas` DISABLE KEYS */;
INSERT INTO `ventas` VALUES (1,118500,'COMPLETADA','2026-11-27 22:42:42.725643','NEQUI','VEN-00001','Prueba 1',790000,671500,1,1);
/*!40000 ALTER TABLE `ventas` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-27 23:11:40
