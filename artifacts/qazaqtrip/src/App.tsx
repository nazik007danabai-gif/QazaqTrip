import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Route, Switch, useLocation, Router as WouterRouter, Redirect } from 'wouter';
import { I18nProvider } from '@/lib/i18n';
import { Layout } from '@/components/layout';
import NotFound from '@/pages/not-found';
import Home from '@/pages/home';
import Destinations from '@/pages/destinations';
import PlaceDetail from '@/pages/place-detail';
import MapPage from '@/pages/map';
import AiPage from '@/pages/ai';
import RoutesPage from '@/pages/routes';
import Favorites from '@/pages/favorites';
import BudgetPage from '@/pages/budget';
import AuthPage from '@/pages/auth';
import { AuthProvider, useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { authText } from '@/lib/auth-copy';
import { PwaStatus } from '@/components/pwa-status';

const queryClient = new QueryClient();

function Router() {
  const [location] = useLocation();
  const { session, loading, dataReady, sync, retry, signOut } = useAuth();
  const { lang } = useI18n();
  if (["/login", "/signup", "/forgot-password", "/reset-password", "/callback"].includes(location)) {
    return <AuthPage key={location} />;
  }
  if (loading) return <div role="status" className="grid min-h-screen place-items-center">{authText(lang, "loading")}</div>;
  if (!session) return <Redirect to="/login" />;
  if (!dataReady) return <div className="grid min-h-screen place-items-center p-6"><div role="status" className="max-w-md text-center">
    <p>{authText(lang, sync === "loadError" ? "loadError" : "loading")}</p>
    {sync === "loadError" && <button onClick={retry} className="mt-5 rounded-full bg-primary px-5 py-3 text-primary-foreground">{authText(lang, "retry")}</button>}
    {sync === "loadError" && <button onClick={() => { void signOut().catch(() => {}); }} className="ml-3 mt-5 underline">{authText(lang, "logout")}</button>}
  </div></div>;
  return (
    <Layout>
      <RoutedErrorBoundary>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/destinations" component={Destinations} />
          <Route path="/destinations/:id" component={PlaceDetail} />
          <Route path="/map" component={MapPage} />
          <Route path="/ai" component={AiPage} />
          <Route path="/routes" component={RoutesPage} />
          <Route path="/favorites" component={Favorites} />
          <Route path="/budget" component={BudgetPage} />
          <Route component={NotFound} />
        </Switch>
      </RoutedErrorBoundary>
    </Layout>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <I18nProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <AuthProvider><PwaStatus /><Router /></AuthProvider>
          </WouterRouter>
          <Toaster />
        </I18nProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
