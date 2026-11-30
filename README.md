# GymTrack — Página web

> **Tu gimnasio. Tu visión. Otro nivel.**

**GymTrack** es un ecosistema tecnológico **B2B2C** diseñado para modernizar la administración y la experiencia de usuario en gimnasios locales y medianos.

El sistema integra una **plataforma web administrativa**, una **aplicación móvil**, servicios backend y un **módulo físico IoT basado en tecnología RFID** para automatizar el control de acceso al gimnasio.

La **página web** es la herramienta principal para los dueños de los gimnasios: les permite conocer y contratar el servicio de GymTrack (modelo SaaS), gestionar a sus usuarios, registrar pagos, administrar membresías y diseñar rutinas de entrenamiento. Por su parte, los usuarios finales utilizan la **aplicación móvil** para consultar el estado de su membresía, visualizar las rutinas asignadas y registrar su progreso, accediendo físicamente al gimnasio mediante una credencial RFID.

El sistema busca centralizar los principales procesos del gimnasio en un único ecosistema tecnológico, conectando la administración web, el control de acceso IoT y la experiencia deportiva móvil del usuario.

> **Este repositorio contiene solo la página web:** el backend en Java Spring Boot, que expone la API REST y a la vez sirve la página (HTML, CSS y JavaScript). La aplicación móvil consume esta misma API y se trabaja en un repositorio aparte ([GTApp](https://github.com/JoseOE/GTApp)).

🌐 **Página y API publicadas (Render):** **https://gtweb.onrender.com**

Ahí funciona todo: la página principal, el catálogo, el registro, el inicio de sesión, el panel y la API que usa la app móvil (ver [Despliegue](#-despliegue)).

📄 **Versión estática (GitHub Pages):** https://joseoe.github.io/GTWeb/

GitHub Pages solo sirve archivos estáticos, así que ahí funcionan la página principal, el formulario de contacto, el mapa y los enlaces de WhatsApp. El catálogo de soluciones, el registro, el inicio de sesión y el panel necesitan el backend: úsalos desde Render o en local (ver [Ejecución local paso a paso](#-ejecución-local-paso-a-paso)).

## Contenido

- [La página web](#-la-página-web)
- [Ejecución local paso a paso](#-ejecución-local-paso-a-paso)
- [Variables de entorno](#-variables-de-entorno)
- [Despliegue](#-despliegue)
- [Problemas comunes](#-problemas-comunes)
- [Estructura del proyecto](#-estructura-del-proyecto)
- [API](#-api)
- [Seguridad y sesiones](#-seguridad-y-sesiones)
- [Suscripción a GymTrack](#-suscripción-a-gymtrack)
- [Correos de la cuenta](#-correos-de-la-cuenta)
- [Tienda](#-tienda)
- [Control de acceso RFID](#-control-de-acceso-rfid)
- [Contexto del proyecto](#problemática)
- [Equipo y sprints](#-equipo-y-flujo-de-trabajo)
- [Negocios Electrónicos · Tema 3 (análisis, evidencias y decisiones)](docs/negocios-electronicos-tema3.md)
- [SGSI · NMX-I-27001-NYCE-2015 / ISO 27001 (riesgos, declaración de aplicabilidad, incidentes)](docs/iso27001/README.md)

---

## 💻 La página web

| Página | Qué hace |
|---|---|
| `index.html` | Página principal: menú de secciones, slider, "Nosotros", ecosistema, catálogo de soluciones (desde MongoDB Atlas) con cotizador por volumen, franja de WhatsApp y ubicación con mapa y ruta. |
| `contacto.html` | Formulario de contacto: el mensaje llega al Gmail del equipo mediante EmailJS. |
| `registro.html` | Crear cuenta de dueño de gimnasio. |
| `verificar.html` | Verificar el correo con el código de 6 dígitos o con el botón del correo. |
| `login.html` | Iniciar sesión; incluye "¿Olvidaste tu contraseña?". |
| `recuperar.html` y `restablecer.html` | Pedir un enlace por correo y crear una contraseña nueva. |
| `bienvenido.html` | Panel del gimnasio: datos del gimnasio, miembros, pagos, máquinas, rutinas y la tienda (mostrador, ventas, productos y planes). Su código está en `js/panel/`, un archivo por pestaña, cargados en orden. |
| `cuenta.html` | Mi cuenta: cambiar contraseña y correo. |
| `tienda.html` | Tienda del gimnasio para sus miembros: planes, productos, categorías y búsqueda. |
| `producto.html` | Detalle de un producto o plan: presentación, sabor, precio, stock y cantidad. |
| `checkout.html` | Pagar: resumen, recoger en el gimnasio y forma de pago. |
| `confirmacion.html` · `pedidos.html` | Confirmación del pedido y "Mis pedidos" con estado y recibo. |
| `regreso-app.html` | Puente de regreso a la app después de pagar en Stripe o PayPal: reenvía a `gymtrack://` o `exp://` con lo que agregó el proveedor. |

---

## 🚀 Ejecución local paso a paso

La página y su API se levantan juntas con un solo comando. No hace falta instalar Node.js ni nada de la aplicación móvil.

### 1. Requisitos previos

| Requisito | Para qué | Cómo comprobarlo |
|---|---|---|
| **Java 17** (JDK) | Ejecutar Spring Boot | `java -version` |
| **Maven 3.9+** | Descargar dependencias y levantar el proyecto | `mvn -version` |
| **Git** | Clonar el repositorio | `git --version` |
| Internet | MongoDB Atlas, librerías de la página y la primera descarga de dependencias | — |

> Descargas: Java 17 en https://adoptium.net y Maven en https://maven.apache.org/download.cgi (agrega la carpeta `bin` de Maven al `PATH`).

### 2. Clonar el repositorio

```bash
git clone https://github.com/JoseOE/GTWeb.git
```

```bash
cd GTWeb
```

### 3. Crear el archivo `.env`

Las contraseñas no se guardan en el código: se leen de un archivo `.env` en la raíz del proyecto (junto a `pom.xml`). Cópialo desde la plantilla.

En PowerShell (Windows):

```powershell
Copy-Item .env.example .env
```

En Git Bash, macOS o Linux:

```bash
cp .env.example .env
```

Después abre `.env` y rellena los valores (ver [Variables de entorno](#-variables-de-entorno)):

```properties
MONGODB_URI=mongodb+srv://<usuario>:<contraseña>@<cluster>.mongodb.net/gymtrackdb?retryWrites=true&w=majority
BREVO_API_KEY=<api key de Brevo>
MAIL_USERNAME=<correo>@gmail.com
```

> `.env` está en `.gitignore`: nunca se sube a GitHub. Pide al equipo los datos de MongoDB Atlas y de la cuenta de Brevo de GymTrack.

### 4. Levantar la página

Desde la carpeta del proyecto:

```bash
mvn spring-boot:run
```

La primera vez tarda un poco más porque Maven descarga las dependencias. Cuando la consola muestre `Started GymTrackApplication`, abre:

👉 **http://localhost:8080**

*(También puedes abrir el proyecto en IntelliJ IDEA o VS Code y ejecutar la clase `GymTrackApplication.java`; ejecútala con la carpeta del proyecto como directorio de trabajo para que encuentre el `.env`).*

Para detener el servidor presiona **Ctrl + C** en la terminal.

> El catálogo de módulos de la portada (colección `servicios`) se sincroniza solo al arrancar: agrega los que falten y actualiza los textos de los que ya existen, así que no hay que borrarlo a mano después de cambiarlos en `GymTrackApplication`.

### 5. Flujo de prueba sugerido

1. **Página principal:** recorre el menú, el slider, "Nosotros", el catálogo (abre un servicio y prueba el cotizador y el botón de WhatsApp) y el mapa con "Cómo llegar".
2. **Contacto:** en `contacto.html` envía un mensaje de prueba.
3. **Registro:** crea una cuenta en `registro.html`; llegará un código de 6 dígitos a tu correo.
4. **Verificación:** escribe el código en `verificar.html` (o usa el botón del correo).
5. **Login y panel:** inicia sesión y registra tu gimnasio, miembros, pagos, máquinas y rutinas en el panel.
6. **Mi cuenta:** desde el panel prueba cambiar la contraseña y el correo.
7. **Recuperación:** cierra sesión y usa "¿Olvidaste tu contraseña?".
8. **Pruebas automáticas:** con Spring y MongoDB levantados, `cd pruebas && npm install && npm run todas` recorre estos flujos de punta a punta (ver [pruebas/README.md](pruebas/README.md)). En GitHub, cada PR a `main` corre lo mismo contra un MongoDB de prueba (`.github/workflows/ci.yml`).

### Opcional: cambiar el puerto

Si el puerto 8080 está ocupado:

```powershell
mvn spring-boot:run "-Dspring-boot.run.arguments=--server.port=8081"
```

### Opcional: ver solo el diseño (sin backend)

Para revisar HTML y CSS sin Java ni base de datos, sirve la carpeta `static` con cualquier servidor estático, por ejemplo:

```bash
python -m http.server 5500 --directory src/main/resources/static
```

Y abre http://localhost:5500. **Ojo:** así no funcionan el catálogo, el registro, el login ni el panel, porque dependen de la API.

---

## 🔧 Variables de entorno

| Variable | ¿Obligatoria? | Para qué sirve |
|---|---|---|
| `MONGODB_URI` | **Sí** | Conexión a MongoDB Atlas (usuario, contraseña y cluster). |
| `BREVO_API_KEY` | No* | Llave de la API de Brevo, que envía los correos de la cuenta. Se genera en Brevo → **SMTP & API → API Keys**. |
| `MAIL_USERNAME` | No* | Correo remitente. Debe estar verificado en Brevo → **Senders, Domains & Dedicated IPs**. |
| `APP_URL` | No | Dirección con la que se arman los enlaces de los correos. Por defecto `http://localhost:8080`; en Render debe ser `https://gtweb.onrender.com`. |
| `PORT` | No | Puerto del servidor. Por defecto `8080`; Render lo asigna solo. |
| `EXIGIR_TOKEN` | No | `true` para que toda la API exija el token de sesión. Por defecto `false` mientras la app móvil se actualiza (ver [Seguridad y sesiones](#-seguridad-y-sesiones)). |
| `PAGOS_MODO` | No | `sandbox` para cobrar con las APIs reales de Stripe, PayPal y Openpay en su modo de prueba (lo que usa Render). Por defecto `simulado`: los simuladores internos, sin llaves, solo para las pruebas del CI. Ver [Pagos con Stripe, PayPal y Paynet](#pagos-con-stripe-paypal-y-paynet-sandbox). |
| `STRIPE_SECRET_KEY` · `STRIPE_PUBLISHABLE_KEY` | Con `sandbox` | Llaves de prueba de Stripe (`sk_test_…`, `pk_test_…`). |
| `PAYPAL_CLIENT_ID` · `PAYPAL_CLIENT_SECRET` · `PAYPAL_MODO` | Con `sandbox` | App de Sandbox de developer.paypal.com. `PAYPAL_MODO=sandbox`. |
| `OPENPAY_MERCHANT_ID` · `OPENPAY_PRIVATE_KEY` · `OPENPAY_PUBLIC_KEY` · `OPENPAY_MODO` | Con `sandbox` | Llaves del sandbox de Openpay (Paynet). `OPENPAY_MODO=sandbox`. |
| `EXIGIR_CONSENTIMIENTO_APP` | No | `true` para exigir también en la app la aceptación de los términos de compra al pagar. En la web se exige siempre. Por defecto `false` hasta que GTApp lo mande (ver "Compras conforme a la ley"). |
| `ADMIN_EMAIL` · `ADMIN_PASSWORD` | No | La cuenta del equipo de GymTrack para el [panel de administración](#-panel-de-administración). Sin las dos no hay administrador. |

\* Sin `BREVO_API_KEY` y `MAIL_USERNAME` la página funciona igual: los códigos de verificación y los enlaces de recuperación se escriben en la consola en lugar de enviarse.

> Los correos salen por la API HTTP de Brevo y no por SMTP porque Render bloquea los puertos SMTP salientes en todos sus planes.

---

## 🚢 Despliegue

| Qué | Dónde | Cómo se publica |
|---|---|---|
| Página completa + API | [Render](https://gtweb.onrender.com) | Imagen de Docker construida con el `Dockerfile` del repositorio (Maven compila el jar y la imagen final solo lleva el JRE 17). Las variables de entorno se definen en el panel de Render. |
| Página estática | [GitHub Pages](https://joseoe.github.io/GTWeb/) | El workflow `.github/workflows/deploy-pages.yml` publica `src/main/resources/static` cada vez que llegan cambios a esa carpeta en `main`. |

Para probar la imagen de Docker en local:

```bash
docker build -t gtweb .
```

```bash
docker run --env-file .env -p 8080:8080 gtweb
```

---

## 🩺 Problemas comunes

| Síntoma | Solución |
|---|---|
| `Could not resolve placeholder 'MONGODB_URI'` al arrancar | Falta el `.env` o no está en la raíz del proyecto. Ejecuta `mvn spring-boot:run` desde la carpeta donde está `pom.xml`. |
| El catálogo dice "no está disponible" o la consola muestra *timeout* con MongoDB | Revisa tu conexión y que tu IP esté permitida en MongoDB Atlas → **Network Access**. |
| `Port 8080 was already in use` | Cierra el otro programa que usa el puerto o [cambia el puerto](#opcional-cambiar-el-puerto). |
| `mvn` no se reconoce como comando | Maven no está instalado o su carpeta `bin` no está en el `PATH`. |
| No llega el código de verificación | Revisa spam. Confirma que `BREVO_API_KEY` sea válida y que `MAIL_USERNAME` esté verificado como remitente en Brevo. La consola indica si el correo no se pudo enviar. |
| El botón del correo abre `localhost` y no carga | Es normal en local: los enlaces apuntan a la computadora donde corre la página. En otro equipo usa el código de 6 dígitos. |
| Cambié HTML/CSS/JS y no se ve el cambio | Detén el servidor (Ctrl + C), vuelve a ejecutarlo y recarga con Ctrl + F5. |

---

## 📁 Estructura del proyecto

```plaintext
GTWeb/
├── pom.xml                       # Dependencias y build (Maven)
├── .env.example                  # Plantilla de variables (copiar como .env)
├── Dockerfile                    # Imagen para desplegar en Render
├── .github/workflows/            # Revisión de cada PR y publicación de la parte estática en GitHub Pages
├── pruebas/                      # Pruebas de punta a punta (Node)
├── hardware/acceso-rfid/         # Firmware del lector RFID (LILYGO T-SIM7070G + YRM1004)
└── src/main/
    ├── java/com/gymtrack/
    │   ├── GymTrackApplication.java   # Arranque y datos iniciales del catálogo
    │   ├── config/                    # CORS para la app móvil
    │   ├── controller/                # Endpoints REST (/api/...)
    │   ├── model/                     # Documentos de MongoDB
    │   ├── repository/                # Acceso a MongoDB (Spring Data)
    │   ├── service/                   # Correos, cuenta, cobranza, push y la tienda (catálogo, carrito, pedidos, simuladores)
    │   └── util/                      # Contraseñas (BCrypt), códigos y tokens
    └── resources/
        ├── application.properties     # Configuración (lee el .env)
        ├── templates/correos/         # Plantillas HTML de los correos
        └── static/                    # La página web
            ├── *.html
            ├── terminos.html · privacidad.html  # Términos de compra y aviso de privacidad
            ├── css/                   # Estilos de la marca
            ├── js/                    # Slider, catálogo, mapa, tienda, reseñas, páginas legales y utilidades de la cuenta
            │   └── pagos/             # Un archivo por forma de pago del checkout (simuladores)
            ├── img/pagos/             # Logos de las formas de pago y de las tiendas (SVG)
            └── fonts/                 # Tipografías autoalojadas
```

---

## 🔌 API

### Cuenta (página y app)

| Método | Ruta | Uso |
|---|---|---|
| GET | `/api/servicios` · `/api/servicios/{id}` | Catálogo de soluciones |
| POST | `/api/users/register` | Crear cuenta (dueño desde la página; miembro desde la app con `role: "member"`) |
| POST | `/api/users/login` | Iniciar sesión → la cuenta y su `token` de sesión |
| POST | `/api/users/logout` | Cerrar la sesión del token que llega (`Authorization: Bearer`) |
| GET | `/api/users/{id}/me` | Estado vigente de la cuenta y su gimnasio |
| POST | `/api/cuenta/verificar` · `/api/cuenta/verificar/reenviar` | Verificar el correo · pedir otro código |
| POST | `/api/cuenta/recuperar` · `/api/cuenta/restablecer` | Enlace de recuperación · guardar contraseña nueva |
| POST | `/api/cuenta/contrasena` | Cambiar contraseña (Mi cuenta) |
| POST | `/api/cuenta/correo` · `/api/cuenta/correo/confirmar` | Cambiar correo con código |

### Panel del gimnasio (página)

| Método | Ruta | Uso |
|---|---|---|
| POST · GET | `/api/gyms` · `/api/gyms/{id}` | Registrar y consultar el gimnasio |
| POST | `/api/gyms/{id}/codigo` | Generar un código de invitación nuevo (invalida el anterior) |
| GET · POST | `/api/gyms/{gymId}/members` | Miembros y solicitudes; alta directa desde recepción |
| PATCH · DELETE | `/api/gyms/{gymId}/members/{userId}` | Aprobar, dar de baja o reactivar · desvincular |
| GET · POST | `/api/gyms/{gymId}/members/{userId}/payments` | Pagos de cada miembro |
| GET · POST | `/api/gyms/{gymId}/machines` · PUT · DELETE `/api/machines/{id}` | Máquinas del gimnasio |
| GET · POST | `/api/gyms/{gymId}/machines/catalogo` | Catálogo de 46 máquinas por categoría (Pecho, Espalda, Hombro, Bíceps, Tríceps, Pierna, Glúteo, Core, Cardio, Multifuncional, Peso libre), cada una con sus ejercicios. `POST {nombre, ejercicios: [nombres]}` la agrega con los ejercicios elegidos, o completa la que ya tenía. Los datos están en `src/main/resources/catalogo-maquinas.json`. Cada ejercicio trae su ilustración (un maniquí 3D en la posición inicial y la final; algunos con un cuadro intermedio o uno solo) de [open-exercise-illustrations](https://github.com/hitmanrepo/open-exercise-illustrations) (CC0, dominio público), servida por jsDelivr y fijada a un commit; `GET …/machines` se la pone también a los ejercicios del gimnasio con el mismo nombre (sin importar acentos ni mayúsculas), con otra forma de decirlo ("Prensa a 45°", "Remo en polea baja") o con un nombre parecido ("Curl femoral" → "Curl femoral sentado"), y ya no muestra las fotos anteriores |
| GET · POST | `/api/gyms/{gymId}/routines` · PUT · DELETE `/api/routines/{id}` | Rutinas del gimnasio |

### App móvil

| Método | Ruta | Uso |
|---|---|---|
| GET | `/api/gyms/directory` | Gimnasios que aceptaron aparecer en la app |
| GET | `/api/gyms/lookup?codigo=...` | Vista previa del gimnasio antes de unirse |
| POST | `/api/users/{userId}/membership/join` · `/leave` | Solicitar unirse con el código · salirse del gimnasio |
| PUT | `/api/users/{id}/push-token` | Registrar el token de Expo para las notificaciones push |
| GET | `/api/users/{userId}/routines` · `/api/users/{userId}/machines` | Rutinas y máquinas de su gimnasio |
| GET · POST · DELETE | `/api/users/{userId}/workouts` · `/{workoutId}` | Historial y registro de entrenamientos |
| GET | `/api/users/{userId}/workouts/stats` | Estadísticas de la pestaña Progreso |

Las notificaciones push (solicitud aprobada, pago por vencer, membresía vencida) se envían por el servicio de push de Expo.

---

## 🔐 Seguridad y sesiones

- **La sesión.**
  - `POST /api/users/login` y `POST /api/cuenta/verificar` devuelven un `token` al azar, que vale 30 días.
  - La página lo guarda (`js/sesion.js`) y lo manda en cada llamada a `/api/` como `Authorization: Bearer <token>`.
  - En la base solo queda su huella SHA-256 (colección `sesiones`). Quien lea la base no puede usar las sesiones.
- **La identidad sale del token, no del cliente.** Con token, el servidor llena él mismo el `X-User-Id` que usan las rutas. Si la página manda otro, responde 403.
- **Quién puede qué.** `SesionFilter` revisa, además de la sesión:
  - que el gimnasio de la ruta sea del dueño que llama (miembros, pagos, código, rutinas, máquinas, productos, planes, mostrador y ventas);
  - que cada cuenta (`/api/users/{id}/...`) sea de quien llama.

  La tienda, los recibos y los simuladores lo revisan en `AccesoService`.
- **Al cerrar o cambiar la contraseña.**
  - "Cerrar sesión" invalida el token en el servidor.
  - Restablecer la contraseña cierra todas las sesiones de la cuenta.
  - Cambiarla desde "Mi cuenta" cierra las demás y deja abierta la actual.
- **Al verificar el correo** se entra directo al panel: verificar demuestra que el correo es suyo.
- **Al registrarse** solo se aceptan nombre, correo, contraseña y `role`. Lo demás (fecha de corte, plan, gimnasio) nunca viene del cliente.
- **El detalle de un gimnasio.** `GET /api/gyms/{id}` le da todo a su dueño. A cualquier otro le da solo lo público, sin el código de acceso ni los datos internos de la tienda.

**Transición de la app móvil.**

- Mientras la app no mande el token, `EXIGIR_TOKEN=false` deja que las rutas que comparte con la página sigan aceptando el `X-User-Id` de siempre.
- Las rutas que solo usa el panel exigen token desde ya:
  - gimnasio y su código;
  - miembros y alta de pagos;
  - rutinas y máquinas (crear, editar, borrar);
  - productos, planes y mostrador;
  - ventas y "Simular pago en tienda".
- Para terminar la transición, la app debe:
  1. guardar el `token` que devuelven `/api/users/login` y `/api/users/register` (los miembros entran directo);
  2. mandarlo en cada llamada (`Authorization: Bearer <token>`) y llamar a `/api/users/logout` al salir;
  3. con eso publicado, poner `EXIGIR_TOKEN=true` en Render.

  Hasta entonces, las rutas de la app siguen tan abiertas como antes. La app ya manda el token (GTApp `lib/api.ts`), así que falta el paso 3.

**Cabeceras de seguridad.** `CabecerasSeguridadFilter` las agrega a toda respuesta:
- `Content-Security-Policy`: scripts, estilos y fuentes solo de este sitio y de los CDN que usan las páginas; `connect-src` solo al router de OSRM del mapa y a Google Analytics; `frame-ancestors 'none'`.
- `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` y `Referrer-Policy`.
- `Permissions-Policy`: cámara y ubicación solo en este sitio.
- `Strict-Transport-Security` cuando llega por HTTPS.
- `Cache-Control: no-store` en la API.

Un CDN o un servicio nuevo en una página se agrega a la CSP, o el navegador lo bloquea (aparece en la consola).

**Bitácora de seguridad.** Los inicios de sesión (correctos, fallidos y frenados), los cambios de contraseña y correo, los accesos negados (403) y las acciones del dueño en el panel quedan en la colección `bitacora` con la IP y el dispositivo. Se borran solos a los 180 días.
- Las acciones del panel las anota `BitacoraFilter`, una regla por ruta.
- El dueño la ve en **Panel → Seguridad → Bitácora** (`GET /api/gyms/{gymId}/bitacora?limite=100`): lo de su gimnasio y su propia cuenta, no los inicios de sesión de sus miembros.

**Respaldo y dependencias.**
- `.github/workflows/respaldo.yml` respalda la base cada día, cifrada. Necesita los secretos `MONGODB_URI` y `RESPALDO_CLAVE` en GitHub (ver [Operación del SGSI](docs/iso27001/06-operacion.md#respaldos-a1231)).
- `.github/dependabot.yml` abre PRs con las actualizaciones de seguridad.

Cómo se aplica la norma NMX-I-27001-NYCE-2015 (ISO 27001) a todo esto: [docs/iso27001](docs/iso27001/README.md).

---

## 🛡 Panel de administración

El equipo de GymTrack entra en `login.html` con la cuenta de administrador y llega a `admin.html`. Ve toda la plataforma:

- **Resumen:** gimnasios, dueños, miembros, lo cobrado por suscripciones (este año y este mes), las suscripciones al día, las reseñas buenas y malas, las malas más recientes y lo que cada gimnasio le ha pagado a GymTrack.
- **Gimnasios:** cada uno con su dueño, sus miembros, su suscripción (estado, plan y lo pagado) y sus calificaciones.
- **Datos reales o Ejemplo:** Resumen y Suscripciones tienen un selector. **Ejemplo** muestra cómo irían los ingresos desde diciembre de 2024, por mes y por año, y la ganancia estimada. Sus gimnasios y pagos son inventados y llevan la etiqueta «Ejemplo». Se calculan al momento con los precios actuales y las reglas reales de cobro (`EjemploIngresosService`), sin leer ni guardar pagos en la base. Al abrir otra pestaña del navegador se ven los datos reales.
- **Las ventas de cada gimnasio no aparecen.** Son ingresos del gimnasio, no de GymTrack: solo las ve su dueño, y `/api/admin` no las consulta ni las envía.
- **Cuentas:** dueños, miembros y administradores, con su gimnasio, su alta y su último acceso. Nunca contraseñas.
- **Reseñas y opiniones:** todas, buenas (4–5★), regulares (3★), malas (1–2★) y ocultas, con quién las escribió y su correo. Se filtran por tipo, calificación, estado, gimnasio y texto. **Ocultar** saca una reseña del promedio del producto, o una opinión del carrusel de la portada; su autor la sigue viendo. **Volver a mostrar** la regresa.
- **Bitácora:** la de todos los gimnasios.

**La cuenta.**
- No se registra en la página. Spring la crea, o la pone al día, al arrancar con `ADMIN_EMAIL` y `ADMIN_PASSWORD`. La contraseña debe tener 8 caracteres o más, con letra, número y símbolo.
- Para cambiarla, cambia la variable en Render y reinicia. Desde la página no se cambia ni se recupera por correo.
- Si `ADMIN_EMAIL` ya es la cuenta de un dueño o un miembro, no se convierte en administrador.

**La seguridad.**
- Su sesión dura 8 horas (las demás, 30 días).
- `/api/admin/**` exige su token. `SesionFilter` y `AdminController` revisan las dos veces que el rol sea `admin`.
- Registrarse pidiendo `role: "admin"` da una cuenta de dueño normal.
- Sus inicios de sesión, lo que oculta o muestra y los intentos de entrar sin permiso quedan en la bitácora.

| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/api/admin/resumen` | Totales de la plataforma y lo cobrado por suscripciones |
| GET | `/api/admin/gimnasios` | Gimnasios con dueño, miembros, suscripción y calificaciones |
| GET | `/api/admin/usuarios` | Todas las cuentas, sin contraseñas |
| GET | `/api/admin/resenas` | Reseñas de productos y opiniones de gimnasios, ocultas incluidas |
| POST | `/api/admin/resenas/{id}/visibilidad` | `{oculta: true|false}` |
| POST | `/api/admin/opiniones/{id}/visibilidad` | `{oculta: true|false}` |
| GET | `/api/admin/bitacora?limite=500` | Bitácora de toda la plataforma |

Pruebas: `pruebas/admin.mjs`.

---

## 💳 Suscripción a GymTrack

Cada gimnasio paga a GymTrack por usar la plataforma (panel, tienda, app de sus socios y control de acceso).

| | |
|---|---|
| **Planes** | Anual (cubre hasta el 31 de diciembre) o mensual (hasta el último día del mes). Así todos renuevan en las mismas fechas. |
| **Precios de arranque** | $4,990 al año o $499 al mes, con IVA incluido. El equipo los cambia en su panel (pestaña **Suscripciones**). |
| **Proporcional** | Quien entra a medio periodo paga solo los días que faltan. Si quedan menos de 31 días del año (o 5 del mes), el pago cubre también el periodo siguiente completo. |
| **Cómo se paga** | En línea, desde la pestaña **Suscripción** del panel del dueño: tarjeta (Stripe Checkout) o PayPal, en su modo de prueba. Se puede renovar desde 45 días antes de vencer. |
| **Avisos** | Aviso en el panel 30 días antes y correos a 30, 7 y 1 día de vencer, y el día que el panel queda en solo lectura. |
| **Al vencer** | 7 días de gracia (configurable). Después el panel queda en **solo lectura**: se puede ver todo, pero los cambios (`POST/PUT/PATCH/DELETE` en `/api/gyms/{id}/...`) responden `402` con `suscripcionVencida: true` hasta renovar. La puerta, la tienda y la app de los socios siguen funcionando. |
| **Gimnasios existentes** | Al desplegar, los que ya existían quedan con **cortesía hasta el 31 dic 2026**. Uno nuevo empieza sin pagar y tiene los días de gracia para activar su suscripción. |
| **Cortesía** | El equipo puede dar días sin cobro a un gimnasio (demos, acuerdos) desde Suscripciones. |

| Método | Ruta | Para qué |
|---|---|---|
| GET | `/api/gyms/{gymId}/suscripcion` | Estado, precios, lo que pagaría con cada plan y sus pagos (dueño) |
| POST | `/api/gyms/{gymId}/suscripcion/stripe/sesion` | `{plan, returnUrl, cancelUrl}` → página de pago de Stripe |
| POST | `/api/gyms/{gymId}/suscripcion/paypal/orden` | `{plan, returnUrl, cancelUrl}` → página de PayPal |
| POST | `/api/gyms/{gymId}/suscripcion/pagar` | `{plan, metodo: tarjeta|paypal, datos}`: cobra y extiende la suscripción |
| GET | `/api/admin/suscripciones` | Todos los gimnasios, lo cobrado y los últimos pagos (equipo) |
| GET | `/api/admin/suscripciones/ejemplo` | Lo mismo con gimnasios inventados, más la ganancia estimada por mes y por año (equipo) |
| PUT | `/api/admin/suscripciones/precios` | `{anual, mensual, diasGracia}` |
| POST | `/api/admin/suscripciones/{gymId}/cortesia` | `{hasta: "2027-01-31"}` |

**Ganancia estimada del ejemplo:** lo cobrado, menos el IVA incluido en los precios (16%), la comisión de tarjeta nacional de [Stripe México](https://stripe.com/mx/pricing) (3.6% + $3 por pago, sin su IVA) y $1,500 al mes de infraestructura, una cifra aproximada. No descuenta sueldos, publicidad ni impuestos sobre la renta. Los supuestos están en `EjemploIngresosService` y el panel los muestra.

Prueba de punta a punta: `pruebas/suscripciones.mjs`.

## 📧 Correos de la cuenta

Se envían por la API HTTP de Brevo con plantillas HTML (Thymeleaf). Los códigos se guardan cifrados en MongoDB Atlas y se borran solos al vencer.

| Correo | Cuándo llega |
|---|---|
| Código de verificación | Al registrarse en la página (vence en 15 min; máximo 5 intentos). |
| Bienvenida | Al verificar la cuenta. |
| Restablecer contraseña | Desde "¿Olvidaste tu contraseña?" (enlace de un solo uso, vence en 30 min). |
| Tu contraseña cambió | Al restablecerla o cambiarla en Mi cuenta. |
| Código para el correo nuevo · aviso al anterior | Al cambiar el correo en Mi cuenta. |
| Solicitud aprobada · pago por vencer · membresía vencida | Avisos de la membresía para los miembros del gimnasio. |
| Compra confirmada (con el recibo en PDF) | Al pagarse una compra de un miembro: tienda, app o mostrador. |
| Ficha de pago Paynet (con la ficha en PDF) | Al elegir pagar en efectivo en tiendas. |
| Recibimos tu pago (con el recibo en PDF y push) | Al pagarse una ficha Paynet. |
| Recibo de membresía (con el recibo en PDF) | Al registrar un pago a mano en el panel. |

> Las cuentas creadas desde la app móvil entran sin verificar el correo, porque la app todavía no tiene esa pantalla.

> **Alta en recepción.** En "Mis Usuarios → Agregar usuario" el dueño solo escribe el correo y un nombre de usuario (de 3 a 40 caracteres). El nombre de usuario es la contraseña temporal: el miembro entra a la app con su correo y ese nombre, tal cual, y la app le pide crear su propia contraseña con un código que le llega al correo. La cuenta queda con `contrasenaTemporal: true`, que viene en el login, en `/api/users/{id}/me` y en la lista de miembros. La tienda y Mi cuenta le muestran al miembro un aviso para cambiarla; al cambiarla o restablecerla vuelve a `false`. La app móvil debe leer el mismo campo para pedir el cambio.

---

## 🛒 Tienda

Cada gimnasio tiene su propia tienda: el dueño da de alta productos (scoops y botes de proteína, preentreno, aguas, chicles, barras…) y planes de membresía desde el panel. Los miembros compran desde la página (la app GTApp se conecta después) y el dueño vende en mostrador. Los pagos son **100 % simulados** (Stripe, Paynet y PayPal de prueba, más efectivo).

```plaintext
 Página web / App GTApp              Spring Boot (gtweb)                          MongoDB Atlas
 ───────────────────────   /api/...  ─────────────────────────────────────────    ─────────────────────────
  panel, tienda, checkout ─────────▶  CatalogoService · EscaparateService    ───▶  productos (variantes,
  mostrador, ventas                   CarritoService · MostradorService             existencias, apartadas)
                                      PedidoService · InventarioService            carritos · pedidos
                                      Simuladores (Stripe, Paynet, PayPal)          contadores · pagos
                                      BillingService · recibos · correos · push     imágenes · ordenes_paypal
```

- **Todo en un solo servicio.** Catálogo, carrito, pedidos, inventario y simuladores de pago viven en Spring y MongoDB. No hay un segundo servicio que despertar ni una base aparte.
- **Multi-gimnasio.** Cada producto, carrito y pedido lleva su `gymId`; un gimnasio nuevo vende desde su primer producto, sin preparar nada.
- **Precios en MXN con IVA incluido** (IVA 16 %): el IVA se desglosa del total (`iva = total − total / 1.16`).
- **Ids con el formato de Medusa** (`prod_…`, `variant_…`, `cart_…`, `order_…`): los productos y pedidos migrados conservan su id, así que siguen funcionando los recibos, los enlaces y el ticket guardado en el navegador.

### Inventario

Cada variante guarda `existencias` y `apartadas`; `disponible = existencias − apartadas`.

| Movimiento | Cuándo | Efecto |
|---|---|---|
| Apartar | Cobro en la tienda o la app (también una ficha Paynet pendiente) | disponible −, apartadas + |
| Descontar | Venta de mostrador en efectivo, tarjeta o PayPal (se entrega en el acto) | disponible −, existencias − |
| Devolver | Pago rechazado, ficha vencida o cancelada, pedido reembolsado | Regresa lo que el pedido tomó |

- **Atómico.** Cada movimiento es un `findAndModify` condicionado a `disponible >= cantidad`. Si dos personas compran la última pieza a la vez, solo una pasa; la otra recibe 409 "Ya no hay suficientes piezas de «…»". Un pedido de varias partidas toma todo o nada.
- **Una sola vez.** El pedido guarda qué tomó (`Pedido.inventario`) y su estado (`apartado`, `descontado`, `devuelto`); devolverlo cambia ese estado primero, así que nunca se devuelve dos veces.

### De dónde viene la tienda

La tienda empezó en Medusa.js con PostgreSQL y se migró a MongoDB en 2026 (PRs #38 a #42). La migración ya se hizo y su código se quitó (`MigracionMedusaService`); los pedidos y productos de entonces conservan su id y sus recibos.

### API de la tienda

Todas las rutas de la tienda identifican a quien llama con el encabezado **`X-User-Id`**: el `userId` que la página guarda al iniciar sesión. El servidor comprueba que ese usuario sea el dueño del gimnasio, o el comprador del pedido que pide. Los errores siempre llegan como `{"error": "..."}`.

**Catálogo del dueño (panel)**

| Método | Ruta | Uso |
|---|---|---|
| GET · POST | `/api/gyms/{gymId}/productos` | Listar · crear productos |
| GET · PUT · DELETE | `/api/gyms/{gymId}/productos/{id}` | Ver · editar · eliminar un producto |
| GET · POST | `/api/gyms/{gymId}/planes` | Listar · crear planes de membresía |
| PUT · DELETE | `/api/gyms/{gymId}/planes/{id}` | Editar · eliminar un plan |
| GET | `/api/gyms/{gymId}/planes/presets` | Planes sugeridos con el precio calculado desde la cuota mensual |
| POST | `/api/gyms/{gymId}/imagenes` | Subir una foto `{"dataUrl": "data:image/jpeg;base64,..."}` → `{id, url}` |
| GET | `/api/imagenes/{id}` | Ver la foto (pública, en caché un año) |
| POST | `/api/gyms/{gymId}/members/{userId}/payments` | Registrar un pago a mano; acepta `planId` para usar la duración de un plan |
| GET | `/api/gyms/{gymId}/payments?limite=12` · `?desde=AAAA-MM-DD&limite=500` | Pagos de todo el gimnasio, del más reciente al más viejo, con el nombre del miembro y `orderId` si vino de un pedido (solo el dueño). Lo usan "Últimos pagos" y el Resumen |

**Tienda del miembro (página y app)**

| Método | Ruta | Uso |
|---|---|---|
| GET | `/api/tienda/{gymId}/productos?categoria=&q=` | Planes y productos publicados (los planes primero, los destacados arriba) |
| GET | `/api/tienda/{gymId}/productos/{id}` | Detalle con variantes, precio vigente y `disponible` |
| GET · POST · DELETE | `/api/tienda/carrito` | Ver el carrito ya revisado · abrirlo · vaciarlo |
| POST | `/api/tienda/carrito/items` | Agregar `{"varianteId", "cantidad"}` |
| PATCH · DELETE | `/api/tienda/carrito/items/{id}` | Cambiar la cantidad `{"cantidad"}` (0 la quita) · quitar |
| POST | `/api/tienda/carrito/checkout` | Pagar `{"metodo", "datos", "totalVisto", "consentimiento"}` y devolver el pedido |
| GET | `/api/tienda/pedidos` · `/api/tienda/pedidos/{orderId}` | Mis pedidos · un pedido |

Todas las rutas del carrito aceptan `?canal=web` (por defecto) o `?canal=app`, y cada canal tiene su carrito.

- **Ver la tienda.** Pueden verla los miembros del gimnasio (aun con la solicitud pendiente) y su dueño, como vista previa.
- **Comprar.** Solo pueden comprar los miembros con estado `active` o `inactive`.

Respuestas de `/checkout`:

- **200**: el pedido.
- **409**: el carrito cambió desde que la persona lo vio (algo se agotó, se ocultó o cambió de precio). Trae `avisos` y `carrito` ya corregido, y no se cobra nada.
- **402**: el simulador rechazó el pago, con su mensaje. Las piezas regresan al inventario y el carrito queda igual.
- **409 "Tu pago ya se está procesando"**: el mismo carrito ya se está cobrando (doble clic o dos dispositivos). Solo el primero cobra.
- **400 / 409 de consentimiento**: faltó aceptar los términos o la advertencia sanitaria (400), o se aceptó una versión vieja de los términos (409). Ver "Compras conforme a la ley".

**Carrito** (lo que reciben la página y la app):

```json
{
  "id": "cart_...", "gymId": "...", "canal": "web", "articulos": 3,
  "subtotal": 1550.86, "iva": 248.14, "total": 1799.0,
  "avisos": ["El precio de «Proteína Whey Gold» cambió de $899.50 a $949.50."],
  "items": [
    {"id": "cali_...", "varianteId": "variant_...", "productoId": "prod_...", "titulo": "Proteína Whey Gold",
     "variante": "Bote 1 kg · Vainilla", "imagen": "https://...", "esPlan": false,
     "cantidad": 2, "maximo": 6, "precioUnitario": 899.5, "total": 1799.0}
  ]
}
```

**Simulador de Stripe y mostrador** (solo con `PAGOS_MODO=simulado`, para el CI; en sandbox se usa [Stripe Checkout](#pagos-con-stripe-paypal-y-paynet-sandbox))

| Método | Ruta | Uso |
|---|---|---|
| POST | `/api/simuladores/stripe/tokens` | Tokenizar una tarjeta de prueba `{numero, titular, mes, anio, cvc}` → `{token, marca, ultimos4, vencimiento}` |
| POST | `/api/gyms/{gymId}/mostrador/cobrar` | Cobrar el ticket `{partidas: [{varianteId, cantidad}], clienteId, metodo, recibido, datos, totalVisto}` → `{pedido, cambio, cliente}`. `metodo`: `efectivo`, `tarjeta`, `paypal` o `tienda` (ficha de Paynet) |

**Simulador de Stripe.**

- **Tokenización.** La tarjeta va a `/tokens`, que valida Luhn, vencimiento y CVC (4 dígitos en Amex) y devuelve un token `tok_sim_...`. Al pedido solo llega el token: el número completo y el CVC no se guardan ni se escriben en la consola.
- **El token.** Es de un solo uso y de quien lo pidió, y vence en 30 minutos. Al pagar, Spring cambia los `datos` del navegador por los del token, así el resultado no se puede forzar desde la página.
- **Tarjetas aceptadas.** Solo las de prueba; cualquier otro número responde "Usa una tarjeta de prueba".

| Tarjeta | Resultado al cobrar |
|---|---|
| 4242 4242 4242 4242 | Visa aprobada |
| 5555 5555 5555 4444 | Mastercard aprobada |
| 3782 822463 10005 | American Express aprobada |
| 4000 0566 5566 5556 | Visa **débito** aprobada |
| 5200 8282 8282 8210 | Mastercard **débito** aprobada |
| 4000 0000 0000 0002 | Rechazada |
| 4000 0000 0000 9995 | Fondos insuficientes |
| 4000 0000 0000 0069 | Vencida |
| 4000 0000 0000 0127 | CVC incorrecto |

Los rechazos llegan al checkout como 402 con el mensaje para el comprador, y el carrito queda intacto para intentar con otra tarjeta.

- **Crédito o débito.** Cada tarjeta de prueba tiene su tipo; el checkout lo muestra en la tarjeta dibujada y el comprobante lo imprime ("Visa crédito •••• 4242").
- **Meses sin intereses.** Solo con crédito y en la tienda (el mostrador cobra de contado). El plazo va en `datos.meses`: 3, 6, 9 o 12, con compra mínima de $300, $600, $900 y $1,200. Spring lo revisa antes de gastar el token, así que si no aplica se puede elegir otro plazo.
- **Lo que guarda el pago.** `tipo`, `banco`, `meses` y `mensualidad`, más un número de autorización (6 dígitos) y uno de operación (12), como el voucher de una terminal.

**Mostrador.**

- **El ticket.** Vive en el navegador del panel (y en `localStorage`, así que sobrevive a recargar la página): agregar, cambiar y quitar productos es instantáneo.
- **Al cobrar.** El ticket llega completo. `MostradorService` lo revisa contra lo que hoy está a la venta (existencias, precios, un solo plan) y lo cobra con el mismo `PedidoService` que la tienda. Si algo cambió responde 409 con `avisos`; la página recarga el catálogo y muestra el ticket corregido.
- **El cliente.** Se elige al cobrar: un miembro del gimnasio (en cualquier estado) o `null` para "Público en general". **Una membresía necesita cliente:** sin él, Spring responde 400 antes de abrir Stripe o PayPal y antes de cobrar, porque no habría a quién activársela. La visita de un día y la inscripción sí se venden al público en general. Si al volver de pagar se perdió el cliente, el panel lo pide y cobra con el mismo pago.
- **Efectivo.** `metodo: "efectivo"` exige `recibido` ≥ total, calcula el cambio y cobra al momento.
- **Tarjeta.** `metodo: "tarjeta"` usa el token del simulador de Stripe como terminal.
- **Entrega.** La venta se entrega en el acto, así que bajan las existencias (no se apartan).
- **Plan.** Si la venta lleva un plan y el cliente es miembro, su membresía se extiende igual que en la tienda.

**Recibos y simulador de Paynet**

| Método | Ruta | Uso |
|---|---|---|
| GET | `/api/recibos/pedidos/{orderId}.pdf` | Recibo tamaño carta; con `?formato=ticket`, ticket de 80 mm para el mostrador |
| GET | `/api/recibos/paynet/{orderId}.pdf` · `/codigo.png` | Ficha Paynet en PDF · código de barras de la referencia (para la web y la app) |
| GET | `/api/recibos/pagos/{paymentId}.pdf` | Recibo de una mensualidad registrada en el panel |
| POST | `/api/recibos/pedidos/{orderId}/enviar` · `/api/recibos/pagos/{paymentId}/enviar` | Reenviar el recibo (o la ficha) por correo |
| POST | `/api/recibos/pedidos/{orderId}/enlace` | Enlace temporal (7 días) al comprobante o a la ficha → `{url, venceEn, texto, tipo}`; `texto` es el mensaje listo para WhatsApp |
| GET | `/api/recibos/compartidos/{token}.pdf` | Lo abre quien recibió el enlace, **sin sesión**. 404 si venció o no existe; 410 si el pedido se canceló |
| POST | `/api/simuladores/paynet/{orderId}/pagar` | "Simular pago en tienda" `{tienda}` opcional (`oxxo`, `7-eleven`, `walmart`, `bodega-aurrera`, `farmacias-del-ahorro`, `circle-k`; sin ella, una al azar). Solo el dueño; lo usa Ventas |
| POST | `/api/simuladores/paynet/vencidas` | Cancelar ahora las fichas vencidas (también corre sola cada 15 minutos) |

**Recibos.**

- **Quién los ve.** Solo el comprador y el dueño del gimnasio. Se piden con `fetch` y `X-User-Id`, porque un enlace no puede mandar el encabezado.
- **Contenido.** Todos los PDF llevan:
  - logo y datos del gimnasio (con su razón social y RFC, si los capturó), folio, fecha y cliente;
  - las partidas, con subtotal, IVA 16 % desglosado y total (los precios ya incluyen IVA);
  - un recuadro con la forma de pago, del color y con el logo de esa forma de pago;
  - el estado;
  - un QR con el folio y la leyenda **"Comprobante simulado, sin validez fiscal"**.
- **Un comprobante por forma de pago.** El título y el recuadro cambian con el pago (`ReciboService.bloquePago`); los logos salen de `static/img/pagos/*.svg` con el módulo `svg` de iText:

  | Pago | Título | Lo que muestra |
  |---|---|---|
  | Tarjeta | Comprobante de pago con tarjeta | Marca, tipo y últimos 4, titular, banco, plazo (de contado o N meses sin intereses de $X), autorización y operación |
  | Efectivo en tienda | Comprobante de pago en tienda | Logo de la tienda, referencia y folio de caja |
  | PayPal | Comprobante de pago con PayPal | Quién pagó, cuenta PayPal, ID del pagador, orden e ID de transacción |
  | Efectivo en mostrador | Comprobante de pago en efectivo | Recibido, cambio, quién atendió y lugar (también en el ticket de 80 mm) |
- **Pedidos sin recibo.** Un pedido pendiente o cancelado responde 409.

**Compartir el comprobante.**

- **Dónde.** "Mis pedidos" y la confirmación del pedido tienen un menú **Compartir** (WhatsApp, Enviar a mi correo y, en el celular, Más opciones). En el panel, el detalle de cada venta tiene **WhatsApp** junto a "Reenviar correo". Un pedido pagado comparte su comprobante; uno pendiente de pago en tienda, su ficha.
- **WhatsApp.** Desde una página de escritorio WhatsApp no recibe archivos, así que Spring da un **enlace temporal** al PDF y la página abre `wa.me` con el mensaje listo ("Comprobante del pedido #189 en … por $705.00: <enlace> (el enlace vence el 22 de octubre)"). La persona elige el chat.
- **Más opciones.** Donde el navegador puede compartir archivos (Web Share API, sobre todo en celular), se manda el PDF adjunto al menú de compartir del teléfono.
- **El enlace.**
  - Lo genera solo quien puede ver el pedido (el comprador o el dueño) y vence a los 7 días.
  - Como las sesiones, en `enlaces_recibo` solo se guarda la huella SHA-256 del token: quien lea la base no puede abrir los comprobantes. Mongo borra los vencidos solo.
  - El estado se revisa al abrirlo: si la ficha ya se pagó, baja el comprobante; si el pedido se canceló, responde 410.

**Paynet.**

- **La ficha.** Al pagar, el proveedor genera una referencia de 18 dígitos (convenio `93` y dígito verificador de Luhn) con fecha límite de 72 horas. El pedido queda "Pendiente de pago", aparta sus piezas y no activa ningún plan.
- **Dónde se ve.** `confirmacion.html` muestra el código de barras, la referencia copiable, los logos de las tiendas donde se puede pagar (OXXO, 7-Eleven, Walmart, Bodega Aurrerá, Farmacias del Ahorro y Circle K, marcadas como simulación) y las instrucciones. La ficha también llega por correo en PDF.
- **El pago.** "Simular pago en tienda" marca el pedido como pagado en la tienda que elige el dueño en Ventas, con un folio de caja de 10 dígitos: se activa el plan, llegan el recibo por correo y el push "Recibimos tu pago". Pagar la misma ficha otra vez responde 409.
- **Vencimiento.** Cada 15 minutos se cancelan las fichas vencidas y regresa el stock que tenían apartado.
- **En la vista del pedido.** Viene `paynet: {referencia, vence}` para pintar la ficha en la web y en la app; ya pagada, también `tienda`, `tiendaNombre` y `folioCaja`.

**Correos de la tienda.**

- Salen en segundo plano, con el PDF adjunto por la API de Brevo (base64).
- Cada correo automático se registra en `correos_enviados` antes de salir, así que un pedido confirmado dos veces no lo repite.
- Solo se escribe a miembros: en una venta de mostrador al público no se manda nada.
- Sin Brevo configurado, la plantilla se arma igual y el aviso se escribe en la consola.

**Simulador de PayPal**

| Método | Ruta | Uso |
|---|---|---|
| POST | `/api/simuladores/paypal/ordenes?canal=web\|app` | Crea la orden por el total del carrito `{returnUrl, cancelUrl}` → `{id, monto, moneda, aprobarUrl}` |
| GET | `/api/simuladores/paypal/ordenes/{id}` | Lo que muestra el simulador: comercio, monto, artículos, estado y cuentas de prueba |
| POST | `/api/simuladores/paypal/ordenes/{id}/aprobar` | `{cuenta}` → `{redirect}`: `returnUrl` con `token` y `PayerID` |
| POST | `/api/simuladores/paypal/ordenes/{id}/cancelar` | → `{redirect}`: `cancelUrl` con `token` |

**PayPal (simulador, solo con `PAGOS_MODO=simulado`).** En sandbox se usa la API real de PayPal: ver [Pagos con Stripe, PayPal y Paynet](#pagos-con-stripe-paypal-y-paynet-sandbox).

- **El flujo.** Como en PayPal, el pago se aprueba fuera de la tienda:
  1. Al pulsar "Pagar", Spring crea una orden `PAYID-SIM-...` por el total del carrito y la página va a `paypal-sim.html?token=...`.
  2. Ahí se elige una cuenta de prueba (o se escribe un correo) y se aprueba o se cancela. La página se ve como la de PayPal (sus colores y su logo), pero con la franja y la etiqueta "Simulación" siempre visibles y sin pedir contraseña.
  3. Al aprobar, vuelve a `returnUrl` con `token` y `PayerID`, y el checkout paga con `{"metodo": "paypal", "datos": {"token", "payerId"}}`.
- **Cancelar.** Vuelve a `cancelUrl` y no se crea ningún pedido; el carrito queda igual.
- **Cuentas de prueba.** `ana.compradora@sim-paypal.test` y `luis.prueba@sim-paypal.test` aprueban; `sin-saldo@sim-paypal.test` aprueba, pero PayPal rechaza el cobro (402 con el mensaje). Cualquier otro correo también aprueba.
- **Seguridad.**
  - Crear la orden y pagar con ella exigen al comprador (`X-User-Id`).
  - Ver, aprobar y cancelar no: el simulador se abre también desde el navegador de la app, que no tiene la sesión de la página. El id de la orden hace de llave, como el token de la URL de PayPal.
  - Al pagar, Spring revisa que la orden sea del comprador, de su gimnasio y canal, que esté aprobada y que sea por el total de hoy (si el carrito cambió, responde 409 y hay que volver a aprobar). Se usa una sola vez y cambia por sus datos guardados, así que el resultado no se puede inventar desde el navegador.
  - Las órdenes viven en `ordenes_paypal` y se borran a las 3 horas.
- **Regreso.** `returnUrl` y `cancelUrl` pueden ser una página de esta web (relativa o con su dominio) o un enlace de la app (`gymtrack://...`, `exp://...`). Otro sitio web responde 400: el simulador no debe servir para mandar a nadie a una página ajena.
- **En la app (GTApp).** Crea la orden con `?canal=app` y su enlace de regreso, abre `aprobarUrl` en el navegador (por ejemplo, `WebBrowser.openAuthSessionAsync`) y, al volver por el enlace con `token` y `PayerID`, paga con `POST /api/tienda/carrito/checkout?canal=app`.

**Ventas (pestaña del panel)**

| Método | Ruta | Uso |
|---|---|---|
| GET | `/api/gyms/{gymId}/ventas/resumen?desde=&hasta=` | KPIs de hoy y del mes, y gráficas del periodo (por defecto, los últimos 30 días; hasta un año) |
| GET | `/api/gyms/{gymId}/ventas/pedidos` | Pedidos con filtros `metodo` (tarjeta, paynet, paypal, efectivo), `estado`, `canal` (web, app, mostrador), `desde`, `hasta`, `buscar` (folio, cliente o correo), `pagina` y `tamano` → `{pedidos, total, pagina, paginas, cobrado}` |
| GET | `/api/gyms/{gymId}/ventas/pedidos/{orderId}` | Detalle con las `acciones` que admite: `recibo`, `ficha`, `reenviar`, `simularPaynet`, `reembolsar`, `cancelar` |
| POST | `/api/gyms/{gymId}/ventas/pedidos/{orderId}/reembolsar` | Reembolso simulado de un pedido pagado → el detalle, más `membresia: {miembro, ajustada, vence}` si había extendido una |
| POST | `/api/gyms/{gymId}/ventas/pedidos/{orderId}/cancelar` | Cancela un pedido pendiente de pago (una ficha Paynet) |

**Ventas.**

- **Solo el dueño** del gimnasio. El resumen es una sola agregación de MongoDB (`$facet`, hora de México) y la lista filtra y pagina en la base, con índices por gimnasio, fecha y estado.
- **Qué cuenta como venta.** Un pedido pagado, en el día en que se pagó (hora de México). Los reembolsados y cancelados no suman.
- **KPIs.** Ventas de hoy y del mes, ticket promedio del mes, fichas Paynet por cobrar y membresías vendidas en la tienda este mes. Las gráficas son por día y por forma de pago, con lo más vendido y los canales del periodo (Chart.js desde su CDN; sin él, se muestran como lista).
- **Acciones del detalle.**
  - Recibo y ficha Paynet en PDF, reenviar el correo y "Simular pago en tienda" usan las rutas de `/api/recibos` y `/api/simuladores/paynet`.
  - **Reembolsar** devuelve todo lo cobrado (simulado: no se mueve dinero real). El pedido queda "Reembolsado" y conserva su total y su recibo. Lo vendido regresa al inventario: lo apartado vuelve a estar disponible y lo del mostrador vuelve a existencias.
  - **Cancelar** es para lo que todavía no se paga; uno pagado se reembolsa.
- **Reembolso de un plan.** El `Payment` queda marcado con `reembolsadoEn` (el panel lo muestra en "Últimos pagos"). Si fue el último pago que extendió la membresía, la fecha de corte vuelve a la que tenía antes (`Payment.corteAnterior`). Si después hubo otro pago, no se toca y el panel avisa para revisarla.

**Generales**

| Método | Ruta | Uso |
|---|---|---|
| GET | `/api/tienda/estado` | Siempre `{"lista": true}` (se conserva para las versiones de la app que lo consultan) |
| GET | `/api/tienda/categorias` | `[{handle, nombre}]`: suplementos, bebidas, snacks, accesorios, membresias |

**Producto** (lo que reciben y mandan el panel y la app):

```json
{
  "id": "prod_...", "nombre": "Proteína Whey Gold", "descripcion": "24 g por porción",
  "categoria": {"handle": "suplementos", "nombre": "Suplementos"},
  "imagen": "https://gtweb.onrender.com/api/imagenes/...", "activo": true, "precioDesde": 35.0,
  "variantes": [
    {"id": "variant_...", "nombre": "Scoop · Vainilla", "presentacion": "Scoop", "sabor": "Vainilla",
     "precio": 35.0, "controlarInventario": false, "existencias": null, "disponible": null},
    {"id": "variant_...", "nombre": "Bote 1 kg · Vainilla", "presentacion": "Bote 1 kg", "sabor": "Vainilla",
     "precio": 899.5, "controlarInventario": true, "existencias": 8, "disponible": 6}
  ]
}
```

Para crear o editar se manda `nombre`, `descripcion`, `categoria` (el handle), `imagen` (la `url` que devolvió `/imagenes`), `activo` y `variantes` con `id` (vacío si es nueva), `presentacion`, `sabor`, `precio`, `controlarInventario` y `existencias`. Las variantes que ya no vienen se borran. `disponible` = existencias menos lo apartado en pedidos sin entregar.

**Plan:**

```json
{
  "id": "prod_...", "varianteId": "variant_...", "nombre": "Trimestral", "descripcion": "",
  "precio": 1215.0, "pagoUnico": false, "duracionUnidad": "mes", "duracionCantidad": 3,
  "duracionTexto": "3 meses", "beneficios": ["3 meses de acceso"], "destacado": false, "activo": true
}
```

`duracionUnidad` es `dia`, `semana` o `mes`. Con `pagoUnico: true` (la inscripción) no hay duración y no se mueve la fecha de corte.

### Reglas de los planes

- Máximo **1 plan por carrito**, cantidad 1 y sin inventario.
- Lo pueden comprar los miembros vinculados al gimnasio con estado `active` o `inactive`; `pending` no.
- Cuando el pedido queda **pagado**, `PedidoService.confirmarPago` llama a `BillingService`, que extiende la membresía:
  - los planes por mes respetan el día de pago, como la mensualidad;
  - los de días o semanas suman días;
  - si alguien con una visita o semana todavía vigente paga un mes, ese mes empieza **al terminar lo que ya pagó** y su día de pago pasa a ser ese día (semana del 1 al 8 + mes pagado el 3 → cubre del 8 al 8 del mes siguiente). Pagar tarde no mueve el día de pago.
- Se guarda un `Payment` con `metodo`, `plan` y `orderId`. `orderId` tiene **índice único**, así que un pedido confirmado dos veces nunca extiende dos veces. El usuario guarda `planActual`.
- Un pedido Paynet pendiente **no** activa nada hasta que se paga.
- Si el pedido se reembolsa desde Ventas, la membresía vuelve a su fecha de corte anterior (ver "Ventas").

### Contratos para los demás bloques

**Carrito (`CarritoService`, colección `carritos`).**

- **Persistencia.** El carrito completo (partidas, precio visto, duración de los planes) vive en MongoDB, uno por usuario, gimnasio y canal. Por eso es el mismo en cualquier dispositivo donde la persona inicie sesión, y al pagar se abre uno nuevo. La página guarda en localStorage solo el contador, como caché.
- **Dos sesiones a la vez.** El carrito tiene `@Version`: si dos dispositivos lo cambian al mismo tiempo, el segundo se repite con lo más reciente y ningún cambio se pierde. Mientras se cobra (`cobrandoDesde`), nadie más lo cobra ni lo cambia; el candado vence solo a los 2 minutos.
- **Planes.** Cada partida de plan guarda su `duracionUnidad` y `duracionCantidad`, para que el pedido conserve la duración aunque después se borre el plan. Hay máximo un plan con duración por carrito, de uno en uno; la inscripción sí puede ir junto.
- **Revisión.** Antes de mostrar el carrito y antes de cobrar, se compara con lo que hoy está a la venta:
  - lo que ya no se vende se quita;
  - lo que no alcanza se ajusta al disponible;
  - un precio que cambió se actualiza.

  Cada cambio genera un aviso.
- **Al cobrar.** `PedidoService.cobrar` aparta las piezas, cobra con el simulador del método y guarda el pedido con su folio. Si el simulador rechaza, las piezas regresan y no queda pedido. Si quedó pagado, `confirmarPago` activa el plan y manda recibo, correo y push en el acto (idempotente).

**Pedidos (colección `pedidos`).** Cada pedido de la tienda, la app o el mostrador:

- `orderId`, `folio` (cada gimnasio lleva su numeración desde el #1: un contador atómico por gimnasio en `contadores`, `folio:<gymId>`; los pedidos de antes se renumeraron una vez al desplegar, en el orden en que se crearon), `gymId`, `userId` (null en mostrador a público en general), `canal` (`web`, `app` o `mostrador`);
- `estado`: `pendiente_pago`, `pagado`, `cancelado` o `reembolsado`. Cada cambio se condiciona al estado anterior, así que dos acciones a la vez no se pisan;
- `proveedorPago`, `total`, `subtotal` (sin IVA), `iva` y `partidas` congeladas al cobrar;
- `datosPago`: lo que guardó el simulador, sin nada sensible (`marca` y `ultimos4`; `recibido` y `cambio` en efectivo; los reembolsos). `PedidoService.detallePago(pedido)` lo convierte en texto ("Visa •••• 4242", "Efectivo · recibido $500.00, cambio $42.00", "Paynet · referencia 9301 2345 …", "PayPal · ana.compradora@sim-paypal.test");
- `inventario`: qué piezas tomó y si están apartadas, descontadas o ya devueltas;
- `cliente` y `vendedorId` en ventas de mostrador. En una venta al público, el correo del pedido es el del dueño: solo se manda correo al comprador si `userId` no es nulo;
- `creadoEn`, `pagadoEn`, `canceladoEn` y `planAplicado`.

`AccesoService.exigirAccesoAPedido(pedido, userId)` deja verlo solo al comprador y al dueño del gimnasio.

**Métodos de pago (modo simulado).** En el CI los simula `SimuladorPagoService` (Java); en sandbox cobra `PagosService` con las APIs reales, con los mismos ids de proveedor que usaba Medusa para que los pedidos migrados se lean igual. `MetodosPago` les da nombre en los recibos y el panel.

| Proveedor | Comportamiento |
|---|---|
| `pp_sim-stripe_default` | Cobra en el acto si el token es de una tarjeta aprobada (ids `pi_sim_...` y cargo `ch_sim_...`) y rechaza con su mensaje las demás |
| `pp_sim-paynet_default` | Referencia con dígito verificador y 72 h; queda **pendiente** hasta "Simular pago en tienda" |
| `pp_sim-paypal_default` | Con la orden aprobada en `paypal-sim.html` cobra en el acto (captura `CAPTURE-SIM_...`); la cuenta sin saldo se rechaza con su mensaje |
| `pp_system_default` | Efectivo en mostrador |

- **Rechazos.** El simulador lanza el error con el mensaje para el comprador; no se crea el pedido y Spring responde 402.
- **Reembolsar** guarda el reembolso (`re_sim_...`) en `datosPago.reembolsos`. **Cancelar** solo aplica a lo pendiente.
- Nunca guardes ni registres en logs el número completo de una tarjeta ni el CVC: al pedido solo llega el token.

### Compras conforme a la ley (consentimiento, advertencia y vendedor)

Lo que pide la ley de comercio electrónico al vender en línea, con los textos en `terminos.html` y `privacidad.html` (los redactamos nosotros; los revisa el profesor):

- **Quién vende.** En "Mi Gimnasio" → **Datos del vendedor**, el dueño captura razón social, RFC y correo de atención. Salen en el pie de cada página de la tienda, en las páginas legales, en "¿Confirmas tu compra?" y en los comprobantes.
- **Marca y proveedor.** Cada producto tiene `marca`, `proveedor` y `sitioProveedor`; la ficha del producto los muestra.
- **Advertencia sanitaria.** Cada producto tiene la casilla `requiereAdvertencia` (por defecto, los de la categoría suplementos). Si el carrito lleva alguno, antes de pagar aparece la advertencia de esos productos y hay que aceptarla.
- **Antes de cobrar.** Bajo "Pagar" va el aviso de lo que se acepta. Al pulsarlo aparece **"¿Confirmas tu compra?"** con el desglose (subtotal, IVA y total), la forma de pago, el vendedor y la casilla de los términos. PayPal la pide antes de salir al simulador.
- **El consentimiento.** El checkout manda `consentimiento: {terminosVersion, aceptaTerminos, aceptaAdvertencia}` y el pedido guarda qué se aceptó, de qué productos y cuándo (`Pedido.consentimiento`).
  - La versión vigente vive en dos lugares que deben coincidir: `ConsentimientoService.VERSION_TERMINOS` y `Legal.VERSION` (`js/legal.js`). Si el texto cambia, se suben los dos y la fecha de `Legal.VIGENTE`.
  - En la web se exige siempre. La app todavía no lo manda: con `EXIGIR_CONSENTIMIENTO_APP=false` (por defecto) su pedido queda marcado como "no enviado"; al actualizar GTApp, se pone en `true`.

### Reseñas

| Método | Ruta | Uso |
|---|---|---|
| GET | `/api/tienda/{gymId}/productos/{id}/resenas` | Resumen (promedio y conteo por estrellas), las reseñas visibles y la mía |
| PUT · DELETE | `/api/tienda/{gymId}/productos/{id}/resenas/mia` | Calificar o editar `{estrellas, comentario}` · borrar la mía |
| GET | `/api/tienda/{gymId}/resenas/destacadas` | Carrusel "Lo mejor calificado" de la tienda |
| GET | `/api/gyms/{gymId}/resenas` | Moderación del dueño (pestaña Productos) |
| POST | `/api/gyms/{gymId}/resenas/{id}/visibilidad` | Ocultar o mostrar una reseña |

- **Quién califica.** Solo quien compró el producto (un pedido pagado que lo incluye), de 1 a 5 estrellas con comentario opcional. Es **una por persona y producto** (índice único): si lo vuelve a comprar, edita la suya. "Mis pedidos" invita a calificar lo comprado.
- **Carrusel.** Muestra los productos con promedio **mayor a 3.8** estrellas (con una reseña basta), los mejor calificados primero.
- **Moderación.** El dueño puede ocultar una reseña ofensiva o que no trata del producto: no cuenta en el promedio ni se muestra, pero su autor la sigue viendo.

### Lo más vendido

`GET /api/tienda/{gymId}/productos/mas-vendidos?limite=8` devuelve los productos con más piezas vendidas en pedidos pagados. No incluye planes, cancelados ni reembolsados. Cada uno viene con la forma de la lista y `vendidos`. Lo usa el carrusel "Lo más vendido en tu gimnasio" de la tienda de la app, y es visible para los mismos usuarios que el catálogo.

### Opiniones sobre GymTrack

Cada cuenta con gimnasio (el dueño, o un miembro ya aceptado) tiene **una opinión** sobre GymTrack: de 1 a 5 estrellas enteras y un texto de 10 a 300 caracteres. Se deja desde el panel (Mi Gimnasio), Mi cuenta o la app (Mi cuenta → Tu opinión).

| Método | Ruta | Uso |
|---|---|---|
| GET | `/api/opiniones/destacadas?limite=12` | Pública. Las de **4★ o más** (el criterio "más de 3.8"), una por gimnasio primero, con nombre corto ("Mariana L."), rol y el nombre y la foto del gimnasio |
| GET · PUT · DELETE | `/api/opiniones/mia` | Ver, publicar o cambiar `{estrellas, texto}`, o borrar la propia |

La página de inicio las muestra en el carrusel "Lo que dicen los gimnasios" (`js/opiniones.js`); si no hay ninguna, la sección no aparece. La foto del gimnasio se sube en Mi Gimnasio (`foto` en `POST /api/gyms`; solo se acepta una imagen subida a GymTrack).

> **Portada de la app.** En Mi Gimnasio → "Portada de la app" el dueño sube hasta 6 fotos (con su orden) y elige la letra del nombre del gimnasio entre las que trae la app: Poppins, Bebas Neue, Oswald, Anton, Montserrat y Playfair Display (`Gym.TIPOGRAFIAS`). Se guardan con `fotos` (lista; `[]` las quita) y `tipografia` en `POST /api/gyms`; la primera foto queda también como `foto`. La app las recibe en `gym.fotos` y `gym.tipografia` de `/api/users/{id}/me` y arma el carrusel de Inicio. Las letras viven en `static/fonts/portada` (licencia SIL OFL), las mismas que la app, para que la vista previa del panel se vea igual.

> **Anuncios del gimnasio.** En la pestaña Anuncios del panel el dueño publica avisos para sus miembros: título (3 a 60 caracteres), texto (hasta 400), tipo (`aviso`, `promocion` o `cierre`) y vigencia (`desde`; `hasta` es opcional). Cada uno queda vigente, programado, vencido o pausado. Con "Avisar a mis miembros" sale una notificación, una sola vez y solo si ya está vigente, a los miembros activos con la app. Rutas: `/api/gyms/{gymId}/anuncios` (panel: listar, crear, `PUT /{id}`, `POST /{id}/pausa`, `DELETE /{id}`) y `GET /api/anuncios` (la app: los vigentes del gimnasio de quien tiene la sesión). Prueba: `pruebas/anuncios.mjs`.

### Datos de demostración

`pruebas/demo-datos.mjs` crea 6 gimnasios completos para mostrar la plataforma: Maximus, Alfa, Lunas, Spartans, Vikings y Titanium Sport. Cada uno lleva:
- su información y su foto;
- de 9 a 12 máquinas con ejercicios y de 5 a 7 rutinas;
- 4 planes y de 8 a 11 productos con foto;
- de 6 a 8 miembros con su historial de pagos;
- de 28 a 42 ventas de mostrador repartidas en los últimos 90 días;
- reseñas de productos y opiniones.

```bash
DEMO_API=https://gtweb.onrender.com DEMO_MONGODB_URI="<cadena de Atlas>" node pruebas/demo-datos.mjs sembrar --produccion
DEMO_API=https://gtweb.onrender.com DEMO_MONGODB_URI="<cadena de Atlas>" node pruebas/demo-datos.mjs borrar --produccion
```

- **Cuentas.** Son `dueno.<gimnasio>@gymtrack.demo` (maximus, alfa, lunas, spartans, vikings y titanium) y `<nombre>.<apellido>.<gimnasio>@gymtrack.demo`, todas con la contraseña `DEMO_PASSWORD` del `.env`.
- **Sin correos.** Las cuentas `@gymtrack.demo` nunca reciben correo (`CorreoService.esCuentaDemo`): así Brevo no rebota.
- **Qué hace por la API y qué en la base.** Casi todo se crea por la API, como desde el panel. La base solo se toca para:
  - verificar el correo de los dueños;
  - darles a los miembros la contraseña de demostración;
  - repartir las fechas de las ventas.
- **Borrar.** `borrar` quita solo las cuentas `@gymtrack.demo` y lo de sus gimnasios.
- **Repetir.** Si un gimnasio demo ya existe, `sembrar` lo omite.

### Pagos con Stripe, PayPal y Paynet (sandbox)

Con `PAGOS_MODO=sandbox` (Render) se cobra con las APIs reales en su modo de pruebas: no se mueve dinero real y se usan las tarjetas y cuentas de prueba de cada proveedor. En los tres el dinero se cobra en Spring, ya revisado el carrito, así que nunca queda un cobro sin pedido.

| Método | Qué pasa | Cómo se prueba |
|---|---|---|
| Tarjeta (Stripe Checkout) | `POST /api/pagos/stripe/sesiones` abre la página de pago de Stripe por el total, con `capture_method=manual`. Stripe regresa con `?session_id=` y el checkout cobra con `{"sesion": ...}`: Spring revisa la sesión y captura el cargo al crear el pedido (si algo cambió, lo libera). La tarjeta nunca pasa por GymTrack. | Tarjeta `4242 4242 4242 4242`, cualquier fecha futura y CVC. Se ve en dashboard.stripe.com (modo de prueba) → Pagos. |
| PayPal (Orders v2) | `POST /api/pagos/paypal/ordenes` crea la orden y devuelve `aprobarUrl`. PayPal regresa con `?token=&PayerID=` y el checkout cobra con `{"token": ...}`: Spring captura la orden. | Entra en sandbox.paypal.com con la cuenta *Personal* de developer.paypal.com → Sandbox accounts. |
| PayPal rechazado | Si PayPal rechaza la captura (`INSTRUMENT_DECLINED`, `PAYER_CANNOT_PAY`…), Spring responde 402 con el motivo: no se cobra, no se crea el pedido y el carrito sigue igual. El resultado siempre lo da PayPal: no se puede pedir uno simulado. | En el CI, con la cuenta sin saldo del simulador interno (`pruebas/paypal-resultado.mjs`). |
| Tarjeta rechazada | Stripe rechaza en su propia página: GymTrack no recibe nada. | `4000 0000 0000 9995` (sin fondos), `4000 0000 0000 0069` (vencida), `4242 4242 4242 4241` (número inválido), `4000 0000 0000 0127` (CVC incorrecto). |
| Efectivo en tiendas (Paynet / Openpay) | Al pagar, Openpay crea el cargo en tienda y devuelve la referencia, el código de barras y la ficha oficial en PDF. El pedido queda pendiente hasta que se paga. | En sandbox-dashboard.openpay.mx busca el cargo y simula su pago. Spring lo ve por el webhook `POST /api/webhooks/openpay`, cada 2 minutos y al abrir el pedido. |
| Mostrador con tarjeta | `POST /api/gyms/{gymId}/mostrador/stripe/sesion` abre Stripe en la pantalla del panel; al volver (`?cobro=tarjeta&session_id=`), la venta se cobra sola. | Igual que la tarjeta. |
| Mostrador con PayPal | `POST /api/gyms/{gymId}/mostrador/paypal/orden` abre PayPal en la pantalla del panel; el cliente entra a su cuenta y aprueba. Al volver (`?cobro=paypal&token=&PayerID=`), la venta se cobra sola (`metodo: "paypal"`). | Igual que PayPal. |
| Mostrador con pago en tienda | `metodo: "tienda"` genera la ficha de Paynet con Openpay y la muestra en el panel (referencia, ficha oficial y PDF). Los productos quedan apartados; ya pagada la ficha, el pedido aparece en Ventas → "Por entregar" y se entrega con "Entregar pedido". | Igual que Paynet. |

La app usa los mismos endpoints con `?canal=app` y sus enlaces (`gymtrack://…`, `exp://…`). Como Stripe y PayPal solo regresan a direcciones https, Spring los manda a `regreso-app.html`, que reenvía a la app.

Webhook de Openpay (opcional, recomendado): en el panel de Openpay → Configuración → Webhooks, agrega `https://gtweb.onrender.com/api/webhooks/openpay`. Openpay manda un código de verificación que aparece en el log de Spring.

Prueba manual contra los sandbox (necesita las llaves y `PAGOS_MODO=sandbox`): `node pruebas/sandbox.mjs`. No está en el CI, porque usa las APIs reales.

Con `PAGOS_MODO=simulado` (el CI) siguen los simuladores internos, sin páginas: `/api/simuladores/**` solo existe en ese modo.

### Formas de pago en el checkout (bloques 3 a 5)

`checkout.html` no sabe cómo cobra cada método: carga `js/pagos/stripe.js`, `paynet.js` y `paypal.js`, y cada uno se registra con `MetodosPago.registrar({...})`. La documentación completa está en `js/pagos/metodos.js`. Si un archivo todavía no existe, ese método no aparece.

| Miembro | Para qué |
|---|---|
| `id` · `nombre` · `descripcion` · `icono` · `logos` · `orden` | `id` es lo que Spring recibe en `metodo` (`stripe`, `paynet`, `paypal`); los demás son para el selector. `logos` son nombres de `img/pagos/<logo>.svg` (`MetodosPago.logo(id)` arma el `<img>`) |
| `saleDeLaPagina` (opcional) | `true` si el pago se hace fuera (Stripe, PayPal): el checkout pide la confirmación antes de salir |
| `montar(contenedor, resumen)` | Dibuja el formulario. `resumen` = `{total, subtotal, iva, articulos, items, gym}` |
| `obtenerDatos(): Promise` | Valida y resuelve con los `datos` que van a Spring. Para un error, rechaza con `new Error("mensaje")` |
| `despues(pedido)` (opcional) | Ya creado el pedido. Puede devolver otra URL a la que ir en lugar de `confirmacion.html` |
| `confirmacion(contenedor, pedido)` (opcional) | En `confirmacion.html`, lo propio del método (p. ej. la ficha de Paynet) |
| `desmontar()` (opcional) | Al cambiar a otro método |

Un método que sale de la página (Stripe, PayPal) regresa a `checkout.html?metodo=<id>&continuar=1`. El checkout lo preselecciona y vuelve a pulsar "Pagar"; en esa segunda llamada, `obtenerDatos()` lee lo que trae la URL.

El recibo se descarga de `GET /api/recibos/pedidos/{orderId}.pdf` con `fetch` y el encabezado `X-User-Id`.

### Problemas comunes de la tienda

| Síntoma | Solución |
|---|---|
| 409 "Ya no hay suficientes piezas de «…»" al pagar | Alguien más se llevó las últimas piezas. El carrito se corrige al volver a abrirlo. |
| 409 "Tu pago ya se está procesando" | El mismo carrito se está cobrando en otra pestaña o dispositivo. Espera unos segundos y revisa "Mis pedidos". |
| Una ficha Paynet vencida sigue "Pendiente de pago" | Se cancelan cada 15 minutos; para hacerlo en el acto, `POST /api/simuladores/paynet/vencidas` como dueño. |

---

## 🚪 Control de acceso RFID

La puerta del gimnasio tiene un lector RFID UHF que valida la membresía de cada socio contra la API en tiempo real, registra **entradas y salidas** y avisa en el panel cuando alguien no puede entrar. Si la membresía venció, al socio le llega un aviso para renovar desde la app y, al pagar, vuelve a pasar su tarjeta para entrar. El firmware y las conexiones están en [`hardware/acceso-rfid/`](hardware/acceso-rfid).

```plaintext
 tag UHF ──► YRM1004 ──► LILYGO T-SIM7070G ── HTTPS (WiFi o datos móviles) ──► GTWeb en Render ──► MongoDB Atlas
                            │                                                   │
              LEDs y buzzer                                                     ├─► panel "Accesos RFID" (alertas, dar acceso)
                                                                                └─► push al socio: "renueva desde la app"
```

### Cómo decide la puerta

| Situación | Resultado | Qué pasa en la puerta |
|---|---|---|
| Socio fuera con la membresía al día | `ENTRADA` | LED verde y 1 pitido (acceso permitido) |
| Socio dentro | `SALIDA` | LED azul y 2 pitidos; la salida no se valida |
| Membresía vencida | `NEGADO` | LED rojo y 3 pitidos; alerta en el panel y push al socio para renovar. Al pagar, se le da el acceso solo |
| Tag desconocido | `NEGADO` | LED rojo y 3 pitidos; alerta en el panel |
| El dueño da acceso desde la alerta | `ENTRADA` | La LILYGO recibe "abrir" (consulta larga a `/api/lectores/comandos`): LED verde y pitido |

- Un pase del mismo tag a menos de 10 s del anterior se ignora; quien no registra su salida en 4 h se da por fuera.
- **Internet automático.** Primero WiFi (hasta 3 redes de 2.4 GHz); si no hay, datos móviles con el SIM7070G (LTE-M / NB-IoT y, si no, 2G). Si el WiFi se cae más de 45 s pasa a datos, y en datos busca el WiFi cada 2 min para regresar. Sin internet decide con la lista de tags que guarda en su memoria.
- Por qué no MQTT: el lector es un solo cliente que siempre pregunta, así que HTTPS con una llave por lector (guardada como hash SHA-256) basta y no necesita un broker aparte.

### Simular entrada (prueba)

Mientras se termina la puerta, en **Mis Usuarios** cada socio tiene el botón **Simular entrada**: hace como si pasara su tarjeta, con las mismas reglas que el lector.

1. Con la membresía vencida se niega, queda la alerta en Accesos RFID y al socio le llega el push para renovar (si tiene la app con avisos).
2. El socio paga desde el teléfono y la alerta se cierra como "Renovó desde la app". Para entrar, vuelve a pasar su tarjeta (o "Simular entrada").
3. Con la membresía al día, "Simular entrada" registra la entrada (o la salida, si ya estaba dentro) y, si el lector está conectado, **prende el LED verde y suena el pitido de verdad**: la LILYGO recibe "abrir" por `/api/lectores/comandos`.

Las entradas simuladas quedan en el historial como "Simulada desde el panel" y en la bitácora. El botón está apagado por defecto (el sitio ya es público); para una demostración se prende con `ACCESO_SIMULACION=true` en Render. Las pruebas automáticas lo prenden en `ci.yml`.

### API del acceso

| Método | Ruta | Uso |
|---|---|---|
| POST | `/api/lectores/accesos` | El lector manda un EPC → `ENTRADA`, `SALIDA`, `NEGADO`, `IGNORADO` o `REGISTRO`, con cuántos quedan dentro |
| GET | `/api/lectores/comandos?espera=0..15` | Consulta larga: "abrir" / "negar" (alertas, renovación y entradas simuladas) |
| GET | `/api/lectores/lista` | Tags permitidos para decidir sin red |
| GET | `/api/gyms/{gymId}/acceso` | Resumen del panel: lectores, tags, alertas, quién está dentro y bitácora |
| POST | `/api/gyms/{gymId}/acceso/lectores` | Crear un lector (devuelve su llave una sola vez) |
| POST · DELETE | `/api/gyms/{gymId}/acceso/tarjetas` · `/tarjetas/{id}` | Ligar un tag a un socio · quitarlo |
| POST · DELETE | `/api/gyms/{gymId}/acceso/lectores/{lectorId}/registro` | Modo registro: el siguiente tag que pase se captura para asignarlo |
| POST | `/api/gyms/{gymId}/acceso/solicitudes/{id}/abrir` · `/negar` | Atender una alerta de acceso negado |
| GET · POST | `/api/gyms/{gymId}/acceso/simulacion` · `/simular` | Simular entrada (prueba): si está activa y con qué lector · `{userId}` pasa la tarjeta de ese socio |
| GET · POST | `/api/tienda/renovacion` | App: ver y preparar la renovación tras un acceso negado por membresía vencida (ver abajo) |

Las rutas `/api/lectores/*` piden el encabezado `X-Lector-Key`; las del panel, la sesión del dueño. Para probar sin placas: `node pruebas/lector-rfid.mjs preparar|probar|limpiar`.

### Renovar desde la puerta

Si el lector niega la entrada por **membresía vencida**, el socio puede renovar en ese momento desde la app y volver a pasar su tarjeta:

1. **El aviso.** Al negarse la entrada se crea la alerta de siempre para el dueño y, además, al socio le llega un **push**: "Tu membresía venció · Renueva tu Mensual por $480.00 desde la app y vuelve a pasar tu tarjeta en la puerta". Solo sale con una alerta nueva: si vuelve a pasar la tarjeta, no le llegan más avisos.
   - El `data` del push es `{tipo: "renovar_membresia", gymId, solicitudId, planId, varianteId, venceEn}`.
   - El plan sugerido es el que tenía, si sigue a la venta; si no, el destacado, el de un mes o el más barato.
2. **La pantalla de renovación.** Al tocar el aviso, la app pide `GET /api/tienda/renovacion` → `{vencida, fechaProximoPago, planActual, plan, planes, puerta}`. En `puerta` viene la alerta de la puerta: `PENDIENTE`, `APROBADA` (recepción le abrió), `RENOVADA` (ya pagó) o `EXPIRADA`.
3. **Preparar el pago.** `POST /api/tienda/renovacion?canal=app {planId?}` deja el carrito de la app con ese plan solo y lo devuelve en `carrito`. De ahí se paga con el checkout de siempre: tarjeta, PayPal o efectivo en tienda.
4. **Vuelve a pasar la tarjeta.** Al confirmarse el pago, la membresía se extiende y la alerta se cierra como `RENOVADA` ("Renovó desde la app" en el panel). La puerta no se abre sola: el socio vuelve a pasar su tarjeta y, ya al día, entra normal.
   - Así la puerta solo responde con la persona enfrente y no depende de que una orden llegue a tiempo al lector. Mientras alguien paga, los demás pasan su tarjeta como siempre.
   - Si mientras paga el encargado le da acceso desde el panel, la alerta queda aprobada (el lector responde una vez) y el pago solo renueva la membresía.
   - Con efectivo en tienda o en el mostrador es igual: al quedar pagada, basta con volver a pasar la tarjeta.

Pruebas: `pruebas/renovar-puerta.mjs` y `pruebas/simular-entrada.mjs`, incluidas en `correr-todas`.

---

# Problemática

Actualmente, muchos gimnasios medianos y locales presentan una desconexión entre sus procesos administrativos, el control de acceso y la gestión de los entrenamientos.

Los administradores pueden depender de procesos manuales o sistemas independientes para:

* Registrar clientes.
* Controlar y cobrar membresías.
* Verificar pagos en tiempo real.
* Controlar el acceso físico.
* Distribuir rutinas basadas en su equipamiento real.

Esta situación puede generar problemas como:

* Permitir el acceso a usuarios con membresías vencidas, generando pérdidas económicas.
* Dificultad para gestionar e identificar rápidamente a los usuarios.
* Uso de tarjetas físicas sin validación automatizada en la nube.
* Registros manuales de acceso (papel o Excel).
* Falta de integración entre la membresía y el control de acceso.
* Uso de aplicaciones genéricas que no consideran el equipamiento disponible en el gimnasio específico.

Por su parte, los usuarios pueden experimentar una experiencia fragmentada al depender de diferentes medios para acceder al gimnasio, consultar sus rutinas y registrar su progreso.

GymTrack busca solucionar esta problemática mediante la integración de estos procesos en una sola plataforma.

---

# Objetivo General

Desarrollar e implementar un **ecosistema tecnológico integral denominado GymTrack**, que combine una plataforma web administrativa, una aplicación móvil, servicios backend y un dispositivo IoT basado en tecnología RFID para centralizar la gestión de membresías, automatizar el control de acceso físico mediante validación en tiempo real y permitir la distribución de rutinas de entrenamiento personalizadas, mejorando la administración del gimnasio y la experiencia del usuario final.

---

# Objetivos Específicos

1. Diseñar y desarrollar una **plataforma web administrativa** para que los dueños de los gimnasios puedan contratar el servicio (SaaS), registrar su sucursal, dar de alta usuarios, gestionar membresías y crear rutinas.

2. Diseñar y desarrollar una **aplicación móvil** para que los usuarios finales consulten su progreso, rutinas y estado de cuenta.

3. Implementar una base de datos y servicios backend (Spring Boot + MongoDB) que permitan centralizar y gestionar de forma segura la información de múltiples gimnasios bajo una arquitectura multi-tenant.

4. Desarrollar un sistema de control de acceso IoT mediante ESP32 y tecnología RFID, capaz de validar en tiempo real el estado de la membresía de los usuarios.

5. Evaluar el funcionamiento e impacto de GymTrack mediante una implementación piloto, utilizando indicadores relacionados con la automatización, reducción de morosidad y experiencia de los usuarios.

---

# 🧩 Componentes Principales

GymTrack está compuesto por cuatro componentes tecnológicos principales:

```plaintext
                         GYMTRACK
                            │
      ┌─────────────┬───────┴────────┬─────────────┐
      │             │                │             │
      ▼             ▼                ▼             ▼
  Plataforma    Aplicación        Backend         IoT
     Web          Móvil       + Base de Datos  Control de
 (Gimnasios)    (Usuarios)     (Spring Boot)   Acceso RFID
      │             │                │             │
      └─────────────┴───────┬────────┴─────────────┘
                            │
                            ▼
                         Gimnasio
```

💻 1. Plataforma Web (Administración) — **este repositorio**
La plataforma web es el núcleo de administración comercial y operativa del proyecto. Aquí es donde los dueños de gimnasios interactúan con el ecosistema.

El dueño o Administrador podrá:

* Contratar el servicio GymTrack (Suscripción SaaS).
* Configurar la información de su gimnasio (equipamiento disponible).
* Agregar y registrar nuevos usuarios/clientes.
* Gestionar planes y membresías.
* Registrar pagos de mensualidades.
* Consultar estados de cuenta y usuarios morosos.
* Asignar credenciales RFID a los usuarios.
* Crear y administrar ejercicios y rutinas exclusivas de su gimnasio.
* Consultar el historial de accesos registrados por el dispositivo IoT.

📱 2. Aplicación Móvil
La aplicación móvil está desarrollada utilizando React Native, Expo y TypeScript. Estará enfocada principalmente en el cliente final.

El Usuario podrá:

* Iniciar sesión.
* Consultar su perfil.
* Consultar el estado de su membresía y la fecha de vencimiento.
* Consultar las rutinas creadas por su gimnasio (adaptadas al equipo real).
* Registrar entrenamientos (series, repeticiones, peso).
* Consultar récords personales y progreso a lo largo del tiempo.
* Consultar su historial de entrenamientos.
* Su acceso físico a las instalaciones se realizará mediante una credencial RFID física.

🔑 3. Sistema de identificación RFID
El sistema utilizará tecnología RFID (Radio Frequency Identification) para identificar a los usuarios en la entrada.

La credencial podrá tomar diferentes formas:

* Tarjeta RFID.
* Llavero RFID.
* Pulsera RFID.
* Otro dispositivo compatible.

El usuario únicamente deberá acercar su credencial al lector instalado en la entrada.

🚪 4. Control de acceso IoT
El módulo IoT está en la entrada del gimnasio (ver [Control de acceso RFID](#-control-de-acceso-rfid)).

Su función:

* Detectar una credencial RFID UHF.
* Obtener el identificador asociado (EPC).
* Enviar la solicitud de validación segura (HTTPS con llave del lector) al backend en Java.
* Consultar la base de datos (MongoDB) para verificar el estado de pago.
* Autorizar o rechazar el acceso, y registrar la entrada o la salida.
* Avisar al dueño en el panel cuando se niega un acceso, para que decida si abre.
* Responder con LEDs y buzzer (entrada, salida y negado).

🗄️ 5. Backend y Base de Datos
GymTrack utiliza **Java Spring Boot** como API backend principal y **MongoDB Atlas** como base de datos NoSQL.

La base de datos centralizada permite que tanto la plataforma web como la app móvil (y eventualmente el dispositivo IoT) consuman y actualicen la misma información en tiempo real.

Una estructura conceptual:

```plaintext
Gimnasio
   │
   ├── Administradores (Web)
   │
   ├── Usuarios (App Móvil)
   │     │
   │     ├── Membresía
   │     ├── Credencial RFID
   │     ├── Rutinas
   │     └── Entrenamientos
   │
   ├── Máquinas y Ejercicios
   │
   └── Registros de acceso
```

🔐 Seguridad y Multi-tenancy
Dado que la plataforma web permitirá a múltiples gimnasios contratar el servicio, la información se aísla a nivel lógico y de base de datos para asegurar que cada administrador solo pueda ver y modificar los datos de su propio gimnasio. Las contraseñas se guardan cifradas con BCrypt y las cuentas de la página confirman su correo antes de entrar.

🌐 Comunicación IoT
El lector habla con el backend por HTTPS (TLS) sobre WiFi, o por LTE-M / 2G con su módem cuando no hay WiFi. Las órdenes del panel le llegan con una consulta larga, sin broker MQTT.

---

# 🛠️ Stack tecnológico

**Página web (frontend)**

| Tecnología | Uso |
|---|---|
| HTML5, CSS3 y JavaScript (Vanilla) | Interfaz y lógica de la página, servida directamente por Spring Boot |
| Bootstrap 5.3 y Boxicons | Diseño responsivo, componentes e íconos |
| Leaflet + Leaflet Routing Machine | Mapa de ubicación y ruta desde la ubicación del usuario |
| EmailJS | Envío del formulario de contacto al Gmail del equipo |
| Barlow Condensed, DM Sans y Manrope | Tipografías de la marca, autoalojadas |

**Backend y seguridad**

| Tecnología | Uso |
|---|---|
| Java 17 + Spring Boot 4.1 | API REST y servidor de la página |
| MongoDB Atlas + Spring Data MongoDB | Base de datos NoSQL en la nube |
| API de Brevo + Thymeleaf | Correos de la cuenta con plantillas HTML |
| BCrypt (spring-security-crypto) | Cifrado de contraseñas |
| iText Core 9 (kernel, layout, barcodes, svg) | Recibos, tickets de 80 mm y fichas Paynet en PDF, con QR, código de barras y los logos de las formas de pago (licencia AGPL) |
| Expo Push | Notificaciones push a la app móvil |
| Docker + Render | Publicación de la página y la API |
| GitHub Actions + GitHub Pages | Publicación de la parte estática |

**Aplicación móvil** (repositorio aparte)

| Tecnología | Uso |
|---|---|
| React Native | Desarrollo multiplataforma |
| Expo y Expo Router | Framework de desarrollo y manejo de navegación |
| TypeScript | Tipado estático |

**IoT (control de acceso)**

| Tecnología | Uso |
|---|---|
| LILYGO T-SIM7070G (ESP32 + módem SIM7070) | Lector de la puerta, con WiFi, LTE-M y 2G (TinyGSM) |
| YRM1004 (RFID UHF) | Lectura de tarjetas, llaveros y stickers UHF |
| HTTPS + llave por lector (hash SHA-256) | Comunicación segura con la API |
| LEDs y buzzer pasivo | Respuesta en la puerta: entrada, salida y negado |

---

# 🗺️ Roadmap

Fase 1 — Planeación
- [x] Definir problemática.
- [x] Definir objetivo general.
- [x] Definir modelo B2B2C (SaaS).
- [x] Diseñar arquitectura multidisciplinaria.

Fase 2 — Plataforma Web & Backend
- [x] Configurar proyecto en Spring Boot y conectar MongoDB Atlas.
- [x] Crear endpoints básicos (Usuarios, Gimnasios, Máquinas, Rutinas, Workouts).
- [x] Desarrollar Landing Page comercial funcional (HTML/CSS/JS + Bootstrap).
- [x] Desarrollar y conectar el panel administrativo para dueños de gimnasios.
- [x] Formulario de contacto (EmailJS) y mensajes de WhatsApp.
- [x] Verificación por correo, recuperación y cambio de contraseña.
- [x] Reemplazar SHA-256 por BCrypt en las contraseñas.
- [x] Implementar sesiones seguras con tokens (token de sesión con huella SHA-256 y vencimiento; ver "Seguridad y sesiones").
- [x] Publicar la parte estática de la página en GitHub Pages.
- [x] Publicar la página y la API en Render (Docker) para que el catálogo, el registro y el panel también funcionen en línea.
- [x] Enviar los correos por la API de Brevo (Render bloquea SMTP).
- [x] Tienda por gimnasio: productos, planes de membresía, carrito y pedidos (primero con Medusa; ahora nativa en Spring y MongoDB).
- [x] Pagos simulados (tarjeta, Paynet y PayPal), venta en mostrador y recibos en PDF.
- [x] Pestaña de Ventas en el panel con gráficas, reembolsos y cancelaciones.
- [x] Pruebas de punta a punta de la web y revisión automática de cada PR (GitHub Actions).

Fase 3 — Aplicación Móvil (Usuarios)
- [x] Crear proyecto base en Expo.
- [x] Diseñar pantallas clave (Auth, Tabs principales: Progreso, Rutinas, Entrenar).
- [x] Implementar capa de API y conectar `fetch` hacia el backend en Spring Boot.
- [x] Unirse a un gimnasio con código de invitación y directorio de gimnasios.
- [x] Registro de entrenamientos, progreso e historial con datos reales.
- [x] Notificaciones push de la membresía (Expo).
- [x] Conectar la app al backend publicado en Render.
- [ ] Pantalla de verificación de correo en la app.
- [ ] Mejorar el manejo de la sesión persistente y seguridad (Tokens): mandar el token de sesión y pedir el cambio de la contraseña temporal (`contrasenaTemporal`).

Fase 4 — IoT (Control de Acceso)
- [x] Configurar el ESP32 (LILYGO T-SIM7070G) y el lector RFID UHF (YRM1004).
- [x] Conectar el lector a Spring Boot por HTTPS (en lugar de un broker MQTT), con lista local para cuando no hay red.
- [x] Registrar entradas y salidas, y alertas de acceso negado en el panel con "dar acceso".
- [x] Respaldo por LTE-M y 2G.
- [x] Señales en la puerta con LEDs y buzzer.
- [ ] Mecanismo de apertura (servo o chapa eléctrica) en la puerta.

Fase 5 — Integración e Investigación
- [ ] Pruebas E2E del ecosistema (Web -> Backend -> MongoDB -> IoT -> App).
- [ ] Instalación piloto en un gimnasio real.
- [ ] Evaluación de impacto (reducción de morosidad y adopción).

---

# 📊 Indicadores de impacto
* Tiempo de validación: Medir rapidez del acceso
* Accesos automatizados: Medir funcionamiento del sistema
* Membresías vencidas detectadas: Evaluar control administrativo
* Accesos rechazados: Evaluar validación
* Procesos manuales reducidos: Medir automatización
* Uso de rutinas digitales: Medir adopción
* Uso de la aplicación: Medir participación
* Satisfacción del usuario: Evaluar experiencia
* Retención de clientes: Evaluar impacto comercial

---

# 📌 Estado del proyecto
Estado: 🚧 En desarrollo activo

La página web está publicada completa en Render (https://gtweb.onrender.com):
- página principal;
- catálogo conectado a MongoDB Atlas;
- contacto;
- registro con verificación por correo;
- inicio de sesión;
- panel del gimnasio;
- correos de la cuenta (Brevo);
- tienda de cada gimnasio, con pagos simulados, mostrador y ventas, en el mismo servicio de Spring y MongoDB;
- control de acceso RFID (pestaña "Accesos RFID" del panel).

La sesión de la página usa token. La aplicación móvil consume por defecto la misma API publicada en Render. Faltan dos cosas:
- que la app mande el token de sesión, para activar `EXIGIR_TOKEN=true` en Render;
- agregar la verificación de correo en la app.

```plaintext
        Desarrollo de Apps
                │
                ▼
          Aplicación móvil
                │
                │
Negocios ─── GymTrack ─── IoT
                │
                │
                ▼
         Backend (Java) + BD (MongoDB)
                │
                ▼
        Redes y Seguridad
                │
                ▼
          Investigación
```

# 👥 Proyecto académico
* Proyecto: GymTrack
* Modelo de negocio: B2B2C (SaaS)
* Plataforma Administrativa: Web (HTML/JS/Bootstrap)
* Aplicación Usuarios: React Native + Expo
* Backend: Java Spring Boot + MongoDB
* Control de acceso: RFID + ESP32
* Comunicación IoT: MQTT + TLS

Áreas académicas involucradas:
* Desarrollo de Aplicaciones Móviles
* Negocios Electrónicos
* Internet de las Cosas
* Administración y Seguridad de Redes
* Taller de Investigación II

# 🤝 Equipo y flujo de trabajo

| Integrante | GitHub | Rama |
|---|---|---|
| Yael | [@YaellCh](https://github.com/YaellCh) | `yael` |
| Eduardo | [@EduardoGomezTics](https://github.com/EduardoGomezTics) | `eduardo` |
| José María | [@JoseOE](https://github.com/JoseOE) | `jose` |
| Valeria | [@ValeSot0](https://github.com/ValeSot0) | `valeria` |
| Edwin | [@EdwinSotoHz](https://github.com/EdwinSotoHz) | `edwin` |

Cada integrante trabaja en su propia rama:
1. Antes de empezar, actualiza su rama con `main`.
2. Al terminar, sus cambios llegan a `main` mediante un Pull Request.

**Sprint 1** — ✅ terminado

| Integrante | Entregable | PR |
|---|---|---|
| Yael | Menú de secciones del proyecto y ubicación en el mapa | [#1](https://github.com/JoseOE/GTWeb/pull/1) |
| Eduardo | Slider del proyecto | [#2](https://github.com/JoseOE/GTWeb/pull/2) |
| José | Sección "Nosotros" en el frontend | [#3](https://github.com/JoseOE/GTWeb/pull/3) |
| Valeria | Conexión de la base de datos de MongoDB Atlas a la página | [#4](https://github.com/JoseOE/GTWeb/pull/4) |
| Edwin | Backend de la página web funcional para el catálogo del proyecto | [#5](https://github.com/JoseOE/GTWeb/pull/5) |

**Sprint 2** — ✅ terminado

| Integrante | Entregable | PR |
|---|---|---|
| Yael | Formulario de contacto con Gmail (EmailJS) | [#10](https://github.com/JoseOE/GTWeb/pull/10) |
| Eduardo | Formulario de registro con verificación por correo electrónico (MongoDB Atlas, JavaScript y HTML5) | [#6](https://github.com/JoseOE/GTWeb/pull/6), [#11](https://github.com/JoseOE/GTWeb/pull/11) |
| José | Formulario de inicio de sesión | [#7](https://github.com/JoseOE/GTWeb/pull/7) |
| Valeria | Mensaje de WhatsApp | [#8](https://github.com/JoseOE/GTWeb/pull/8) |

**Fuera de sprint:** panel del gimnasio y API de la app móvil ([#9](https://github.com/JoseOE/GTWeb/pull/9)).

**Después del Sprint 2**

| Integrante | Cambio | PR |
|---|---|---|
| José | README con la ejecución local de la página web | [#12](https://github.com/JoseOE/GTWeb/pull/12) |
| José | Publicación de la página en GitHub Pages | [#13](https://github.com/JoseOE/GTWeb/pull/13) |
| Edwin | Corrección de la ruta del mapa hacia las oficinas | [#14](https://github.com/JoseOE/GTWeb/pull/14) |
| Yael | La ruta al gimnasio se traza sola y el panel de indicaciones se ve a su tamaño | [#15](https://github.com/JoseOE/GTWeb/pull/15) |
| José | Sección "Nosotros" ampliada con el origen y la misión | [#16](https://github.com/JoseOE/GTWeb/pull/16), [#17](https://github.com/JoseOE/GTWeb/pull/17) |
| Yael | Plantilla de EmailJS y confirmación animada del formulario de contacto | [#18](https://github.com/JoseOE/GTWeb/pull/18), [#19](https://github.com/JoseOE/GTWeb/pull/19) |
| Edwin | Dockerfile para desplegar en Render y puerto configurable | [#20](https://github.com/JoseOE/GTWeb/pull/20) |
| Valeria | Envío de correos por la API de Brevo en lugar de SMTP | [#21](https://github.com/JoseOE/GTWeb/pull/21) |

**Sprint 3: tienda por gimnasio** — ✅ terminado

| Integrante | Entregable | PR |
|---|---|---|
| José | Bloque 1: Medusa, integración con Spring, productos y planes de membresía | [#22](https://github.com/JoseOE/GTWeb/pull/22) |
| Yael | Bloque 2: tienda web del miembro, carrito y pedidos | [#23](https://github.com/JoseOE/GTWeb/pull/23) |
| Eduardo | Bloque 3: pago con tarjeta simulado y venta en mostrador | [#24](https://github.com/JoseOE/GTWeb/pull/24) |
| Valeria | Bloque 4: ficha Paynet simulada, recibos en PDF y correos | [#27](https://github.com/JoseOE/GTWeb/pull/27) |
| Edwin | Bloque 5: PayPal simulado y pestaña de Ventas con gráficas | [#31](https://github.com/JoseOE/GTWeb/pull/31) |

Ajustes dentro del sprint:

| Integrante | Cambio | PR |
|---|---|---|
| Eduardo | Mostrador: una tarjeta por producto y una sola para las membresías | [#25](https://github.com/JoseOE/GTWeb/pull/25) |
| José | Presentaciones en kilos y orden de las presentaciones | [#26](https://github.com/JoseOE/GTWeb/pull/26) |
| José | Pasos probados para desplegar la tienda en Render | [#28](https://github.com/JoseOE/GTWeb/pull/28) |
| Eduardo | El ticket del mostrador se arma al instante en el navegador | [#29](https://github.com/JoseOE/GTWeb/pull/29) |
| Yael | Quita el botón «Ver mi tienda» del panel | [#30](https://github.com/JoseOE/GTWeb/pull/30) |

**Después del Sprint 3: revisión completa del sitio**

| Integrante | Cambio | PR |
|---|---|---|
| José | Seguridad: sesión con token y permisos en la API | [#32](https://github.com/JoseOE/GTWeb/pull/32) |
| Valeria | Panel del dueño: Resumen con datos reales, menú agrupado y regla Visita + mes | [#33](https://github.com/JoseOE/GTWeb/pull/33) |
| Edwin | Contraste AA, limpieza de estilos y contraseña temporal en el alta de recepción | [#34](https://github.com/JoseOE/GTWeb/pull/34) |
| Yael | Textos ajustados a lo real, catálogo sincronizado y carrito más rápido | [#35](https://github.com/JoseOE/GTWeb/pull/35) |
| Eduardo | Pruebas de punta a punta en el repositorio y revisión automática de cada PR | [#36](https://github.com/JoseOE/GTWeb/pull/36) |

**Después del Sprint 3: tienda sin Medusa** (rama `tienda-mongo`)

| Integrante | Entregable | PR |
|---|---|---|
| Edwin | Productos en MongoDB, inventario atómico, ventas con agregaciones y migración desde Medusa | [#38](https://github.com/JoseOE/GTWeb/pull/38) |
| Valeria | Carrito, pedidos, simuladores en Java, Paynet, reembolsos y cancelaciones sin Medusa | [#39](https://github.com/JoseOE/GTWeb/pull/39) |
| Yael | Escaparate desde MongoDB y sin el aviso "Despertando la tienda" | [#40](https://github.com/JoseOE/GTWeb/pull/40) |
| Eduardo | Mostrador nativo, pruebas y CI sin Medusa | [#41](https://github.com/JoseOE/GTWeb/pull/41) |
| José | Quita Medusa del proyecto y actualiza la documentación | [#42](https://github.com/JoseOE/GTWeb/pull/42) |

🏋️ GymTrack
Administra. Identifica. Accede. Entrena. Analiza. Mejora.
