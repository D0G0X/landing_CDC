# Estructura de carpetas

```text
next-app/
├── src/app/                         # Rutas App Router
├── src/domain/entities/             # Entidades de negocio
├── src/domain/repositories/         # Contratos
├── src/application/                 # Casos de uso
├── src/infrastructure/database/     # Adaptadores SQL/Supabase
├── src/infrastructure/storage/      # Adaptadores de archivos
├── src/infrastructure/auth/         # Adaptador de autenticación del módulo responsable
├── src/components/                  # UI compartida por módulo
├── src/services/                    # Integraciones externas futuras
├── supabase/migrations/             # SQL versionado
├── scripts/                         # Automatización de imágenes
└── docs/                            # Guías de equipo y arquitectura
```

Crear componentes dentro del módulo dueño de la funcionalidad; mover a `components/shared` solo cuando exista reutilización real.
