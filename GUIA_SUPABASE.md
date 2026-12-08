# Conectar la app con Supabase (paso a paso)

Tiempo: unos 10 minutos. Todo en el plan gratuito.

## 1. Crear el proyecto
1. Entra en **https://supabase.com/dashboard** y pulsa **New project**.
2. **Name:** `nutri-entreno`.
3. **Database Password:** pulsa **Generate a password** y guárdala en tu gestor de contraseñas. No la compartas con nadie (tampoco conmigo).
4. **Region:** una de Europa, por ejemplo **Central EU (Frankfurt)** o **West EU (Ireland)**.
5. Plan **Free** → **Create new project** y espera 1–2 minutos.
   - El plan gratuito permite 2 proyectos activos. Si ya tienes 2, tendrás que pausar uno.

## 2. Crear la tabla y la seguridad
1. Menú izquierdo → **SQL Editor** → **New query**.
2. Copia todo el archivo `supabase/01_base.sql`, pégalo y pulsa **Run**.
3. Abajo debe salir una fila `perfil | true`. Ese `true` significa que la seguridad (RLS) está activada.

## 3. Que nadie más se pueda registrar
1. Menú izquierdo → **Authentication** → **Sign In / Providers**.
2. Desactiva **Allow new users to sign up** y pulsa **Save**.
3. Deja activado el proveedor **Email** (es el que usas para entrar).

## 4. Crear tu usuario (el único)
1. **Authentication** → **Users** → **Add user** → **Create new user**.
2. Pon tu email y una contraseña larga (mínimo 10 caracteres).
3. Marca **Auto Confirm User** y pulsa **Create user**.

## 5. Pasarme los datos de conexión
1. Arriba pulsa **Connect** (o **Project Settings → API Keys**).
2. Copia la **Project URL** (`https://xxxx.supabase.co`) y la **publishable key** (`sb_publishable_...`).
3. Pásamelas: son datos públicos y los pongo yo en `js/config.js`.
   - ⚠️ **Nunca** copies la *secret key* ni la *service_role*.

## 6. Entrar desde el móvil
1. Abre la web de la app en el móvil y entra con tu email y contraseña. La sesión se queda guardada.
2. Instálala: en iPhone, Safari → Compartir → **Añadir a pantalla de inicio**. En Android, Chrome → ⋮ → **Instalar app**.
3. Si quieres, en **Ajustes → Activar PIN** pon un PIN de 4 cifras para abrir la app en ese móvil.
