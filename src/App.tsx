import { Suspense, lazy, useEffect, useState } from 'react';
import { CommandPalette } from './components/CommandPalette';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { isDemoRoute, useHashRoute } from './hooks/useHashRoute';
import { ContactPage } from './pages/ContactPage';
import { ExperiencePage } from './pages/ExperiencePage';
import { HomePage } from './pages/HomePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ServicesPage } from './pages/ServicesPage';

// Code-split heavy interactive demos & internal prospecting workbench so initial load stays ultra-fast
const DemoViewportShell = lazy(() =>
  import('./demos/DemoViewportShell').then((m) => ({ default: m.DemoViewportShell })),
);
const BuffetDemoPage = lazy(() =>
  import('./demos/BuffetDemoPage').then((m) => ({ default: m.BuffetDemoPage })),
);
const OdontoDemoPage = lazy(() =>
  import('./demos/OdontoDemoPage').then((m) => ({ default: m.OdontoDemoPage })),
);
const VetDemoPage = lazy(() =>
  import('./demos/VetDemoPage').then((m) => ({ default: m.VetDemoPage })),
);
const BarbeariaDemoPage = lazy(() =>
  import('./demos/BarbeariaDemoPage').then((m) => ({ default: m.BarbeariaDemoPage })),
);
const JuridicoDemoPage = lazy(() =>
  import('./demos/JuridicoDemoPage').then((m) => ({ default: m.JuridicoDemoPage })),
);
const ImobiliariaDemoPage = lazy(() =>
  import('./demos/ImobiliariaDemoPage').then((m) => ({ default: m.ImobiliariaDemoPage })),
);
const RestauranteDemoPage = lazy(() =>
  import('./demos/RestauranteDemoPage').then((m) => ({ default: m.RestauranteDemoPage })),
);
const EscolaDemoPage = lazy(() =>
  import('./demos/EscolaDemoPage').then((m) => ({ default: m.EscolaDemoPage })),
);
const EsteticaDemoPage = lazy(() =>
  import('./demos/EsteticaDemoPage').then((m) => ({ default: m.EsteticaDemoPage })),
);
const EcommerceDemoPage = lazy(() =>
  import('./demos/EcommerceDemoPage').then((m) => ({ default: m.EcommerceDemoPage })),
);
const AppDeliveryDemoPage = lazy(() =>
  import('./demos/AppDeliveryDemoPage').then((m) => ({ default: m.AppDeliveryDemoPage })),
);
const AppFidelidadeDemoPage = lazy(() =>
  import('./demos/AppFidelidadeDemoPage').then((m) => ({ default: m.AppFidelidadeDemoPage })),
);
const ProspeccaoPage = lazy(() =>
  import('./pages/ProspeccaoPage').then((m) => ({ default: m.ProspeccaoPage })),
);

function RouteLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#09090b] text-xs font-medium text-zinc-400">
      <div className="flex items-center gap-2.5">
        <span className="h-2 w-2 animate-ping rounded-full bg-violet-500" />
        <span>Carregando demonstração...</span>
      </div>
    </div>
  );
}

function getInitialTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined') return 'dark';
  const stored = window.localStorage.getItem('portfolio-theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return 'dark';
}

