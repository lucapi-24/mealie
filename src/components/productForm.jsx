import { useState } from 'react';
import { supabase } from '../supabaseClient';

export function AñadirProducto() {
    const [nombre, setNombre] = useState('');
    const [supermercado, setSupermercado] = useState('');
    const [cantidad, setCantidad] = useState('');
    const [unidadMedida, setUnidadMedida] = useState('');
    const [unidadesPorPaquete, setUnidadesPorPaquete] = useState('');
    const [contenidoPorUnidad, setContenidoPorUnidad] = useState('');
    const [categoria, setCategoria] = useState('');
    const [fechaCaducidad, setFechaCaducidad] = useState('');

    const resetForm = () => {
        setNombre('');
        setSupermercado('');
        setCantidad('');
        setUnidadMedida('');
        setUnidadesPorPaquete('');
        setContenidoPorUnidad('');
        setCategoria('');
        setFechaCaducidad('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const { error } = await supabase.from('productos').insert([{
            super: supermercado || null,
            name: nombre,
            quantity: cantidad !== '' ? Number(cantidad) : null,
            measure_unit: unidadMedida || null,
            units_per_package: unidadesPorPaquete !== '' ? Number(unidadesPorPaquete) : null,
            content_unit: contenidoPorUnidad !== '' ? Number(contenidoPorUnidad) : null,
            category: categoria || null,
            expire_date: fechaCaducidad || null,
        }]);
        if (error) {
            console.error('Error al añadir producto:', error);
        } else {
            resetForm();
        }
    };

    return (
        <form className="formulario-grid" onSubmit={handleSubmit}>
            <input
                type="text"
                value={supermercado}
                onChange={(e) => setSupermercado(e.target.value)}
                placeholder="Supermercado"
            />
            <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Nombre del producto"
                required
            />
            <input
                type="number"
                min="0"
                step="1"
                value={cantidad}
                onChange={(e) => setCantidad(e.target.value)}
                placeholder="Cantidad"
            />
            <input
                type="text"
                value={unidadMedida}
                onChange={(e) => setUnidadMedida(e.target.value)}
                placeholder="Unidad de medida (g, kg, ml, l, ud)"
            />
            <input
                type="number"
                min="0"
                step="any"
                value={unidadesPorPaquete}
                onChange={(e) => setUnidadesPorPaquete(e.target.value)}
                placeholder="Unidades por paquete"
            />
            <input
                type="number"
                min="0"
                step="any"
                value={contenidoPorUnidad}
                onChange={(e) => setContenidoPorUnidad(e.target.value)}
                placeholder="Contenido por unidad"
            />
            <input
                type="text"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                placeholder="Categoría"
            />
            <input
                type="date"
                value={fechaCaducidad}
                onChange={(e) => setFechaCaducidad(e.target.value)}
            />
            <button type="submit">Añadir Producto</button>
        </form>
    );
}
