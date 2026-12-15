import { useEffect, useState } from 'react';
import { CommandPalette } from './components/CommandPalette';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AppDeliveryDemoPage } from './demos/AppDeliveryDemoPage';
import { AppFidelidadeDemoPage } from './demos/AppFidelidadeDemoPage';
import { BarbeariaDemoPage } from './demos/BarbeariaDemoPage';
import { BuffetDemoPage } from './demos/BuffetDemoPage';
import { DemoViewportShell } from './demos/DemoViewportShell';
import { OdontoDemoPage } from './demos/OdontoDemoPage';
import { VetDemoPage } from './demos/VetDemoPage';
import { isDemoRoute, useHashRoute } from './hooks/useHashRoute';
import { ContactPage } from './pages/ContactPage';
import { ExperiencePage } from './pages/ExperiencePage';
import { HomePage } from './pages/HomePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProspeccaoPage } from './pages/ProspeccaoPage';
import { ServicesPage } from './pages/ServicesPage';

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

  // Standalone full-screen experience for interactive client demos
  if (isDemoRoute(route)) {
    if (route === '/demo/buffet') {
      return (
        <DemoViewportShell
          route={route}
          params={params}
          title="Buffet & Casa de Festas"
          onNavigate={navigate}
        >
          <BuffetDemoPage params={params} onNavigate={navigate} />
        </DemoViewportShell>
      );
    }
    if (route === '/demo/odonto') {
      return (
        <DemoViewportShell
          route={route}
          params={params}
          title="Clínica Odontológica"
          onNavigate={navigate}
        >
          <OdontoDemoPage params={params} onNavigate={navigate} />
        </DemoViewportShell>
      );
    }
    if (route === '/demo/vet') {
      return (
        <DemoViewportShell
          route={route}
          params={params}
          title="Clínica Veterinária & Pet"
          onNavigate={navigate}
        >
          <VetDemoPage params={params} onNavigate={navigate} />
        </DemoViewportShell>
      );
    }
    if (route === '/demo/barbearia') {
      return (
        <DemoViewportShell
          route={route}
          params={params}
          title="Barbearia Premium"
          onNavigate={navigate}
        >
          <BarbeariaDemoPage params={params} onNavigate={navigate} />
        </DemoViewportShell>
      );
    }
    if (route === '/demo/app-delivery') {
      return <AppDeliveryDemoPage params={params} onNavigate={navigate} />;
    }
    if (route === '/demo/app-fidelidade') {
      return <AppFidelidadeDemoPage params={params} onNavigate={navigate} />;
    }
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
        {route === '/prospeccao' && <ProspeccaoPage onNavigate={navigate} />}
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
