# Decisión de arquitectura: SQLite ahora, PostgreSQL cuando el despliegue lo requiera

**Estado:** aceptada para el alcance actual, revisable en el paso a producción multiusuario.

## Contexto

RhythmMentor es actualmente un proyecto de curso/demostración: una API FastAPI y un archivo SQLite con sesiones y feedback. La aplicación cliente habla con la API; solo el servicio backend accede a la base. No se ha descrito un volumen alto ni varias réplicas de API.

## Decisión

Mantener SQLite para el MVP y la demo. No migrar anticipadamente a PostgreSQL solo por la idea de crecimiento futuro. Conservar repositorios/servicios como frontera de acceso a datos, evitar acoplar reglas de dominio a peculiaridades de SQLite y usar migraciones versionadas para esquema.

Planificar PostgreSQL cuando el despliegue requiera cualquiera de estos factores:

- más de una instancia/replica de la API compartiendo datos;
- más escritores concurrentes de los que SQLite puede serializar cómodamente;
- base en host separado o almacenamiento gestionado/alta disponibilidad;
- usuarios/producto en producción con necesidad de operaciones, backup y recuperación centralizados;
- requisitos de consultas, integridad o crecimiento que la implementación actual no cubra.

SQLite permite varios lectores pero serializa las escrituras por archivo; su documentación recomienda una base cliente-servidor ante múltiples escritores simultáneos o cuando el almacenamiento está separado por red. PostgreSQL ofrece control de concurrencia MVCC para sesiones concurrentes. La elección se guía por topología y carga medida, no por tamaño nominal del proyecto.

## Consecuencias

- Mantener SQLite reduce servicios y configuración en la entrega académica.
- No montar el archivo SQLite sobre filesystem de red ni compartirlo entre réplicas.
- Registrar el punto de migración como decisión de despliegue; migrar datos y validar consultas/índices antes de escalar.
- El frontend no conoce ni depende de la base: solo consume contratos HTTP.

## Fuentes

- [SQLite: Appropriate Uses For SQLite](https://www.sqlite.org/whentouse.html)
- [PostgreSQL: Concurrency Control](https://www.postgresql.org/docs/current/mvcc.html)
