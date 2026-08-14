import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { TIPOS_DE_COMIDA } from '../constantes';

const aLista = (texto) => texto.split('\n').map((linea) => linea.trim()).filter(Boolean);
const aTexto = (lista) => (Array.isArray(lista) ? lista.join('\n') : '');

const FORMULARIO_VACIO = {
    titulo: '',
    tipo: '',
    ingredientes: '',
    pasos: '',
    tiempo: '',
    raciones: '',
};

export function RecetasSeccion({ hogarId }) {
    const [recetas, setRecetas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [editandoId, setEditandoId] = useState(null);
    const [formulario, setFormulario] = useState(FORMULARIO_VACIO);

    useEffect(() => {
        async function cargarRecetas() {
            const { data, error } = await supabase.from('recetas').select('*').order('title');
            if (error) {
                console.error('Error cargando las recetas:', error);
            } else {
                setRecetas(data);
            }
            setCargando(false);
        }

        cargarRecetas();
    }, []);

    const cambiarFormulario = (campo, valor) => {
        setFormulario((prev) => ({ ...prev, [campo]: valor }));
    };

    const guardarReceta = async (e) => {
        e.preventDefault();
        const payload = {
            hogar_id: hogarId,
            title: formulario.titulo.trim(),
            tipo: formulario.tipo || null,
            ingredients: aLista(formulario.ingredientes),
            steps: aLista(formulario.pasos),
            prep_time_min: formulario.tiempo !== '' ? Number(formulario.tiempo) : null,
            servings: formulario.raciones !== '' ? Number(formulario.raciones) : null,
        };

        if (editandoId === 'nueva') {
            const { data, error } = await supabase.from('recetas').insert(payload).select().single();
            if (error) {
                console.error('Error creando la receta:', error);
                return;
            }
            setRecetas((prev) => [...prev, data].sort((a, b) => a.title.localeCompare(b.title)));
        } else {
            const { data, error } = await supabase
                .from('recetas')
                .update(payload)
                .eq('id', editandoId)
                .select()
                .single();
            if (error) {
                console.error('Error actualizando la receta:', error);
                return;
            }
            setRecetas((prev) => prev.map((r) => (r.id === editandoId ? data : r)));
        }

        setEditandoId(null);
        setFormulario(FORMULARIO_VACIO);
    };

    const borrarReceta = async (id) => {
        if (!window.confirm('¿Seguro que quieres borrar esta receta?')) return;
        const { error } = await supabase.from('recetas').delete().eq('id', id);
        if (error) {
            console.error('Error borrando la receta:', error);
            return;
        }
        setRecetas((prev) => prev.filter((r) => r.id !== id));
    };

    const empezarEdicion = (receta) => {
        setEditandoId(receta.id);
        setFormulario({
            titulo: receta.title || '',
            tipo: receta.tipo || '',
            ingredientes: aTexto(receta.ingredients),
            pasos: aTexto(receta.steps),
            tiempo: receta.prep_time_min ?? '',
            raciones: receta.servings ?? '',
        });
    };

    const cerrarFormulario = () => {
        setEditandoId(null);
        setFormulario(FORMULARIO_VACIO);
    };

    return (
        <section id="RecetasSection">
            <h2>Recetas</h2>
            {cargando ? (
                <p>Cargando...</p>
            ) : (
                <>
                    {editandoId === null && (
                        <button
                            onClick={() => {
                                setEditandoId('nueva');
                                setFormulario(FORMULARIO_VACIO);
                            }}
                        >
                            Nueva receta
                        </button>
                    )}

                    {editandoId !== null && (
                        <form onSubmit={guardarReceta}>
                            <h3>{editandoId === 'nueva' ? 'Nueva receta' : 'Editar receta'}</h3>
                            <input
                                type="text"
                                value={formulario.titulo}
                                onChange={(e) => cambiarFormulario('titulo', e.target.value)}
                                placeholder="Título"
                                required
                            />
                            <input
                                list="tipos-receta"
                                value={formulario.tipo}
                                onChange={(e) => cambiarFormulario('tipo', e.target.value)}
                                placeholder="Tipo (carne, pescado...)"
                            />
                            <textarea
                                value={formulario.ingredientes}
                                onChange={(e) => cambiarFormulario('ingredientes', e.target.value)}
                                placeholder="Ingredientes (uno por línea)"
                                rows={4}
                            />
                            <textarea
                                value={formulario.pasos}
                                onChange={(e) => cambiarFormulario('pasos', e.target.value)}
                                placeholder="Pasos (uno por línea)"
                                rows={5}
                            />
                            <input
                                type="number"
                                min="0"
                                step="1"
                                value={formulario.tiempo}
                                onChange={(e) => cambiarFormulario('tiempo', e.target.value)}
                                placeholder="Tiempo de preparación (min)"
                            />
                            <input
                                type="number"
                                min="1"
                                step="1"
                                value={formulario.raciones}
                                onChange={(e) => cambiarFormulario('raciones', e.target.value)}
                                placeholder="Raciones"
                            />
                            <button type="submit">{editandoId === 'nueva' ? 'Crear receta' : 'Guardar cambios'}</button>
                            <button type="button" className="btn-secundario" onClick={cerrarFormulario}>
                                Cancelar
                            </button>
                        </form>
                    )}

                    <datalist id="tipos-receta">
                        {TIPOS_DE_COMIDA.map((tipo) => (
                            <option key={tipo} value={tipo} />
                        ))}
                    </datalist>

                    <ul>
                        {recetas.map((r) => (
                            <li key={r.id}>
                                <strong>{r.title}</strong>
                                {r.tipo && ` (${r.tipo})`}
                                <button onClick={() => empezarEdicion(r)}>Editar</button>
                                <button className="btn-peligro" onClick={() => borrarReceta(r.id)}>
                                    Borrar
                                </button>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </section>
    );
}