export function App() {
  const { route, params, navigate } = useHashRoute();
  const [theme, setTheme] = useState<'dark' | 'light'>(getInitialTheme);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('portfolio-theme', theme);
  }, [theme]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  function toggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  // Standalone full-screen experience for interactive client demos (loaded lazily)
  if (isDemoRoute(route)) {
    return (
      <Suspense fallback={<RouteLoader />}>
        {route === '/demo/buffet' && (
          <DemoViewportShell
            route={route}
            params={params}
            title="Buffet & Casa de Festas"
            onNavigate={navigate}
          >
            <BuffetDemoPage params={params} onNavigate={navigate} />
          </DemoViewportShell>
        )}
        {route === '/demo/odonto' && (
          <DemoViewportShell
            route={route}
            params={params}
            title="Clínica Odontológica"
            onNavigate={navigate}
          >
            <OdontoDemoPage params={params} onNavigate={navigate} />
          </DemoViewportShell>
        )}
        {route === '/demo/vet' && (
          <DemoViewportShell
            route={route}
            params={params}
            title="Clínica Veterinária & Pet"
            onNavigate={navigate}
          >
            <VetDemoPage params={params} onNavigate={navigate} />
          </DemoViewportShell>
        )}
        {route === '/demo/barbearia' && (
          <DemoViewportShell
            route={route}
            params={params}
            title="Barbearia Premium"
            onNavigate={navigate}
          >
            <BarbeariaDemoPage params={params} onNavigate={navigate} />
          </DemoViewportShell>
        )}
        {route === '/demo/juridico' && (
          <DemoViewportShell
            route={route}
            params={params}
            title="Advocacia & Contabilidade"
            onNavigate={navigate}
          >
            <JuridicoDemoPage params={params} onNavigate={navigate} />
          </DemoViewportShell>
        )}
        {route === '/demo/imobiliaria' && (
          <DemoViewportShell
            route={route}
            params={params}
            title="Imobiliária & Construtora"
            onNavigate={navigate}
          >
            <ImobiliariaDemoPage params={params} onNavigate={navigate} />
          </DemoViewportShell>
        )}
        {route === '/demo/restaurante' && (
          <DemoViewportShell
            route={route}
            params={params}
            title="Restaurante & Delivery"
            onNavigate={navigate}
          >
            <RestauranteDemoPage params={params} onNavigate={navigate} />
          </DemoViewportShell>
        )}
        {route === '/demo/escola' && (
          <DemoViewportShell
            route={route}
            params={params}
            title="Escolas & Cursos Online"
            onNavigate={navigate}
          >
            <EscolaDemoPage params={params} onNavigate={navigate} />
          </DemoViewportShell>
        )}
        {route === '/demo/estetica' && (
          <DemoViewportShell
            route={route}
            params={params}
            title="Clínica de Estética"
            onNavigate={navigate}
          >
            <EsteticaDemoPage params={params} onNavigate={navigate} />
          </DemoViewportShell>
        )}
        {route === '/demo/ecommerce' && (
          <DemoViewportShell
            route={route}
            params={params}
            title="E-commerce Moderno D2C"
            onNavigate={navigate}
          >
            <EcommerceDemoPage params={params} onNavigate={navigate} />
          </DemoViewportShell>
        )}
        {route === '/demo/app-delivery' && (
          <AppDeliveryDemoPage params={params} onNavigate={navigate} />
        )}
        {route === '/demo/app-fidelidade' && (
          <AppFidelidadeDemoPage params={params} onNavigate={navigate} />
        )}
      </Suspense>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)] transition-colors duration-200">
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[var(--text)] focus:px-3 focus:py-2 focus:text-xs focus:font-medium focus:text-[var(--bg)]"
      >
        Pular para o conteúdo principal
      </a>

      <Navbar
        route={route}
        onNavigate={navigate}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenCommandPalette={() => setPaletteOpen(true)}
      />

      <main id="conteudo-principal" className="flex-1">
        {route === '/' && (
          <HomePage
            theme={theme}
            onNavigate={navigate}
            onOpenCommandPalette={() => setPaletteOpen(true)}
          />
        )}
        {route === '/experiencia' && <ExperiencePage />}
        {route === '/projetos' && <ProjectsPage />}
        {route === '/servicos' && <ServicesPage onNavigate={navigate} />}
        {route === '/contato' && <ContactPage />}
        {route === '/prospeccao' && (
          <Suspense fallback={<RouteLoader />}>
            <ProspeccaoPage onNavigate={navigate} />
          </Suspense>
        )}
      </main>

      <Footer />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={navigate}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    </div>
  );
}

export default App;
