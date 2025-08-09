import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import AppLayout from "@/components/layout/AppLayout";
import Overview from "@/pages/Overview";
import CashLiquidity from "@/pages/CashLiquidity";
import FXRates from "@/pages/FXRates";
import DebtCapitalMarkets from "@/pages/DebtCapitalMarkets";
import ShareRepurchase from "@/pages/ShareRepurchase";
import IRBoardPack from "@/pages/IRBoardPack";
import RiskControls from "@/pages/RiskControls";
import Automations from "@/pages/Automations";
import DataConnections from "@/pages/DataConnections";
import PolicyManager from "@/pages/PolicyManager";
import WeeklyRecaps from "@/pages/WeeklyRecaps";
import AIAgents from "@/pages/AIAgents";
import Approvals from "@/pages/Approvals";
import AuditLogs from "@/pages/AuditLogs";
import Settings from "@/pages/Settings";

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Overview} />
        <Route path="/cash" component={CashLiquidity} />
        <Route path="/fx" component={FXRates} />
        <Route path="/debt" component={DebtCapitalMarkets} />
        <Route path="/repurchase" component={ShareRepurchase} />
        <Route path="/ir" component={IRBoardPack} />
        <Route path="/risk" component={RiskControls} />
        <Route path="/automations" component={Automations} />
        <Route path="/data" component={DataConnections} />
        <Route path="/policies" component={PolicyManager} />
        <Route path="/recaps" component={WeeklyRecaps} />
        <Route path="/ai" component={AIAgents} />
        <Route path="/approvals" component={Approvals} />
        <Route path="/audit" component={AuditLogs} />
        <Route path="/settings" component={Settings} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
