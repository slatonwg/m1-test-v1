import { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import AICopilot from "@/components/copilot/AICopilot";

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const [copilotOpen, setCopilotOpen] = useState(false);

  const toggleCopilot = () => {
    setCopilotOpen(!copilotOpen);
  };

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar onToggleCopilot={toggleCopilot} />
      
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>

      <AICopilot isOpen={copilotOpen} onToggle={toggleCopilot} />
    </div>
  );
}
