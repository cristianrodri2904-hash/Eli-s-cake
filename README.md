# 🧁 Eli's Cakes — Tienda en línea

Tienda en línea para la repostería **Eli's Cakes**. Incluye:

- Catálogo de Pasteles, Panadería y Postres.
- Carrito de compras.
- Pedido con **envío a domicilio** o **recoger en tienda**.
- Pago por **transferencia**, con comprobante y aviso por WhatsApp.
- Pago con **tarjeta** mediante POS o enlace de pago.
- Promociones de temporada.
- **Panel de administración privado**.

> 💸 **Todo funciona con planes gratuitos.** No necesitas pagar nada ni registrar tarjeta: Supabase (base de datos), GitHub (código) y Vercel (publicación) son gratis. No usa Google Maps ni Stripe.

**Tecnologías:** Next.js 15 · React 19 · TypeScript · Tailwind CSS 4 · Framer Motion · Lenis · Supabase.

---

## 📋 Índice

- [Qué hace la tienda](#-qué-hace-la-tienda)
- [Paso 0 — Instalar los programas](#paso-0--instalar-los-programas-gratis)
- [Paso 1 — Ejecutar la tienda en tu computadora](#paso-1--ejecutar-la-tienda-en-tu-computadora)
- [Paso 2 — Crear la base de datos en Supabase](#paso-2--crear-la-base-de-datos-gratis-en-supabase)
- [Paso 3 — Crear tu usuario administrador](#paso-3--crear-tu-usuario-administrador)
- [Paso 4 — Poner tus datos del negocio](#paso-4--poner-tus-datos-del-negocio)
- [Paso 5 — Subir el proyecto a GitHub](#paso-5--subir-el-proyecto-a-github)
- [Paso 6 — Publicar la tienda en internet](#paso-6--publicar-la-tienda-en-internet-gratis-con-vercel)
- [Cómo usar el panel día a día](#-cómo-usar-el-panel-día-a-día)
- [Estructura del proyecto](#-estructura-del-proyecto)
- [Seguridad](#-seguridad)
- [Problemas frecuentes](#-problemas-frecuentes)

---

## ✨ Qué hace la tienda

**Para tus clientes**

- **Página de inicio:** banner animado, presentación, categorías, favoritos, promociones, galería, testimonios y contacto. Tiene efectos de movimiento, transiciones entre páginas y desplazamiento suave.
- **Catálogo:** filtros por categoría y buscador. Las fotos se ven completas, sin recortes ni deformaciones.
- **Pasteles:** no muestran precio. El botón **«Cotizar pastel»** abre un formulario (fecha, porciones, sabor, ideas) y envía la solicitud por WhatsApp.
- **Carrito:** agregar, quitar y cambiar cantidades. Subtotal, descuentos, envío (**L 35.00**) y total se calculan al instante.
- **Promociones automáticas:** 2x1, % de descuento o monto fijo, con fechas de inicio y fin (San Valentín, Día de la Madre, Navidad…).
- **Entrega:**
  - **Recoger en tienda:** sin costo y sin pedir dirección.
  - **Envío a domicilio:** se piden colonia, calle o número de casa, ciudad y referencias. El cliente puede compartir su ubicación GPS (opcional y gratis).
- **Pago por transferencia:**
  1. Se muestran tus datos bancarios.
  2. El cliente adjunta su comprobante.
  3. Al confirmar, se abre **WhatsApp (+504 9909-0437)** con todo el pedido ya escrito.
- **Pago con tarjeta:** se muestra la sección de tarjeta (número, vencimiento, CVV, titular y datos de facturación) como guía informativa. El pedido se registra y luego cobras con tu **POS** al entregar o recoger, o enviando un **enlace de pago de tu banco** por WhatsApp. La tienda nunca pide ni guarda datos de tarjeta.
- **Número de pedido único** (ej. `EC-261207-K7QM2X`) con un resumen completo: cliente, teléfono, productos, cantidades, subtotal, envío, total, método de pago y dirección.

**Para ti (panel privado)**

- **Resumen:** ventas de 30 días, pedidos nuevos y cotizaciones.
- **Productos:** agregar, editar, eliminar, cambiar precios, fotos, descripciones, ocultar o destacar.
- **Categorías y promociones.**
- **Pedidos:** cambiar estado, ver el comprobante y escribirle al cliente por WhatsApp.
- **Clientes:** historial de compras.
- **Cotizaciones de pasteles.**

Todo cambio en el panel aparece **automáticamente** en la tienda.

---

## Paso 0 — Instalar los programas (gratis)

1. **Node.js (versión LTS):** descárgalo de <https://nodejs.org> e instálalo con las opciones por defecto.
2. **Git:** descárgalo de <https://git-scm.com/download/win> e instálalo con las opciones por defecto.
3. Abre **PowerShell** y comprueba que quedaron instalados:
   ```powershell
   node -v
   git --version
   ```
   Cada comando debe mostrar un número de versión.
4. **Crea tus cuentas gratuitas.** Te recomiendo entrar con tu cuenta de GitHub en las otras dos:
   - **GitHub:** <https://github.com/signup>
   - **Supabase:** <https://supabase.com> → *Start your project*
   - **Vercel:** <https://vercel.com/signup> → *Continue with GitHub* (plan **Hobby**, gratis)

---

## Paso 1 — Ejecutar la tienda en tu computadora

En PowerShell, entra a la carpeta del proyecto:

```powershell
cd C:\Users\corre\Downloads\postres\elis-cakes
```

Instala las dependencias (solo la primera vez):

```powershell
npm install
```

Inicia la tienda:

```powershell
npm run dev
```

Abre <http://localhost:3000> en tu navegador. 🎉

> Al principio verás un aviso de **«Modo demostración»**. La tienda funciona completa, pero todavía **no guarda pedidos** y el panel está bloqueado. Eso se activa en el Paso 2.
>
> Para detener la tienda, presiona `Ctrl + C` en PowerShell.

---

## Paso 2 — Crear la base de datos gratis en Supabase

**A. Crear el proyecto**

1. Entra a <https://supabase.com/dashboard> → **New project**.
2. Completa los datos:
   - **Name:** `elis-cakes`
   - **Database Password:** genera una y guárdala en un lugar seguro.
   - **Region:** *East US (North Virginia)*, la más cercana a Honduras.
   - **Plan:** **Free**.
3. Pulsa **Create new project** y espera 1–2 minutos.

**B. Crear las tablas**

1. En el menú izquierdo abre **SQL Editor** → **New query**.
2. Abre el archivo `supabase/schema.sql` del proyecto, copia **todo** su contenido y pégalo en el editor.
3. Pulsa **Run**. Debe decir *Success*.
4. Esto crea:
   - Las tablas de productos, pedidos, clientes, etc.
   - La seguridad de cada tabla.
   - Las carpetas para guardar fotos y comprobantes.

**C. Copiar las claves**

1. Ve a **Project Settings** (⚙️) → **API Keys** y, en *Data API*, al **Project URL**.
2. Abre el archivo **`.env.local`** del proyecto con el Bloc de notas o VS Code. Ya está creado.
3. Completa estas tres líneas:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxx
   SUPABASE_SECRET_KEY=sb_secret_xxxxxxxx
   ```
   - La **Publishable key** también puede aparecer como *anon public*.
   - La **Secret key** también puede aparecer como *service_role*. ⚠️ No la compartas con nadie.

**D. Cargar el catálogo** (27 productos, 3 categorías y 6 promociones con las fotos incluidas):

```powershell
npm run seed
```

Debe mostrar ✔ categorías, ✔ productos, ✔ promociones.

**E. Reiniciar la tienda:** presiona `Ctrl + C` y luego ejecuta otra vez `npm run dev`. El aviso de demostración desaparece.

---

## Paso 3 — Crear tu usuario administrador

Tu contraseña **no** está en el código: se guarda de forma segura en Supabase.

1. En Supabase ve a **Authentication** → **Users** → **Add user** → **Create new user**.
2. Completa los datos:
   - **Email:** `cristianrodri2904@gmail.com`
   - **Password:** una contraseña fuerte, de 12 caracteres o más.
   - Marca ✅ **Auto Confirm User**.
3. Ve a **Authentication** → **Sign In / Providers** → **Email** y **desactiva** *Allow new users to sign up*. Así nadie más puede crear cuentas.
4. (Recomendado) En `.env.local` cambia la ruta secreta del panel por una propia, por ejemplo:
   ```env
   ADMIN_PATH=/gestion-eli-7k2q
   ```
5. Reinicia la tienda y entra a `http://localhost:3000/panel-eli`, o a la ruta que hayas elegido. Inicia sesión con tu correo y contraseña.

> La ruta del panel no aparece en ningún menú. Si alguien entra a `/admin`, verá «página no encontrada», y aunque descubra la ruta, solo tu correo puede ingresar.

---

## Paso 4 — Poner tus datos del negocio

Edita `.env.local` (y después los mismos valores en Vercel, Paso 6):

```env
NEXT_PUBLIC_STORE_ADDRESS=Col. ..., Tegucigalpa      # dónde recogen los pedidos
NEXT_PUBLIC_STORE_HOURS=Lunes a sábado · 8:00 a. m. – 6:00 p. m.
NEXT_PUBLIC_BANK_NAME=BAC Credomatic                  # tu banco
NEXT_PUBLIC_BANK_ACCOUNT_HOLDER=Nombre del titular
NEXT_PUBLIC_BANK_ACCOUNT_NUMBER=123456789
NEXT_PUBLIC_BANK_ACCOUNT_TYPE=Cuenta de ahorro
NEXT_PUBLIC_INSTAGRAM_URL=https://instagram.com/...   # opcional
NEXT_PUBLIC_FACEBOOK_URL=https://facebook.com/...     # opcional
```

El WhatsApp (`50499090437`), el correo de contacto y el envío (L 35) ya están configurados.

---

## Paso 5 — Subir el proyecto a GitHub

**A. Crear el repositorio vacío**

1. Entra a <https://github.com/new>.
2. **Repository name:** `elis-cakes`.
3. Elige **Private** (recomendado) o *Public*.
4. **No** marques «Add a README» ni «.gitignore».
5. Pulsa **Create repository**.

**B. Subir el código desde PowerShell**

> El repositorio local ya está creado y con el primer *commit* hecho; solo falta conectarlo y subirlo.

Si es la primera vez que usas Git en esta computadora, configura tu nombre y correo:

```powershell
git config --global user.name "Tu Nombre"
```

```powershell
git config --global user.email "tu-correo@ejemplo.com"
```

Conecta el proyecto con GitHub y súbelo. Cambia `TU-USUARIO` por tu usuario de GitHub:

```powershell
cd C:\Users\corre\Downloads\postres\elis-cakes
```

```powershell
git remote add origin https://github.com/TU-USUARIO/elis-cakes.git
```

```powershell
git push -u origin main
```

La primera vez se abrirá una ventana para iniciar sesión en GitHub: acepta y listo.

**C. Comprobar:** recarga la página del repositorio en GitHub y deberías ver todas las carpetas.

> 🔒 El archivo `.env.local`, con tus claves, **no se sube**, porque está excluido en `.gitignore`. Nunca lo subas ni lo compartas.

**Para subir cambios en el futuro:**

```powershell
git add .
```

```powershell
git commit -m "Describe tu cambio"
```

```powershell
git push
```

---

## Paso 6 — Publicar la tienda en internet (gratis con Vercel)

1. Entra a <https://vercel.com/new> e importa el repositorio **elis-cakes** (botón **Import**).
2. *Framework Preset:* **Next.js** (se detecta solo).
3. Abre **Environment Variables** y agrega **una por una** todas las variables de tu `.env.local`, con los mismos nombres y valores. En `NEXT_PUBLIC_SITE_URL` pon por ahora `https://elis-cakes.vercel.app`.
4. Pulsa **Deploy** y espera 2–3 minutos. Vercel te dará una dirección como `https://elis-cakes.vercel.app`.
5. Si la dirección final es distinta, actualiza `NEXT_PUBLIC_SITE_URL` en **Settings** → **Environment Variables** y luego **Deployments** → ⋯ → **Redeploy**.
6. En Supabase → **Authentication** → **URL Configuration** → **Site URL**, pega la dirección de tu tienda.

Desde ahora, **cada `git push` publica la tienda automáticamente**. Tu panel quedará en `https://tu-tienda.vercel.app/panel-eli`, o en la ruta que elegiste.

> Más adelante puedes conectar un dominio propio (ej. `eliscakes.com`) en Vercel → **Settings** → **Domains**. El dominio sí tiene costo con el proveedor que elijas; es opcional.

---

## 🧭 Cómo usar el panel día a día

| Quiero… | Dónde |
|---|---|
| Ver pedidos nuevos | Panel → **Pedidos** (o el Resumen) |
| Confirmar un pago por transferencia | Abre el pedido → **Ver comprobante** → cambia *Estado del pago* a **Pagado** |
| Cobrar un pedido con tarjeta | Abre el pedido → **Escribir al cliente** → envíale tu enlace de pago del banco o cobra con POS al entregar → marca **Pagado** |
| Cambiar precio o foto | **Productos** → ✏️ |
| Ocultar un producto agotado | **Productos** → 👁️ |
| Crear un 2x1 o descuento | **Promociones** → *Nueva* → tipo de descuento + producto + fechas |
| Responder una cotización | **Cotizaciones** → *Responder* (abre WhatsApp) |

---

## 📁 Estructura del proyecto

```
elis-cakes/
├─ app/
│  ├─ (store)/            Tienda: inicio, tienda, promociones, checkout, confirmación
│  ├─ admin/              Panel privado (solo accesible por ADMIN_PATH)
│  └─ api/                orders (pedidos + comprobantes), quotes (cotizaciones)
├─ components/            Componentes visuales (inicio, productos, carrito, checkout, panel)
├─ data/catalog.json      Catálogo inicial
├─ lib/                   Precios, promociones, WhatsApp, Supabase, seguridad
├─ public/images/         Logo y fotos optimizadas
├─ scripts/seed.mjs       Carga el catálogo en Supabase (npm run seed)
├─ supabase/schema.sql    Tablas, seguridad y almacenamiento
├─ middleware.ts          Protege la ruta secreta del panel
└─ .env.example           Plantilla de configuración
```

**Comandos:**

| Comando | Qué hace |
|---|---|
| `npm run dev` | Tienda en modo desarrollo |
| `npm run build` y luego `npm start` | Versión de producción local |
| `npm run seed` | Carga el catálogo en Supabase |

---

## 🔒 Seguridad

- **Claves:** ninguna clave ni contraseña está en el código. Todas viven en `.env.local` y en Vercel.
- **Precios:** se **recalculan en el servidor**, así que nadie puede alterar precios desde el navegador. Los pasteles (solo cotización) no se pueden comprar.
- **Base de datos:** todas las tablas tienen RLS. El público solo puede **leer** el catálogo; pedidos, clientes y comprobantes solo se manejan desde el servidor.
- **Comprobantes:** se guardan en una carpeta **privada** y se abren con enlaces temporales.
- **Panel:**
  - Tiene una ruta secreta y `/admin` responde 404.
  - El inicio de sesión es con Supabase Auth.
  - Cada página y acción verifica que el usuario sea `ADMIN_EMAIL`.
  - No aparece en buscadores.
- **Tarjetas:** la tienda **no** recibe ni guarda números de tarjeta ni CVV.
- **Formularios:** se validan, con límite de tamaño de archivos, protección anti‑spam y límite de intentos.

---

## 🛠️ Problemas frecuentes

- **`npm` no se reconoce:** reinstala Node.js y abre una nueva ventana de PowerShell.
- **`npm run seed` dice que falta configuración:** revisa que `.env.local` tenga la URL y las dos claves de Supabase, sin espacios extra.
- **«Credenciales incorrectas» en el panel:** confirma que creaste el usuario con *Auto Confirm User* y que `ADMIN_EMAIL` es exactamente el mismo correo.
- **No veo mis cambios en la tienda publicada:**
  - Si cambiaste variables en Vercel, haz **Redeploy**.
  - Si cambiaste código, haz `git push`.
- **Supabase pausa el proyecto:** en el plan gratuito, un proyecto sin uso por 7 días se pausa. Entra al panel de Supabase y pulsa **Restore**. Con la tienda en uso, esto no sucede.
- **El mensaje de WhatsApp no adjunta la foto del comprobante:** WhatsApp no permite adjuntar archivos automáticamente desde un enlace. Por eso el mensaje incluye un enlace privado al comprobante y le pide al cliente adjuntar la imagen.
