import { Switch, Route, Router, Link, useLocation } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { Home, ScanLine, Plus, ChefHat, User } from "lucide-react";
import AuthPage from "@/pages/auth-page";
import Dashboard from "@/pages/dashboard";
import ActivityPage from "@/pages/activity";
import AnalyzePage from "@/pages/analyze";
import RecipesPage from "@/pages/recipes";
import RecipeDetailPage from "@/pages/recipe-detail";
import ProfilePage from "@/pages/profile";
import NotFound from "@/pages/not-found";
import FoodCatalogPage from "@/pages/food-catalog-page";
import MealBuilderPage from "@/pages/meal-builder";

function AppRouter() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/activity" component={ActivityPage} />
      <Route path="/analyze" component={AnalyzePage} />
      <Route path="/recipes" component={RecipesPage} />
      <Route path="/recipes/:id" component={RecipeDetailPage} />
      <Route path="/food-catalog" component={FoodCatalogPage} />
      <Route path="/meal-builder" component={MealBuilderPage} />
      <Route path="/profile" component={ProfilePage} />
      <Route component={NotFound} />
    </Switch>
  );
}

const TABS = [
  { href: "/", label: "Home", icon: Home, testid: "nav-home" },
  { href: "/activity", label: "Scanner", icon: ScanLine, testid: "nav-scanner" },
  { href: "/meal-builder", label: "", icon: Plus, testid: "nav-add", isCenter: true },
  { href: "/recipes", label: "Recipes", icon: ChefHat, testid: "nav-recipes" },
  { href: "/profile", label: "Profile", icon: User, testid: "nav-profile" },
];

function BottomNav() {
  const [location] = useLocation();

  // Hide nav on analyze page (fullscreen camera experience)
  if (location === "/analyze") return null;
  // Hide nav on meal builder page
  if (location === "/meal-builder") return null;
  // Hide nav on recipe detail pages
  if (location.startsWith("/recipes/")) return null;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 bottom-nav"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Primary"
    >
      <div className="relative mx-auto max-w-2xl">
        <div className="grid grid-cols-5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.href === location || (tab.href === "/" && location === "");

            if (tab.isCenter) {
              return (
                <div key={tab.href} className="flex items-center justify-center py-2">
                  <Link href={tab.href}>
                    <button
                      className="fab-pink -mt-6"
                      data-testid={tab.testid}
                      aria-label="Add meal"
                    >
                      <Icon className="h-6 w-6" strokeWidth={2.5} />
                    </button>
                  </Link>
                </div>
              );
            }

            return (
              <Link key={tab.href} href={tab.href}>
                <button
                  className="scale-press flex flex-col items-center justify-center gap-0.5 py-3 w-full"
                  data-testid={tab.testid}
                  aria-label={tab.label}
                  aria-current={active ? "page" : undefined}
                >
                  <div className="relative flex items-center justify-center h-6 w-6">
                    <Icon
                      className={`h-[20px] w-[20px] transition-colors ${
                        active ? "text-[var(--accent-purple)]" : "text-[var(--text-muted)]"
                      }`}
                      strokeWidth={active ? 2.4 : 1.8}
                    />
                  </div>
                  <span
                    className={`text-[10px] font-medium tracking-wide transition-colors ${
                      active ? "text-[var(--accent-purple)]" : "text-[var(--text-muted)]"
                    }`}
                  >
                    {tab.label}
                  </span>
                  {active && (
                    <div
                      className="absolute top-0 w-8 h-[3px] rounded-full gradient-purple"
                    />
                  )}
                </button>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

function AuthenticatedApp() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-primary)" }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl gradient-purple flex items-center justify-center animate-pulse-glow">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z" />
            </svg>
          </div>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <div className="min-h-screen w-full" style={{ background: "var(--bg-primary)", color: "var(--text-primary)" }}>
      <main className="pb-24">
        <AppRouter />
      </main>
      <BottomNav />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Router hook={useHashLocation}>
            <AuthenticatedApp />
          </Router>
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
