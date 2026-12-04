import { Route, Routes } from 'react-router';
import ConsultaPage from './pages/ConsultaPage.tsx';
import DetallePage from './pages/DetallePage.tsx';
import NoEncontradaPage from './pages/NoEncontradaPage.tsx';

function App() {
  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al contenido principal
      </a>

      <header className="site-header">
        <div className="container">
          <h1>Pulso Abierto</h1>
          <p className="tagline">
            Consulta el precio actual de Bitcoin, Ethereum y Solana expresado en dólares
            estadounidenses (USD).
          </p>
        </div>
      </header>

      <main id="contenido" className="container">
        <Routes>
          <Route path="/" element={<ConsultaPage />} />
          <Route path="/criptomonedas/:id" element={<DetallePage />} />
          <Route path="*" element={<NoEncontradaPage />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <div className="container">
          <p>
            Fuente de los datos:{' '}
            <a href="https://www.coingecko.com/en/api" target="_blank" rel="noopener noreferrer">
              API pública de CoinGecko
            </a>
            .
          </p>
          <p>Pulso Abierto · Actividad 4 de Programación Web · Marysabel Guzmán</p>
        </div>
      </footer>
    </>
  );
}

export default App;
