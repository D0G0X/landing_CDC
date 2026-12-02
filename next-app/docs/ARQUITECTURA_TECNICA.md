# Arquitectura técnica

## Objetivo

Construir una aplicación Next.js modular para el Centro de Convenciones ULEAM y usar Supabase solo como adaptador temporal de persistencia y almacenamiento. La interfaz no conoce SDKs del proveedor.

## Capas y dependencias

```text
App Router / Presentación → Aplicación → Contratos de Dominio
                                      ↑
                           Infraestructura implementa contratos
```

- **Presentación:** `src/app`; Server Components y componentes visuales.
- **Aplicación:** casos de uso sin dependencias de Next.js o Supabase.
- **Dominio:** entidades, estados y contratos de repositorios.
- **Infraestructura:** adaptadores Supabase y Storage. La integración de Clerk pertenece al módulo de autenticación.

Las dependencias apuntan hacia el dominio. No se deben importar `@supabase/*` desde páginas, componentes ni casos de uso.

## Proveedores

- Supabase usa publishable key para consultas públicas sujetas a RLS.
- La clave secreta solo puede existir en procesos servidor que verifiquen la autorización antes de cada operación privilegiada.
- El contrato `AdminUsersRepository` permite consultar la autorización del personal; el responsable de autenticación implementará su adaptador.
- `FileStorageProvider` aísla las operaciones del bucket `event-gallery`.

## Fallos y observabilidad

Los adaptadores convierten errores del proveedor a errores con contexto del módulo. Las páginas no deben mostrar mensajes internos ni credenciales al usuario final. Agregar logging estructurado cuando se implementen los formularios.

## Migración futura

Conservar entidades y contratos. Reemplazar adaptadores en `src/infrastructure`, migrar datos/archivos y cambiar variables de entorno. Revisar `MIGRACION_SUPABASE.md`.
