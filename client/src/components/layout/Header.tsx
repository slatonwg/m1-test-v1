import { useLocation } from "wouter";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  "/": { title: "Overview", subtitle: "Corporate treasury dashboard and financial controls" },
  "/cash": { title: "Cash & Liquidity", subtitle: "Cash management and liquidity forecasting" },
  "/fx": { title: "FX & Rates", subtitle: "Foreign exchange and interest rate management" },
  "/debt": { title: "Debt & Capital Markets", subtitle: "Debt portfolio and capital markets activity" },
  "/repurchase": { title: "Share Repurchase (10b5-1)", subtitle: "Share buyback program management" },
  "/ir": { title: "IR & Board Pack", subtitle: "Investor relations and board reporting" },
  "/risk": { title: "Risk & Controls", subtitle: "Risk management and internal controls" },
  "/automations": { title: "Automations", subtitle: "Workflow automation and scheduling" },
  "/data": { title: "Data & Connections", subtitle: "Data sources and system integrations" },
  "/settings": { title: "Settings", subtitle: "Application configuration and preferences" },
};

export default function Header() {
  const [location] = useLocation();
  const currentPage = pageTitles[location] || pageTitles["/"];

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">{currentPage.title}</h1>
          <p className="text-slate-600">{currentPage.subtitle}</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-sm text-slate-600">
            <span>Last updated:</span>
            <span className="font-medium">{new Date().toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
              timeZoneName: 'short'
            })}</span>
          </div>
          <Button onClick={handleRefresh} className="flex items-center space-x-2">
            <RefreshCw className="w-4 h-4" />
            <span>Refresh Data</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
