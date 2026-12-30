import { Route, Switch } from "wouter";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import { AudioPlayerProvider } from "./context/AudioPlayerContext";
import { PredicasProvider } from "./context/PredicasContext";
import { AppShell } from "./components/layout/AppShell";
import { Contenedor } from "./components/layout/Contenedor";
import BuscarPage from "./pages/BuscarPage";
import CongresoPage from "./pages/CongresoPage";
import NotFoundPage from "./pages/NotFoundPage";
import AdminPage from "./pages/AdminPage";

// El sitio público entero vive en una sola ruta: las secciones cambian
// adentro y el reproductor queda montado, así el audio no se corta.
function SitioPublico() {
  return (
    <PredicasProvider>
      <AudioPlayerProvider>
        <AppShell>
          <Switch>
            <Route path="/">
              <Contenedor>
                <BuscarPage />
              </Contenedor>
            </Route>
            <Route path="/buscar">
              <Contenedor>
                <BuscarPage />
              </Contenedor>
            </Route>
            <Route path="/congreso">
              <Contenedor>
                <CongresoPage />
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
    </PredicasProvider>
  );
}

// /admin es un contexto aparte con su propio layout de dashboard, sin menú
// público ni reproductor.
export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <Switch>
          <Route path="/admin" component={AdminPage} />
          <Route component={SitioPublico} />
        </Switch>
      </ToastProvider>
    </ThemeProvider>
  );
}
