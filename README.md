# ContentFlow - Plataforma de análisis de datos

## 1. Descripción del proyecto

Este proyecto tiene como objetivo implementar una solución de análisis de datos para ContentFlow, utilizando MongoDB Atlas, Apache NiFi y MongoDB Atlas Charts.

La solución permite extraer, limpiar, transformar y visualizar información para apoyar la toma de decisiones del negocio.

## 2. Tecnologías utilizadas

- MongoDB Atlas
- MongoDB Shell
- Apache NiFi 1.28.1
- Docker Desktop
- Docker Compose
- MongoDB Atlas Charts
- Visual Studio Code

## 3. Estructura del proyecto

- datos/: archivos JSON y scripts de carga y actualización.
- evidencias/: capturas de las actividades realizadas.
- docker-compose.yml: configuración del entorno NiFi.
- T1_Limpieza_Reacciones_NiFi.json: flujo de transformación exportado.
- .env.example: ejemplo de configuración de credenciales.
- .gitignore: exclusión de archivos privados.

## 4. Ejecución del proyecto

1. Instalar Docker Desktop.
2. Configurar las credenciales propias de MongoDB Atlas y las variables requeridas por Docker Compose.
3. Ejecutar docker compose up -d.
4. Acceder a https://localhost:8443/nifi/.
5. Ejecutar datos/cargar.js mediante MongoDB Shell para realizar la carga inicial.
6. Importar el flujo NiFi y configurar la conexión a MongoDB Atlas.
7. Ejecutar el flujo de limpieza de reacciones.
8. Ejecutar los scripts de actualización de las colecciones analíticas.
9. Configurar las visualizaciones en MongoDB Atlas Charts.

## 5. Colecciones analíticas

- interacciones_publicacion
- actividad_usuario
- cumplimiento_campanas

## 6. Indicadores de negocio

| Indicador | Resultado inicial | Meta |
|---|---:|---:|
| Interacciones por publicación | 10,61 | >= 10 |
| Usuarios activos | 86,33% | >= 90% |
| Campañas cumplidas | 16,67% | >= 50% |
| Usuarios de alta actividad | 14,33% | >= 10% |

## 7. Prueba de actualización

Se incorporaron 20 reacciones adicionales. La colección de reacciones pasó de 4840 a 4860 documentos y la colección limpia pasó de 4800 a 4820 documentos.

La validación posterior confirmó la ausencia de duplicados. El promedio de interacciones calculado en MongoDB aumentó a 10,645 y el porcentaje de usuarios activos alcanzó el 88%.

## 8. Limitaciones

MongoDB Atlas Charts, en su modalidad gratuita, establece un umbral mínimo de actualización automática de cuatro horas y restringe la actualización manual. Por ello, la actualización de los datos se verificó directamente en MongoDB.

## 9. Seguridad

Las credenciales reales no deben incluirse en el repositorio. Cada usuario debe configurar sus propias credenciales de acceso.

## 10. Información académica

- Institución: Duoc UC
- Asignatura: Bases de datos no relacionales
- Evaluación: Evaluación Parcial 3 - Forma A
- Estudiante: Catalina Martínez Bastías
- Año: 2026