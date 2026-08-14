import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { DIAS, TIPOS_DE_COMIDA } from '../constantes';
import { RecetaDetalle } from './recetaDetalle.jsx';

const PLAN_POR_DEFECTO = [
    { day: 0, comida: 'Legumbres', cena: 'Huevos' },
    { day: 1, comida: 'Carne', cena: 'Wrap' },
    { day: 2, comida: 'Arroz', cena: 'Pescado' },
    { day: 3, comida: 'Pasta', cena: 'Patata/tortilla' },
    { day: 4, comida: 'Legumres/guiso', cena: 'Huevos/quesadilla' },
    { day: 5, comida: 'Carne', cena: 'Fideos' },
    { day: 6, comida: 'Arroz/guiso', cena: 'Crema' },
];

export function CalendarioSemanal({ hogarId }) {
    const hoy = (new Date().getDay() + 6) % 7;
    const [plan, setPlan] = useState([]);
    const [recetas, setRecetas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [estadoGuardado, setEstadoGuardado] = useState(null);
    const [modoEdicion, setModoEdicion] = useState(false);
    const [planGuardado, setPlanGuardado] = useState(null);
    const [slotSeleccionado, setSlotSeleccionado] = useState(null);

    useEffect(() => {
        const hoyLocal = (new Date().getDay() + 6) % 7;
        const planInicial = PLAN_POR_DEFECTO.map((fila) => ({ ...fila, hogar_id: hogarId }));

        async function cargarTodo() {
            const [planRes, recetasRes] = await Promise.all([
                supabase.from('plan_semanal').select('*'),
                supabase.from('recetas').select('*'),
            ]);

            const { data: dataPlan, error: errorPlan } = planRes;
            const { data: dataRecetas, error: errorRecetas } = recetasRes;

            if (errorPlan) {
                console.error('Error cargando el plan semanal:', errorPlan);
                setCargando(false);
                return;
            }
            if (errorRecetas) {
                console.error('Error cargando las recetas:', errorRecetas);
            }

            if (dataPlan.length === 0) {
                const { error: seedError } = await supabase
                    .from('plan_semanal')
                    .upsert(planInicial, { onConflict: 'hogar_id,day' });
                if (seedError) {
                    console.error('Error creando el plan inicial:', seedError);
                }
            }

            setPlan(dataPlan.length > 0 ? [...dataPlan].sort((a, b) => a.day - b.day) : planInicial);
            setRecetas(dataRecetas ?? []);
            setSlotSeleccionado({ day: hoyLocal });
            setCargando(false);
        }

        cargarTodo();
    }, [hogarId]);

    const actualizarCelda = (day, campo, valor) => {
        setPlan((prev) => prev.map((fila) => (fila.day === day ? { ...fila, [campo]: valor } : fila)));
        setEstadoGuardado(null);
    };

    const entrarEnEdicion = () => {
        setPlanGuardado(plan);
        setModoEdicion(true);
        setEstadoGuardado(null);
    };

    const cancelarEdicion = () => {
        setPlan(planGuardado);
        setModoEdicion(false);
        setEstadoGuardado(null);
    };

    const guardarCambios = async () => {
        setGuardando(true);
        setEstadoGuardado(null);
        const { error } = await supabase.from('plan_semanal').upsert(plan, { onConflict: 'hogar_id,day' });
        setGuardando(false);
        if (error) {
            setEstadoGuardado(error.message);
        } else {
            setEstadoGuardado('ok');
            setPlanGuardado(null);
            setModoEdicion(false);
        }
    };

    const recetaDe = (day, tipo) => {
        const fila = plan.find((f) => f.day === day);
        if (!fila) return null;
        const id = tipo === 'comida' ? fila.receta_comida_id : fila.receta_cena_id;
        return recetas.find((r) => r.id === id);
    };

    const clasesDia = (indice) => {
        const clases = [];
        if (indice === hoy) clases.push('hoy');
        if (!modoEdicion) clases.push('celda-clicable');
        return clases.join(' ') || undefined;
    };

    const renderCelda = (fila, tipo) => {
        if (!modoEdicion) {
            return (
                <td
                    key={fila.day}
                    className={fila.day === hoy ? 'hoy' : undefined}
                    onClick={() => setSlotSeleccionado({ day: fila.day, tipo })}
                >
                    {fila[tipo]}
                </td>
            );
        }

        return (
            <td key={fila.day}>
                <input
                    list="tipos-comida"
                    value={fila[tipo] || ''}
                    onChange={(e) => actualizarCelda(fila.day, tipo, e.target.value)}
                />
                <select
                    value={fila[`receta_${tipo}_id`] ?? ''}
                    onChange={(e) =>
                        actualizarCelda(fila.day, `receta_${tipo}_id`, e.target.value ? Number(e.target.value) : null)
                    }
                >
                    <option value="">Sin receta</option>
                    {recetas.map((r) => (
                        <option key={r.id} value={r.id}>
                            {r.title}
                        </option>
                    ))}
                </select>
            </td>
        );
    };

    return (
        <section id="CalendarSection">
            <p>Plan semanal</p>
            {cargando ? (
                <p>Cargando...</p>
            ) : (
                <>
                    <div className="tabla-scroll">
                        <table>
                            <thead>
                                <tr>
                                    <th></th>
                                {DIAS.map((dia, indice) => (
                                    <th
                                        key={dia}
                                        className={clasesDia(indice)}
                                        onClick={!modoEdicion ? () => setSlotSeleccionado({ day: indice }) : undefined}
                                    >
                                        {dia}
                                        {indice === hoy && ' (hoy)'}
                                    </th>
                                ))}
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <th>Comida</th>
                                    {plan.map((fila) => renderCelda(fila, 'comida'))}
                                </tr>
                                <tr>
                                    <th>Cena</th>
                                    {plan.map((fila) => renderCelda(fila, 'cena'))}
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <datalist id="tipos-comida">
                        {TIPOS_DE_COMIDA.map((tipo) => (
                            <option key={tipo} value={tipo} />
                        ))}
                    </datalist>
                    {modoEdicion ? (
                        <>
                            <button onClick={guardarCambios} disabled={guardando}>
                                Guardar cambios
                            </button>
                            <button type="button" className="btn-secundario" onClick={cancelarEdicion}>
                                Cancelar
                            </button>
                        </>
                    ) : (
                        <button onClick={entrarEnEdicion} aria-label="Editar plan semanal">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                            </svg>
                            Editar
                        </button>
                    )}
                    {estadoGuardado === 'ok' && <p className="mensaje-exito">Guardado correctamente</p>}
                    {estadoGuardado && estadoGuardado !== 'ok' && <p className="mensaje-error">{estadoGuardado}</p>}

                    {slotSeleccionado && (
                        <section>
                            <h3>
                                {DIAS[slotSeleccionado.day]}
                                {slotSeleccionado.day === hoy && ' (hoy)'}
                            </h3>
                            <button onClick={() => setSlotSeleccionado(null)}>Cerrar</button>
                            {slotSeleccionado.tipo ? (
                                <RecetaDetalle
                                    receta={recetaDe(slotSeleccionado.day, slotSeleccionado.tipo)}
                                    tipo={slotSeleccionado.tipo}
                                />
                            ) : (
                                <>
                                    <RecetaDetalle receta={recetaDe(slotSeleccionado.day, 'comida')} tipo="comida" />
                                    <RecetaDetalle receta={recetaDe(slotSeleccionado.day, 'cena')} tipo="cena" />
                                </>
                            )}
                        </section>
                    )}
                </>
            )}
        </section>
    );
}
