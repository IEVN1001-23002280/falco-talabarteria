-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 04, 2026 at 03:59 AM
-- Server version: 8.4.3
-- PHP Version: 8.3.33

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `falco_talabarteria`
--

-- --------------------------------------------------------

--
-- Table structure for table `clientes`
--

CREATE TABLE `clientes` (
  `id_cliente` int NOT NULL,
  `id_usuario` int DEFAULT NULL,
  `nombre_razon_social` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `rfc` varchar(13) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tipo_cliente` enum('Consumidor final','Comercio minorista','Mayorista','Corporativo') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Consumidor final',
  `telefono` varchar(15) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `correo` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `direccion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `fecha_registro` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `clientes`
--

INSERT INTO `clientes` (`id_cliente`, `id_usuario`, `nombre_razon_social`, `rfc`, `tipo_cliente`, `telefono`, `correo`, `direccion`, `activo`, `fecha_registro`) VALUES
(1, NULL, 'Boutique Piel & Diseno S.A.', 'BPD180510AA1', 'Comercio minorista', '4772001001', 'compras@pieldiseno.mx', 'Plaza Mayor Local 42, Leon, Gto.', 1, '2026-11-20 20:06:50'),
(2, NULL, 'Roberto Gomez Morales', 'GOMR880312BB2', 'Consumidor final', '4772001002', 'roberto.gomez@gmail.com', 'Col. Jardines del Moral, Leon, Gto.', 1, '2026-11-20 20:06:50'),
(3, NULL, 'Corporativo Industrial del Bajio', 'CIB050922CC3', 'Corporativo', '4772001003', 'rh@corpbajio.com.mx', 'Puerto Interior, Silao, Gto.', 1, '2026-11-20 20:06:50'),
(4, NULL, 'Angel Ramiro Cerrillo Mastranzo', NULL, 'Mayorista', '4792021949', 'angel@gmail.com', 'San Marcos 195', 1, '2026-11-21 23:46:54'),
(5, 5, 'Pedro Lopez Perez', NULL, 'Consumidor final', '4771524961', 'pedro@gmail.com', 'Torres Garza 101', 1, '2026-11-23 14:07:15');

-- --------------------------------------------------------

--
-- Table structure for table `consumo_orden_produccion`
--

CREATE TABLE `consumo_orden_produccion` (
  `id_consumo` int NOT NULL,
  `id_orden` int NOT NULL,
  `id_materia` int NOT NULL,
  `cantidad_consumida` decimal(12,4) NOT NULL,
  `costo_calculado` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `consumo_orden_produccion`
--

INSERT INTO `consumo_orden_produccion` (`id_consumo`, `id_orden`, `id_materia`, `cantidad_consumida`, `costo_calculado`) VALUES
(1, 1, 1, 13.5000, 51.30),
(2, 1, 4, 4.5000, 3.60),
(3, 1, 5, 45.0000, 8.10),
(4, 1, 6, 15.0000, 6.75),
(5, 1, 10, 3.0000, 36.00),
(6, 1, 15, 0.1200, 7.80),
(7, 1, 18, 3.0000, 45.00),
(8, 2, 2, 112.1100, 392.38),
(9, 2, 3, 24.9600, 21.22),
(10, 2, 5, 38.7000, 6.97),
(11, 2, 6, 5.7000, 2.56),
(12, 2, 10, 3.0000, 36.00),
(13, 2, 16, 0.7200, 68.40),
(14, 2, 18, 3.0000, 45.00),
(15, 2, 19, 3.0000, 10.50),
(16, 3, 1, 13.5000, 51.30),
(17, 3, 4, 4.5000, 3.60),
(18, 3, 5, 45.0000, 8.10),
(19, 3, 6, 15.0000, 6.75),
(20, 3, 8, 3.0000, 13.50),
(21, 3, 10, 3.0000, 36.00),
(22, 3, 15, 0.1200, 7.80),
(23, 3, 18, 3.0000, 45.00),
(24, 4, 2, 201.2600, 704.41),
(25, 4, 3, 76.8800, 65.35),
(26, 4, 5, 115.0000, 20.70),
(27, 4, 6, 19.0000, 8.55),
(28, 4, 10, 2.0000, 24.00),
(29, 4, 11, 8.0000, 152.00),
(30, 4, 12, 32.0000, 48.00),
(31, 4, 13, 2.0000, 28.00),
(32, 4, 14, 8.0000, 40.00),
(33, 4, 15, 0.8200, 53.30),
(34, 4, 18, 2.0000, 30.00),
(35, 4, 19, 2.0000, 7.00),
(36, 5, 2, 37.3700, 130.79),
(37, 5, 3, 8.3200, 7.07),
(38, 5, 5, 12.9000, 2.32),
(39, 5, 6, 1.9000, 0.85),
(40, 5, 10, 1.0000, 12.00),
(41, 5, 16, 0.2400, 22.80),
(42, 5, 18, 1.0000, 15.00),
(43, 5, 19, 1.0000, 3.50),
(44, 6, 2, 50.0000, 175.00),
(45, 6, 3, 40.0000, 34.00),
(46, 6, 5, 1000.0000, 180.00),
(47, 6, 6, 300.0000, 135.00),
(48, 6, 17, 50.0000, 1100.00),
(49, 7, 1, 12.1200, 46.06),
(50, 7, 3, 0.5400, 0.46),
(51, 7, 5, 1.8000, 0.32),
(52, 7, 6, 5.4000, 2.43),
(53, 7, 7, 2.0000, 56.00),
(54, 7, 8, 4.0000, 18.00),
(55, 7, 17, 2.0000, 44.00),
(56, 7, 18, 2.0000, 30.00),
(57, 7, 19, 2.0000, 7.00),
(58, 8, 1, 12.1200, 46.06),
(59, 8, 3, 0.5400, 0.46),
(60, 8, 5, 1.8000, 0.32),
(61, 8, 6, 5.4000, 2.43),
(62, 8, 7, 2.0000, 56.00),
(63, 8, 8, 4.0000, 18.00),
(64, 8, 17, 2.0000, 44.00),
(65, 8, 18, 2.0000, 30.00),
(66, 8, 19, 2.0000, 7.00),
(67, 9, 2, 1509.4500, 5283.07),
(68, 9, 3, 576.6000, 490.11),
(69, 9, 5, 862.5000, 155.25),
(70, 9, 6, 142.5000, 64.12),
(71, 9, 10, 15.0000, 180.00),
(72, 9, 11, 60.0000, 1140.00),
(73, 9, 12, 240.0000, 360.00),
(74, 9, 13, 15.0000, 210.00),
(75, 9, 14, 60.0000, 300.00),
(76, 9, 15, 6.1500, 399.75),
(77, 9, 18, 15.0000, 225.00),
(78, 9, 19, 15.0000, 52.50),
(79, 10, 2, 20.0000, 70.00),
(80, 10, 3, 16.0000, 13.60),
(81, 10, 5, 400.0000, 72.00),
(82, 10, 6, 120.0000, 54.00),
(83, 10, 17, 20.0000, 440.00),
(84, 11, 2, 2.0000, 7.00),
(85, 11, 3, 1.6000, 1.36),
(86, 11, 5, 40.0000, 7.20),
(87, 11, 6, 12.0000, 5.40),
(88, 11, 17, 2.0000, 44.00),
(89, 12, 2, 20.0000, 70.00),
(90, 12, 3, 16.0000, 13.60),
(91, 12, 5, 400.0000, 72.00),
(92, 12, 6, 120.0000, 54.00),
(93, 12, 17, 20.0000, 440.00);

-- --------------------------------------------------------

--
-- Table structure for table `detalle_ordenes_compra`
--

CREATE TABLE `detalle_ordenes_compra` (
  `id_detalle_compra` int NOT NULL,
  `id_compra` int NOT NULL,
  `id_materia` int NOT NULL,
  `cantidad` decimal(12,2) NOT NULL,
  `costo_unitario` decimal(12,4) NOT NULL,
  `importe` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `detalle_ordenes_compra`
--

INSERT INTO `detalle_ordenes_compra` (`id_detalle_compra`, `id_compra`, `id_materia`, `cantidad`, `costo_unitario`, `importe`) VALUES
(1, 1, 1, 50.00, 3.5000, 175.00),
(2, 2, 11, 10.00, 19.0000, 190.00),
(3, 3, 2, 5000.00, 3.5000, 17500.00);

-- --------------------------------------------------------

--
-- Table structure for table `detalle_ventas`
--

CREATE TABLE `detalle_ventas` (
  `id_detalle_venta` int NOT NULL,
  `id_venta` int NOT NULL,
  `id_producto` int NOT NULL,
  `cantidad` int NOT NULL,
  `precio_unitario` decimal(12,2) NOT NULL,
  `importe` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `detalle_ventas`
--

INSERT INTO `detalle_ventas` (`id_detalle_venta`, `id_venta`, `id_producto`, `cantidad`, `precio_unitario`, `importe`) VALUES
(1, 1, 1, 10, 434.00, 4340.00),
(2, 2, 4, 1, 990.00, 990.00),
(3, 3, 2, 1, 550.00, 550.00),
(4, 4, 5, 1, 2190.00, 2190.00),
(5, 4, 1, 1, 620.00, 620.00),
(6, 5, 6, 5, 420.00, 2100.00),
(7, 6, 7, 2, 480.00, 960.00),
(8, 7, 7, 15, 360.00, 5400.00),
(9, 7, 5, 5, 1533.00, 7665.00),
(10, 8, 5, 15, 1533.00, 22995.00),
(11, 8, 3, 5, 343.00, 1715.00),
(12, 9, 7, 20, 360.00, 7200.00),
(13, 10, 7, 1, 480.00, 480.00),
(14, 11, 7, 1, 480.00, 480.00),
(15, 12, 7, 20, 360.00, 7200.00);

-- --------------------------------------------------------

--
-- Table structure for table `inspecciones_calidad`
--

CREATE TABLE `inspecciones_calidad` (
  `id_inspeccion` int NOT NULL,
  `folio_lote` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_orden` int NOT NULL,
  `cantidad_inspeccionada` int NOT NULL,
  `cantidad_aprobada` int NOT NULL DEFAULT '0',
  `cantidad_rechazada` int NOT NULL DEFAULT '0',
  `costuras_ok` tinyint(1) NOT NULL DEFAULT '1',
  `cantos_ok` tinyint(1) NOT NULL DEFAULT '1',
  `piel_ok` tinyint(1) NOT NULL DEFAULT '1',
  `herrajes_ok` tinyint(1) NOT NULL DEFAULT '1',
  `resultado` enum('Pendiente','Aprobado','Rechazado') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Pendiente',
  `observaciones` text COLLATE utf8mb4_unicode_ci,
  `id_inspector` int DEFAULT NULL,
  `fecha_inspeccion` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `inspecciones_calidad`
--

INSERT INTO `inspecciones_calidad` (`id_inspeccion`, `folio_lote`, `id_orden`, `cantidad_inspeccionada`, `cantidad_aprobada`, `cantidad_rechazada`, `costuras_ok`, `cantos_ok`, `piel_ok`, `herrajes_ok`, `resultado`, `observaciones`, `id_inspector`, `fecha_inspeccion`) VALUES
(1, 'L-1795464221', 1, 2, 2, 0, 1, 1, 1, 1, 'Aprobado', '', 1, '2026-11-23 14:03:41'),
(2, 'L-1795486058', 2, 3, 3, 0, 1, 1, 1, 1, 'Aprobado', '', 1, '2026-11-23 20:07:38'),
(3, 'L-1795486323', 3, 3, 3, 0, 1, 1, 1, 1, 'Aprobado', '', 1, '2026-11-23 20:12:03'),
(4, 'L-1795563996', 4, 2, 1, 1, 1, 1, 1, 1, 'Aprobado', '', 1, '2026-11-24 17:46:36'),
(5, 'L-1795569620', 5, 1, 1, 0, 1, 1, 1, 1, 'Aprobado', '', 1, '2026-11-24 19:20:20'),
(6, 'L-1795572913', 6, 50, 50, 0, 1, 1, 1, 1, 'Aprobado', '', 1, '2026-11-24 20:15:13'),
(7, 'L-1795653558', 9, 15, 15, 0, 1, 1, 1, 1, 'Aprobado', '', 1, '2026-11-25 18:39:18'),
(8, 'L-1795653562', 8, 2, 2, 0, 1, 1, 1, 1, 'Aprobado', '', 1, '2026-11-25 18:39:22'),
(9, 'L-1795653566', 7, 2, 1, 1, 1, 1, 1, 1, 'Aprobado', '', 1, '2026-11-25 18:39:26'),
(10, 'L-1795654583', 10, 20, 18, 2, 1, 1, 1, 1, 'Aprobado', '', 1, '2026-11-25 18:56:23'),
(11, 'L-1795654614', 11, 2, 2, 0, 1, 1, 1, 1, 'Aprobado', '', 1, '2026-11-25 18:56:54');

-- --------------------------------------------------------

--
-- Table structure for table `inventario_producto_terminado`
--

CREATE TABLE `inventario_producto_terminado` (
  `id_inventario_pt` int NOT NULL,
  `id_producto` int NOT NULL,
  `stock_disponible` int NOT NULL DEFAULT '0',
  `stock_minimo` int NOT NULL DEFAULT '5',
  `ubicacion` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT 'Almacen PT',
  `ultima_actualizacion` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `inventario_producto_terminado`
--

INSERT INTO `inventario_producto_terminado` (`id_inventario_pt`, `id_producto`, `stock_disponible`, `stock_minimo`, `ubicacion`, `ultima_actualizacion`) VALUES
(1, 1, 17, 5, 'Vitrina / Almacen PT-1', '2026-11-25 18:39:26'),
(2, 2, 19, 8, 'Vitrina / Almacen PT-1', '2026-11-23 14:10:36'),
(3, 3, 12, 5, 'Almacen PT-2', '2026-11-20 20:06:50'),
(4, 4, 12, 4, 'Almacen PT-2', '2026-11-24 19:20:20'),
(5, 5, 20, 3, 'Almacen PT-3', '2026-11-25 18:39:18'),
(6, 6, 0, 5, 'Almacen PT', '2026-11-24 20:04:42'),
(12, 7, 66, 5, 'Almacen PT', '2026-11-25 19:27:15');

-- --------------------------------------------------------

--
-- Table structure for table `materias_primas`
--

CREATE TABLE `materias_primas` (
  `id_materia` int NOT NULL,
  `codigo` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo` enum('Piel','Hilo','Adhesivo','Tinta','Herraje','Forro','Empaque','Otro') COLLATE utf8mb4_unicode_ci NOT NULL,
  `caracteristicas` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `unidad_medida` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `stock_actual` decimal(12,2) NOT NULL DEFAULT '0.00',
  `stock_minimo` decimal(12,2) NOT NULL DEFAULT '0.00',
  `costo_unitario` decimal(12,4) NOT NULL DEFAULT '0.0000',
  `ubicacion` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT 'Almacen A',
  `activo` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `materias_primas`
--

INSERT INTO `materias_primas` (`id_materia`, `codigo`, `nombre`, `tipo`, `caracteristicas`, `unidad_medida`, `stock_actual`, `stock_minimo`, `costo_unitario`, `ubicacion`, `activo`) VALUES
(1, 'MAT-001', 'Vaqueta de curtido vegetal', 'Piel', 'Calibre 3.2-3.6 mm (Crupon)', 'dm2', 658.76, 220.00, 3.5000, 'Estante Pieles A1', 1),
(2, 'MAT-002', 'Piel vacuna plena flor', 'Piel', 'Calibre 1.0-2.4 mm (Media piel)', 'dm2', 4587.81, 440.00, 3.5000, 'Estante Pieles A2', 1),
(3, 'MAT-003', 'Hilo encerado de poliester 1.0 mm', 'Hilo', 'Alta resistencia - Cafe/Negro', 'm', 238.56, 200.00, 0.8500, 'Anaquel Insumos B1', 1),
(4, 'MAT-004', 'Hilo encerado de poliester 0.8 mm', 'Hilo', 'Alta resistencia - Natural/Cafe', 'm', 991.00, 200.00, 0.8000, 'Anaquel Insumos B1', 1),
(5, 'MAT-005', 'Pegamento de contacto Resistol 5000', 'Adhesivo', 'Uso talabartero', 'ml', 2037.30, 1000.00, 0.1800, 'Gabinete Quimicos C1', 1),
(6, 'MAT-006', 'Tinta para cantos', 'Tinta', 'Acabado mate/satinado', 'ml', 238.10, 250.00, 0.4500, 'Gabinete Quimicos C2', 1),
(7, 'MAT-007', 'Hebilla metalica 38 mm', 'Herraje', 'Intercambiable niquel/laton', 'pza', 96.00, 20.00, 28.0000, 'Cajon Herrajes D1', 1),
(8, 'MAT-008', 'Tornillo Chicago metalico', 'Herraje', 'Para hebilla intercambiable', 'pza', 189.00, 40.00, 4.5000, 'Cajon Herrajes D1', 1),
(9, 'MAT-009', 'Cierre metalico No. 5 de 25 cm', 'Herraje', 'Laton envejecido', 'pza', 80.00, 15.00, 18.0000, 'Cajon Herrajes D2', 1),
(10, 'MAT-010', 'Broche magnetico de 18 mm', 'Herraje', 'Juego macho/hembra', 'juego', 53.00, 15.00, 12.0000, 'Cajon Herrajes D2', 1),
(11, 'MAT-011', 'Hebilla metalica 25 mm', 'Herraje', 'Para correas de mochila', 'pza', 32.00, 20.00, 19.0000, 'Cajon Herrajes D1', 1),
(12, 'MAT-012', 'Remache doble de 9 mm', 'Herraje', 'Refuerzo estructural', 'pza', 228.00, 100.00, 1.5000, 'Cajon Herrajes D3', 1),
(13, 'MAT-013', 'Cierre metalico de 18 cm', 'Herraje', 'Bolsillo interior mochila', 'pza', 33.00, 10.00, 14.0000, 'Cajon Herrajes D2', 1),
(14, 'MAT-014', 'Pata metalica base 12 mm', 'Herraje', 'Proteccion inferior mochila', 'pza', 52.00, 20.00, 5.0000, 'Cajon Herrajes D3', 1),
(15, 'MAT-015', 'Forro textil algodon/poliester', 'Forro', 'Alta densidad', 'm2', 17.79, 5.00, 65.0000, 'Rollo Textiles E1', 1),
(16, 'MAT-016', 'Forro acolchado tela + espuma 5mm', 'Forro', 'Proteccion laptop', 'm2', 19.04, 4.00, 95.0000, 'Rollo Textiles E2', 1),
(17, 'MAT-017', 'Caja negra con logotipo FALCO', 'Empaque', 'Empaque secundario rigido', 'pza', 104.00, 30.00, 22.0000, 'Estante Empaques F1', 1),
(18, 'MAT-018', 'Bolsa de tela con isotipo', 'Empaque', 'Algodon natural reutilizable', 'pza', 219.00, 40.00, 15.0000, 'Estante Empaques F1', 1),
(19, 'MAT-019', 'Tarjeta de cuidados con QR', 'Empaque', 'Certificado autenticidad', 'pza', 275.00, 50.00, 3.5000, 'Estante Empaques F2', 1);

-- --------------------------------------------------------

--
-- Table structure for table `metas_comerciales`
--

CREATE TABLE `metas_comerciales` (
  `id_meta` int NOT NULL,
  `nombre` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo_metrica` enum('INGRESOS','PIEZAS_VENDIDAS','NUEVOS_CLIENTES') COLLATE utf8mb4_unicode_ci NOT NULL,
  `valor_objetivo` decimal(12,2) NOT NULL,
  `periodo` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Semestre 2027-1',
  `activa` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `metas_comerciales`
--

INSERT INTO `metas_comerciales` (`id_meta`, `nombre`, `tipo_metrica`, `valor_objetivo`, `periodo`, `activa`) VALUES
(1, 'Meta Semestral Piezas Vendidas', 'PIEZAS_VENDIDAS', 300.00, 'Enero - Junio 2027', 1),
(2, 'Meta Ingresos Semestrales', 'INGRESOS', 250000.00, 'Enero - Junio 2027', 1),
(3, 'Nuevos Clientes Comerciales', 'NUEVOS_CLIENTES', 15.00, 'Enero - Junio 2027', 1);

-- --------------------------------------------------------

--
-- Table structure for table `movimientos_materia_prima`
--

CREATE TABLE `movimientos_materia_prima` (
  `id_movimiento` int NOT NULL,
  `id_materia` int NOT NULL,
  `tipo_movimiento` enum('ENTRADA_COMPRA','ENTRADA_AJUSTE','SALIDA_PRODUCCION','SALIDA_MERMA','ENTRADA_SOBRANTE') COLLATE utf8mb4_unicode_ci NOT NULL,
  `cantidad` decimal(12,2) NOT NULL,
  `stock_anterior` decimal(12,2) NOT NULL,
  `stock_resultante` decimal(12,2) NOT NULL,
  `referencia` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `observaciones` text COLLATE utf8mb4_unicode_ci,
  `id_usuario` int DEFAULT NULL,
  `fecha_movimiento` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `movimientos_materia_prima`
--

INSERT INTO `movimientos_materia_prima` (`id_movimiento`, `id_materia`, `tipo_movimiento`, `cantidad`, `stock_anterior`, `stock_resultante`, `referencia`, `observaciones`, `id_usuario`, `fecha_movimiento`) VALUES
(1, 1, 'SALIDA_PRODUCCION', 13.50, 660.00, 646.50, 'OP-1795464173', 'Produccion de 3 x Funda para lentes en piel con broche', 1, '2026-11-23 14:02:53'),
(2, 4, 'SALIDA_PRODUCCION', 4.50, 1000.00, 995.50, 'OP-1795464173', 'Produccion de 3 x Funda para lentes en piel con broche', 1, '2026-11-23 14:02:53'),
(3, 5, 'SALIDA_PRODUCCION', 45.00, 5000.00, 4955.00, 'OP-1795464173', 'Produccion de 3 x Funda para lentes en piel con broche', 1, '2026-11-23 14:02:53'),
(4, 6, 'SALIDA_PRODUCCION', 15.00, 1000.00, 985.00, 'OP-1795464173', 'Produccion de 3 x Funda para lentes en piel con broche', 1, '2026-11-23 14:02:53'),
(5, 10, 'SALIDA_PRODUCCION', 3.00, 80.00, 77.00, 'OP-1795464173', 'Produccion de 3 x Funda para lentes en piel con broche', 1, '2026-11-23 14:02:53'),
(6, 15, 'SALIDA_PRODUCCION', 0.12, 25.00, 24.88, 'OP-1795464173', 'Produccion de 3 x Funda para lentes en piel con broche', 1, '2026-11-23 14:02:53'),
(7, 18, 'SALIDA_PRODUCCION', 3.00, 250.00, 247.00, 'OP-1795464173', 'Produccion de 3 x Funda para lentes en piel con broche', 1, '2026-11-23 14:02:53'),
(8, 2, 'SALIDA_PRODUCCION', 112.11, 1540.00, 1427.89, 'OP-1795485791', 'Produccion de 3 x Funda para laptop 15.6\" tipo sobre', 1, '2026-11-23 20:03:11'),
(9, 3, 'SALIDA_PRODUCCION', 24.96, 1000.00, 975.04, 'OP-1795485791', 'Produccion de 3 x Funda para laptop 15.6\" tipo sobre', 1, '2026-11-23 20:03:11'),
(10, 5, 'SALIDA_PRODUCCION', 38.70, 4955.00, 4916.30, 'OP-1795485791', 'Produccion de 3 x Funda para laptop 15.6\" tipo sobre', 1, '2026-11-23 20:03:11'),
(11, 6, 'SALIDA_PRODUCCION', 5.70, 985.00, 979.30, 'OP-1795485791', 'Produccion de 3 x Funda para laptop 15.6\" tipo sobre', 1, '2026-11-23 20:03:11'),
(12, 10, 'SALIDA_PRODUCCION', 3.00, 77.00, 74.00, 'OP-1795485791', 'Produccion de 3 x Funda para laptop 15.6\" tipo sobre', 1, '2026-11-23 20:03:11'),
(13, 16, 'SALIDA_PRODUCCION', 0.72, 20.00, 19.28, 'OP-1795485791', 'Produccion de 3 x Funda para laptop 15.6\" tipo sobre', 1, '2026-11-23 20:03:11'),
(14, 18, 'SALIDA_PRODUCCION', 3.00, 247.00, 244.00, 'OP-1795485791', 'Produccion de 3 x Funda para laptop 15.6\" tipo sobre', 1, '2026-11-23 20:03:11'),
(15, 19, 'SALIDA_PRODUCCION', 3.00, 300.00, 297.00, 'OP-1795485791', 'Produccion de 3 x Funda para laptop 15.6\" tipo sobre', 1, '2026-11-23 20:03:11'),
(16, 1, 'SALIDA_PRODUCCION', 13.50, 646.50, 633.00, 'OP-1795486278', 'Produccion de 3 x Funda para lentes en piel con broche', 1, '2026-11-23 20:11:18'),
(17, 4, 'SALIDA_PRODUCCION', 4.50, 995.50, 991.00, 'OP-1795486278', 'Produccion de 3 x Funda para lentes en piel con broche', 1, '2026-11-23 20:11:18'),
(18, 5, 'SALIDA_PRODUCCION', 45.00, 4916.30, 4871.30, 'OP-1795486278', 'Produccion de 3 x Funda para lentes en piel con broche', 1, '2026-11-23 20:11:18'),
(19, 6, 'SALIDA_PRODUCCION', 15.00, 979.30, 964.30, 'OP-1795486278', 'Produccion de 3 x Funda para lentes en piel con broche', 1, '2026-11-23 20:11:18'),
(20, 8, 'SALIDA_PRODUCCION', 3.00, 200.00, 197.00, 'OP-1795486278', 'Produccion de 3 x Funda para lentes en piel con broche', 1, '2026-11-23 20:11:18'),
(21, 10, 'SALIDA_PRODUCCION', 3.00, 74.00, 71.00, 'OP-1795486278', 'Produccion de 3 x Funda para lentes en piel con broche', 1, '2026-11-23 20:11:18'),
(22, 15, 'SALIDA_PRODUCCION', 0.12, 24.88, 24.76, 'OP-1795486278', 'Produccion de 3 x Funda para lentes en piel con broche', 1, '2026-11-23 20:11:18'),
(23, 18, 'SALIDA_PRODUCCION', 3.00, 244.00, 241.00, 'OP-1795486278', 'Produccion de 3 x Funda para lentes en piel con broche', 1, '2026-11-23 20:11:18'),
(24, 2, 'SALIDA_PRODUCCION', 201.26, 1427.89, 1226.63, 'OP-1795563904', 'Produccion de 2 x Mochila de piel con solapa', 1, '2026-11-24 17:45:04'),
(25, 3, 'SALIDA_PRODUCCION', 76.88, 975.04, 898.16, 'OP-1795563904', 'Produccion de 2 x Mochila de piel con solapa', 1, '2026-11-24 17:45:04'),
(26, 5, 'SALIDA_PRODUCCION', 115.00, 4871.30, 4756.30, 'OP-1795563904', 'Produccion de 2 x Mochila de piel con solapa', 1, '2026-11-24 17:45:04'),
(27, 6, 'SALIDA_PRODUCCION', 19.00, 964.30, 945.30, 'OP-1795563904', 'Produccion de 2 x Mochila de piel con solapa', 1, '2026-11-24 17:45:04'),
(28, 10, 'SALIDA_PRODUCCION', 2.00, 71.00, 69.00, 'OP-1795563904', 'Produccion de 2 x Mochila de piel con solapa', 1, '2026-11-24 17:45:04'),
(29, 11, 'SALIDA_PRODUCCION', 8.00, 100.00, 92.00, 'OP-1795563904', 'Produccion de 2 x Mochila de piel con solapa', 1, '2026-11-24 17:45:04'),
(30, 12, 'SALIDA_PRODUCCION', 32.00, 500.00, 468.00, 'OP-1795563904', 'Produccion de 2 x Mochila de piel con solapa', 1, '2026-11-24 17:45:04'),
(31, 13, 'SALIDA_PRODUCCION', 2.00, 50.00, 48.00, 'OP-1795563904', 'Produccion de 2 x Mochila de piel con solapa', 1, '2026-11-24 17:45:04'),
(32, 14, 'SALIDA_PRODUCCION', 8.00, 120.00, 112.00, 'OP-1795563904', 'Produccion de 2 x Mochila de piel con solapa', 1, '2026-11-24 17:45:04'),
(33, 15, 'SALIDA_PRODUCCION', 0.82, 24.76, 23.94, 'OP-1795563904', 'Produccion de 2 x Mochila de piel con solapa', 1, '2026-11-24 17:45:04'),
(34, 18, 'SALIDA_PRODUCCION', 2.00, 241.00, 239.00, 'OP-1795563904', 'Produccion de 2 x Mochila de piel con solapa', 1, '2026-11-24 17:45:04'),
(35, 19, 'SALIDA_PRODUCCION', 2.00, 297.00, 295.00, 'OP-1795563904', 'Produccion de 2 x Mochila de piel con solapa', 1, '2026-11-24 17:45:04'),
(36, 2, 'SALIDA_PRODUCCION', 37.37, 1226.63, 1189.26, 'OP-1795569540', 'Produccion de 1 x Funda para laptop 15.6\" tipo sobre', 1, '2026-11-24 19:19:00'),
(37, 3, 'SALIDA_PRODUCCION', 8.32, 898.16, 889.84, 'OP-1795569540', 'Produccion de 1 x Funda para laptop 15.6\" tipo sobre', 1, '2026-11-24 19:19:00'),
(38, 5, 'SALIDA_PRODUCCION', 12.90, 4756.30, 4743.40, 'OP-1795569540', 'Produccion de 1 x Funda para laptop 15.6\" tipo sobre', 1, '2026-11-24 19:19:00'),
(39, 6, 'SALIDA_PRODUCCION', 1.90, 945.30, 943.40, 'OP-1795569540', 'Produccion de 1 x Funda para laptop 15.6\" tipo sobre', 1, '2026-11-24 19:19:00'),
(40, 10, 'SALIDA_PRODUCCION', 1.00, 69.00, 68.00, 'OP-1795569540', 'Produccion de 1 x Funda para laptop 15.6\" tipo sobre', 1, '2026-11-24 19:19:01'),
(41, 16, 'SALIDA_PRODUCCION', 0.24, 19.28, 19.04, 'OP-1795569540', 'Produccion de 1 x Funda para laptop 15.6\" tipo sobre', 1, '2026-11-24 19:19:01'),
(42, 18, 'SALIDA_PRODUCCION', 1.00, 239.00, 238.00, 'OP-1795569540', 'Produccion de 1 x Funda para laptop 15.6\" tipo sobre', 1, '2026-11-24 19:19:01'),
(43, 19, 'SALIDA_PRODUCCION', 1.00, 295.00, 294.00, 'OP-1795569540', 'Produccion de 1 x Funda para laptop 15.6\" tipo sobre', 1, '2026-11-24 19:19:01'),
(44, 2, 'SALIDA_PRODUCCION', 50.00, 1189.26, 1139.26, 'OP-1795572845', 'Produccion de 50 x Porta  pasaporte', 1, '2026-11-24 20:14:05'),
(45, 3, 'SALIDA_PRODUCCION', 40.00, 889.84, 849.84, 'OP-1795572845', 'Produccion de 50 x Porta  pasaporte', 1, '2026-11-24 20:14:05'),
(46, 5, 'SALIDA_PRODUCCION', 1000.00, 4743.40, 3743.40, 'OP-1795572845', 'Produccion de 50 x Porta  pasaporte', 1, '2026-11-24 20:14:05'),
(47, 6, 'SALIDA_PRODUCCION', 300.00, 943.40, 643.40, 'OP-1795572845', 'Produccion de 50 x Porta  pasaporte', 1, '2026-11-24 20:14:05'),
(48, 17, 'SALIDA_PRODUCCION', 50.00, 200.00, 150.00, 'OP-1795572845', 'Produccion de 50 x Porta  pasaporte', 1, '2026-11-24 20:14:05'),
(49, 1, 'SALIDA_PRODUCCION', 12.12, 633.00, 620.88, 'OP-1795641640', 'Produccion de 2 x Cinturon casual de 38 mm', 1, '2026-11-25 15:20:40'),
(50, 3, 'SALIDA_PRODUCCION', 0.54, 849.84, 849.30, 'OP-1795641640', 'Produccion de 2 x Cinturon casual de 38 mm', 1, '2026-11-25 15:20:40'),
(51, 5, 'SALIDA_PRODUCCION', 1.80, 3743.40, 3741.60, 'OP-1795641640', 'Produccion de 2 x Cinturon casual de 38 mm', 1, '2026-11-25 15:20:40'),
(52, 6, 'SALIDA_PRODUCCION', 5.40, 643.40, 638.00, 'OP-1795641640', 'Produccion de 2 x Cinturon casual de 38 mm', 1, '2026-11-25 15:20:40'),
(53, 7, 'SALIDA_PRODUCCION', 2.00, 100.00, 98.00, 'OP-1795641640', 'Produccion de 2 x Cinturon casual de 38 mm', 1, '2026-11-25 15:20:40'),
(54, 8, 'SALIDA_PRODUCCION', 4.00, 197.00, 193.00, 'OP-1795641640', 'Produccion de 2 x Cinturon casual de 38 mm', 1, '2026-11-25 15:20:40'),
(55, 17, 'SALIDA_PRODUCCION', 2.00, 150.00, 148.00, 'OP-1795641640', 'Produccion de 2 x Cinturon casual de 38 mm', 1, '2026-11-25 15:20:40'),
(56, 18, 'SALIDA_PRODUCCION', 2.00, 238.00, 236.00, 'OP-1795641640', 'Produccion de 2 x Cinturon casual de 38 mm', 1, '2026-11-25 15:20:40'),
(57, 19, 'SALIDA_PRODUCCION', 2.00, 294.00, 292.00, 'OP-1795641640', 'Produccion de 2 x Cinturon casual de 38 mm', 1, '2026-11-25 15:20:41'),
(58, 1, 'SALIDA_PRODUCCION', 12.12, 620.88, 608.76, 'OP-1795641692', 'Produccion de 2 x Cinturon casual de 38 mm', 1, '2026-11-25 15:21:32'),
(59, 3, 'SALIDA_PRODUCCION', 0.54, 849.30, 848.76, 'OP-1795641692', 'Produccion de 2 x Cinturon casual de 38 mm', 1, '2026-11-25 15:21:32'),
(60, 5, 'SALIDA_PRODUCCION', 1.80, 3741.60, 3739.80, 'OP-1795641692', 'Produccion de 2 x Cinturon casual de 38 mm', 1, '2026-11-25 15:21:32'),
(61, 6, 'SALIDA_PRODUCCION', 5.40, 638.00, 632.60, 'OP-1795641692', 'Produccion de 2 x Cinturon casual de 38 mm', 1, '2026-11-25 15:21:32'),
(62, 7, 'SALIDA_PRODUCCION', 2.00, 98.00, 96.00, 'OP-1795641692', 'Produccion de 2 x Cinturon casual de 38 mm', 1, '2026-11-25 15:21:32'),
(63, 8, 'SALIDA_PRODUCCION', 4.00, 193.00, 189.00, 'OP-1795641692', 'Produccion de 2 x Cinturon casual de 38 mm', 1, '2026-11-25 15:21:32'),
(64, 17, 'SALIDA_PRODUCCION', 2.00, 148.00, 146.00, 'OP-1795641692', 'Produccion de 2 x Cinturon casual de 38 mm', 1, '2026-11-25 15:21:32'),
(65, 18, 'SALIDA_PRODUCCION', 2.00, 236.00, 234.00, 'OP-1795641692', 'Produccion de 2 x Cinturon casual de 38 mm', 1, '2026-11-25 15:21:32'),
(66, 19, 'SALIDA_PRODUCCION', 2.00, 292.00, 290.00, 'OP-1795641692', 'Produccion de 2 x Cinturon casual de 38 mm', 1, '2026-11-25 15:21:32'),
(67, 1, 'ENTRADA_COMPRA', 50.00, 608.76, 658.76, 'OC-1795563713', 'Recepcion confirmada en almacen', 1, '2026-11-25 18:38:09'),
(68, 2, 'ENTRADA_COMPRA', 5000.00, 1139.26, 6139.26, 'OC-1795653472', 'Recepcion confirmada en almacen', 1, '2026-11-25 18:38:10'),
(69, 2, 'SALIDA_PRODUCCION', 1509.45, 6139.26, 4629.81, 'OP-1795653507', 'Produccion de 15 x Mochila de piel con solapa', 1, '2026-11-25 18:38:27'),
(70, 3, 'SALIDA_PRODUCCION', 576.60, 848.76, 272.16, 'OP-1795653507', 'Produccion de 15 x Mochila de piel con solapa', 1, '2026-11-25 18:38:27'),
(71, 5, 'SALIDA_PRODUCCION', 862.50, 3739.80, 2877.30, 'OP-1795653507', 'Produccion de 15 x Mochila de piel con solapa', 1, '2026-11-25 18:38:27'),
(72, 6, 'SALIDA_PRODUCCION', 142.50, 632.60, 490.10, 'OP-1795653507', 'Produccion de 15 x Mochila de piel con solapa', 1, '2026-11-25 18:38:27'),
(73, 10, 'SALIDA_PRODUCCION', 15.00, 68.00, 53.00, 'OP-1795653507', 'Produccion de 15 x Mochila de piel con solapa', 1, '2026-11-25 18:38:27'),
(74, 11, 'SALIDA_PRODUCCION', 60.00, 92.00, 32.00, 'OP-1795653507', 'Produccion de 15 x Mochila de piel con solapa', 1, '2026-11-25 18:38:27'),
(75, 12, 'SALIDA_PRODUCCION', 240.00, 468.00, 228.00, 'OP-1795653507', 'Produccion de 15 x Mochila de piel con solapa', 1, '2026-11-25 18:38:27'),
(76, 13, 'SALIDA_PRODUCCION', 15.00, 48.00, 33.00, 'OP-1795653507', 'Produccion de 15 x Mochila de piel con solapa', 1, '2026-11-25 18:38:27'),
(77, 14, 'SALIDA_PRODUCCION', 60.00, 112.00, 52.00, 'OP-1795653507', 'Produccion de 15 x Mochila de piel con solapa', 1, '2026-11-25 18:38:27'),
(78, 15, 'SALIDA_PRODUCCION', 6.15, 23.94, 17.79, 'OP-1795653507', 'Produccion de 15 x Mochila de piel con solapa', 1, '2026-11-25 18:38:27'),
(79, 18, 'SALIDA_PRODUCCION', 15.00, 234.00, 219.00, 'OP-1795653507', 'Produccion de 15 x Mochila de piel con solapa', 1, '2026-11-25 18:38:27'),
(80, 19, 'SALIDA_PRODUCCION', 15.00, 290.00, 275.00, 'OP-1795653507', 'Produccion de 15 x Mochila de piel con solapa', 1, '2026-11-25 18:38:27'),
(81, 2, 'SALIDA_PRODUCCION', 20.00, 4629.81, 4609.81, 'OP-1795654073', 'Produccion de 20 x Porta  pasaporte', 1, '2026-11-25 18:47:53'),
(82, 3, 'SALIDA_PRODUCCION', 16.00, 272.16, 256.16, 'OP-1795654073', 'Produccion de 20 x Porta  pasaporte', 1, '2026-11-25 18:47:53'),
(83, 5, 'SALIDA_PRODUCCION', 400.00, 2877.30, 2477.30, 'OP-1795654073', 'Produccion de 20 x Porta  pasaporte', 1, '2026-11-25 18:47:53'),
(84, 6, 'SALIDA_PRODUCCION', 120.00, 490.10, 370.10, 'OP-1795654073', 'Produccion de 20 x Porta  pasaporte', 1, '2026-11-25 18:47:53'),
(85, 17, 'SALIDA_PRODUCCION', 20.00, 146.00, 126.00, 'OP-1795654073', 'Produccion de 20 x Porta  pasaporte', 1, '2026-11-25 18:47:53'),
(86, 2, 'SALIDA_PRODUCCION', 2.00, 4609.81, 4607.81, 'OP-REP-1795654583', 'Reposicion calidad de 2 x Porta  pasaporte', 1, '2026-11-25 18:56:23'),
(87, 3, 'SALIDA_PRODUCCION', 1.60, 256.16, 254.56, 'OP-REP-1795654583', 'Reposicion calidad de 2 x Porta  pasaporte', 1, '2026-11-25 18:56:23'),
(88, 5, 'SALIDA_PRODUCCION', 40.00, 2477.30, 2437.30, 'OP-REP-1795654583', 'Reposicion calidad de 2 x Porta  pasaporte', 1, '2026-11-25 18:56:23'),
(89, 6, 'SALIDA_PRODUCCION', 12.00, 370.10, 358.10, 'OP-REP-1795654583', 'Reposicion calidad de 2 x Porta  pasaporte', 1, '2026-11-25 18:56:23'),
(90, 17, 'SALIDA_PRODUCCION', 2.00, 126.00, 124.00, 'OP-REP-1795654583', 'Reposicion calidad de 2 x Porta  pasaporte', 1, '2026-11-25 18:56:23'),
(91, 2, 'SALIDA_PRODUCCION', 20.00, 4607.81, 4587.81, 'OP-1795656553', 'Produccion de 20 x Porta  pasaporte', 1, '2026-11-25 19:29:13'),
(92, 3, 'SALIDA_PRODUCCION', 16.00, 254.56, 238.56, 'OP-1795656553', 'Produccion de 20 x Porta  pasaporte', 1, '2026-11-25 19:29:13'),
(93, 5, 'SALIDA_PRODUCCION', 400.00, 2437.30, 2037.30, 'OP-1795656553', 'Produccion de 20 x Porta  pasaporte', 1, '2026-11-25 19:29:13'),
(94, 6, 'SALIDA_PRODUCCION', 120.00, 358.10, 238.10, 'OP-1795656553', 'Produccion de 20 x Porta  pasaporte', 1, '2026-11-25 19:29:13'),
(95, 17, 'SALIDA_PRODUCCION', 20.00, 124.00, 104.00, 'OP-1795656553', 'Produccion de 20 x Porta  pasaporte', 1, '2026-11-25 19:29:13');

-- --------------------------------------------------------

--
-- Table structure for table `movimientos_producto_terminado`
--

CREATE TABLE `movimientos_producto_terminado` (
  `id_movimiento_pt` int NOT NULL,
  `id_producto` int NOT NULL,
  `tipo_movimiento` enum('ENTRADA_CALIDAD','SALIDA_VENTA','AJUSTE') COLLATE utf8mb4_unicode_ci NOT NULL,
  `cantidad` int NOT NULL,
  `referencia` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha_movimiento` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `movimientos_producto_terminado`
--

INSERT INTO `movimientos_producto_terminado` (`id_movimiento_pt`, `id_producto`, `tipo_movimiento`, `cantidad`, `referencia`, `fecha_movimiento`) VALUES
(1, 6, 'ENTRADA_CALIDAD', 2, 'L-1795464221', '2026-11-23 14:03:41'),
(2, 2, 'SALIDA_VENTA', 1, 'WEB-1795464636', '2026-11-23 14:10:36'),
(3, 4, 'ENTRADA_CALIDAD', 3, 'L-1795486058', '2026-11-23 20:07:38'),
(4, 6, 'ENTRADA_CALIDAD', 3, 'L-1795486323', '2026-11-23 20:12:03'),
(5, 5, 'ENTRADA_CALIDAD', 1, 'L-1795563996', '2026-11-24 17:46:36'),
(6, 4, 'ENTRADA_CALIDAD', 1, 'L-1795569620', '2026-11-24 19:20:20'),
(7, 5, 'SALIDA_VENTA', 1, 'WEB-1795571684', '2026-11-24 19:54:44'),
(8, 1, 'SALIDA_VENTA', 1, 'WEB-1795571684', '2026-11-24 19:54:44'),
(9, 6, 'SALIDA_VENTA', 5, 'WEB-1795572282', '2026-11-24 20:04:42'),
(10, 7, 'ENTRADA_CALIDAD', 50, 'L-1795572913', '2026-11-24 20:15:13'),
(11, 7, 'SALIDA_VENTA', 2, 'WEB-1795572943', '2026-11-24 20:15:43'),
(12, 5, 'ENTRADA_CALIDAD', 15, 'L-1795653558', '2026-11-25 18:39:18'),
(13, 1, 'ENTRADA_CALIDAD', 2, 'L-1795653562', '2026-11-25 18:39:22'),
(14, 1, 'ENTRADA_CALIDAD', 1, 'L-1795653566', '2026-11-25 18:39:26'),
(15, 7, 'ENTRADA_CALIDAD', 18, 'L-1795654583', '2026-11-25 18:56:23'),
(16, 7, 'ENTRADA_CALIDAD', 2, 'L-1795654614', '2026-11-25 18:56:54'),
(17, 7, 'SALIDA_VENTA', 1, 'WEB-1795655900', '2026-11-25 19:18:20'),
(18, 7, 'SALIDA_VENTA', 1, 'WEB-1795656435', '2026-11-25 19:27:15');

-- --------------------------------------------------------

--
-- Table structure for table `ordenes_compra`
--

CREATE TABLE `ordenes_compra` (
  `id_compra` int NOT NULL,
  `folio` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_proveedor` int NOT NULL,
  `fecha_solicitud` date NOT NULL,
  `fecha_entrega_estimada` date DEFAULT NULL,
  `estado` enum('Pendiente','Recibida','Cancelada') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Pendiente',
  `subtotal` decimal(12,2) NOT NULL DEFAULT '0.00',
  `impuestos` decimal(12,2) NOT NULL DEFAULT '0.00',
  `total` decimal(12,2) NOT NULL DEFAULT '0.00',
  `observaciones` text COLLATE utf8mb4_unicode_ci,
  `id_usuario` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ordenes_compra`
--

INSERT INTO `ordenes_compra` (`id_compra`, `folio`, `id_proveedor`, `fecha_solicitud`, `fecha_entrega_estimada`, `estado`, `subtotal`, `impuestos`, `total`, `observaciones`, `id_usuario`) VALUES
(1, 'OC-1795563713', 4, '2026-11-24', NULL, 'Recibida', 175.00, 28.00, 203.00, '', 1),
(2, 'OC-1795569392', 3, '2026-11-24', NULL, 'Pendiente', 190.00, 30.40, 220.40, '', 1),
(3, 'OC-1795653472', 1, '2026-11-25', NULL, 'Recibida', 17500.00, 2800.00, 20300.00, '', 1);

-- --------------------------------------------------------

--
-- Table structure for table `ordenes_produccion`
--

CREATE TABLE `ordenes_produccion` (
  `id_orden` int NOT NULL,
  `folio` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_producto` int NOT NULL,
  `cantidad_producir` int NOT NULL,
  `etapa_actual` enum('Corte','Rebajado','Costura','Armado','Pintado de cantos','Acabado','Finalizada') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Corte',
  `estado` enum('Pendiente','En proceso','Completada','Cancelada') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'En proceso',
  `merma_piel_dm2` decimal(12,2) NOT NULL DEFAULT '0.00',
  `sobrante_aprovechable_dm2` decimal(12,2) NOT NULL DEFAULT '0.00',
  `fecha_inicio` date NOT NULL,
  `fecha_objetivo` date DEFAULT NULL,
  `fecha_fin` datetime DEFAULT NULL,
  `id_responsable` int DEFAULT NULL,
  `observaciones` text COLLATE utf8mb4_unicode_ci,
  `id_venta` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ordenes_produccion`
--

INSERT INTO `ordenes_produccion` (`id_orden`, `folio`, `id_producto`, `cantidad_producir`, `etapa_actual`, `estado`, `merma_piel_dm2`, `sobrante_aprovechable_dm2`, `fecha_inicio`, `fecha_objetivo`, `fecha_fin`, `id_responsable`, `observaciones`, `id_venta`) VALUES
(1, 'OP-1795464173', 6, 3, 'Finalizada', 'Completada', 2.02, 0.00, '2026-11-23', NULL, NULL, 1, '', NULL),
(2, 'OP-1795485791', 4, 3, 'Finalizada', 'Completada', 33.63, 0.00, '2026-11-23', NULL, '2026-11-23 20:07:38', 1, '', NULL),
(3, 'OP-1795486278', 6, 3, 'Finalizada', 'Completada', 2.02, 0.00, '2026-11-23', NULL, '2026-11-23 20:12:03', 1, '', NULL),
(4, 'OP-1795563904', 5, 2, 'Finalizada', 'Completada', 70.44, 0.00, '2026-11-24', NULL, NULL, 1, '', NULL),
(5, 'OP-1795569540', 4, 1, 'Finalizada', 'Completada', 11.21, 0.00, '2026-11-24', NULL, '2026-11-24 19:20:20', 1, '', NULL),
(6, 'OP-1795572845', 7, 50, 'Finalizada', 'Completada', 7.50, 0.00, '2026-11-24', NULL, '2026-11-24 20:15:13', 1, '', NULL),
(7, 'OP-1795641640', 1, 2, 'Corte', 'En proceso', 2.67, 0.00, '2026-11-25', NULL, NULL, 1, '', NULL),
(8, 'OP-1795641692', 1, 2, 'Finalizada', 'Completada', 2.67, 0.00, '2026-11-25', NULL, '2026-11-25 18:39:22', 1, '', NULL),
(9, 'OP-1795653507', 5, 15, 'Finalizada', 'Completada', 528.31, 0.00, '2026-11-25', NULL, '2026-11-25 18:39:18', 1, 'Pedido Personalizado PERS-1795653323: Mochila de piel con solapa (15 pzas): Solapa con pin de PP | Cosmetiquera con cierre (5 pzas): Cierre de una P', 8),
(10, 'OP-1795654073', 7, 20, 'Finalizada', 'Completada', 3.00, 0.00, '2026-11-25', NULL, '2026-11-25 18:56:23', 1, 'Pedido Personalizado PERS-1795654039: Porta  pasaporte (20 pzas): Cierre de una P', 9),
(11, 'OP-REP-1795654583', 7, 2, 'Finalizada', 'Completada', 0.30, 0.00, '2026-11-25', NULL, '2026-11-25 18:56:54', 1, 'Reposicion automatica por 2 pza(s) rechazada(s) en OP-1795654073', 9),
(12, 'OP-1795656553', 7, 20, 'Corte', 'En proceso', 3.00, 0.00, '2026-11-25', NULL, NULL, 1, 'Pedido Personalizado PERS-1795656496: Porta  pasaporte (20 pzas): Grabado de PP en la esquina', 12);

-- --------------------------------------------------------

--
-- Table structure for table `productos`
--

CREATE TABLE `productos` (
  `id_producto` int NOT NULL,
  `codigo` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `categoria` enum('Cinturones','Carteras','Cosmetiqueras','Fundas','Mochilas','Accesorios') COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci,
  `imagen_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `precio_menudeo` decimal(12,2) NOT NULL,
  `precio_mayoreo` decimal(12,2) NOT NULL,
  `costo_mano_obra` decimal(12,2) NOT NULL DEFAULT '0.00',
  `gastos_indirectos` decimal(12,2) NOT NULL DEFAULT '0.00',
  `porcentaje_merma_esperada` decimal(5,2) NOT NULL DEFAULT '25.00',
  `activo` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `productos`
--

INSERT INTO `productos` (`id_producto`, `codigo`, `nombre`, `categoria`, `descripcion`, `imagen_url`, `precio_menudeo`, `precio_mayoreo`, `costo_mano_obra`, `gastos_indirectos`, `porcentaje_merma_esperada`, `activo`) VALUES
(1, 'PROD-001', 'Cinturon casual de 38 mm', 'Cinturones', 'Vaqueta curtido vegetal 3.2-3.6mm con hebilla intercambiable', 'http://localhost:5000/uploads/productos/prod_1795462698_Cinturon.jpg', 620.00, 434.00, 95.00, 25.00, 22.00, 1),
(2, 'PROD-002', 'Cartera bifold unisex', 'Carteras', 'Piel vacuna plena flor con 4 ranuras para tarjetas y billetes', 'http://localhost:5000/uploads/productos/prod_1795462680_Cartera.jpg', 550.00, 385.00, 110.00, 20.00, 25.00, 1),
(3, 'PROD-003', 'Cosmetiquera con cierre', 'Cosmetiqueras', 'Estuche artesanal de piel vacuna con cierre metalico y forro', 'http://localhost:5000/uploads/productos/prod_1795462648_Cosmetiquera.jpg', 490.00, 343.00, 105.00, 20.00, 25.00, 1),
(4, 'PROD-004', 'Funda para laptop 15.6\" tipo sobre', 'Fundas', 'Funda protectora en piel vacuna con forro acolchado y broche magnetico', 'http://localhost:5000/uploads/productos/prod_1795462626_Laptop.jpg', 990.00, 693.00, 160.00, 35.00, 30.00, 1),
(5, 'PROD-005', 'Mochila de piel con solapa', 'Mochilas', 'Mochila artesanal 40x30x12 cm con doble correa, hebillas y forro textil', 'http://localhost:5000/uploads/productos/prod_1795462544_Mochila.jpg', 2190.00, 1533.00, 380.00, 75.00, 35.00, 1),
(6, 'PROD-006', 'Funda para lentes en piel con broche', 'Fundas', 'Estuche protector para lentes de sol o graduados en vaqueta moldeada con broche metálico y forro suave.', 'http://localhost:5000/uploads/productos/prod_1795463868_EstucheLentes.jpg', 420.00, 310.00, 55.00, 20.00, 15.00, 1),
(7, 'PROD-008', 'Porta  pasaporte', 'Fundas', 'Estuche de viaje en piel vacuna plena flor con ranuras para pasaporte, tarjetas y pases de abordar.', 'http://localhost:5000/uploads/productos/prod_1795572528_PortaPasaporte.jpg', 480.00, 360.00, 65.00, 20.00, 15.00, 1);

-- --------------------------------------------------------

--
-- Table structure for table `proveedores`
--

CREATE TABLE `proveedores` (
  `id_proveedor` int NOT NULL,
  `razon_social` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre_comercial` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `rfc` varchar(13) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo_proveedor` enum('Teneria','Curtiduria','Distribuidor comercial') COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre_contacto` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `telefono` varchar(15) COLLATE utf8mb4_unicode_ci NOT NULL,
  `correo` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `direccion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tiempo_entrega_dias` int NOT NULL DEFAULT '3',
  `condiciones_credito` enum('Contado','15 dias','30 dias','60 dias') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Contado',
  `materiales_surte` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `fecha_registro` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `proveedores`
--

INSERT INTO `proveedores` (`id_proveedor`, `razon_social`, `nombre_comercial`, `rfc`, `tipo_proveedor`, `nombre_contacto`, `telefono`, `correo`, `direccion`, `tiempo_entrega_dias`, `condiciones_credito`, `materiales_surte`, `activo`, `fecha_registro`) VALUES
(1, 'Curtidos del Bajio S.A. de C.V.', 'Curtidos del Bajio', 'CBA850101ABC', 'Curtiduria', 'Roberto Hernandez', '4775551001', 'ventas@curtidosbajio.mx', 'Blvd. Mariano Escobedo 1200, Leon, Gto.', 3, '30 dias', 'Piel vacuna plena flor, Vaqueta curtido vegetal', 1, '2026-11-20 20:06:50'),
(2, 'Teneria San Martin S. de R.L.', 'Teneria San Martin', 'TSM920415XYZ', 'Teneria', 'Laura Jimenez', '4775551002', 'contacto@teneriasanmartin.mx', 'Zona Industrial Julian de Obregon, Leon, Gto.', 4, '15 dias', 'Vaqueta gruesa 3.2-3.6mm, Piel vacuna', 1, '2026-11-20 20:06:50'),
(3, 'Herrajes y Hebillas del Centro S.A.', 'Herrajes del Centro', 'HHC010820DEF', 'Distribuidor comercial', 'Carlos Navarro', '4775551003', 'pedidos@herrajescentro.mx', 'Calle Madero 450, Leon, Gto.', 2, 'Contado', 'Hebillas metalicas, Remaches, Broches magneticos, Tornillos Chicago', 1, '2026-11-20 20:06:50'),
(4, 'Hilos y Adhesivos Industriales Leon', 'Insumos Talabarteros Leon', 'HAI100312GHI', 'Distribuidor comercial', 'Fernanda Ruiz', '4775551004', 'ventas@insumosleon.mx', 'Av. Lopez Mateos 890, Leon, Gto.', 2, '15 dias', 'Hilo encerado poliester, Pegamento de contacto, Tinta para cantos, Forros y Empaques', 1, '2026-11-20 20:06:50');

-- --------------------------------------------------------

--
-- Table structure for table `recetas_producto`
--

CREATE TABLE `recetas_producto` (
  `id_receta` int NOT NULL,
  `id_producto` int NOT NULL,
  `id_materia` int NOT NULL,
  `cantidad_por_unidad` decimal(12,4) NOT NULL,
  `notas` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `recetas_producto`
--

INSERT INTO `recetas_producto` (`id_receta`, `id_producto`, `id_materia`, `cantidad_por_unidad`, `notas`) VALUES
(1, 1, 1, 6.0600, 'Vaqueta curtido vegetal (incluye 22% merma)'),
(2, 1, 3, 0.2700, 'Hilo encerado 1.0mm para trabilla'),
(3, 1, 5, 0.9000, 'Pegamento de contacto en doblez de hebilla'),
(4, 1, 6, 2.7000, 'Tinta para cantos 3 capas'),
(5, 1, 7, 1.0000, 'Hebilla metalica 38mm'),
(6, 1, 8, 2.0000, 'Tornillos Chicago'),
(7, 1, 17, 1.0000, 'Caja negra logotipo'),
(8, 1, 18, 1.0000, 'Bolsa de tela isotipo'),
(9, 1, 19, 1.0000, 'Tarjeta de cuidados QR'),
(10, 2, 2, 9.2100, 'Piel vacuna plena flor (incluye 25% merma)'),
(11, 2, 4, 3.6400, 'Hilo encerado 0.8mm perimetro y ranuras'),
(12, 2, 5, 4.9000, 'Pegamento de contacto franjas'),
(13, 2, 6, 1.1000, 'Tinta para cantos'),
(14, 2, 17, 1.0000, 'Caja negra logotipo'),
(15, 2, 18, 1.0000, 'Bolsa de tela isotipo'),
(16, 2, 19, 1.0000, 'Tarjeta de cuidados QR'),
(17, 3, 2, 13.1400, 'Piel vacuna plena flor (incluye 25% merma)'),
(18, 3, 4, 5.3600, 'Hilo encerado 0.8mm cierre y costados'),
(19, 3, 5, 9.0000, 'Pegamento de contacto cierre y forro'),
(20, 3, 6, 1.1000, 'Tinta para cantos'),
(21, 3, 9, 1.0000, 'Cierre metalico No.5 25cm'),
(22, 3, 15, 0.1100, 'Forro textil'),
(23, 3, 17, 1.0000, 'Caja negra logotipo'),
(24, 3, 18, 1.0000, 'Bolsa de tela isotipo'),
(25, 3, 19, 1.0000, 'Tarjeta de cuidados QR'),
(26, 4, 2, 37.3700, 'Piel vacuna plena flor (incluye 30% merma)'),
(27, 4, 3, 8.3200, 'Hilo encerado 1.0mm union y solapa'),
(28, 4, 5, 12.9000, 'Pegamento de contacto bordes y refuerzo'),
(29, 4, 6, 1.9000, 'Tinta para cantos'),
(30, 4, 10, 1.0000, 'Broche magnetico 18mm'),
(31, 4, 16, 0.2400, 'Forro acolchado'),
(32, 4, 18, 1.0000, 'Bolsa de tela grande'),
(33, 4, 19, 1.0000, 'Tarjeta de cuidados QR'),
(34, 5, 2, 100.6300, 'Piel vacuna plena flor (incluye 35% merma)'),
(35, 5, 3, 38.4400, 'Hilo encerado 1.0mm fuelle, tirantes y solapa'),
(36, 5, 5, 57.5000, 'Pegamento de contacto costuras y refuerzos'),
(37, 5, 6, 9.5000, 'Tinta para cantos'),
(38, 5, 11, 4.0000, 'Hebilla metalica 25mm'),
(39, 5, 12, 16.0000, 'Remache doble 9mm'),
(40, 5, 10, 1.0000, 'Broche magnetico 18mm bolsillo'),
(41, 5, 13, 1.0000, 'Cierre metalico 18cm interior'),
(42, 5, 14, 4.0000, 'Pata metalica base 12mm'),
(43, 5, 15, 0.4100, 'Forro textil'),
(44, 5, 18, 1.0000, 'Bolsa de tela grande'),
(45, 5, 19, 1.0000, 'Tarjeta de cuidados QR'),
(46, 6, 1, 4.5000, 'Cuerpo y Solapa'),
(47, 6, 4, 1.5000, ''),
(48, 6, 5, 15.0000, ''),
(49, 6, 6, 5.0000, ''),
(50, 6, 10, 1.0000, ''),
(51, 6, 15, 0.0400, ''),
(52, 6, 18, 1.0000, ''),
(53, 6, 8, 1.0000, ''),
(54, 7, 2, 1.0000, ''),
(55, 7, 3, 0.8000, ''),
(56, 7, 5, 20.0000, ''),
(57, 7, 6, 6.0000, ''),
(58, 7, 17, 1.0000, '');

-- --------------------------------------------------------

--
-- Table structure for table `roles`
--

CREATE TABLE `roles` (
  `id_rol` int NOT NULL,
  `nombre` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `roles`
--

INSERT INTO `roles` (`id_rol`, `nombre`, `descripcion`) VALUES
(1, 'Administrador General', 'Acceso total a todos los modulos, finanzas, ROI y usuarios'),
(2, 'Maestro Talabartero', 'Fichas tecnicas, ordenes de produccion, mermas y control de calidad'),
(3, 'Encargado de Almacen', 'Proveedores, compras, materia prima y producto terminado'),
(4, 'Vendedor', 'Clientes, levantamiento de pedidos y consulta de producto terminado'),
(5, 'Cliente', 'Cliente externo con acceso a tienda en linea y sus pedidos');

-- --------------------------------------------------------

--
-- Table structure for table `usuarios`
--

CREATE TABLE `usuarios` (
  `id_usuario` int NOT NULL,
  `nombre_completo` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `correo` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `telefono` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_rol` int NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `fecha_registro` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `usuarios`
--

INSERT INTO `usuarios` (`id_usuario`, `nombre_completo`, `correo`, `password_hash`, `telefono`, `id_rol`, `activo`, `fecha_registro`) VALUES
(1, 'Marisol Lizbeth Salazar Pagaza', 'marisol@falco.com', '123456', '', 1, 1, '2026-11-20 20:06:50'),
(2, 'Axel Ricardo Mendez Aguirre', 'axel@falco.com', '123456', '', 2, 1, '2026-11-20 20:06:50'),
(3, 'Daniel Ivan Garcia Rodarte', 'daniel@falco.com', '123456', '', 1, 1, '2026-11-20 20:06:50'),
(4, 'Angel Ramiro Cerrillo Mastranzo', 'angel@falco.com', '123456', '', 1, 1, '2026-11-20 20:06:50'),
(5, 'Pedro Lopez Perez', 'pedro@gmail.com', 'Pedro123', '', 5, 1, '2026-11-23 14:07:15');

-- --------------------------------------------------------

--
-- Table structure for table `ventas`
--

CREATE TABLE `ventas` (
  `id_venta` int NOT NULL,
  `folio_nota` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_cliente` int NOT NULL,
  `canal_venta` enum('Tienda PWA','Redes y WhatsApp','Taller / Punto de venta','Bazares y ferias','Mayoreo B2B','Corporativo') COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo_precio` enum('Menudeo','Mayoreo') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Menudeo',
  `porcentaje_descuento` decimal(5,2) NOT NULL DEFAULT '0.00',
  `subtotal` decimal(12,2) NOT NULL DEFAULT '0.00',
  `descuento_monto` decimal(12,2) NOT NULL DEFAULT '0.00',
  `total` decimal(12,2) NOT NULL DEFAULT '0.00',
  `estado_entrega` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Pendiente',
  `guia_envio` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_vendedor` int DEFAULT NULL,
  `fecha_venta` datetime DEFAULT CURRENT_TIMESTAMP,
  `es_personalizado` tinyint(1) NOT NULL DEFAULT '0',
  `notas_personalizacion` text COLLATE utf8mb4_unicode_ci,
  `anticipo_monto` decimal(10,2) NOT NULL DEFAULT '0.00',
  `saldo_pendiente` decimal(10,2) NOT NULL DEFAULT '0.00',
  `metodo_pago` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Pago al recoger',
  `sucursal_recoleccion` varchar(180) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `datos_comprador` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `motivo_cancelacion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ventas`
--

INSERT INTO `ventas` (`id_venta`, `folio_nota`, `id_cliente`, `canal_venta`, `tipo_precio`, `porcentaje_descuento`, `subtotal`, `descuento_monto`, `total`, `estado_entrega`, `guia_envio`, `id_vendedor`, `fecha_venta`, `es_personalizado`, `notas_personalizacion`, `anticipo_monto`, `saldo_pendiente`, `metodo_pago`, `sucursal_recoleccion`, `datos_comprador`, `motivo_cancelacion`) VALUES
(1, 'NV-2026-001', 1, 'Mayoreo B2B', 'Mayoreo', 0.00, 4340.00, 0.00, 4340.00, 'Entregada', 'ENTREGA-LOCAL', 4, '2026-11-20 20:06:50', 0, NULL, 4340.00, 0.00, 'Pago al recoger', NULL, NULL, NULL),
(2, 'NV-2026-002', 2, 'Tienda PWA', 'Menudeo', 10.00, 990.00, 99.00, 891.00, 'Entregada', 'EST-88412', 4, '2026-11-20 20:06:50', 0, NULL, 891.00, 0.00, 'Pago al recoger', NULL, NULL, NULL),
(3, 'WEB-1795464636', 5, 'Tienda PWA', 'Menudeo', 0.00, 550.00, 0.00, 550.00, 'Cancelada', 'Recoger en taller', NULL, '2026-11-23 14:10:36', 0, NULL, 0.00, 0.00, 'Pago al recoger', NULL, NULL, NULL),
(4, 'WEB-1795571684', 5, 'Tienda PWA', 'Menudeo', 0.00, 2810.00, 0.00, 2810.00, 'Entregada', 'Recoger en taller', NULL, '2026-11-24 19:54:44', 0, NULL, 0.00, 0.00, 'Pago al recoger', NULL, NULL, NULL),
(5, 'WEB-1795572282', 5, 'Tienda PWA', 'Menudeo', 0.00, 2100.00, 0.00, 2100.00, 'Entregada', 'Recoger en taller', NULL, '2026-11-24 20:04:42', 0, NULL, 2100.00, 0.00, 'Pago al recoger', NULL, NULL, NULL),
(6, 'WEB-1795572943', 5, 'Tienda PWA', 'Menudeo', 0.00, 960.00, 0.00, 960.00, 'Entregada', 'Recoger en taller', NULL, '2026-11-24 20:15:43', 0, NULL, 0.00, 0.00, 'Pago al recoger', NULL, NULL, NULL),
(7, 'PERS-1795652749', 5, 'Corporativo', 'Mayoreo', 0.00, 13065.00, 0.00, 13065.00, 'Entregada', 'Sucursal Centro Historico - Calle Madero #218, Zona Centro, Leon, Gto.', NULL, '2026-11-25 18:25:49', 1, 'Porta  pasaporte (15 pzas): Grabado PP en la esquina | Mochila de piel con solapa (5 pzas): Pin en la solapa', 13065.00, 0.00, 'Anticipo 50% (Tarjeta ****9789)', 'Sucursal Centro Historico - Calle Madero #218, Zona Centro, Leon, Gto.', 'Pedro Lopez Perez · Tel: 4778551202', NULL),
(8, 'PERS-1795653323', 5, 'Corporativo', 'Mayoreo', 0.00, 24710.00, 0.00, 24710.00, 'Cancelada', 'Taller Matriz Zona Piel - Blvd. Hilario Medina #412, Zona Piel, Leon, Gto.', NULL, '2026-11-25 18:35:23', 1, 'Mochila de piel con solapa (15 pzas): Solapa con pin de PP | Cosmetiquera con cierre (5 pzas): Cierre de una P', 12355.00, 12355.00, 'Anticipo 50% (Tarjeta ****9789)', 'Taller Matriz Zona Piel - Blvd. Hilario Medina #412, Zona Piel, Leon, Gto.', 'Pedro Lopez Perez · Tel: 4778551202', 'Tiempo de entrega no acordado'),
(9, 'PERS-1795654039', 5, 'Corporativo', 'Mayoreo', 0.00, 7200.00, 0.00, 7200.00, 'Entregada', 'Sucursal Norte - Blvd. Juan Alonso de Torres #2002 Local 14, Leon, Gto.', NULL, '2026-11-25 18:47:19', 1, 'Porta  pasaporte (20 pzas): Cierre de una P', 7200.00, 0.00, 'Anticipo 50% (Tarjeta ****9789)', 'Sucursal Norte - Blvd. Juan Alonso de Torres #2002 Local 14, Leon, Gto.', 'Pedro Lopez Perez · Tel: 4778551202', NULL),
(10, 'WEB-1795655900', 5, 'Tienda PWA', 'Menudeo', 0.00, 480.00, 0.00, 480.00, 'Cancelada', 'Sucursal Centro Historico - Calle Madero #218, Zona Centro, Leon, Gto.', NULL, '2026-11-25 19:18:20', 0, NULL, 480.00, 0.00, 'Tarjeta ****9789', 'Sucursal Centro Historico - Calle Madero #218, Zona Centro, Leon, Gto.', 'Pedro Lopez Perez · Tel: 4778550216', 'Tiempo de entrega no acordado'),
(11, 'WEB-1795656435', 5, 'Tienda PWA', 'Menudeo', 0.00, 480.00, 0.00, 480.00, 'En proceso', 'Sucursal Centro Historico - Calle Madero #218, Zona Centro, Leon, Gto.', NULL, '2026-11-25 19:27:15', 0, NULL, 0.00, 480.00, 'Pagar al recoger', 'Sucursal Centro Historico - Calle Madero #218, Zona Centro, Leon, Gto.', 'Pedro Lopez Perez · Tel: 4778550216', NULL),
(12, 'PERS-1795656496', 5, 'Corporativo', 'Mayoreo', 0.00, 7200.00, 0.00, 7200.00, 'En proceso', 'Sucursal Centro Historico - Calle Madero #218, Zona Centro, Leon, Gto.', NULL, '2026-11-25 19:28:16', 1, 'Porta  pasaporte (20 pzas): Grabado de PP en la esquina', 3600.00, 3600.00, 'Anticipo 50% (Tarjeta ****9789)', 'Sucursal Centro Historico - Calle Madero #218, Zona Centro, Leon, Gto.', 'Pedro Lopez Perez · Tel: 4778551202', NULL);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `clientes`
--
ALTER TABLE `clientes`
  ADD PRIMARY KEY (`id_cliente`);

--
-- Indexes for table `consumo_orden_produccion`
--
ALTER TABLE `consumo_orden_produccion`
  ADD PRIMARY KEY (`id_consumo`),
  ADD KEY `id_orden` (`id_orden`),
  ADD KEY `id_materia` (`id_materia`);

--
-- Indexes for table `detalle_ordenes_compra`
--
ALTER TABLE `detalle_ordenes_compra`
  ADD PRIMARY KEY (`id_detalle_compra`),
  ADD KEY `id_compra` (`id_compra`),
  ADD KEY `id_materia` (`id_materia`);

--
-- Indexes for table `detalle_ventas`
--
ALTER TABLE `detalle_ventas`
  ADD PRIMARY KEY (`id_detalle_venta`),
  ADD KEY `id_venta` (`id_venta`),
  ADD KEY `id_producto` (`id_producto`);

--
-- Indexes for table `inspecciones_calidad`
--
ALTER TABLE `inspecciones_calidad`
  ADD PRIMARY KEY (`id_inspeccion`),
  ADD UNIQUE KEY `folio_lote` (`folio_lote`),
  ADD KEY `id_orden` (`id_orden`),
  ADD KEY `id_inspector` (`id_inspector`);

--
-- Indexes for table `inventario_producto_terminado`
--
ALTER TABLE `inventario_producto_terminado`
  ADD PRIMARY KEY (`id_inventario_pt`),
  ADD UNIQUE KEY `id_producto` (`id_producto`);

--
-- Indexes for table `materias_primas`
--
ALTER TABLE `materias_primas`
  ADD PRIMARY KEY (`id_materia`),
  ADD UNIQUE KEY `codigo` (`codigo`);

--
-- Indexes for table `metas_comerciales`
--
ALTER TABLE `metas_comerciales`
  ADD PRIMARY KEY (`id_meta`);

--
-- Indexes for table `movimientos_materia_prima`
--
ALTER TABLE `movimientos_materia_prima`
  ADD PRIMARY KEY (`id_movimiento`),
  ADD KEY `id_materia` (`id_materia`),
  ADD KEY `id_usuario` (`id_usuario`);

--
-- Indexes for table `movimientos_producto_terminado`
--
ALTER TABLE `movimientos_producto_terminado`
  ADD PRIMARY KEY (`id_movimiento_pt`),
  ADD KEY `id_producto` (`id_producto`);

--
-- Indexes for table `ordenes_compra`
--
ALTER TABLE `ordenes_compra`
  ADD PRIMARY KEY (`id_compra`),
  ADD UNIQUE KEY `folio` (`folio`),
  ADD KEY `id_proveedor` (`id_proveedor`),
  ADD KEY `id_usuario` (`id_usuario`);

--
-- Indexes for table `ordenes_produccion`
--
ALTER TABLE `ordenes_produccion`
  ADD PRIMARY KEY (`id_orden`),
  ADD UNIQUE KEY `folio` (`folio`),
  ADD KEY `id_producto` (`id_producto`),
  ADD KEY `id_responsable` (`id_responsable`);

--
-- Indexes for table `productos`
--
ALTER TABLE `productos`
  ADD PRIMARY KEY (`id_producto`),
  ADD UNIQUE KEY `codigo` (`codigo`);

--
-- Indexes for table `proveedores`
--
ALTER TABLE `proveedores`
  ADD PRIMARY KEY (`id_proveedor`),
  ADD UNIQUE KEY `rfc` (`rfc`);

--
-- Indexes for table `recetas_producto`
--
ALTER TABLE `recetas_producto`
  ADD PRIMARY KEY (`id_receta`),
  ADD UNIQUE KEY `uk_prod_mat` (`id_producto`,`id_materia`),
  ADD KEY `id_materia` (`id_materia`);

--
-- Indexes for table `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id_rol`),
  ADD UNIQUE KEY `nombre` (`nombre`);

--
-- Indexes for table `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id_usuario`),
  ADD UNIQUE KEY `correo` (`correo`),
  ADD KEY `id_rol` (`id_rol`);

--
-- Indexes for table `ventas`
--
ALTER TABLE `ventas`
  ADD PRIMARY KEY (`id_venta`),
  ADD UNIQUE KEY `folio_nota` (`folio_nota`),
  ADD KEY `id_cliente` (`id_cliente`),
  ADD KEY `id_vendedor` (`id_vendedor`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `clientes`
--
ALTER TABLE `clientes`
  MODIFY `id_cliente` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `consumo_orden_produccion`
--
ALTER TABLE `consumo_orden_produccion`
  MODIFY `id_consumo` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=94;

--
-- AUTO_INCREMENT for table `detalle_ordenes_compra`
--
ALTER TABLE `detalle_ordenes_compra`
  MODIFY `id_detalle_compra` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `detalle_ventas`
--
ALTER TABLE `detalle_ventas`
  MODIFY `id_detalle_venta` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `inspecciones_calidad`
--
ALTER TABLE `inspecciones_calidad`
  MODIFY `id_inspeccion` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `inventario_producto_terminado`
--
ALTER TABLE `inventario_producto_terminado`
  MODIFY `id_inventario_pt` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT for table `materias_primas`
--
ALTER TABLE `materias_primas`
  MODIFY `id_materia` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT for table `metas_comerciales`
--
ALTER TABLE `metas_comerciales`
  MODIFY `id_meta` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `movimientos_materia_prima`
--
ALTER TABLE `movimientos_materia_prima`
  MODIFY `id_movimiento` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=96;

--
-- AUTO_INCREMENT for table `movimientos_producto_terminado`
--
ALTER TABLE `movimientos_producto_terminado`
  MODIFY `id_movimiento_pt` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT for table `ordenes_compra`
--
ALTER TABLE `ordenes_compra`
  MODIFY `id_compra` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `ordenes_produccion`
--
ALTER TABLE `ordenes_produccion`
  MODIFY `id_orden` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `productos`
--
ALTER TABLE `productos`
  MODIFY `id_producto` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `proveedores`
--
ALTER TABLE `proveedores`
  MODIFY `id_proveedor` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `recetas_producto`
--
ALTER TABLE `recetas_producto`
  MODIFY `id_receta` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=59;

--
-- AUTO_INCREMENT for table `roles`
--
ALTER TABLE `roles`
  MODIFY `id_rol` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id_usuario` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `ventas`
--
ALTER TABLE `ventas`
  MODIFY `id_venta` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `consumo_orden_produccion`
--
ALTER TABLE `consumo_orden_produccion`
  ADD CONSTRAINT `consumo_orden_produccion_ibfk_1` FOREIGN KEY (`id_orden`) REFERENCES `ordenes_produccion` (`id_orden`) ON DELETE CASCADE,
  ADD CONSTRAINT `consumo_orden_produccion_ibfk_2` FOREIGN KEY (`id_materia`) REFERENCES `materias_primas` (`id_materia`);

--
-- Constraints for table `detalle_ordenes_compra`
--
ALTER TABLE `detalle_ordenes_compra`
  ADD CONSTRAINT `detalle_ordenes_compra_ibfk_1` FOREIGN KEY (`id_compra`) REFERENCES `ordenes_compra` (`id_compra`) ON DELETE CASCADE,
  ADD CONSTRAINT `detalle_ordenes_compra_ibfk_2` FOREIGN KEY (`id_materia`) REFERENCES `materias_primas` (`id_materia`);

--
-- Constraints for table `detalle_ventas`
--
ALTER TABLE `detalle_ventas`
  ADD CONSTRAINT `detalle_ventas_ibfk_1` FOREIGN KEY (`id_venta`) REFERENCES `ventas` (`id_venta`) ON DELETE CASCADE,
  ADD CONSTRAINT `detalle_ventas_ibfk_2` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`);

--
-- Constraints for table `inspecciones_calidad`
--
ALTER TABLE `inspecciones_calidad`
  ADD CONSTRAINT `inspecciones_calidad_ibfk_1` FOREIGN KEY (`id_orden`) REFERENCES `ordenes_produccion` (`id_orden`),
  ADD CONSTRAINT `inspecciones_calidad_ibfk_2` FOREIGN KEY (`id_inspector`) REFERENCES `usuarios` (`id_usuario`);

--
-- Constraints for table `inventario_producto_terminado`
--
ALTER TABLE `inventario_producto_terminado`
  ADD CONSTRAINT `inventario_producto_terminado_ibfk_1` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`);

--
-- Constraints for table `movimientos_materia_prima`
--
ALTER TABLE `movimientos_materia_prima`
  ADD CONSTRAINT `movimientos_materia_prima_ibfk_1` FOREIGN KEY (`id_materia`) REFERENCES `materias_primas` (`id_materia`),
  ADD CONSTRAINT `movimientos_materia_prima_ibfk_2` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`);

--
-- Constraints for table `movimientos_producto_terminado`
--
ALTER TABLE `movimientos_producto_terminado`
  ADD CONSTRAINT `movimientos_producto_terminado_ibfk_1` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`);

--
-- Constraints for table `ordenes_compra`
--
ALTER TABLE `ordenes_compra`
  ADD CONSTRAINT `ordenes_compra_ibfk_1` FOREIGN KEY (`id_proveedor`) REFERENCES `proveedores` (`id_proveedor`),
  ADD CONSTRAINT `ordenes_compra_ibfk_2` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`);

--
-- Constraints for table `ordenes_produccion`
--
ALTER TABLE `ordenes_produccion`
  ADD CONSTRAINT `ordenes_produccion_ibfk_1` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`),
  ADD CONSTRAINT `ordenes_produccion_ibfk_2` FOREIGN KEY (`id_responsable`) REFERENCES `usuarios` (`id_usuario`);

--
-- Constraints for table `recetas_producto`
--
ALTER TABLE `recetas_producto`
  ADD CONSTRAINT `recetas_producto_ibfk_1` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`) ON DELETE CASCADE,
  ADD CONSTRAINT `recetas_producto_ibfk_2` FOREIGN KEY (`id_materia`) REFERENCES `materias_primas` (`id_materia`);

--
-- Constraints for table `usuarios`
--
ALTER TABLE `usuarios`
  ADD CONSTRAINT `usuarios_ibfk_1` FOREIGN KEY (`id_rol`) REFERENCES `roles` (`id_rol`);

--
-- Constraints for table `ventas`
--
ALTER TABLE `ventas`
  ADD CONSTRAINT `ventas_ibfk_1` FOREIGN KEY (`id_cliente`) REFERENCES `clientes` (`id_cliente`),
  ADD CONSTRAINT `ventas_ibfk_2` FOREIGN KEY (`id_vendedor`) REFERENCES `usuarios` (`id_usuario`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
