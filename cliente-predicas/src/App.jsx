import { Route, Switch } from "wouter";
import { ToastProvider } from "./context/ToastContext";
import { AudioPlayerProvider } from "./context/AudioPlayerContext";
import { PredicasProvider } from "./context/PredicasContext";
import { CongresoProvider } from "./context/CongresoContext";
import { AppShell } from "./components/layout/AppShell";
import { Contenedor } from "./components/layout/Contenedor";
import HomePage from "./pages/HomePage";
import BuscarPage from "./pages/BuscarPage";
import CongresoPage from "./pages/CongresoPage";
import GuardadasPage from "./pages/GuardadasPage";
import InstalarPage from "./pages/InstalarPage";
import NotFoundPage from "./pages/NotFoundPage";
import AdminPage from "./pages/AdminPage";

// El sitio público entero vive en una sola ruta: las secciones cambian
// adentro y el reproductor queda montado, así el audio no se corta.
function SitioPublico() {
  return (
    <PredicasProvider>
      <CongresoProvider>
        <AudioPlayerProvider>
          <AppShell>
            <Switch>
              <Route path="/">
                <HomePage />
              </Route>
              <Route path="/buscar">
                <Contenedor>
                  <BuscarPage />
                </Contenedor>
              </Route>
              <Route path="/congreso">
                <CongresoPage />
              </Route>
              <Route path="/guardadas">
                <Contenedor>
                  <GuardadasPage />
                </Contenedor>
              </Route>
              <Route path="/instalar">
                <Contenedor>
                  <InstalarPage />
                </Contenedor>
              </Route>
              <Route>
                <Contenedor>
                  <NotFoundPage />
                </Contenedor>
              </Route>
            </Switch>
          </AppShell>
        </AudioPlayerProvider>
      </CongresoProvider>
    </PredicasProvider>
  );
}

// /admin es un contexto aparte con su propio layout de dashboard, sin menú
// público ni reproductor.
export default function App() {
  return (
    <ToastProvider>
      <Switch>
        <Route path="/admin" component={AdminPage} />
        <Route component={SitioPublico} />
      </Switch>
    </ToastProvider>
  );
}
