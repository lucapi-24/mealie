import { useState } from 'react';
import { supabase } from '../supabaseClient';

export function GestionUsuario({ sesion }) {
    const [nuevaContrasena, setNuevaContrasena] = useState('');
    const [confirmacion, setConfirmacion] = useState('');
    const [mensaje, setMensaje] = useState(null);
    const [error, setError] = useState(null);
    const [cambiando, setCambiando] = useState(false);

    const cambiarContrasena = async (e) => {
        e.preventDefault();
        setError(null);
        setMensaje(null);

        if (nuevaContrasena.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres.');
            return;
        }
        if (nuevaContrasena !== confirmacion) {
            setError('Las contraseñas no coinciden.');
            return;
        }

        setCambiando(true);
        const { error: updateError } = await supabase.auth.updateUser({ password: nuevaContrasena });
        setCambiando(false);

        if (updateError) {
            setError(updateError.message);
        } else {
            setMensaje('Contraseña actualizada correctamente.');
            setNuevaContrasena('');
            setConfirmacion('');
        }
    };

    const cerrarSesion = async () => {
        await supabase.auth.signOut();
    };

    return (
        <section id="GestionUsuarioSection">
            <h2>Mi cuenta</h2>
            <p>Email: {sesion?.user?.email}</p>

            <form onSubmit={cambiarContrasena}>
                <h3>Cambiar contraseña</h3>
                <input
                    type="password"
                    value={nuevaContrasena}
                    onChange={(e) => setNuevaContrasena(e.target.value)}
                    placeholder="Nueva contraseña"
                    required
                />
                <input
                    type="password"
                    value={confirmacion}
                    onChange={(e) => setConfirmacion(e.target.value)}
                    placeholder="Confirmar nueva contraseña"
                    required
                />
                {error && <p className="mensaje-error">{error}</p>}
                {mensaje && <p className="mensaje-exito">{mensaje}</p>}
                <button type="submit" disabled={cambiando}>
                    Cambiar contraseña
                </button>
            </form>

            <button className="btn-peligro" onClick={cerrarSesion}>
                Cerrar sesión
            </button>
        </section>
    );
}
