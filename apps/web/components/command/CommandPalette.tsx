'use client';

import { useEffect, useState } from 'react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Shield,
  Upload,
  FileText,
  Settings,
  BarChart3,
  Command,
  Search,
  TrendingUp,
  DollarSign,
  Landmark,
  Users,
  Cog,
  Database,
  Bot,
  Target,
  Workflow,
  FileSpreadsheet,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFeatureFlag } from '@/lib/feature-flags';

interface CommandAction {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
  keywords: string[];
  badge?: string;
  shortcut?: string;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const workflowsEnabled = useFeatureFlag('workflows');
  const repurchaseEnabled = useFeatureFlag('repurchase');

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const treasuryActions: CommandAction[] = [
    {
      id: 'record-hedge',
      title: 'Record Hedge',
      description: 'Record a new FX or interest rate hedge transaction',
      icon: Shield,
      action: () => {
        // TODO: Open hedge recording modal
        console.log('Opening hedge recording modal');
        setOpen(false);
      },
      keywords: ['hedge', 'fx', 'currency', 'risk', 'derivative'],
      badge: 'Treasury',
      shortcut: '⌘H',
    },
    {
      id: 'upload-debt-schedule',
      title: 'Upload Debt Schedule',
      description: 'Import debt maturity schedule from Excel or CSV',
      icon: Upload,
      action: () => {
        // TODO: Open file upload dialog
        console.log('Opening debt schedule upload');
        setOpen(false);
      },
      keywords: ['debt', 'upload', 'schedule', 'maturity', 'bond'],
      badge: 'Debt',
      shortcut: '⌘U',
    },
    {
      id: 'generate-ig-weekly',
      title: 'Generate IG Weekly',
      description: 'Generate weekly investor grade market report',
      icon: FileText,
      action: () => {
        // TODO: Generate IG weekly report
        console.log('Generating IG weekly report');
        setOpen(false);
      },
      keywords: ['report', 'ig', 'investor', 'grade', 'weekly', 'market'],
      badge: 'IR',
      shortcut: '⌘G',
    },
    {
      id: 'policy-manager',
      title: 'Open Policy Manager',
      description: 'Manage treasury policies and compliance rules',
      icon: Settings,
      action: () => {
        router.push('/policies');
        setOpen(false);
      },
      keywords: ['policy', 'compliance', 'rules', 'governance'],
      badge: 'Risk',
      shortcut: '⌘P',
    },
    {
      id: 'audit-log',
      title: 'Open Audit Log',
      description: 'View system audit trail and user activity',
      icon: BarChart3,
      action: () => {
        router.push('/audit');
        setOpen(false);
      },
      keywords: ['audit', 'log', 'history', 'activity', 'trail'],
      badge: 'Security',
      shortcut: '⌘A',
    },
  ];

  const navigationActions: CommandAction[] = [
    {
      id: 'nav-overview',
      title: 'Dashboard Overview',
      description: 'View executive treasury dashboard',
      icon: TrendingUp,
      action: () => {
        router.push('/');
        setOpen(false);
      },
      keywords: ['dashboard', 'overview', 'home'],
    },
    {
      id: 'nav-cash',
      title: 'Cash & Liquidity',
      description: 'Cash flow monitoring and liquidity management',
      icon: DollarSign,
      action: () => {
        router.push('/cash');
        setOpen(false);
      },
      keywords: ['cash', 'liquidity', 'flow', 'treasury'],
    },
    {
      id: 'nav-fx',
      title: 'FX & Rates',
      description: 'Foreign exchange and interest rate management',
      icon: TrendingUp,
      action: () => {
        router.push('/fx');
        setOpen(false);
      },
      keywords: ['fx', 'foreign', 'exchange', 'rates', 'currency'],
    },
    {
      id: 'nav-debt',
      title: 'Debt Capital Markets',
      description: 'Debt issuance and capital market activities',
      icon: Landmark,
      action: () => {
        router.push('/debt');
        setOpen(false);
      },
      keywords: ['debt', 'capital', 'markets', 'bonds', 'issuance'],
    },
    {
      id: 'nav-ir',
      title: 'Investor Relations',
      description: 'IR board pack and investor communications',
      icon: Users,
      action: () => {
        router.push('/ir');
        setOpen(false);
      },
      keywords: ['investor', 'relations', 'ir', 'board', 'pack'],
    },
    {
      id: 'nav-risk',
      title: 'Risk Controls',
      description: 'Risk management and compliance monitoring',
      icon: Shield,
      action: () => {
        router.push('/risk');
        setOpen(false);
      },
      keywords: ['risk', 'controls', 'compliance', 'monitoring'],
    },
    {
      id: 'nav-automation',
      title: 'Automations',
      description: 'Workflow automation and process management',
      icon: Bot,
      action: () => {
        router.push('/automations');
        setOpen(false);
      },
      keywords: ['automation', 'workflow', 'process'],
    },
    {
      id: 'nav-data',
      title: 'Data Connections',
      description: 'External system integrations and data feeds',
      icon: Database,
      action: () => {
        router.push('/data');
        setOpen(false);
      },
      keywords: ['data', 'connections', 'integrations', 'feeds'],
    },
  ];

