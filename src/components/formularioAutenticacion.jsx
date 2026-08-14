import { useState } from 'react';
import { supabase } from '../supabaseClient';

export function FormularioAutenticacion() {
    const [esRegistro, setEsRegistro] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [mensaje, setMensaje] = useState(null);

    const cambiarModo = () => {
        setEsRegistro((prev) => !prev);
        setError(null);
        setMensaje(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setMensaje(null);

        if (esRegistro) {
            const { error } = await supabase.auth.signUp({ email, password });
            if (error) {
                setError(error.message);
            } else {
                setMensaje('Revisa tu correo para confirmar el registro.');
            }
        } else {
            const { error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) {
                setError(error.message);
            }
        }
    };

    return (
        <form className="formulario-autenticacion" onSubmit={handleSubmit}>
            <h2>{esRegistro ? 'Crear cuenta' : 'Iniciar sesión'}</h2>
            <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                required
            />
            <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contraseña"
                required
            />
            {error && <p className="mensaje-error">{error}</p>}
            {mensaje && <p className="mensaje-exito">{mensaje}</p>}
            <button type="submit">{esRegistro ? 'Registrarse' : 'Entrar'}</button>
            <button type="button" className="btn-secundario" onClick={cambiarModo}>
                {esRegistro ? 'Ya tengo cuenta' : 'Crear cuenta'}
            </button>
        </form>
    );
}
