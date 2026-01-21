
-- SCRIPT DE INICIALIZACIÓN AXIS_CRM
-- Ejecutar en PostgreSQL

-- 1. Tabla de Usuarios (Opcional si usas Auth externo, pero recomendada)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash TEXT,
    role VARCHAR(20) DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla de Contactos
CREATE TABLE IF NOT EXISTS contacts (
    id VARCHAR(50) PRIMARY KEY,
    owner_id VARCHAR(50) REFERENCES users(id),
    name VARCHAR(150) NOT NULL,
    company_name VARCHAR(150),
    role VARCHAR(100),
    phone VARCHAR(50),
    email VARCHAR(100),
    website VARCHAR(255),
    origin VARCHAR(50),
    service_type VARCHAR(100),
    contract_value DECIMAL(15, 2) DEFAULT 0,
    status VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabla de Interacciones (Trazabilidad 360)
CREATE TABLE IF NOT EXISTS interactions (
    id VARCHAR(50) PRIMARY KEY,
    contact_id VARCHAR(50) REFERENCES contacts(id) ON DELETE CASCADE,
    owner_id VARCHAR(50) REFERENCES users(id),
    channel VARCHAR(50),
    summary TEXT,
    attachments JSONB DEFAULT '[]',
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Tabla de Tareas (Agenda)
CREATE TABLE IF NOT EXISTS tasks (
    id VARCHAR(50) PRIMARY KEY,
    contact_id VARCHAR(50) REFERENCES contacts(id) ON DELETE CASCADE,
    owner_id VARCHAR(50) REFERENCES users(id),
    title VARCHAR(200) NOT NULL,
    date DATE NOT NULL,
    time TIME NOT NULL,
    channel VARCHAR(50),
    description TEXT,
    is_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Tabla de Configuración y Metas (Uso de JSONB para flexibilidad)
CREATE TABLE IF NOT EXISTS settings (
    key VARCHAR(100) PRIMARY KEY,
    data JSONB NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- INSERT DE PRUEBA: Usuario Administrador (Password: 123456)
INSERT INTO users (id, name, email, role) 
VALUES ('u1', 'Administrador Principal', 'admin@axis.com', 'ADMIN')
ON CONFLICT (id) DO NOTHING;

INSERT INTO users (id, name, email, role) 
VALUES ('u2', 'Carlos Comercial', 'carlos@axis.com', 'USER')
ON CONFLICT (id) DO NOTHING;
