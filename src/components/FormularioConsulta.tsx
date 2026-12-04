import { useState } from 'react';
import type { FormEvent } from 'react';
import { esquemaConsulta } from '../schemas/consulta.ts';
import { ESCENARIOS, ETIQUETAS_ESCENARIO } from '../types/moneda.ts';
import type { DatosConsulta } from '../schemas/consulta.ts';

interface FormularioConsultaProps {
  cargando: boolean;
  onConsultar: (datos: DatosConsulta) => void;
}

interface ErroresFormulario {
  busqueda?: string;
  escenario?: string;
}

/** Formulario controlado: los valores de los campos viven en el estado. */
function FormularioConsulta({ cargando, onConsultar }: FormularioConsultaProps) {
  const [busqueda, setBusqueda] = useState('');
  const [escenario, setEscenario] = useState('real');
  const [errores, setErrores] = useState<ErroresFormulario>({});

  function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault(); // evita la recarga de la página

    const resultado = esquemaConsulta.safeParse({ busqueda, escenario });

    if (!resultado.success) {
      // Se guarda el primer mensaje de cada campo y NO se ejecuta la consulta.
      const nuevosErrores: ErroresFormulario = {};
      for (const problema of resultado.error.issues) {
        const campo = problema.path[0];
        if ((campo === 'busqueda' || campo === 'escenario') && !nuevosErrores[campo]) {
          nuevosErrores[campo] = problema.message;
        }
      }
      setErrores(nuevosErrores);
      return;
    }

    setErrores({});
    onConsultar(resultado.data);
  }

  return (
    <form className="form-consulta" onSubmit={manejarEnvio} noValidate>
      <div className="campo">
        <label htmlFor="busqueda">Buscar criptomoneda</label>
        <input
          id="busqueda"
          name="busqueda"
          type="text"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Ej.: bit, ETH, sol"
          aria-invalid={errores.busqueda ? true : undefined}
          aria-describedby={errores.busqueda ? 'ayuda-busqueda error-busqueda' : 'ayuda-busqueda'}
        />
        <p id="ayuda-busqueda" className="ayuda">
          Filtra por nombre o símbolo. Déjalo vacío para ver las tres.
        </p>
        {errores.busqueda && (
          <p id="error-busqueda" className="error-campo">
            <span aria-hidden="true">⚠ </span>
            <strong>Error:</strong> {errores.busqueda}
          </p>
        )}
      </div>

      <div className="campo">
        <label htmlFor="escenario">Tipo de consulta</label>
        <select
          id="escenario"
          name="escenario"
          value={escenario}
          onChange={(e) => setEscenario(e.target.value)}
          aria-invalid={errores.escenario ? true : undefined}
          aria-describedby={errores.escenario ? 'error-escenario' : undefined}
        >
          {ESCENARIOS.map((valor) => (
            <option key={valor} value={valor}>
              {ETIQUETAS_ESCENARIO[valor]}
            </option>
          ))}
        </select>
        {errores.escenario && (
          <p id="error-escenario" className="error-campo">
            <span aria-hidden="true">⚠ </span>
            <strong>Error:</strong> {errores.escenario}
          </p>
        )}
      </div>

      <button type="submit" className="btn btn-primario" disabled={cargando}>
        {cargando ? 'Consultando…' : 'Consultar precios'}
      </button>
    </form>
  );
}

export default FormularioConsulta;
