<div align="center">

<img src="assets/images/logo-g.png" alt="Logo de El Globo" width="96" />

# 🎈 El Globo — App Móvil

### Aplicación móvil del Club Social y Deportivo "El Globo"

Construida con **React Native**, **Expo** y **TypeScript** — consume la API REST de El Globo con autenticación JWT, sesión guardada de forma segura y una experiencia distinta según quién la use: invitados, socios e instructores.

![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![NestJS](https://img.shields.io/badge/API-NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)

</div>

---

## 📋 Tabla de contenidos

- [Acerca del proyecto](#-acerca-del-proyecto)
- [Ecosistema El Globo](#-ecosistema-el-globo)
- [Características principales](#-características-principales)
- [Tecnologías utilizadas](#-tecnologías-utilizadas)
- [Estructura del proyecto](#-estructura-del-proyecto)
- [Requisitos previos](#-requisitos-previos)
- [Instalación](#-instalación)
- [Configuración](#-configuración)
- [Puesta en marcha](#-puesta-en-marcha)
- [Uso de la aplicación](#-uso-de-la-aplicación)
- [Qué ve cada perfil](#-qué-ve-cada-perfil)
- [Autenticación y sesión](#-autenticación-y-sesión)
- [Reglas de negocio](#-reglas-de-negocio)
- [Endpoints que consume](#-endpoints-que-consume)
- [Solución de problemas](#-solución-de-problemas)
- [Créditos](#-créditos)

---

## 📖 Acerca del proyecto

**El Globo App** es la aplicación móvil del club social y deportivo *El Globo* (Rosario, Santa Fe). Permite que cualquier persona conozca las actividades y cuotas del club, que quien quiera sumarse envíe su solicitud de asociación, y que los **socios** y **instructores** gestionen lo suyo desde el celular: estado de cuenta, inscripciones, casillero, grupo familiar y asistencia a clases.

Se conecta a la misma API REST (NestJS, TypeORM y MySQL) que usa el panel web de administración, por lo que los datos y las reglas del club son siempre los mismos. Se prueba directamente en el teléfono con **Expo Go**, sin necesidad de compilar la aplicación.

Desarrollada como Trabajo Práctico Final de **Práctica Profesionalizante II** — Instituto Superior de Computación Administrativa (ISCA 4014), Rosario.

## 🧩 Ecosistema El Globo

El sistema completo está formado por tres proyectos que trabajan sobre la misma base de datos:

| Proyecto | Descripción | Repositorio |
|---|---|---|
| 🖥️ **Backend** | API REST con NestJS, TypeORM, MySQL, JWT y control de acceso por roles | [el-globo-backend](https://github.com/Short884/el-globo-backend) |
| 🌐 **Frontend web** | Panel de administración con React y Vite | [el-globo-frontend](https://github.com/santiago1cainelli/practica-profesionalizante-etapa-4) |
| 📱 **App móvil** | Este repositorio, con React Native y Expo | — |

> Cobradores y administradores siguen trabajando desde el panel web. La app está pensada para invitados, socios e instructores.

## ✨ Características principales

- 🏟️ **Vitrina pública** con las actividades del club, sus horarios, aranceles y cupos disponibles, sin necesidad de iniciar sesión.
- 📝 **Solicitud de asociación** desde la app: el club revisa el pedido y entrega las credenciales de acceso.
- 🪪 **Carnet digital** del socio, con su categoría y su estado.
- 💳 **Estado de cuenta** con el saldo pendiente y el historial de cupones, y **comprobante** de cada uno para compartir.
- 🏋️ **Inscripción y baja de actividades** con aviso del costo que se suma al cupón mensual.
- 🔒 **Casilleros**: grilla con los libres y ocupados, alquiler y liberación del propio casillero, con las mismas reglas del club.
- 👨‍👩‍👧 **Grupo familiar** del socio a la vista.
- ✅ **Toma de asistencia** para instructores: lista de inscriptos, marcado de presentes y guardado en un solo paso.
- 🔐 **Inicio de sesión real** contra la API, con la sesión guardada en el almacenamiento cifrado del dispositivo (`expo-secure-store`).
- 🛡️ **Navegación según el rol**: cada perfil entra a su propio conjunto de pantallas.
- 🚦 **Avisos según el estado del socio**: solicitud en revisión, suspensión por mora o baja.
- 🔌 **Cliente de API centralizado**, con detección automática de la dirección del backend en desarrollo y mensajes de error claros en español.
- 🔄 **Actualización a demanda**: tirar para refrescar y recarga silenciosa al volver a cada pantalla.

## 🛠 Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| [React Native](https://reactnative.dev/) | Interfaz móvil nativa con React |
| [Expo](https://expo.dev/) | Herramientas, ejecución y pruebas en el dispositivo |
| [Expo Go](https://expo.dev/go) | App para probar el proyecto en el celular |
| [TypeScript](https://www.typescriptlang.org/) | Lenguaje de desarrollo |
| [React Navigation](https://reactnavigation.org/) | Navegación por pestañas y pilas, según el rol |
| [Axios](https://axios-http.com/) | Cliente HTTP con interceptores para el token y los errores |
| [expo-secure-store](https://docs.expo.dev/versions/latest/sdk/securestore/) | Almacenamiento cifrado del token de sesión |
| [expo-linear-gradient](https://docs.expo.dev/versions/latest/sdk/linear-gradient/) | Degradados del carnet y la portada |
| [@expo/vector-icons](https://docs.expo.dev/guides/icons/) | Íconos de la interfaz |
| [El Globo API](https://github.com/tu-usuario/el-globo-backend) | Backend NestJS con JWT y roles |

## 📁 Estructura del proyecto

```
App.tsx                         # Raíz: proveedor de sesión + navegación
assets/                         # Ícono, splash e imágenes
│
└── src/
    ├── config/
    │   ├── api.ts              # URL del backend (detección automática en desarrollo)
    │   └── club.ts             # Datos de contacto y precios de referencia del club
    │
    ├── api/
    │   ├── client.ts           # Axios: token, desempaquetado de respuestas y errores
    │   └── services.ts         # Una función por endpoint de la API
    │
    ├── context/
    │   └── AuthContext.tsx     # Sesión, perfil del socio e instructor
    │
    ├── hooks/
    │   └── useFetch.ts         # Carga, refresco y recarga al volver a la pantalla
    │
    ├── navigation/
    │   ├── index.tsx           # Navegadores de invitado, socio, instructor y otros roles
    │   └── types.ts            # Parámetros de las pantallas
    │
    ├── screens/                # Una pantalla por archivo
    │   ├── HomeScreen.tsx · ActividadesScreen.tsx · SolicitudScreen.tsx
    │   ├── LoginScreen.tsx · ContactoScreen.tsx
    │   ├── SocioHomeScreen.tsx · CuentaScreen.tsx · CuponDetalleScreen.tsx · CasillerosScreen.tsx · PerfilScreen.tsx
    │   └── InstructorClasesScreen.tsx · AsistenciaScreen.tsx · InstructorPerfilScreen.tsx
    │
    ├── components/             # Piezas reutilizables
    │   ├── ui.tsx              # Botones, campos, avisos, tarjetas, filtros
    │   ├── Carnet.tsx · ActividadCard.tsx · EstadoBanner.tsx
    │   └── ChangePasswordModal.tsx
    │
    ├── utils/
    │   ├── format.ts           # Dinero, fechas, etiquetas y validaciones de formulario
    │   ├── negocio.ts          # Deuda, cupos, estados y reglas del club
    │   ├── storage.ts          # Sesión segura (SecureStore, o localStorage en la web)
    │   └── alerta.ts           # Diálogos que también funcionan en el navegador
    │
    ├── theme.ts                # Colores, espaciados y sombras
    └── types.ts                # Tipos de los datos de la API
```

## ✅ Requisitos previos

- [Node.js](https://nodejs.org/) v20 LTS o superior
- La app **Expo Go** instalada en tu celular ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) · [iOS](https://apps.apple.com/app/expo-go/id982107779))
- El **backend corriendo** (con MySQL activo): [el-globo-backend](https://github.com/tu-usuario/el-globo-backend)
- La **PC y el celular conectados a la misma red Wi-Fi**
- Un usuario de socio o de instructor para iniciar sesión (ver [Uso de la aplicación](#-uso-de-la-aplicación))

## 🚀 Instalación

**1. Cloná el repositorio**

```bash
git clone https://github.com/tu-usuario/el-globo-app.git
cd el-globo-app
```

**2. Instalá las dependencias**

```bash
npm install
```

## ⚙️ Configuración

La app necesita saber dónde está el backend. **En la mayoría de los casos no tenés que configurar nada**: en desarrollo, con Expo Go, la app detecta sola la IP de tu PC (la misma que usa Expo para servirte la app) y llama a `http://<IP-de-tu-PC>:3000/api`.

Si esa detección no funciona (por ejemplo, el backend corre en otra computadora), indicá la dirección a mano:

**1. Averiguá la IP de tu PC en la red local**

En Windows, abrí una terminal y ejecutá `ipconfig`. Buscá la **Dirección IPv4** del adaptador Wi-Fi (por ejemplo `192.168.1.35`).

**2. Creá un archivo `.env` en la raíz del proyecto**

```env
EXPO_PUBLIC_API_URL=http://192.168.1.35:3000/api
```

> ⚠️ **Importante**
> - Usá la IP de tu PC, **no** `localhost`: en el celular, `localhost` es el propio teléfono.
> - La dirección **termina en `/api`**, sin barra final y sin comillas.
> - El puerto `3000` es el que usa el backend por defecto (variable `PORT` de su `.env`).
> - No subas el archivo `.env` al repositorio: agregalo al `.gitignore`.

Si no hay ninguna dirección disponible, la app usa `http://10.0.2.2:3000/api`, que **solo funciona en el emulador de Android**.

### Datos del club

La dirección, los teléfonos, el correo y el horario de atención que muestra la app están en [`src/config/club.ts`](src/config/club.ts). Son valores provisorios: reemplazalos por los reales del club.

## ▶️ Puesta en marcha

1. Levantá MySQL y el backend (`npm run start:dev` en la carpeta del backend). Tiene que aparecer:

   ```
   El Globo API escuchando en http://localhost:3000/api
   ```

2. Iniciá la app:

   ```bash
   npx expo start -c
   ```

   La opción `-c` limpia la caché y asegura que se lean los cambios del `.env`.

3. Abrí **Expo Go** en el celular y escaneá el código QR que aparece en la terminal.

> 💡 **Tip:** antes de abrir la app, comprobá la conexión desde el navegador del celular entrando a `http://TU_IP:3000/api/actividades`. Si ves una lista de actividades en formato JSON, el celular llega correctamente al backend.

<details>
<summary><strong>🖥️ Probarla desde la PC (navegador)</strong></summary>

Para revisar la app sin celular, usá la versión web de Expo:

```bash
npx expo install react-dom react-native-web @expo/metro-runtime
npx expo start --web
```

Se abre en `http://localhost:8081`. Para ver el tamaño de un teléfono, abrí las herramientas del navegador (`F12`) y activá el modo dispositivo (`Ctrl+Shift+M`).

En la web no existe "tirar para refrescar" (usá `F5`) y "Compartir comprobante" puede no estar disponible. La sesión se guarda en `localStorage` en lugar del almacenamiento cifrado del celular.
</details>

## 📡 Uso de la aplicación

### 1. Sin iniciar sesión

Cualquier persona puede recorrer la portada con las cuotas, buscar actividades y enviar su **solicitud de asociación** desde la pestaña *Asociarme*.

### 2. Conseguir un usuario

La app no crea usuarios: el club los entrega al aprobar una solicitud. El flujo completo es:

1. La persona completa la solicitud en la app (queda en estado **pendiente**).
2. Un administrador la aprueba desde el panel web.
3. El administrador crea el usuario de acceso (rol `SOCIO`) vinculado a ese socio y le entrega las credenciales.

Con los datos de prueba del proyecto, podés ingresar con estas cuentas (clave `Prueba123!`):

| Perfil | Usuario | Qué muestra |
|---|---|---|
| Socio titular de grupo familiar | `martin.gimenez@mail.com` | Carnet, cupón grupal, casillero y grupo familiar |
| Socia vitalicia | `norma.quiroga@mail.com` | Categoría sin cuota social |
| Socia suspendida por mora | `rocio.medina@mail.com` | Avisos de suspensión e inscripciones bloqueadas |
| Socia con cupón reemitido | `paula.aguirre@mail.com` | Saldo con recargo por mora |
| Instructor | `marcelo.fontana@elglobo.com.ar` | Mis clases y toma de asistencia |

### 3. Navegar por la app

La app abre en la pestaña que corresponde a cada perfil. Mirá [Qué ve cada perfil](#-qué-ve-cada-perfil).

## 👥 Qué ve cada perfil

| Perfil | Pestañas | Qué puede hacer |
|---|---|---|
| **Invitado** | Inicio · Actividades · Asociarme · Ingresar | Ver cuotas y actividades, enviar la solicitud de asociación, consultar el contacto del club |
| **Socio** | Mi club · Actividades · Mis cupones · Casillero · Mi perfil | Ver su carnet y estado de cuenta, compartir comprobantes, inscribirse o darse de baja de actividades, alquilar o liberar su casillero, ver su grupo familiar, editar su contacto, cambiar la contraseña, solicitar su baja |
| **Instructor** | Mis clases · Actividades · Mi perfil | Ver sus clases con los inscriptos, tomar asistencia, cambiar la contraseña |
| **Cobrador / Administrador** | — | Reciben un aviso: su trabajo se hace desde el panel web |

> Lo que cada usuario puede hacer lo decide también el backend: aunque se intente desde otra herramienta, la API aplica las mismas reglas por rol.

## 🔐 Autenticación y sesión

- El login llama a `POST /auth/login` con `email` y `password`, y recibe `{ accessToken, user }`.
- El token JWT y los datos básicos del usuario se guardan con `expo-secure-store`, en el almacenamiento cifrado del dispositivo.
- Cada petición a la API envía automáticamente el header `Authorization: Bearer <token>`.
- Al abrir la app, la sesión guardada se restaura sola.
- Si el servidor responde `401` (token vencido), la app cierra la sesión y avisa: *"Tu sesión venció. Ingresá nuevamente."*
- Al cerrar sesión se elimina el token del dispositivo.
- El token vence según la configuración del backend (`JWT_EXPIRES_IN`, por defecto 8 horas).
- Si olvidaste tu contraseña, el club tiene que restablecerla: la app no incluye recuperación de clave.

## 📏 Reglas de negocio

La app muestra las reglas del club tal como las aplica el sistema:

| Regla | Cómo se refleja en la app |
|---|---|
| **Categorías** (Cadete, Activo, Vitalicio) | El carnet muestra la categoría que calcula el sistema según la edad y la antigüedad |
| **Plan Grupo Familiar** | Un solo recibo para todo el grupo, emitido a nombre del titular; los demás integrantes ven un aviso con quién lo recibe |
| **Recargo por mora (5 %)** | Los cupones reemitidos muestran el recargo como un concepto aparte en el comprobante |
| **Deuda sin duplicados** | Un cupón impago que fue reemitido con recargo no se suma dos veces al saldo pendiente |
| **Suspensión por mora** | El socio suspendido ve un aviso y no puede inscribirse en actividades |
| **Cupos** | Las actividades muestran los lugares disponibles o "Cupo completo"; si no tienen límite, lo indican |
| **Solicitud pendiente** | Hasta que el club apruebe la solicitud, el socio ve "Solicitud en revisión" |

> La asistencia que guarda el sistema es **una sola por inscripto** (la de la clase actual), sin fecha ni historial.

## 🔗 Endpoints que consume

<details>
<summary><strong>🔑 Autenticación y perfil</strong></summary>

| Método | Ruta | Uso en la app |
|---|---|---|
| `POST` | `/auth/login` | Iniciar sesión |
| `GET` | `/auth/me` | Datos del instructor logueado |
| `PATCH` | `/auth/change-password` | Cambiar la propia contraseña |
| `GET` | `/socios/me` | Ficha completa del socio: casillero, grupo y actividades |
| `PATCH` | `/socios/:id` | Editar teléfono, dirección y localidad |
| `DELETE` | `/socios/:id` | Solicitar la baja del club |

</details>

<details>
<summary><strong>🏟️ Actividades e inscripciones</strong></summary>

| Método | Ruta | Uso en la app |
|---|---|---|
| `GET` | `/actividades` | Vitrina pública de actividades |
| `GET` | `/actividades/asistencia` | Clases del instructor con sus inscriptos |
| `POST` | `/inscripciones` | Inscribirse en una actividad |
| `DELETE` | `/inscripciones/socio/:socioId/actividad/:actividadId` | Darse de baja de una actividad |
| `PUT` | `/inscripciones/actividad/:id/asistencias` | Guardar la asistencia de una clase |

</details>

<details>

<summary><strong>🔒 Casilleros</strong></summary>

| Método | Ruta | Uso en la app |
|---|---|---|
| `GET` | `/casilleros` | Grilla de casilleros: la app solo conserva cuáles están libres y cuál es el del socio |
| `PATCH` | `/casilleros/:id` | Alquilar (con `socioId` propio) o liberar (con `socioId: null`) el casillero |

</details>

<details>
<summary><strong>💳 Cupones, solicitud de alta y precios</strong></summary>

| Método | Ruta | Uso en la app |
|---|---|---|
| `GET` | `/cupones` | Cupones del socio logueado |
| `POST` | `/socios` | Enviar la solicitud de asociación (público) |
| `GET` | `/configuracion/publica` | *(Opcional)* Cuotas vigentes para la portada |

Si el backend no publica `/configuracion/publica`, la app muestra los valores de referencia del club ($35.000 cadetes, $50.000 activos, $80.000 grupo familiar y $2.500 casillero).

</details>

## 🩺 Solución de problemas

<details>
<summary><strong>"No se pudo conectar con el servidor"</strong></summary>

La app no está llegando al backend. Revisá, en este orden:

1. Que el backend y MySQL estén corriendo.
2. Que el celular y la PC estén en la **misma red Wi-Fi** (no en datos móviles ni en una red de invitados).
3. Que `http://TU_IP:3000/api/actividades` abra en el navegador del celular.
4. Si definiste `EXPO_PUBLIC_API_URL`, que tenga la **IP de tu PC**, termine en `/api` y que hayas reiniciado con `npx expo start -c`.
</details>

<details>
<summary><strong><code>http://TU_IP:3000</code> no abre desde el celular</strong></summary>

Casi siempre es el firewall o el tipo de red de Windows:

- Marcá tu red Wi-Fi como **Red privada** (Configuración → Red e Internet → Wi-Fi).
- Permití el puerto del backend. En PowerShell **como administrador**:

  ```powershell
  netsh advfirewall firewall add rule name="NestJS 3000" dir=in action=allow protocol=TCP localport=3000
  ```

- Desactivá temporalmente cualquier VPN o DNS privado del celular.
- Si el router aísla los dispositivos, usá el **hotspot del celular** conectando la PC a esa red.
</details>

<details>
<summary><strong>Funciona en el emulador de Android pero no en el celular</strong></summary>

El emulador usa `http://10.0.2.2:3000/api` para llegar a tu PC. En un celular físico hay que usar la IP local de la PC (la app la detecta sola o se indica en `EXPO_PUBLIC_API_URL`).
</details>

<details>
<summary><strong>"Project is incompatible with this version of Expo Go"</strong></summary>

Tu Expo Go no coincide con la versión de Expo del proyecto. Actualizá Expo Go desde la tienda de aplicaciones.
</details>

<details>
<summary><strong>Los cambios del <code>.env</code> no se aplican</strong></summary>

Expo no relee las variables en caliente. Detené el servidor y ejecutá `npx expo start -c`.
</details>

<details>
<summary><strong>"Tu sesión venció" al abrir la app</strong></summary>

El token JWT dura 8 horas con la configuración por defecto del backend. Ingresá de nuevo con tu correo y contraseña.
</details>

<details>
<summary><strong>No puedo inscribirme en una actividad</strong></summary>

Puede ser por alguno de estos motivos: tu cuenta está suspendida por mora, la solicitud todavía está en revisión o la actividad llegó a su cupo máximo. La app te lo indica en pantalla.
</details>

<details>
<summary><strong>No puedo alquilar un casillero</strong></summary>

Puede ser porque tu cuenta no está activa (solicitud en revisión o suspendida por mora), porque ya tenés un casillero (solo se permite uno por socio) o porque el que elegiste se ocupó mientras mirabas la grilla. Tirá hacia abajo para actualizarla.
</details>

<details>
<summary><strong>403 al usar la app</strong></summary>

Tu usuario no tiene permiso para esa acción. Revisá la tabla de [qué ve cada perfil](#-qué-ve-cada-perfil).
</details>

---

## 🎓 Créditos

Proyecto académico desarrollado en el marco de **Práctica Profesionalizante II** — Instituto Superior de Computación Administrativa (**ISCA 4014**), San Lorenzo, Santa Fe, Argentina.

Autores: Caccia, Cainelli, Lapenta.

<div align="center">

Hecho con 🎈 y React Native

</div>
