import { useCallback, useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom';
import { ListaProductos } from './hooks/testSupba.jsx';
import { FormularioAutenticacion } from './components/formularioAutenticacion.jsx';
import { AñadirProducto } from './components/productForm.jsx';
import { CalendarioSemanal } from './components/calendarioSemanal.jsx';
import { RecetasSeccion } from './components/recetasSeccion.jsx';
import { MenuHamburguesa } from './components/menuHamburguesa.jsx';
import { GestionUsuario } from './components/gestionUsuario.jsx';
import { HogarSetup } from './components/hogarSetup.jsx';
import { GestionHogar } from './components/gestionHogar.jsx';
import { supabase } from './supabaseClient';
import './App.css';

function App() {
  const [sesion, setSesion] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [hogarId, setHogarId] = useState(null);
  const [hogarListo, setHogarListo] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSesion(session);
      setCargando(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSesion(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let activo = true;

    async function cargarHogar() {
      let id = null;
      if (sesion) {
        const { data } = await supabase
          .from('hogar_miembros')
          .select('hogar_id')
          .limit(1)
          .maybeSingle();
        id = data?.hogar_id ?? null;
      }
      if (activo) {
        setHogarId(id);
        setHogarListo(true);
      }
    }

    cargarHogar();
    return () => {
      activo = false;
    };
  }, [sesion]);

  const refrescarHogar = useCallback(async () => {
    const { data } = await supabase
      .from('hogar_miembros')
      .select('hogar_id')
      .limit(1)
      .maybeSingle();
    setHogarId(data?.hogar_id ?? null);
    setHogarListo(true);
  }, []);

  if (cargando || !hogarListo) {
    return <p>Cargando...</p>;
  }

  if (!sesion) {
    return <FormularioAutenticacion />;
  }

  if (!hogarId) {
    return <HogarSetup email={sesion.user.email} onListo={refrescarHogar} />;
  }

  return (
    <>
      <header>
        <h1>mi-tracker-comida</h1>
        <MenuHamburguesa />
      </header>

      <Routes>
        <Route path="/" element={<CalendarioSemanal hogarId={hogarId} />} />
        <Route
          path="/inventario"
          element={
            <section>
              <ListaProductos />
              <AñadirProducto />
            </section>
          }
        />
        <Route path="/recetas" element={<RecetasSeccion hogarId={hogarId} />} />
        <Route path="/hogar" element={<GestionHogar hogarId={hogarId} usuarioId={sesion.user.id} onHogarCambio={refrescarHogar} />} />
        <Route path="/cuenta" element={<GestionUsuario sesion={sesion} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App
