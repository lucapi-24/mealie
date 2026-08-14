import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom';
import { ListaProductos } from './hooks/testSupba.jsx';
import { FormularioAutenticacion } from './components/formularioAutenticacion.jsx';
import { AñadirProducto } from './components/productForm.jsx';
import { CalendarioSemanal } from './components/calendarioSemanal.jsx';
import { RecetasSeccion } from './components/recetasSeccion.jsx';
import { MenuHamburguesa } from './components/menuHamburguesa.jsx';
import { GestionUsuario } from './components/gestionUsuario.jsx';
import { supabase } from './supabaseClient';
import './App.css';

function App() {
  const [sesion, setSesion] = useState(null);
  const [cargando, setCargando] = useState(true);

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

  if (cargando) {
    return <p>Cargando...</p>;
  }

  if (!sesion) {
    return <FormularioAutenticacion />;
  }

  return (
    <>
      <header>
        <h1>mi-tracker-comida</h1>
        <MenuHamburguesa />
      </header>

      <Routes>
        <Route path="/" element={<CalendarioSemanal />} />
        <Route
          path="/inventario"
          element={
            <section>
              <ListaProductos />
              <AñadirProducto />
            </section>
          }
        />
        <Route path="/recetas" element={<RecetasSeccion />} />
        <Route path="/cuenta" element={<GestionUsuario sesion={sesion} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App
