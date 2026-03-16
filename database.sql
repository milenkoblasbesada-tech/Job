-- ============================================
-- BASE DE DATOS: jobportal_db
-- Plataforma de empleos tipo Computrabajo
-- ============================================

CREATE DATABASE IF NOT EXISTS jobportal_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE jobportal_db;

-- Tabla de usuarios (candidatos y empresas)
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    tipo ENUM('candidato','empresa') NOT NULL DEFAULT 'candidato',
    telefono VARCHAR(20),
    ciudad VARCHAR(100),
    foto VARCHAR(255),
    activo TINYINT(1) DEFAULT 1,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de empresas (perfil extendido)
CREATE TABLE empresas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    nombre_empresa VARCHAR(150) NOT NULL,
    ruc VARCHAR(20),
    sector VARCHAR(100),
    descripcion TEXT,
    logo VARCHAR(255),
    sitio_web VARCHAR(255),
    verificada TINYINT(1) DEFAULT 0,
    rating DECIMAL(2,1) DEFAULT 0.0,
    total_evaluaciones INT DEFAULT 0,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabla de candidatos (CV/perfil)
CREATE TABLE candidatos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    titulo_profesional VARCHAR(150),
    resumen TEXT,
    experiencia_anios INT DEFAULT 0,
    nivel_educacion ENUM('secundaria','tecnico','universitario','postgrado') DEFAULT 'universitario',
    cv_archivo VARCHAR(255),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabla de categorías de empleo
CREATE TABLE categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    icono VARCHAR(50),
    total_empleos INT DEFAULT 0
);

-- Tabla de empleos
CREATE TABLE empleos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    empresa_id INT NOT NULL,
    categoria_id INT,
    titulo VARCHAR(200) NOT NULL,
    descripcion TEXT NOT NULL,
    requisitos TEXT,
    beneficios TEXT,
    ciudad VARCHAR(100) NOT NULL,
    distrito VARCHAR(100),
    modalidad ENUM('presencial','remoto','hibrido') DEFAULT 'presencial',
    tipo_contrato ENUM('planilla','recibo_honorarios','practicas','cas','otro') DEFAULT 'planilla',
    jornada ENUM('tiempo_completo','medio_tiempo','por_horas') DEFAULT 'tiempo_completo',
    salario_min DECIMAL(10,2),
    salario_max DECIMAL(10,2),
    moneda VARCHAR(10) DEFAULT 'PEN',
    experiencia_min INT DEFAULT 0,
    destacado TINYINT(1) DEFAULT 0,
    urgente TINYINT(1) DEFAULT 0,
    activo TINYINT(1) DEFAULT 1,
    vistas INT DEFAULT 0,
    publicado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expira_en DATE
);

-- Tabla de postulaciones
CREATE TABLE postulaciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    empleo_id INT NOT NULL,
    candidato_id INT NOT NULL,
    estado ENUM('enviada','vista','en_proceso','aceptada','rechazada') DEFAULT 'enviada',
    carta_presentacion TEXT,
    postulado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_postulacion (empleo_id, candidato_id),
    FOREIGN KEY (empleo_id) REFERENCES empleos(id) ON DELETE CASCADE,
    FOREIGN KEY (candidato_id) REFERENCES candidatos(id) ON DELETE CASCADE
);

