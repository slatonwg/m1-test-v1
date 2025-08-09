'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import {
  BarChart3,
  DollarSign,
  TrendingUp,
  Landmark,
  Target,
  Users,
  Shield,
  Bot,
  Database,
  Settings,
  Menu,
  Brain,
  Workflow,
  Search,
} from 'lucide-react';
import { AICopilot } from '@/components/copilot/AICopilot';
import { useFeatureFlag } from '@/lib/feature-flags';

interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  description: string;
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const workflowsEnabled = useFeatureFlag('workflows');
  const repurchaseEnabled = useFeatureFlag('repurchase');
  const researchEnabled = useFeatureFlag('research');

  const navigation: NavItem[] = [
    {
      title: 'Overview',
      href: '/',
      icon: BarChart3,
      description: 'Executive treasury dashboard',
    },
    {
      title: 'Cash & Liquidity',
      href: '/cash',
      icon: DollarSign,
      description: 'Cash flow monitoring and liquidity management',
    },
    {
      title: 'FX & Rates',
      href: '/fx',
      icon: TrendingUp,
      description: 'Foreign exchange and interest rate management',
    },
    {
      title: 'Debt Capital Markets',
      href: '/debt',
      icon: Landmark,
      description: 'Debt issuance and capital market activities',
    },
    {
      title: 'Investor Relations',
      href: '/ir',
      icon: Users,
      description: 'IR board pack and investor communications',
    },
    {
      title: 'Risk Controls',
      href: '/risk',
      icon: Shield,
      description: 'Risk management and compliance monitoring',
    },
    {
      title: 'Automations',
      href: '/automations',
      icon: Bot,
      description: 'Workflow automation and process management',
    },
    {
      title: 'Data Connections',
      href: '/data',
      icon: Database,
      description: 'External system integrations and data feeds',
    },
    {
      title: 'Settings',
      href: '/settings',
      icon: Settings,
      description: 'System configuration and preferences',
    },
  ];

  // Add feature-flagged navigation items
  const featureFlaggedNavigation: NavItem[] = [];
  
  if (workflowsEnabled) {
    featureFlaggedNavigation.push({
      title: 'Workflows',
      href: '/workflows',
      icon: Workflow,
      badge: 'Beta',
      description: 'Advanced workflow automation and orchestration',
    });
  }

  if (repurchaseEnabled) {
    featureFlaggedNavigation.push({
      title: 'Share Repurchase',
      href: '/repurchase',
      icon: Target,
      badge: 'Beta',
      description: 'Share buyback programs and execution',
    });
  }

  if (researchEnabled) {
    featureFlaggedNavigation.push({
      title: 'Research',
      href: '/research',
      icon: Search,
      badge: 'Beta',
      description: 'Market research and analysis tools',
    });
  }

  // Insert feature-flagged items before Settings
  const allNavigation = [
    ...navigation.slice(0, -1), // All items except Settings
    ...featureFlaggedNavigation,
    navigation[navigation.length - 1], // Settings at the end
  ];

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Logo and branding */}
      <div className="flex h-16 items-center border-b px-4">
        <Link href="/" className="flex items-center space-x-2">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-primary text-primary-foreground">
            <Brain className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold">m1</span>
            <span className="text-xs text-muted-foreground">Corporate Finance OS</span>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-4">
        {allNavigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center space-x-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
              onClick={() => setSidebarOpen(false)}
            >
              <item.icon className="h-4 w-4" />
              <span className="flex-1">{item.title}</span>
              {item.badge && (
                <Badge variant="secondary" className="text-xs">
                  {item.badge}
                </Badge>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t p-4">
        <div className="text-xs text-muted-foreground">
          <p>Enterprise Treasury Platform</p>
          <p className="mt-1">v2.1.0 • Edge Runtime</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden w-64 flex-col border-r bg-card lg:flex">
        <SidebarContent />
      </div>

      {/* Mobile Sidebar */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="fixed left-4 top-4 z-40 lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <SidebarContent />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-16 items-center justify-between border-b bg-card px-6">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-semibold">
              {allNavigation.find((item) => item.href === pathname)?.title || 'Dashboard'}
            </h1>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                // Trigger command palette
                const event = new KeyboardEvent('keydown', {
                  key: 'k',
                  metaKey: true,
                  bubbles: true,
                });
                document.dispatchEvent(event);
              }}
            >
              <Search className="h-4 w-4 mr-2" />
              Quick Actions
              <Badge variant="secondary" className="ml-2 text-xs">
                ⌘K
              </Badge>
            </Button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>

      {/* AI Copilot */}
      <AICopilot />
    </div>
  );
}