import { useState } from 'react';
import { supabase } from '../supabaseClient';

export function HogarSetup({ onListo }) {
    const [nombre, setNombre] = useState('');
    const [codigo, setCodigo] = useState('');
    const [error, setError] = useState(null);
    const [ocupado, setOcupado] = useState(false);

    const crearHogar = async () => {
        setError(null);
        setOcupado(true);
        const { error } = await supabase.rpc('crear_hogar', {
            nombre: nombre.trim() || null,
        });
        if (error) {
            setError(error.message);
            setOcupado(false);
            return;
        }
        onListo();
    };

    const unirse = async (e) => {
        e.preventDefault();
        setError(null);
        setOcupado(true);
        const { error } = await supabase.rpc('unirse_a_hogar', {
            codigo_hogar: codigo.trim().toUpperCase(),
        });
        if (error) {
            setError(error.message);
            setOcupado(false);
            return;
        }
        onListo();
    };

    return (
        <div className="formulario-autenticacion">
            <h2>Tu hogar</h2>
            <p>Para sincronizar el plan semanal y las recetas, necesitas un hogar.</p>
            {error && <p className="mensaje-error">{error}</p>}

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    crearHogar();
                }}
            >
                <h3>Crear mi hogar</h3>
                <input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Nombre del hogar (opcional)"
                />
                <button type="submit" disabled={ocupado}>
                    Crear mi hogar
                </button>
            </form>

            <hr />

            <form onSubmit={unirse}>
                <h3>Unirme a un hogar</h3>
                <input
                    type="text"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value)}
                    placeholder="Código de hogar"
                    maxLength={6}
                    required
                />
                <button type="submit" disabled={ocupado}>
                    Unirme
                </button>
            </form>
        </div>
    );
}
