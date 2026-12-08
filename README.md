# Nutri Entreno

App web personal (móvil, instalable como PWA) para llevar mi entrenamiento, retos y progreso.

- Web estática HTML/CSS/JS sin compilación, publicada con GitHub Pages.
- Base de datos y login: Supabase (región UE) con RLS: solo mi usuario puede leer y escribir mis datos.
- Cambios de base de datos en `supabase/NN_*.sql`, uno por fase.
- `js/config.js` contiene solo claves públicas (publishable key). Si está vacío, la app funciona en **modo demo**.
- Service worker *network-first*: cada cambio publicado llega al abrir la app.
- Guía de Supabase: [GUIA_SUPABASE.md](GUIA_SUPABASE.md)
