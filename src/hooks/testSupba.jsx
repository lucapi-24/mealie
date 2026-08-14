import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';

export function ListaProductos() {
  const [productos, setProductos] = useState([]);

  useEffect(() => {
    async function obtenerProductos() {
      const { data, error } = await supabase.from('productos').select('*');
      
      if (error) {
        console.error('Error consultando Supabase:', error);
      } else {
        setProductos(data);
      }
    }

    obtenerProductos();
  }, []);

  return (
    <div>
      <h2>Inventario de Productos</h2>
      <ul>
        {productos.map((item) => (
            console.log(item),
          <li key={item.id}>{item.name}</li>
        ))}
      </ul>
    </div>
  );
}