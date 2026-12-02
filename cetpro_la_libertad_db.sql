-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 27-11-2026 a las 00:47:10
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `cetpro_la_libertad_db`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `carreras`
--

CREATE TABLE `carreras` (
  `id` varchar(50) NOT NULL,
  `numero` int(11) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `route_slug` varchar(100) NOT NULL,
  `category` varchar(50) NOT NULL DEFAULT 'servicios',
  `badge` varchar(50) NOT NULL DEFAULT 'Técnico',
  `horas` varchar(50) NOT NULL DEFAULT '1,020 hrs',
  `cupo_total` int(11) NOT NULL DEFAULT 25,
  `costo_modulo` decimal(10,2) NOT NULL DEFAULT 105.00,
  `activa` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `carreras`
--

INSERT INTO `carreras` (`id`, `numero`, `nombre`, `route_slug`, `category`, `badge`, `horas`, `cupo_total`, `costo_modulo`, `activa`, `created_at`) VALUES
('auxiliar-administrativo', 10, 'Asistencia Administrativa y Gestión de Oficinas', 'auxiliar-administrativo', 'servicios', 'Gestión Moderna', '1,020 hrs', 25, 105.00, 1, '2026-11-21 09:20:35'),
('cocina-gastronomia', 5, 'Cocina Nacional e Internacional', 'cocina-gastronomia', 'gastronomia', 'Tradición y Vanguardia', '1,020 hrs', 25, 105.00, 1, '2026-11-21 09:20:35'),
('confeccion-textil', 6, 'Patronaje y Confección Textil', 'confeccion-textil', 'servicios', 'Diseño y Confección', '1,020 hrs', 25, 105.00, 1, '2026-11-21 09:20:35'),
('cuidados-nino-adulto', 4, 'Cuidado Integral del Niño y Adulto Mayor', 'cuidados-nino-adulto', 'servicios', 'Vocación Social', '1,020 hrs', 25, 105.00, 1, '2026-11-21 09:20:35'),
('estilismo', 7, 'Estilismo y Cosmetología', 'estilismo', 'belleza', 'Alta Estética', '1,020 hrs', 25, 105.00, 1, '2026-11-21 09:20:35'),
('panaderia-pasteleria', 8, 'Panadería Comercial y Pastelería Artesanal', 'panaderia-pasteleria', 'gastronomia', 'Emprendimiento', '1,020 hrs', 25, 105.00, 1, '2026-11-21 09:20:35'),
('pasteleria-fina', 9, 'Pastelería Fina y Chocolatería', 'pasteleria-fina', 'gastronomia', 'Gourmet', '1,020 hrs', 25, 105.00, 1, '2026-11-21 09:20:35'),
('peluqueria-barberia', 3, 'Peluquería Básica y Barbería', 'peluqueria-barberia', 'belleza', 'Tendencia', '1,020 hrs', 25, 105.00, 1, '2026-11-21 09:20:35'),
('plataformas-ti', 2, 'Soporte Técnico y Operaciones de Centros de Cómputo (Plataformas TI)', 'plataformas-ti', 'computacion', 'Tecnología', '1,020 hrs', 25, 105.00, 1, '2026-11-21 09:20:35'),
('sistemas-electronicos', 1, 'Sistemas Electrónicos de Seguridad y Comunicaciones', 'sistemas-electronicos', 'computacion', 'Alta Demanda', '1,020 hrs', 25, 105.00, 1, '2026-11-21 09:20:35');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `costos_config`
--

CREATE TABLE `costos_config` (
  `id` int(11) NOT NULL,
  `concepto` varchar(100) NOT NULL DEFAULT 'Derecho de Matrícula Modular',
  `costo_total` decimal(10,2) NOT NULL DEFAULT 105.00,
  `pago_parcial_permitido` tinyint(1) NOT NULL DEFAULT 1,
  `porcentaje_parcial` decimal(5,2) NOT NULL DEFAULT 50.00,
  `monto_parcial` decimal(10,2) NOT NULL DEFAULT 52.50,
  `moneda` varchar(10) NOT NULL DEFAULT 'S/',
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `costos_config`
--

INSERT INTO `costos_config` (`id`, `concepto`, `costo_total`, `pago_parcial_permitido`, `porcentaje_parcial`, `monto_parcial`, `moneda`, `activo`, `updated_at`) VALUES
(1, 'Derecho de Matrícula Modular', 105.00, 1, 50.00, 52.50, 'S/', 1, '2026-11-21 09:20:35');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `estudiantes`
--

CREATE TABLE `estudiantes` (
  `dni` varchar(15) NOT NULL,
  `tipo_documento` varchar(20) NOT NULL DEFAULT 'DNI',
  `nombres` varchar(100) NOT NULL,
  `apellido_paterno` varchar(80) NOT NULL,
  `apellido_materno` varchar(80) NOT NULL,
  `nombre_completo` varchar(200) NOT NULL,
  `fecha_nacimiento` date NOT NULL DEFAULT '2001-05-14',
  `edad` int(11) NOT NULL DEFAULT 24,
  `sexo` varchar(20) NOT NULL DEFAULT 'Masculino',
  `estado_civil` varchar(50) NOT NULL DEFAULT 'Soltero(a)',
  `grado_instruccion` varchar(100) NOT NULL DEFAULT 'Secundaria Completa',
  `telefono` varchar(20) NOT NULL,
  `email` varchar(120) NOT NULL,
  `domicilio` varchar(200) NOT NULL,
  `departamento` varchar(80) NOT NULL DEFAULT 'Ayacucho',
  `provincia` varchar(80) NOT NULL DEFAULT 'Huamanga',
  `distrito` varchar(80) NOT NULL DEFAULT 'Huamanga',
  `estado_estudiante` varchar(20) NOT NULL DEFAULT 'ACTIVO',
  `motivo_baja` text DEFAULT NULL,
  `fecha_baja` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `matriculas`
--

CREATE TABLE `matriculas` (
  `id` varchar(30) NOT NULL,
  `dni` varchar(15) NOT NULL,
  `carrera_id` varchar(50) NOT NULL,
  `carrera_nombre` varchar(150) NOT NULL,
  `modulo_numero` int(11) NOT NULL DEFAULT 1,
  `modulo_nombre` varchar(200) NOT NULL,
  `turno` varchar(50) NOT NULL DEFAULT 'Mañana',
  `periodo` varchar(20) NOT NULL DEFAULT '2026-I',
  `fecha_registro` date NOT NULL,
  `fecha_inicio_plazo` varchar(50) NOT NULL,
  `fecha_limite_matricula` varchar(50) NOT NULL,
  `monto_total` decimal(10,2) NOT NULL DEFAULT 105.00,
  `monto_pagado` decimal(10,2) NOT NULL DEFAULT 0.00,
  `porcentaje_pagado` int(11) NOT NULL DEFAULT 0,
  `saldo_pendiente` decimal(10,2) NOT NULL DEFAULT 105.00,
  `estado` varchar(30) NOT NULL DEFAULT 'PENDIENTE DE PAGO',
  `estado_pago` varchar(50) NOT NULL DEFAULT 'PENDIENTE DE PAGO',
  `metodo_pago` varchar(100) NOT NULL DEFAULT 'Efectivo en Caja Institucional',
  `codigo_comprobante` varchar(50) DEFAULT NULL,
  `recibo_caja` varchar(50) DEFAULT NULL,
  `fecha_pago` varchar(50) DEFAULT NULL,
  `fecha_aceptacion` varchar(50) DEFAULT NULL,
  `tipo` varchar(30) NOT NULL DEFAULT 'NUEVA MATRICULA',
  `estado_matricula` varchar(50) NOT NULL DEFAULT 'PENDIENTE DE CONVALIDACIÓN',
  `estado_estudiante` varchar(20) NOT NULL DEFAULT 'ACTIVO',
  `motivo_baja` text DEFAULT NULL,
  `fecha_baja` varchar(50) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `modulos`
--

CREATE TABLE `modulos` (
  `id` int(11) NOT NULL,
  `carrera_id` varchar(50) NOT NULL,
  `numero` int(11) NOT NULL,
  `nombre` varchar(200) NOT NULL,
  `horas` int(11) NOT NULL DEFAULT 255,
  `costo` decimal(10,2) NOT NULL DEFAULT 105.00,
  `activo` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `modulos`
--

INSERT INTO `modulos` (`id`, `carrera_id`, `numero`, `nombre`, `horas`, `costo`, `activo`) VALUES
(1, 'sistemas-electronicos', 1, 'Fundamentos de Circuitos y Electrónica Básica', 255, 105.00, 1),
(2, 'sistemas-electronicos', 2, 'Sistemas de Seguridad Electrónica y CCTV', 255, 105.00, 1),
(3, 'sistemas-electronicos', 3, 'Redes de Telecomunicaciones y Enlaces', 255, 105.00, 1),
(4, 'sistemas-electronicos', 4, 'Mantenimiento y Automatización de Sistemas', 255, 105.00, 1),
(5, 'plataformas-ti', 1, 'Mantenimiento Preventivo y Ensamblaje de Computadoras', 255, 105.00, 1),
(6, 'plataformas-ti', 2, 'Redes Locales, Enrutamiento y Cableado Estructurado', 255, 105.00, 1),
(7, 'plataformas-ti', 3, 'Administración de Servidores y Sistemas Operativos', 255, 105.00, 1),
(8, 'plataformas-ti', 4, 'Soporte Técnico Especializado y Gestión de TI', 255, 105.00, 1),
(9, 'peluqueria-barberia', 1, 'Higiene Capilar, Lavado y Tratamientos Básicos', 255, 105.00, 1),
(10, 'peluqueria-barberia', 2, 'Técnicas de Corte Clásico y Moderno Unisex', 255, 105.00, 1),
(11, 'peluqueria-barberia', 3, 'Barbería Tradicional, Degradados y Perfilado de Barba', 255, 105.00, 1),
(12, 'peluqueria-barberia', 4, 'Peinados de Tendencia, Ondulaciones y Color Básico', 255, 105.00, 1),
(13, 'cuidados-nino-adulto', 1, 'Fundamentos de Cuidado y Primeros Auxilios', 255, 105.00, 1),
(14, 'cuidados-nino-adulto', 2, 'Cuidado y Estimulación Oportuna del Infante', 255, 105.00, 1),
(15, 'cuidados-nino-adulto', 3, 'Atención y Cuidados Integrales del Adulto Mayor', 255, 105.00, 1),
(16, 'cuidados-nino-adulto', 4, 'Salud Emocional, Recreación y Terapia Ocupacional', 255, 105.00, 1),
(17, 'cocina-gastronomia', 1, 'Buenas Prácticas de Manufactura (BPM) y Cortes Básicos', 255, 105.00, 1),
(18, 'cocina-gastronomia', 2, 'Cocina Peruana Criolla y Tradicional', 255, 105.00, 1),
(19, 'cocina-gastronomia', 3, 'Cocina Marina, Pescados y Mariscos', 255, 105.00, 1),
(20, 'cocina-gastronomia', 4, 'Cocina Internacional y Gestión de Restaurantes', 255, 105.00, 1),
(21, 'confeccion-textil', 1, 'Operatividad de Máquinas de Confección Industrial', 255, 105.00, 1),
(22, 'confeccion-textil', 2, 'Patronaje y Confección de Prendas de Dama', 255, 105.00, 1),
(23, 'confeccion-textil', 3, 'Confección de Ropa Deportiva y Tejido de Punto', 255, 105.00, 1),
(24, 'confeccion-textil', 4, 'Prendas de Caballero, Acabados y Emprendimiento', 255, 105.00, 1),
(25, 'estilismo', 1, 'Tricología, Diagnóstico y Cuidados Capilares', 255, 105.00, 1),
(26, 'estilismo', 2, 'Colorimetría Aplicada y Tinturación Avanzada', 255, 105.00, 1),
(27, 'estilismo', 3, 'Maquillaje Profesional Social y Caracterización', 255, 105.00, 1),
(28, 'estilismo', 4, 'Manicura, Pedicura y Estética de Manos y Pies', 255, 105.00, 1),
(29, 'panaderia-pasteleria', 1, 'Tecnología de la Panificación y Masas Fermentadas', 255, 105.00, 1),
(30, 'panaderia-pasteleria', 2, 'Panadería Comercial y Bollería Fina', 255, 105.00, 1),
(31, 'panaderia-pasteleria', 3, 'Pastelería Clásica Tradicional', 255, 105.00, 1),
(32, 'panaderia-pasteleria', 4, 'Bocaditos Dulces y Salados para Eventos', 255, 105.00, 1),
(33, 'pasteleria-fina', 1, 'Masas Quebradas, Tartaletas y Cheesecakes', 255, 105.00, 1),
(34, 'pasteleria-fina', 2, 'Tortas de Autor y Rellenos Especiales', 255, 105.00, 1),
(35, 'pasteleria-fina', 3, 'Decoración Artística en Masa Elástica y Fondant', 255, 105.00, 1),
(36, 'pasteleria-fina', 4, 'Chocolatería Fina, Bombones y Petit Fours', 255, 105.00, 1),
(37, 'auxiliar-administrativo', 1, 'Ofimática Empresarial y Gestión de Documentos', 255, 105.00, 1),
(38, 'auxiliar-administrativo', 2, 'Atención al Cliente y Protocolo de Recepción', 255, 105.00, 1),
(39, 'auxiliar-administrativo', 3, 'Gestión de Archivo y Trámite Documentario', 255, 105.00, 1),
(40, 'auxiliar-administrativo', 4, 'Asistencia Contable Básica y Facturación', 255, 105.00, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `pagos_caja`
--

CREATE TABLE `pagos_caja` (
  `id` int(11) NOT NULL,
  `codigo_comprobante` varchar(50) NOT NULL,
  `matricula_id` varchar(30) NOT NULL,
  `dni_estudiante` varchar(15) NOT NULL,
  `nombre_estudiante` varchar(200) NOT NULL,
  `carrera` varchar(150) NOT NULL,
  `modulo_numero` int(11) NOT NULL DEFAULT 1,
  `periodo` varchar(20) NOT NULL DEFAULT '2026-I',
  `monto_abonado` decimal(10,2) NOT NULL,
  `porcentaje` int(11) NOT NULL,
  `saldo_restante` decimal(10,2) NOT NULL DEFAULT 0.00,
  `metodo_pago` varchar(100) NOT NULL DEFAULT 'Efectivo en Caja Institucional',
  `cajero_usuario` varchar(100) NOT NULL DEFAULT 'Secretaría Académica Central',
  `fecha_hora_pago` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `periodos_academicos`
--

CREATE TABLE `periodos_academicos` (
  `id` int(11) NOT NULL,
  `codigo` varchar(20) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `fecha_inicio` date NOT NULL,
  `fecha_cierre` date NOT NULL,
  `plazo_dias_reserva` int(11) NOT NULL DEFAULT 5,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `periodos_academicos`
--

INSERT INTO `periodos_academicos` (`id`, `codigo`, `nombre`, `fecha_inicio`, `fecha_cierre`, `plazo_dias_reserva`, `activo`, `created_at`) VALUES
(1, '2026-I', 'Periodo Académico Regular 2026 - I', '2026-02-15', '2026-04-30', 5, 1, '2026-11-21 09:20:35'),
(2, '2026-II', 'Periodo Académico Regular 2026 - II', '2026-08-01', '2026-09-30', 5, 0, '2026-11-21 09:20:35');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `turnos`
--

CREATE TABLE `turnos` (
  `id` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `horario` varchar(100) NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `descripcion` varchar(150) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `turnos`
--

INSERT INTO `turnos` (`id`, `nombre`, `horario`, `activo`, `descripcion`) VALUES
(1, 'Mañana', '08:00 am - 12:30 pm', 1, 'Turno Matutino Regular (Lunes a Viernes)'),
(2, 'Tarde', '02:00 pm - 06:30 pm', 1, 'Turno Vespertino Regular (Lunes a Viernes)'),
(3, 'Noche', '06:30 pm - 09:45 pm', 0, 'Turno Nocturno Regular (Lunes a Viernes)');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `nombre_completo` varchar(150) NOT NULL,
  `cargo` varchar(100) DEFAULT 'Directivo Institucional',
  `rol` varchar(20) NOT NULL DEFAULT 'directorado',
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `ultimo_acceso` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `username`, `email`, `password`, `nombre_completo`, `cargo`, `rol`, `activo`, `ultimo_acceso`, `created_at`, `updated_at`) VALUES
(1, 'director', 'direcotiado@gmail.com', 'Xak29874#', 'Dirección General CETPRO La Libertad', 'Director General', 'directorado', 1, '2026-11-26 17:41:55', '2026-11-21 09:20:35', '2026-11-26 17:41:55'),
(5, 'secretaria', 'josepramirez83@gmail.com', 'pbkdf2_sha256$829849e48edf05e2bec535ab800925cb$157fa4e006976264dba95d365ed3d564fb9fc3440cba230ace588c396328b0f0', 'Josep Gutierrez', 'Secretaria Académica y Caja', 'secretaria', 0, '2026-11-26 17:40:06', '2026-11-25 16:16:54', '2026-11-26 17:41:27'),
(6, 'mendoza', 'mendoza@cetprolalibertad.edu.pe', 'pbkdf2_sha256$4d6d8c27ac8d1f5f74f995e54cc1e6f0$add600777d64e1cd6b168d3638635c6b1f4166aa82e8cb4cef483d4036c977f5', 'ana lucia cardenas', 'Secretaria Académica y Caja', 'secretaria', 1, '2026-11-26 17:41:34', '2026-11-26 17:41:15', '2026-11-26 17:41:34');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `carreras`
--
ALTER TABLE `carreras`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `numero` (`numero`),
  ADD UNIQUE KEY `nombre` (`nombre`),
  ADD UNIQUE KEY `route_slug` (`route_slug`);

--
-- Indices de la tabla `costos_config`
--
ALTER TABLE `costos_config`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `estudiantes`
--
ALTER TABLE `estudiantes`
  ADD PRIMARY KEY (`dni`),
  ADD KEY `estado_estudiante` (`estado_estudiante`);

--
-- Indices de la tabla `matriculas`
--
ALTER TABLE `matriculas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `dni` (`dni`),
  ADD KEY `periodo` (`periodo`),
  ADD KEY `estado` (`estado`),
  ADD KEY `carrera_id` (`carrera_id`);

--
-- Indices de la tabla `modulos`
--
ALTER TABLE `modulos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `carrera_id` (`carrera_id`);

--
-- Indices de la tabla `pagos_caja`
--
ALTER TABLE `pagos_caja`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `codigo_comprobante` (`codigo_comprobante`),
  ADD KEY `matricula_id` (`matricula_id`);

--
-- Indices de la tabla `periodos_academicos`
--
ALTER TABLE `periodos_academicos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `codigo` (`codigo`);

--
-- Indices de la tabla `turnos`
--
ALTER TABLE `turnos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nombre` (`nombre`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `username_2` (`username`),
  ADD KEY `email_2` (`email`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `costos_config`
--
ALTER TABLE `costos_config`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `modulos`
--
ALTER TABLE `modulos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=41;

--
-- AUTO_INCREMENT de la tabla `pagos_caja`
--
ALTER TABLE `pagos_caja`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT de la tabla `periodos_academicos`
--
ALTER TABLE `periodos_academicos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `turnos`
--
ALTER TABLE `turnos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `matriculas`
--
ALTER TABLE `matriculas`
  ADD CONSTRAINT `matriculas_ibfk_1` FOREIGN KEY (`dni`) REFERENCES `estudiantes` (`dni`) ON DELETE CASCADE,
  ADD CONSTRAINT `matriculas_ibfk_2` FOREIGN KEY (`carrera_id`) REFERENCES `carreras` (`id`);

--
-- Filtros para la tabla `modulos`
--
ALTER TABLE `modulos`
  ADD CONSTRAINT `modulos_ibfk_1` FOREIGN KEY (`carrera_id`) REFERENCES `carreras` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `pagos_caja`
--
ALTER TABLE `pagos_caja`
  ADD CONSTRAINT `pagos_caja_ibfk_1` FOREIGN KEY (`matricula_id`) REFERENCES `matriculas` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
