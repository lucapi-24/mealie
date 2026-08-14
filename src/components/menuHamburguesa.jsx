import { useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';

const OPCIONES = [
    { ruta: '/', etiqueta: 'Plan semanal' },
    { ruta: '/inventario', etiqueta: 'Inventario' },
    { ruta: '/recetas', etiqueta: 'Recetas' },
    { ruta: '/hogar', etiqueta: 'Hogar' },
    { ruta: '/cuenta', etiqueta: 'Mi cuenta' },
];

export function MenuHamburguesa() {
    const [abierto, setAbierto] = useState(false);
    const contenedorRef = useRef(null);

    useEffect(() => {
        if (!abierto) return;

        const cerrarAlPulsarFuera = (e) => {
            if (contenedorRef.current && !contenedorRef.current.contains(e.target)) {
                setAbierto(false);
            }
        };

        document.addEventListener('click', cerrarAlPulsarFuera);
        return () => document.removeEventListener('click', cerrarAlPulsarFuera);
    }, [abierto]);

    return (
        <div ref={contenedorRef} className="menu-hamburguesa">
            <button
                type="button"
                onClick={() => setAbierto((prev) => !prev)}
                aria-label="Menú"
                aria-expanded={abierto}
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
            </button>
            {abierto && (
                <nav>
                    {OPCIONES.map((opcion) => (
                        <NavLink
                            key={opcion.ruta}
                            to={opcion.ruta}
                            end={opcion.ruta === '/'}
                            onClick={() => setAbierto(false)}
                        >
                            {opcion.etiqueta}
                        </NavLink>
                    ))}
                </nav>
            )}
        </div>
    );
}