-- Tabla de empleos guardados
CREATE TABLE empleos_guardados (
    id INT AUTO_INCREMENT PRIMARY KEY,
    empleo_id INT NOT NULL,
    usuario_id INT NOT NULL,
    guardado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_guardado (empleo_id, usuario_id),
    FOREIGN KEY (empleo_id) REFERENCES empleos(id) ON DELETE CASCADE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- ============================================
-- DATOS DE EJEMPLO
-- ============================================

INSERT INTO categorias (nombre, icono) VALUES
('Tecnología', 'fa-laptop-code'),
('Administración', 'fa-briefcase'),
('Ventas', 'fa-chart-line'),
('Salud', 'fa-heartbeat'),
('Educación', 'fa-graduation-cap'),
('Logística', 'fa-truck'),
('Marketing', 'fa-bullhorn'),
('Finanzas', 'fa-coins'),
('Gastronomía', 'fa-utensils'),
('Construcción', 'fa-hard-hat');

-- Usuario empresa de ejemplo (password: 123456)
INSERT INTO usuarios (nombre, email, password, tipo, ciudad) VALUES
('Retail Services SAC', 'retail@empresa.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'empresa', 'Lima'),
('Franquicias Unidas del Perú SAC', 'franquicias@empresa.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'empresa', 'Lima'),
('Importante Empresa del Sector', 'empresa3@empresa.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'empresa', 'Lima');

INSERT INTO empresas (usuario_id, nombre_empresa, sector, descripcion, verificada, rating, total_evaluaciones) VALUES
(1, 'Retail Services SAC', 'Gastronomía', 'Grupo gastronómico líder en el Perú.', 1, 4.1, 431),
(2, 'Franquicias Unidas del Perú SAC', 'Franquicias', 'Red de franquicias a nivel nacional.', 1, 4.5, 210),
(3, 'Importante Empresa del Sector', 'Comercio', 'Empresa líder en su sector.', 0, 0.0, 0);

INSERT INTO empleos (empresa_id, categoria_id, titulo, descripcion, requisitos, beneficios, ciudad, distrito, modalidad, tipo_contrato, jornada, salario_min, salario_max, experiencia_min, destacado, urgente) VALUES
(1, 9, 'Auxiliar de Limpieza', 'Restaurante La Bonbonniere busca Auxiliar de Limpieza para sus instalaciones en Larcomar. Limpia y desinfecta las áreas asignadas, organiza el área de lavado.', '- Experiencia de 6 meses a más\n- Disponibilidad para horarios rotativos', '- Planilla completa desde el primer día\n- Alimentación cubierta al 100%\n- Línea de carrera', 'Lima', 'Miraflores', 'presencial', 'planilla', 'tiempo_completo', 1130.00, 1300.00, 0, 1, 1),
(2, 6, 'Técnico de Mantenimiento', 'Franquicias Unidas del Perú SAC requiere Técnico de Mantenimiento para sus locales en Miraflores.', '- Experiencia mínima 1 año\n- Conocimientos en electricidad y gasfitería', '- Sueldo fijo\n- Beneficios de ley', 'Lima', 'Miraflores', 'presencial', 'planilla', 'tiempo_completo', 3000.00, 3000.00, 1, 0, 0),
(3, 2, 'Asistente de Compras', 'Importante empresa del sector requiere Asistente de Compras con experiencia en gestión de proveedores.', '- Egresado de Administración o afines\n- Experiencia 1 año en compras', '- Beneficios de ley\n- Buen clima laboral', 'Lima', 'Miraflores', 'presencial', 'planilla', 'tiempo_completo', 1500.00, 1500.00, 1, 0, 0),
(1, 9, 'Bartender', 'Se busca Bartender con experiencia para restaurante en Miraflores.', '- Experiencia mínima 1 año como bartender\n- Conocimiento de coctelería', '- Propinas\n- Alimentación\n- Planilla', 'Lima', 'Miraflores', 'presencial', 'planilla', 'tiempo_completo', 1200.00, 1500.00, 1, 1, 1),
(2, 3, 'Ejecutivo de Ventas', 'Buscamos Ejecutivo de Ventas dinámico para ampliar nuestra cartera de clientes.', '- Experiencia en ventas 2 años\n- Manejo de CRM', '- Comisiones sin techo\n- Línea de carrera', 'Lima', 'San Isidro', 'hibrido', 'planilla', 'tiempo_completo', 2000.00, 4000.00, 2, 0, 0),
(3, 1, 'Desarrollador Web Full Stack', 'Empresa tecnológica busca Desarrollador Full Stack con experiencia en React y Node.js.', '- React, Node.js, MySQL\n- Experiencia 2 años mínimo', '- Trabajo remoto\n- Horario flexible\n- Capacitaciones', 'Lima', 'San Borja', 'remoto', 'planilla', 'tiempo_completo', 4000.00, 6000.00, 2, 1, 0);
