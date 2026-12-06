import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import logo from "@/assets/adega-boca-seca-logo.png.asset.json";

export const Route = createFileRoute("/_site")({
  component: SiteLayout,
});

function SiteLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Link to="/" className="shrink-0" aria-label="Adega Boca Seca — início">
            <img src={logo.url} alt="Adega Boca Seca" className="h-11 w-auto" />
          </Link>
          <nav className="flex items-center gap-5 text-sm">
            <Link to="/" className="text-muted-foreground hover:text-foreground" activeOptions={{ exact: true }} activeProps={{ className: "text-primary" }}>Início</Link>
            <Link to="/campanhas" className="text-muted-foreground hover:text-foreground" activeProps={{ className: "text-primary" }}>Campanhas</Link>
          </nav>
        </div>
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="border-t bg-card">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
          <div>
            <img src={logo.url} alt="Adega Boca Seca" className="h-16 w-auto" />
            <p className="mt-3 text-sm text-muted-foreground">Adega Boca Seca — bebidas e campanhas para quem tem sede de prêmio.</p>
          </div>
          <div className="text-sm">
            <h4 className="mb-2 font-semibold text-primary">Navegação</h4>
            <ul className="space-y-1 text-muted-foreground">
              <li><Link to="/" className="hover:text-foreground">Início</Link></li>
              <li><Link to="/campanhas" className="hover:text-foreground">Campanhas</Link></li>
            </ul>
          </div>
          <div className="text-sm">
            <h4 className="mb-2 font-semibold text-primary">Informações</h4>
            <p className="text-muted-foreground">Contatos, CNPJ e textos legais serão exibidos aqui após o cadastro pelo proprietário.</p>
          </div>
        </div>
        <p className="border-t py-4 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} Adega Boca Seca</p>
      </footer>
    </div>
  );
}
