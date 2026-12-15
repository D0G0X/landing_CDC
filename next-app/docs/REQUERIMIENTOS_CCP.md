# Requerimientos funcionales y técnicos CCP

## Objetivo

Publicar información oficial del Centro de Convenciones del Pacífico respaldado por ULEAM y permitir que el equipo administre eventos, espacios, solicitudes y contenido sin inventar datos institucionales.

## Público

- Consultar información institucional, espacios y servicios autorizados.
- Ver próximos eventos únicamente si están publicados y confirmados; consultar el archivo de encuentros realizados y sus galerías.
- Solicitar una cotización con datos de contacto, tipo y fechas del evento, horarios, asistentes, espacios/servicios de interés y requisitos.
- Solicitar una visita guiada. Explorar el video oficial disponible; recorridos 360° y planos quedan pendientes hasta recibir material autorizado.
- Consultar reseñas cuya procedencia esté verificada y publicación aprobada.

## Administración

- Clerk autentica al personal; una lista permitida de identidades activas define rol y acceso.
- Gestionar eventos y galerías, espacios, servicios, cotizaciones, reseñas, visitas, agenda operativa y usuarios autorizados.
- La cotización es una solicitud y no confirma una reserva. La agenda bloquea espacios solo por operación confirmada y valida conflictos de manera transaccional.
- Verificación de reseña y aprobación para publicar son acciones separadas.
- Los editores preparan contenido; las acciones de publicación y gestión de usuarios están restringidas al rol administrador según las reglas del módulo.

## Calidad y restricciones

- Next.js App Router + TypeScript, NestJS API, Supabase/PostgreSQL temporal y Clerk.
- Diseñar formularios responsivos, accesibles y validados en cliente y servidor; tratar correos/teléfonos como datos personales y limitar abuso.
- Imágenes procesadas a WebP en servidor y servidas con dimensiones/alt; video sin autoplay.
- No inventar dirección exacta, aforos, dimensiones, equipamiento, fechas, precios, testimonios, redes sociales ni credenciales.
- Mantener preparado el contenido para localización adicional sin traducir datos no aprobados.

## Condición de operación

La migración SQL ampliada es manual. Antes de habilitar en entorno compartido los flujos que dependen de las tablas nuevas, el equipo debe revisarla, aplicarla a Supabase de pruebas y validar políticas/RPC con credenciales de ese entorno.
