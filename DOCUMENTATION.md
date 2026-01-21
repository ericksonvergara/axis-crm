
# AXIS CRM | Guía de Inicio Local y EC2

## Estructura del Proyecto
- `/frontend`: Código fuente de la interfaz React.
- `/backend`: Servidor API Node.js + Express.
- `schema.sql`: Script de base de datos.

## Configuración Local
1. **Base de Datos**: Instala PostgreSQL, crea la DB `AXIS_CRM` y ejecuta el script `schema.sql`.
2. **Backend**:
   ```bash
   cd backend
   npm install
   node server.js
   ```
3. **Frontend**: Abre `frontend/index.html` en tu navegador o usa un live server apuntando a la carpeta frontend.

## Despliegue en AWS EC2
Sigue las instrucciones detalladas en la sección anterior para configurar Amazon Linux, instalar Node, Postgres y usar **PM2** para mantener el proceso del backend activo.
