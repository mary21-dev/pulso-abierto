export type TipoEstado = 'inicial' | 'carga' | 'resultado' | 'vacio' | 'error';

interface EstadoConsultaProps {
  tipo: TipoEstado;
  detalle: string;
  onReintentar?: () => void;
}

const ICONOS: Record<TipoEstado, string> = {
  inicial: 'ℹ',
  carga: '⏳',
  resultado: '✔',
  vacio: '∅',
  error: '✖',
};

const TITULOS: Record<TipoEstado, string> = {
  inicial: 'Inicial',
  carga: 'Cargando…',
  resultado: 'Consulta completada',
  vacio: 'Sin resultados',
  error: 'Error',
};

/** Comunica el estado de la operación con icono, título y texto (no solo color). */
function EstadoConsulta({ tipo, detalle, onReintentar }: EstadoConsultaProps) {
  return (
    <>
      <div className="estado" data-estado={tipo} role="status" aria-live="polite">
        <span className="estado-icono" aria-hidden="true">
          {ICONOS[tipo]}
        </span>
        <div className="estado-texto">
          <p className="estado-titulo">{TITULOS[tipo]}</p>
          <p className="estado-detalle">{detalle}</p>
        </div>
      </div>

      {/* Renderizado condicional: el botón solo existe en el estado de error. */}
      {tipo === 'error' && onReintentar && (
        <button type="button" className="btn btn-secundario btn-reintentar" onClick={onReintentar}>
          Volver a intentar la consulta
        </button>
      )}
    </>
  );
}

export default EstadoConsulta;
