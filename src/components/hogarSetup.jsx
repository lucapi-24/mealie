import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';

export function HogarSetup({ email, onListo }) {
    const [nombre, setNombre] = useState('');
    const [codigo, setCodigo] = useState('');
    const [error, setError] = useState(null);
    const [ocupado, setOcupado] = useState(false);

    useEffect(() => {
        let activo = true;
        async function comprobar() {
            const { data } = await supabase
                .from('hogar_miembros')
                .select('hogar_id')
                .limit(1)
                .maybeSingle();
            if (activo && data?.hogar_id) {
                onListo();
            }
        }
        comprobar();
        return () => {
            activo = false;
        };
    }, [onListo]);

    const verificarMembresia = async () => {
        const { data } = await supabase
            .from('hogar_miembros')
            .select('hogar_id')
            .limit(1)
            .maybeSingle();
        return data?.hogar_id ?? null;
    };

    const crearHogar = async () => {
        setError(null);
        setOcupado(true);
        try {
            const { error } = await supabase.rpc('crear_hogar', {
                nombre: nombre.trim() || null,
            });
            if (error) {
                console.error('Error crear_hogar:', error);
                if (await verificarMembresia()) {
                    onListo();
                    return;
                }
                setError(error.details || error.message || 'Error inesperado al crear el hogar (código ' + error.code + ')');
                return;
            }
            onListo();
        } finally {
            setOcupado(false);
        }
    };

    const unirse = async (e) => {
        e.preventDefault();
        setError(null);
        setOcupado(true);
        try {
            const { error } = await supabase.rpc('unirse_a_hogar', {
                codigo_hogar: codigo.trim().toUpperCase(),
            });
            if (error) {
                console.error('Error unirse_a_hogar:', error);
                if (await verificarMembresia()) {
                    onListo();
                    return;
                }
                setError(error.details || error.message || 'Error inesperado al unirte al hogar (código ' + error.code + ')');
                return;
            }
            onListo();
        } finally {
            setOcupado(false);
        }
    };

    return (
        <div className="formulario-autenticacion">
            <h2>Tu hogar</h2>
            <p>
                Conectado como <strong>{email}</strong>
            </p>
            <button className="btn-secundario" onClick={() => supabase.auth.signOut()}>
                No eres tú, cerrar sesión
            </button>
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
