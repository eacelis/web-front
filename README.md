This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Docker

### Ejecutar el proyecto con Docker Compose

Para construir la imagen y levantar el contenedor ejecuta:

```bash
docker compose up --build
```

La aplicación quedará disponible en [http://localhost:3000](http://localhost:3000).

Para detener los contenedores puedes usar:

```bash
docker compose down
```

### Ejecutar el proyecto con comandos Docker

Si prefieres usar Docker sin Compose, primero construye la imagen:

```bash
docker build -t base-project-front .
```

Luego ejecuta el contenedor:

```bash
docker run -p 3000:3000 base-project-front
```

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Ingreso a la plataforma

Al abrir la aplicación aparecerá la pantalla de inicio de sesión. Para ingresar:

-Selecciona el tipo de usuario: administrador, cliente o empresa.
-Haz clic en "Utilizar credenciales de prueba".
-Ingresa al sistema.

Una vez dentro podrás acceder a todas las funcionalidades implementadas.

## Funcionalidades implementadas

## 1. Inicio de sesión por tipo de usuario

La plataforma cuenta con autenticación según el tipo de usuario, validando permisos para cliente, empresa o administrador.

Aporte: acceso seguro, control de roles y navegación diferenciada.

Historias de usuario:

Como cliente, quiero iniciar sesión para acceder de forma segura.
Como empresa, quiero gestionar productos y clientes.
Como administrador, quiero supervisar la plataforma.


## 2. Módulo Mi Cuenta

Permite gestionar información personal y seguridad:

Actualizar datos
Cambiar contraseña
Recuperar acceso
Eliminar cuenta
Ver estado de verificación

Aporte: control total del usuario y seguridad.

Historia de usuario:

Gestionar perfil, seguridad y acceso de forma autónoma.


## 3. Gestión de información financiera

Permite:

Subir documentos
Conectar servicios
Verificar información
Calcular score crediticio
Visualizar resultados en tiempo real

Aporte: evaluación basada en datos reales.

Historia de usuario:

Validar información financiera y mejorar el score.



## 4. Motor de score con IA

Permite:

Configurar variables
Ajustar ponderaciones
Simular impacto
Versionar configuraciones

Aporte: control del modelo y trazabilidad.

Historia de usuario:

Gestionar el modelo de evaluación crediticia con precisión.



## 5. Gestión de empresas

Permite:

Crear, editar y eliminar empresas
Buscar y filtrar
Consultar métricas

Aporte: base empresarial organizada y confiable.

Historia de usuario:

Administrar empresas de forma centralizada.


## 6. Gestión de productos

Permite:

Crear, editar y eliminar productos
Filtrar y buscar
Controlar estado

Aporte: catálogo estructurado.

Historia de usuario:

Mantener productos actualizados y confiables.



## 7. Validación de documentos

Permite:

Revisar documentos
Aprobar o rechazar
Filtrar y exportar
Ver métricas

Aporte: datos confiables y reducción de fraude.

Historia de usuario:

Validar información para asegurar calidad de datos.



## 8. Selección de clientes

Permite:

Evaluar candidatos
Ver score
Aprobar o rechazar
Filtrar y exportar

Aporte: decisiones informadas.

Historia de usuario:

Seleccionar clientes adecuados para productos financieros.



## 9. Centro de notificaciones

Permite:

Ver estados
Buscar y filtrar
Ejecutar acciones rápidas
Configurar alertas

Aporte: seguimiento en tiempo real.

Historia de usuario:

Recibir información y actuar oportunamente.



## 10. Configuración del score

Permite:

Ajustar variables
Definir reglas
Validar cambios
Guardar configuraciones

Aporte: modelo flexible y preciso.

Historia de usuario:

Ajustar evaluación crediticia de forma controlada.



## 11. Búsqueda de productos

Permite filtrar por:

Monto
Plazo
Tipo
Score

Aporte: personalización de búsqueda.

Historias de usuario:

Buscar productos adecuados
Postularse a ellos



## 12. Dashboard del cliente

Incluye:

Score crediticio
Datos financieros
Historial descargable

Aporte: visibilidad financiera.

Historias de usuario:

Consultar estado financiero
Descargar historial

