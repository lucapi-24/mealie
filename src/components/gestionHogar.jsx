import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';

export function GestionHogar({ hogarId, usuarioId, onHogarCambio }) {
    const [hogar, setHogar] = useState(null);
    const [miembros, setMiembros] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function cargarHogar() {
            const { data: datosHogar } = await supabase
                .from('hogares')
                .select('*')
                .eq('id', hogarId)
                .maybeSingle();
            const { data: membresias } = await supabase
                .from('hogar_miembros')
                .select('user_id')
                .eq('hogar_id', hogarId);
            const ids = (membresias ?? []).map((m) => m.user_id);
            const { data: perfiles } =
                ids.length > 0
                    ? await supabase.from('profiles').select('id, email').in('id', ids)
                    : { data: [] };

            setHogar(datosHogar ?? null);
            setMiembros(perfiles ?? []);
            setCargando(false);
        }

        cargarHogar();
    }, [hogarId]);

    const salirDelHogar = async () => {
        if (!window.confirm('¿Seguro que quieres salir del hogar?')) return;
        const { error: errorSalida } = await supabase
            .from('hogar_miembros')
            .delete()
            .eq('hogar_id', hogarId)
            .eq('user_id', usuarioId);
        if (errorSalida) {
            setError(errorSalida.message);
            return;
        }
        onHogarCambio();
    };

    return (
        <section id="HogarSection">
            <h2>Hogar</h2>
            {cargando ? (
                <p>Cargando...</p>
            ) : (
                <>
                    {hogar && (
                        <>
                            {hogar.nombre && <p>Nombre: <strong>{hogar.nombre}</strong></p>}
                            <p>Código para compartir:</p>
                            <span className="codigo-hogar">{hogar.codigo}</span>
                            <p>Comparte este código con quien quieras que se una al plan.</p>
                        </>
                    )}

                    <h3>Miembros</h3>
                    {miembros.length === 0 ? (
                        <p>Sin miembros.</p>
                    ) : (
                        <ul>
                            {miembros.map((m) => (
                                <li key={m.id}>
                                    {m.email}
                                    {m.id === usuarioId && ' (tú)'}
                                </li>
                            ))}
                        </ul>
                    )}

                    {error && <p className="mensaje-error">{error}</p>}
                    <button className="btn-peligro" onClick={salirDelHogar}>
                        Salir del hogar
                    </button>
                </>
            )}
        </section>
    );
}
