import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Dashboard from "@/pages/dashboard";
import CardsPage from "@/pages/cards/index";
import CardDetailPage from "@/pages/cards/detail";
import AccountsPage from "@/pages/accounts/index";
import AccountDetailPage from "@/pages/accounts/detail";
import TransactionsPage from "@/pages/transactions";
import CurrenciesPage from "@/pages/currencies";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/cards" component={CardsPage} />
      <Route path="/cards/:id" component={CardDetailPage} />
      <Route path="/accounts" component={AccountsPage} />
      <Route path="/accounts/:id" component={AccountDetailPage} />
      <Route path="/transactions" component={TransactionsPage} />
      <Route path="/currencies" component={CurrenciesPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
