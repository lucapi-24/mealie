export function RecetaDetalle({ receta, tipo }) {
    if (!receta) {
        return (
            <div>
                <h4>{tipo === 'comida' ? 'Comida' : 'Cena'} — Sin receta asignada</h4>
                <p>Edita el plan semanal para asignar una receta a este hueco.</p>
            </div>
        );
    }

    return (
        <div>
            <h4>{tipo === 'comida' ? 'Comida' : 'Cena'} — {receta.title}</h4>
            {receta.tipo && <p>Tipo: {receta.tipo}</p>}
            {(receta.prep_time_min || receta.servings) && (
                <p>
                    {receta.prep_time_min ? `${receta.prep_time_min} min` : ''}
                    {receta.prep_time_min && receta.servings ? ' · ' : ''}
                    {receta.servings ? `${receta.servings} raciones` : ''}
                </p>
            )}
            {Array.isArray(receta.ingredients) && receta.ingredients.length > 0 && (
                <>
                    <h5>Ingredientes</h5>
                    <ul>
                        {receta.ingredients.map((ingrediente, i) => (
                            <li key={i}>{ingrediente}</li>
                        ))}
                    </ul>
                </>
            )}
            {Array.isArray(receta.steps) && receta.steps.length > 0 && (
                <>
                    <h5>Pasos</h5>
                    <ol>
                        {receta.steps.map((paso, i) => (
                            <li key={i}>{paso}</li>
                        ))}
                    </ol>
                </>
            )}
        </div>
    );
}
