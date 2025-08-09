import { useState } from "react";
import { X, Brain, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface AICopilotProps {
  isOpen: boolean;
  onToggle: () => void;
}

interface CopilotMessage {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

export default function AICopilot({ isOpen, onToggle }: AICopilotProps) {
  const [messages, setMessages] = useState<CopilotMessage[]>([
    {
      id: '1',
      content: "👋 Hi! I'm your AI treasury assistant. I can help you analyze cash flows, explain market movements, generate reports, and answer questions about your corporate finance data.",
      sender: 'ai',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState("");

  const copilotMutation = useMutation({
    mutationFn: async (data: { query: string; type?: string }) => {
      const response = await apiRequest("POST", "/api/copilot/query", data);
      return response.json();
    },
    onSuccess: (data) => {
      const aiMessage: CopilotMessage = {
        id: Date.now().toString(),
        content: data.response,
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMessage]);
    }
  });

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const userMessage: CopilotMessage = {
      id: Date.now().toString(),
      content: inputValue,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    copilotMutation.mutate({ query: inputValue });
    setInputValue("");
  };

  const handleQuickQuery = (type: string) => {
    copilotMutation.mutate({ query: "", type });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <div className={`fixed inset-y-0 right-0 w-96 bg-white border-l border-slate-200 shadow-xl transform transition-transform duration-300 ease-in-out z-50 ${
      isOpen ? 'translate-x-0' : 'translate-x-full'
    }`}>
      <div className="flex flex-col h-full">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">AI Copilot</h2>
            </div>
            <Button variant="ghost" size="sm" onClick={onToggle}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>
        
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`${
                  message.sender === 'ai'
                    ? 'bg-blue-50 p-4 rounded-lg border border-blue-200'
                    : 'bg-slate-100 p-4 rounded-lg border border-slate-200 ml-8'
                }`}
              >
                <p className={`text-sm ${
                  message.sender === 'ai' ? 'text-blue-800' : 'text-slate-800'
                }`}>
                  {message.content}
                </p>
              </div>
            ))}
            {copilotMutation.isPending && (
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800">Analyzing...</p>
              </div>
            )}
          </div>
        </div>
        
        <div className="p-6 border-t border-slate-200">
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2">
              <Button
                variant="outline"
                size="sm"
                className="text-left p-3 justify-start"
                onClick={() => handleQuickQuery('cash-drivers')}
                disabled={copilotMutation.isPending}
              >
                💰 Explain this month's cash flow drivers
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-left p-3 justify-start"
                onClick={() => handleQuickQuery('fx-impact')}
                disabled={copilotMutation.isPending}
              >
                📈 What's the FX impact on our earnings?
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-left p-3 justify-start"
                onClick={() => handleQuickQuery('debt-strategy')}
                disabled={copilotMutation.isPending}
              >
                🏦 Should we refinance our 2024 maturities?
              </Button>
            </div>
            <div className="flex space-x-2">
              <Input
                placeholder="Ask me anything about treasury..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={copilotMutation.isPending}
                className="flex-1"
              />
              <Button 
                onClick={handleSendMessage}
                disabled={copilotMutation.isPending || !inputValue.trim()}
                size="sm"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