  // Feature-flagged actions
  const featureFlaggedActions: CommandAction[] = [];
  
  if (workflowsEnabled) {
    featureFlaggedActions.push({
      id: 'nav-workflows',
      title: 'Workflows',
      description: 'Advanced workflow automation and orchestration',
      icon: Workflow,
      action: () => {
        router.push('/workflows');
        setOpen(false);
      },
      keywords: ['workflows', 'automation', 'orchestration'],
      badge: 'Beta',
    });
  }

  if (repurchaseEnabled) {
    featureFlaggedActions.push({
      id: 'nav-repurchase',
      title: 'Share Repurchase',
      description: 'Share buyback programs and execution',
      icon: Target,
      action: () => {
        router.push('/repurchase');
        setOpen(false);
      },
      keywords: ['share', 'repurchase', 'buyback', 'program'],
      badge: 'Beta',
    });
  }

  const allActions = [...treasuryActions, ...navigationActions, ...featureFlaggedActions];

  return (
    <>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          
          <CommandGroup heading="Treasury Actions">
            {treasuryActions.map((action) => (
              <CommandItem
                key={action.id}
                onSelect={action.action}
                className="flex items-center gap-2 px-4 py-3"
              >
                <action.icon className="h-4 w-4" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{action.title}</span>
                    {action.badge && (
                      <Badge variant="secondary" className="text-xs">
                        {action.badge}
                      </Badge>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {action.description}
                  </div>
                </div>
                {action.shortcut && (
                  <Badge variant="outline" className="text-xs">
                    {action.shortcut}
                  </Badge>
                )}
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Navigation">
            {navigationActions.map((action) => (
              <CommandItem
                key={action.id}
                onSelect={action.action}
                className="flex items-center gap-2 px-4 py-2"
              >
                <action.icon className="h-4 w-4" />
                <div>
                  <div className="font-medium">{action.title}</div>
                  <div className="text-sm text-muted-foreground">
                    {action.description}
                  </div>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>

          {featureFlaggedActions.length > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Beta Features">
                {featureFlaggedActions.map((action) => (
                  <CommandItem
                    key={action.id}
                    onSelect={action.action}
                    className="flex items-center gap-2 px-4 py-2"
                  >
                    <action.icon className="h-4 w-4" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{action.title}</span>
                        {action.badge && (
                          <Badge variant="secondary" className="text-xs">
                            {action.badge}
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {action.description}
                      </div>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}
        </CommandList>
      </CommandDialog>

      {/* Command palette trigger button (optional, for discoverability) */}
      <Button
        variant="outline"
        size="sm"
        className="fixed bottom-4 right-4 z-50 shadow-lg"
        onClick={() => setOpen(true)}
      >
        <Command className="h-4 w-4 mr-2" />
        <span className="hidden sm:inline">Commands</span>
        <Badge variant="secondary" className="ml-2 text-xs">
          ⌘K
        </Badge>
      </Button>
    </>
  );
}