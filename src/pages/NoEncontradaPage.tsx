import { Link } from 'react-router';

/** Página para direcciones que no existen. */
function NoEncontradaPage() {
  return (
    <section className="panel panel-ancho" aria-labelledby="titulo-404">
      <title>Página no encontrada - Pulso Abierto</title>
      <h2 id="titulo-404">Página no encontrada (error 404)</h2>
      <p>La dirección que intentas abrir no existe en Pulso Abierto.</p>
      <p>
        <Link to="/">Ir a la consulta de precios</Link>
      </p>
    </section>
  );
}

export default NoEncontradaPage;
