# AGENTS.md

Food tracker ("mi-tracker-comida"): React 19 + Vite 8 (JSX, no TypeScript), data via Supabase. UI text is in Spanish.

## Commands

- `npm run dev` — dev server
- `npm run build` — production build
- `npm run lint` — ESLint (flat config). Must pass clean (currently does).
- No test runner or typecheck script exists; `npm run lint` + `npm run build` is the only verification.

## Env / Supabase

- Requires `.env.local` (gitignored via `*.local`) with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Without it the app starts but every Supabase call fails. Never commit real `.env.local` values.
- Singleton client in `src/supabaseClient.js`; values read via `import.meta.env.VITE_*`.
- Schema: `productos` table (`id`, `created_at`, `super`, `name`, `quantity`, `measure_unit`, `units_per_package`, `content_unit`, `category`, `expire_date`). RLS governs anon-key access; inserts require an authenticated session.
- Schema: `plan_semanal` table (`id`, `user_id` default `auth.uid()`, `hogar_id` FK `hogares`, `day` smallint 0-6 = Lunes..Domingo, `comida`, `cena`, `receta_comida_id`/`receta_cena_id` FK `recetas`; unique `(hogar_id, day)`). RLS: membership of the hogar (with fallback `hogar_id is null and user_id = auth.uid()`). Rows belong to a hogar, so all members share the same weekly plan.
- Schema: `recetas` table (`id`, `user_id` default `auth.uid()`, `hogar_id` FK `hogares`, `created_at`, `title`, `tipo`, `ingredients` jsonb, `steps` jsonb, `prep_time_min`, `servings`), same hogar-membership RLS.
- Schema (hogar sharing): `hogares` (`id` uuid PK, `nombre`, `codigo` unique 6-char join code, auto-generated via DB default `generar_codigo_hogar()`; RLS: any authenticated can insert, select only for members), `hogar_miembros` (`hogar_id`, `user_id`; unique on `user_id` so a user belongs to at most one hogar; RLS: insert only self, select self or same-hogar, delete only self), `profiles` (`id` PK FK `auth.users`, `email`, backfilled from `auth.users` by trigger). Membership checks use the `security definer` helper `mi_hogar()` (returns the caller's `hogar_id`, avoids RLS recursion). Create and join are both `security definer` RPCs: `crear_hogar(nombre)` (creates hogar + membership + adopts the caller's orphan `plan_semanal`/`recetas` rows in one transaction) and `unirse_a_hogar(codigo_hogar)` (looks up hogar by code, inserts membership, deletes the caller's orphan rows). Client never inserts into `hogares` directly (the `insert...select` is blocked by the member-only select policy).
- App gates on hogar in `src/App.jsx`: logged-in users without a hogar see `HogarSetup` (`src/components/hogarSetup.jsx`) instead of routes. `hogarId` is fetched from `hogar_miembros` and passed down to `CalendarioSemanal` and `RecetasSeccion` so all writes set `hogar_id`; `GestionHogar` (`/hogar`) shows the join code, members (emails from `profiles`) and leave-hogar.
- Auth: email/password. The app gates on session in `src/App.jsx` — when logged out it renders `FormularioAutenticacion` (`src/components/formularioAutenticacion.jsx`) and nothing else. Session restored via `supabase.auth.getSession()` + `onAuthStateChange`.
- `main.jsx` uses StrictMode, so `useEffect` runs twice in dev (double fetches are expected).

## Structure & conventions

- `src/routes/` is empty — routing is configured inline in `src/App.jsx` with react-router (`BrowserRouter` in `main.jsx`). Routes: `/` = plan semanal, `/inventario`, `/recetas`, `/hogar`, `/cuenta`, `*` → redirect `/`. Logged out → `FormularioAutenticacion`; logged in without hogar → `HogarSetup` (both render no routes).
- `src/components/menuHamburguesa.jsx` exports `MenuHamburguesa` (used in `src/App.jsx` header): hamburger button that toggles a dropdown of `NavLink`s and closes on outside click. `src/components/gestionUsuario.jsx` exports `GestionUsuario` (`/cuenta`): shows email, change-password via `supabase.auth.updateUser`, and sign-out.
- `src/components/productForm.jsx` exports `AñadirProducto` (used in `src/App.jsx`). `src/components/calendarioSemanal.jsx` exports `CalendarioSemanal` (used in `src/App.jsx`): editable weekly plan table that seeds `plan_semanal` with a default example on first load (upsert `onConflict: 'hogar_id,day'`) and saves via upsert; meal cells are free text with a `<datalist>` of meal types. In edit mode each slot also has a `<select>` to assign a recipe; in view mode clicking a cell or a day header opens a `RecetaDetalle` panel. Today's column is highlighted and auto-selected.
- `src/components/recetasSeccion.jsx` exports `RecetasSeccion` (`/recetas`): CRUD over `recetas`; ingredients/steps stored as jsonb arrays built from one-item-per-line textareas. `src/components/recetaDetalle.jsx` exports `RecetaDetalle` (renders a recipe or a "sin receta" placeholder).
- `src/constantes.js` exports `DIAS` and `TIPOS_DE_COMIDA` (shared by calendar and recipe form).
- `src/hooks/testSupba.jsx` is a component (typo'd filename), not a hook.
- Identifiers mix Spanish and English; preserve the existing style when editing (`AñadirProducto`, `ListaProductos`, Spanish error strings).
- Core UI: product inventory (`ListaProductos` + `AñadirProducto`), the editable weekly plan (`CalendarioSemanal`) and recipe management (`RecetasSeccion`).
