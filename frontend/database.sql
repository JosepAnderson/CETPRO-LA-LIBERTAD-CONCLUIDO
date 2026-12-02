-- ====================================================================
-- SISTEMA DE MATRÍCULA Y GESTIÓN ACADÉMICA - CETPRO "LA LIBERTAD"
-- BASE DE DATOS OFICIAL PARA XAMPP / MySQL / phpMyAdmin: cetpro_la_libertad_db
-- ====================================================================

SET FOREIGN_KEY_CHECKS = 0;
DROP DATABASE IF EXISTS `cetpro_la_libertad_db`;
CREATE DATABASE `cetpro_la_libertad_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `cetpro_la_libertad_db`;

-- --------------------------------------------------------------------
-- 1. TABLA: usuarios (Directorado y Secretaría)
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `usuarios`;
CREATE TABLE `usuarios` (
  `id` INT AUTO_INCREMENT NOT NULL,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `nombre_completo` VARCHAR(150) NOT NULL,
  `cargo` VARCHAR(100) DEFAULT 'Directivo Institucional',
  `rol` VARCHAR(20) NOT NULL DEFAULT 'directorado',
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  `ultimo_acceso` DATETIME NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX (`username`),
  INDEX (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Credencial oficial solicitada para Directorado y secretarias iniciales
INSERT INTO `usuarios` (`id`, `username`, `email`, `password`, `nombre_completo`, `cargo`, `rol`, `activo`, `created_at`) VALUES
(1, 'director', 'direcotiado@gmail.com', 'Xak29874#', 'Dirección General CETPRO La Libertad', 'Director General', 'directorado', 1, NOW()),
(2, 'secretaria', 'secretaria@cetprolalibertad.edu.pe', 'secretaria2026', 'María Elena Quispe Huamán', 'Secretaria Académica - Ventanilla 1', 'secretaria', 1, NOW()),
(3, 'cmendoza', 'caja@cetprolalibertad.edu.pe', 'caja2026', 'Carmen Rosa Mendoza Ayala', 'Secretaria de Tesorería y Caja', 'secretaria', 1, NOW());

-- --------------------------------------------------------------------
-- 2. TABLA: turnos
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `turnos`;
CREATE TABLE `turnos` (
  `id` INT AUTO_INCREMENT NOT NULL,
  `nombre` VARCHAR(50) NOT NULL UNIQUE,
  `horario` VARCHAR(100) NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  `descripcion` VARCHAR(150) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `turnos` (`id`, `nombre`, `horario`, `activo`, `descripcion`) VALUES
(1, 'Mañana', '08:00 am - 12:30 pm', 1, 'Turno Matutino Regular (Lunes a Viernes)'),
(2, 'Tarde', '02:00 pm - 06:30 pm', 1, 'Turno Vespertino Regular (Lunes a Viernes)'),
(3, 'Noche', '06:30 pm - 09:45 pm', 1, 'Turno Nocturno Regular (Lunes a Viernes)');

-- --------------------------------------------------------------------
-- 3. TABLA: periodos_academicos
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `periodos_academicos`;
CREATE TABLE `periodos_academicos` (
  `id` INT AUTO_INCREMENT NOT NULL,
  `codigo` VARCHAR(20) NOT NULL UNIQUE,
  `nombre` VARCHAR(100) NOT NULL,
  `fecha_inicio` DATE NOT NULL,
  `fecha_cierre` DATE NOT NULL,
  `plazo_dias_reserva` INT NOT NULL DEFAULT 5,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `periodos_academicos` (`id`, `codigo`, `nombre`, `fecha_inicio`, `fecha_cierre`, `plazo_dias_reserva`, `activo`) VALUES
(1, '2026-I', 'Periodo Académico Regular 2026 - I', '2026-02-15', '2026-04-30', 5, 1),
(2, '2026-II', 'Periodo Académico Regular 2026 - II', '2026-08-01', '2026-09-30', 5, 0);

-- --------------------------------------------------------------------
-- 4. TABLA: costos_config
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `costos_config`;
CREATE TABLE `costos_config` (
  `id` INT AUTO_INCREMENT NOT NULL,
  `concepto` VARCHAR(100) NOT NULL DEFAULT 'Derecho de Matrícula Modular',
  `costo_total` DECIMAL(10,2) NOT NULL DEFAULT 105.00,
  `pago_parcial_permitido` TINYINT(1) NOT NULL DEFAULT 1,
  `porcentaje_parcial` DECIMAL(5,2) NOT NULL DEFAULT 50.00,
  `monto_parcial` DECIMAL(10,2) NOT NULL DEFAULT 52.50,
  `moneda` VARCHAR(10) NOT NULL DEFAULT 'S/',
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `costos_config` (`id`, `concepto`, `costo_total`, `pago_parcial_permitido`, `porcentaje_parcial`, `monto_parcial`, `moneda`, `activo`) VALUES
(1, 'Derecho de Matrícula Modular', 105.00, 1, 50.00, 52.50, 'S/', 1);

-- --------------------------------------------------------------------
-- 5. TABLA: carreras (10 Especialidades Técnicas)
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `carreras`;
CREATE TABLE `carreras` (
  `id` VARCHAR(50) NOT NULL,
  `numero` INT NOT NULL UNIQUE,
  `nombre` VARCHAR(150) NOT NULL UNIQUE,
  `route_slug` VARCHAR(100) NOT NULL UNIQUE,
  `category` VARCHAR(50) NOT NULL DEFAULT 'servicios',
  `badge` VARCHAR(50) NOT NULL DEFAULT 'Técnico',
  `horas` VARCHAR(50) NOT NULL DEFAULT '1,020 hrs',
  `cupo_total` INT NOT NULL DEFAULT 25,
  `costo_modulo` DECIMAL(10,2) NOT NULL DEFAULT 105.00,
  `activa` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `carreras` (`id`, `numero`, `nombre`, `route_slug`, `category`, `badge`, `horas`, `cupo_total`, `costo_modulo`, `activa`) VALUES
('sistemas-electronicos', 1, 'Sistemas Electrónicos de Seguridad y Comunicaciones', 'sistemas-electronicos', 'computacion', 'Alta Demanda', '1,020 hrs', 25, 105.00, 1),
('plataformas-ti', 2, 'Soporte Técnico y Operaciones de Centros de Cómputo (Plataformas TI)', 'plataformas-ti', 'computacion', 'Tecnología', '1,020 hrs', 25, 105.00, 1),
('peluqueria-barberia', 3, 'Peluquería Básica y Barbería', 'peluqueria-barberia', 'belleza', 'Tendencia', '1,020 hrs', 25, 105.00, 1),
('cuidados-nino-adulto', 4, 'Cuidado Integral del Niño y Adulto Mayor', 'cuidados-nino-adulto', 'servicios', 'Vocación Social', '1,020 hrs', 25, 105.00, 1),
('cocina-gastronomia', 5, 'Cocina Nacional e Internacional', 'cocina-gastronomia', 'gastronomia', 'Tradición y Vanguardia', '1,020 hrs', 25, 105.00, 1),
('confeccion-textil', 6, 'Patronaje y Confección Textil', 'confeccion-textil', 'servicios', 'Diseño y Confección', '1,020 hrs', 25, 105.00, 1),
('estilismo', 7, 'Estilismo y Cosmetología', 'estilismo', 'belleza', 'Alta Estética', '1,020 hrs', 25, 105.00, 1),
('panaderia-pasteleria', 8, 'Panadería Comercial y Pastelería Artesanal', 'panaderia-pasteleria', 'gastronomia', 'Emprendimiento', '1,020 hrs', 25, 105.00, 1),
('pasteleria-fina', 9, 'Pastelería Fina y Chocolatería', 'pasteleria-fina', 'gastronomia', 'Gourmet', '1,020 hrs', 25, 105.00, 1),
('auxiliar-administrativo', 10, 'Asistencia Administrativa y Gestión de Oficinas', 'auxiliar-administrativo', 'servicios', 'Gestión Moderna', '1,020 hrs', 25, 105.00, 1);

-- --------------------------------------------------------------------
-- 6. TABLA: modulos (4 Módulos Oficiales por Carrera)
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `modulos`;
CREATE TABLE `modulos` (
  `id` INT AUTO_INCREMENT NOT NULL,
  `carrera_id` VARCHAR(50) NOT NULL,
  `numero` INT NOT NULL,
  `nombre` VARCHAR(200) NOT NULL,
  `horas` INT NOT NULL DEFAULT 255,
  `costo` DECIMAL(10,2) NOT NULL DEFAULT 105.00,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`carrera_id`) REFERENCES `carreras` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `modulos` (`carrera_id`, `numero`, `nombre`, `horas`, `costo`, `activo`) VALUES
('sistemas-electronicos', 1, 'Fundamentos de Circuitos y Electrónica Básica', 255, 105.00, 1),
('sistemas-electronicos', 2, 'Sistemas de Seguridad Electrónica y CCTV', 255, 105.00, 1),
('sistemas-electronicos', 3, 'Redes de Telecomunicaciones y Enlaces', 255, 105.00, 1),
('sistemas-electronicos', 4, 'Mantenimiento y Automatización de Sistemas', 255, 105.00, 1),

('plataformas-ti', 1, 'Mantenimiento Preventivo y Ensamblaje de Computadoras', 255, 105.00, 1),
('plataformas-ti', 2, 'Redes Locales, Enrutamiento y Cableado Estructurado', 255, 105.00, 1),
('plataformas-ti', 3, 'Administración de Servidores y Sistemas Operativos', 255, 105.00, 1),
('plataformas-ti', 4, 'Soporte Técnico Especializado y Gestión de TI', 255, 105.00, 1),

('peluqueria-barberia', 1, 'Higiene Capilar, Lavado y Tratamientos Básicos', 255, 105.00, 1),
('peluqueria-barberia', 2, 'Técnicas de Corte Clásico y Moderno Unisex', 255, 105.00, 1),
('peluqueria-barberia', 3, 'Barbería Tradicional, Degradados y Perfilado de Barba', 255, 105.00, 1),
('peluqueria-barberia', 4, 'Peinados de Tendencia, Ondulaciones y Color Básico', 255, 105.00, 1),

('cuidados-nino-adulto', 1, 'Fundamentos de Cuidado y Primeros Auxilios', 255, 105.00, 1),
('cuidados-nino-adulto', 2, 'Cuidado y Estimulación Oportuna del Infante', 255, 105.00, 1),
('cuidados-nino-adulto', 3, 'Atención y Cuidados Integrales del Adulto Mayor', 255, 105.00, 1),
('cuidados-nino-adulto', 4, 'Salud Emocional, Recreación y Terapia Ocupacional', 255, 105.00, 1),

('cocina-gastronomia', 1, 'Buenas Prácticas de Manufactura (BPM) y Cortes Básicos', 255, 105.00, 1),
('cocina-gastronomia', 2, 'Cocina Peruana Criolla y Tradicional', 255, 105.00, 1),
('cocina-gastronomia', 3, 'Cocina Marina, Pescados y Mariscos', 255, 105.00, 1),
('cocina-gastronomia', 4, 'Cocina Internacional y Gestión de Restaurantes', 255, 105.00, 1),

('confeccion-textil', 1, 'Operatividad de Máquinas de Confección Industrial', 255, 105.00, 1),
('confeccion-textil', 2, 'Patronaje y Confección de Prendas de Dama', 255, 105.00, 1),
('confeccion-textil', 3, 'Confección de Ropa Deportiva y Tejido de Punto', 255, 105.00, 1),
('confeccion-textil', 4, 'Prendas de Caballero, Acabados y Emprendimiento', 255, 105.00, 1),

('estilismo', 1, 'Tricología, Diagnóstico y Cuidados Capilares', 255, 105.00, 1),
('estilismo', 2, 'Colorimetría Aplicada y Tinturación Avanzada', 255, 105.00, 1),
('estilismo', 3, 'Maquillaje Profesional Social y Caracterización', 255, 105.00, 1),
('estilismo', 4, 'Manicura, Pedicura y Estética de Manos y Pies', 255, 105.00, 1),

('panaderia-pasteleria', 1, 'Tecnología de la Panificación y Masas Fermentadas', 255, 105.00, 1),
('panaderia-pasteleria', 2, 'Panadería Comercial y Bollería Fina', 255, 105.00, 1),
('panaderia-pasteleria', 3, 'Pastelería Clásica Tradicional', 255, 105.00, 1),
('panaderia-pasteleria', 4, 'Bocaditos Dulces y Salados para Eventos', 255, 105.00, 1),

('pasteleria-fina', 1, 'Masas Quebradas, Tartaletas y Cheesecakes', 255, 105.00, 1),
('pasteleria-fina', 2, 'Tortas de Autor y Rellenos Especiales', 255, 105.00, 1),
('pasteleria-fina', 3, 'Decoración Artística en Masa Elástica y Fondant', 255, 105.00, 1),
('pasteleria-fina', 4, 'Chocolatería Fina, Bombones y Petit Fours', 255, 105.00, 1),

('auxiliar-administrativo', 1, 'Ofimática Empresarial y Gestión de Documentos', 255, 105.00, 1),
('auxiliar-administrativo', 2, 'Atención al Cliente y Protocolo de Recepción', 255, 105.00, 1),
('auxiliar-administrativo', 3, 'Gestión de Archivo y Trámite Documentario', 255, 105.00, 1),
('auxiliar-administrativo', 4, 'Asistencia Contable Básica y Facturación', 255, 105.00, 1);

-- --------------------------------------------------------------------
-- 7. TABLA: estudiantes (Padrón Oficial)
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `estudiantes`;
CREATE TABLE `estudiantes` (
  `dni` VARCHAR(15) NOT NULL,
  `tipo_documento` VARCHAR(20) NOT NULL DEFAULT 'DNI',
  `nombres` VARCHAR(100) NOT NULL,
  `apellido_paterno` VARCHAR(80) NOT NULL,
  `apellido_materno` VARCHAR(80) NOT NULL,
  `nombre_completo` VARCHAR(200) NOT NULL,
  `fecha_nacimiento` DATE NOT NULL DEFAULT '2001-05-14',
  `edad` INT NOT NULL DEFAULT 24,
  `sexo` VARCHAR(20) NOT NULL DEFAULT 'Masculino',
  `estado_civil` VARCHAR(50) NOT NULL DEFAULT 'Soltero(a)',
  `grado_instruccion` VARCHAR(100) NOT NULL DEFAULT 'Secundaria Completa',
  `telefono` VARCHAR(20) NOT NULL,
  `email` VARCHAR(120) NOT NULL,
  `domicilio` VARCHAR(200) NOT NULL,
  `departamento` VARCHAR(80) NOT NULL DEFAULT 'Ayacucho',
  `provincia` VARCHAR(80) NOT NULL DEFAULT 'Huamanga',
  `distrito` VARCHAR(80) NOT NULL DEFAULT 'Huamanga',
  `estado_estudiante` VARCHAR(20) NOT NULL DEFAULT 'ACTIVO',
  `motivo_baja` TEXT NULL,
  `fecha_baja` DATETIME NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`dni`),
  INDEX (`estado_estudiante`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 8. TABLA: matriculas (Expedientes de Matrícula y Prematrícula)
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `matriculas`;
CREATE TABLE `matriculas` (
  `id` VARCHAR(30) NOT NULL,
  `dni` VARCHAR(15) NOT NULL,
  `carrera_id` VARCHAR(50) NOT NULL,
  `carrera_nombre` VARCHAR(150) NOT NULL,
  `modulo_numero` INT NOT NULL DEFAULT 1,
  `modulo_nombre` VARCHAR(200) NOT NULL,
  `turno` VARCHAR(50) NOT NULL DEFAULT 'Mañana',
  `periodo` VARCHAR(20) NOT NULL DEFAULT '2026-I',
  `fecha_registro` DATE NOT NULL,
  `fecha_inicio_plazo` VARCHAR(50) NOT NULL,
  `fecha_limite_matricula` VARCHAR(50) NOT NULL,
  `monto_total` DECIMAL(10,2) NOT NULL DEFAULT 105.00,
  `monto_pagado` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `porcentaje_pagado` INT NOT NULL DEFAULT 0,
  `saldo_pendiente` DECIMAL(10,2) NOT NULL DEFAULT 105.00,
  `estado` VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE DE PAGO',
  `estado_pago` VARCHAR(50) NOT NULL DEFAULT 'PENDIENTE DE PAGO',
  `metodo_pago` VARCHAR(100) NOT NULL DEFAULT 'Efectivo en Caja Institucional',
  `codigo_comprobante` VARCHAR(50) NULL,
  `recibo_caja` VARCHAR(50) NULL,
  `fecha_pago` VARCHAR(50) NULL,
  `fecha_aceptacion` VARCHAR(50) NULL,
  `tipo` VARCHAR(30) NOT NULL DEFAULT 'NUEVA MATRICULA',
  `estado_matricula` VARCHAR(50) NOT NULL DEFAULT 'PENDIENTE DE CONVALIDACIÓN',
  `estado_estudiante` VARCHAR(20) NOT NULL DEFAULT 'ACTIVO',
  `motivo_baja` TEXT NULL,
  `fecha_baja` VARCHAR(50) NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX (`dni`),
  INDEX (`periodo`),
  INDEX (`estado`),
  FOREIGN KEY (`dni`) REFERENCES `estudiantes` (`dni`) ON DELETE CASCADE,
  FOREIGN KEY (`carrera_id`) REFERENCES `carreras` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 9. TABLA: pagos_caja (Comprobantes y Recaudación de Caja)
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `pagos_caja`;
CREATE TABLE `pagos_caja` (
  `id` INT AUTO_INCREMENT NOT NULL,
  `codigo_comprobante` VARCHAR(50) NOT NULL UNIQUE,
  `matricula_id` VARCHAR(30) NOT NULL,
  `dni_estudiante` VARCHAR(15) NOT NULL,
  `nombre_estudiante` VARCHAR(200) NOT NULL,
  `carrera` VARCHAR(150) NOT NULL,
  `modulo_numero` INT NOT NULL DEFAULT 1,
  `periodo` VARCHAR(20) NOT NULL DEFAULT '2026-I',
  `monto_abonado` DECIMAL(10,2) NOT NULL,
  `porcentaje` INT NOT NULL,
  `saldo_restante` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `metodo_pago` VARCHAR(100) NOT NULL DEFAULT 'Efectivo en Caja Institucional',
  `cajero_usuario` VARCHAR(100) NOT NULL DEFAULT 'Secretaría Académica Central',
  `fecha_hora_pago` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`matricula_id`) REFERENCES `matriculas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
-- ====================================================================
-- FIN DEL SCRIPT SQL: BASE DE DATOS cetpro_la_libertad_db CREADA CON ÉXITO
-- ====================================================================
