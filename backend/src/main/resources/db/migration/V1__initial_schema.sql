CREATE TABLE usuario (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 username VARCHAR(60) NOT NULL UNIQUE,
 password_hash VARCHAR(100) NOT NULL,
 nombre VARCHAR(120) NOT NULL,
 rol VARCHAR(30) NOT NULL,
 activo BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE cliente (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 nombres VARCHAR(120) NOT NULL,
 documento VARCHAR(20) NOT NULL UNIQUE,
 telefono VARCHAR(20) NOT NULL,
 correo VARCHAR(150),
 activo BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE vehiculo (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 cliente_id BIGINT NOT NULL,
 placa VARCHAR(7) NOT NULL UNIQUE,
 marca VARCHAR(60) NOT NULL,
 modelo VARCHAR(60) NOT NULL,
 anio INTEGER NOT NULL,
 kilometraje_actual INTEGER NOT NULL,
 activo BOOLEAN NOT NULL DEFAULT TRUE,
 CONSTRAINT fk_vehiculo_cliente FOREIGN KEY (cliente_id) REFERENCES cliente(id),
 CONSTRAINT ck_km_vehiculo CHECK (kilometraje_actual >= 0)
);
CREATE TABLE tipo_servicio (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 nombre VARCHAR(100) NOT NULL UNIQUE
);
CREATE TABLE orden_servicio (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 codigo VARCHAR(30) UNIQUE,
 vehiculo_id BIGINT NOT NULL,
 mecanico_id BIGINT NOT NULL,
 tipo_servicio_id BIGINT NOT NULL,
 kilometraje INTEGER NOT NULL,
 descripcion VARCHAR(500) NOT NULL,
 costo_estimado DECIMAL(12,2),
 fecha_ingreso TIMESTAMP(6) NOT NULL,
 fecha_estimada_entrega DATE NOT NULL,
 fecha_entrega TIMESTAMP(6),
 estado VARCHAR(30) NOT NULL,
 version BIGINT NOT NULL DEFAULT 0,
 CONSTRAINT fk_orden_vehiculo FOREIGN KEY (vehiculo_id) REFERENCES vehiculo(id),
 CONSTRAINT fk_orden_mecanico FOREIGN KEY (mecanico_id) REFERENCES usuario(id),
 CONSTRAINT fk_orden_tipo FOREIGN KEY (tipo_servicio_id) REFERENCES tipo_servicio(id),
 CONSTRAINT ck_km_orden CHECK (kilometraje >= 0),
 CONSTRAINT ck_costo CHECK (costo_estimado >= 0),
 CONSTRAINT ck_estado CHECK (estado IN ('PENDIENTE','EN_REPARACION','LISTO_PARA_ENTREGA','ENTREGADO'))
);
CREATE TABLE observacion (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 orden_id BIGINT NOT NULL,
 usuario_id BIGINT NOT NULL,
 texto VARCHAR(500) NOT NULL,
 fecha TIMESTAMP(6) NOT NULL,
 CONSTRAINT fk_observacion_orden FOREIGN KEY (orden_id) REFERENCES orden_servicio(id),
 CONSTRAINT fk_observacion_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id)
);
CREATE INDEX idx_vehiculo_cliente ON vehiculo(cliente_id);
CREATE INDEX idx_orden_vehiculo_fecha ON orden_servicio(vehiculo_id, fecha_ingreso, id);
CREATE INDEX idx_orden_mecanico_estado ON orden_servicio(mecanico_id, estado);
CREATE INDEX idx_orden_estado ON orden_servicio(estado);
CREATE INDEX idx_observacion_orden ON observacion(orden_id, fecha);
