'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Brain, MessageSquare, X, Minimize2, Maximize2 } from 'lucide-react';
import { useFeatureFlag } from '@/lib/feature-flags';

export function AICopilot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const aiCopilotEnabled = useFeatureFlag('aiCopilot');

  if (!aiCopilotEnabled) {
    return null;
  }

  return (
    <>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button
            size="lg"
            className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full shadow-lg bg-primary hover:bg-primary/90"
          >
            <Brain className="h-6 w-6" />
          </Button>
        </SheetTrigger>
        <SheetContent side="right" className="w-96 p-0">
          <SheetHeader className="p-4 border-b">
            <SheetTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-primary" />
              AI Treasury Copilot
              <Badge variant="secondary" className="text-xs">Beta</Badge>
            </SheetTitle>
          </SheetHeader>
          
          <div className="flex flex-col h-full p-4 space-y-4">
            <div className="text-sm text-muted-foreground">
              I can help you with treasury operations, cash flow analysis, risk management, and financial insights.
            </div>
            
            <div className="flex-1 space-y-4">
              <Card>
                <CardHeader className="p-4">
                  <CardTitle className="text-sm">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0 space-y-2">
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    <MessageSquare className="h-3 w-3 mr-2" />
                    Explain cash flow trends
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    <MessageSquare className="h-3 w-3 mr-2" />
                    Analyze FX exposure
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    <MessageSquare className="h-3 w-3 mr-2" />
                    Suggest hedge strategy
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="p-4">
                  <CardTitle className="text-sm">Recent Insights</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0 space-y-3">
                  <div className="text-xs">
                    <div className="font-medium">Cash flow optimization</div>
                    <div className="text-muted-foreground">Identified $5M efficiency opportunity in EUR operations</div>
                  </div>
                  <div className="text-xs">
                    <div className="font-medium">Rate risk alert</div>
                    <div className="text-muted-foreground">USD/JPY hedge expires in 3 days - renewal recommended</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}