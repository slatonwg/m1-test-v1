import { useLocation } from "wouter";
import { Link } from "wouter";
import { 
  Home, 
  DollarSign, 
  TrendingUp, 
  CreditCard, 
  Repeat, 
  FileText, 
  Shield, 
  Zap, 
  Database, 
  FileCheck,
  Settings,
  MessageCircle,
  Brain,
  CheckCircle
} from "lucide-react";
import { ComplianceStatusIndicator } from '@/components/ComplianceStatusIndicator';

interface SidebarProps {
  onToggleCopilot: () => void;
}

const navigationItems = [
  { path: "/", label: "Overview", icon: Home },
  { path: "/cash", label: "Cash & Liquidity", icon: DollarSign },
  { path: "/fx", label: "FX & Rates", icon: TrendingUp },
  { path: "/debt", label: "Debt & Capital Markets", icon: CreditCard },
  { path: "/repurchase", label: "Share Repurchase", icon: Repeat },
  { path: "/ir", label: "IR & Board Pack", icon: FileText },
  { path: "/risk", label: "Risk & Controls", icon: Shield },
  { path: "/automations", label: "Automations", icon: Zap },
  { path: "/data", label: "Data & Connections", icon: Database },
  { path: "/policies", label: "Policy Manager", icon: FileCheck },
  { path: "/recaps", label: "Weekly Recaps", icon: FileText },
  { path: "/ai", label: "AI Agents", icon: Brain },
  { path: "/approvals", label: "Approvals", icon: CheckCircle },
  { path: "/audit", label: "Audit Logs", icon: Shield },
  { path: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar({ onToggleCopilot }: SidebarProps) {
  const [location] = useLocation();

  return (
    <div className="w-64 bg-white border-r border-slate-200 flex flex-col">
      <div className="p-6 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">m1</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">m1</h1>
            <p className="text-sm text-slate-500">Corporate Finance OS</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;
          
          return (
            <Link key={item.path} href={item.path}>
              <div className={`nav-item ${isActive ? 'active' : ''} flex items-center justify-between`}>
                <div className="flex items-center space-x-3">
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </div>
                {/* Show compliance indicator for pages with policy monitoring */}
                {(item.path === '/fx' || item.path === '/repurchase' || item.path === '/policies') && (
                  <ComplianceStatusIndicator pageContext={item.path.slice(1)} />
                )}
              </div>
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-slate-200">
        <button 
          onClick={onToggleCopilot}
          className="w-full flex items-center space-x-3 p-3 text-left text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
        >
          <MessageCircle className="w-5 h-5" />
          <span>AI Copilot</span>
        </button>
      </div>
    </div>
  );
}
