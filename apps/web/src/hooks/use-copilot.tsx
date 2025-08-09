import { useState, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export interface CopilotMessage {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  type?: string;
}

export function useCopilot() {
  const [messages, setMessages] = useState<CopilotMessage[]>([
    {
      id: '1',
      content: "👋 Hi! I'm your AI treasury assistant. I can help you analyze cash flows, explain market movements, generate reports, and answer questions about your corporate finance data.",
      sender: 'ai',
      timestamp: new Date()
    }
  ]);

  const queryMutation = useMutation({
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

  const sendMessage = useCallback((content: string, type?: string) => {
    if (!content.trim()) return;

    const userMessage: CopilotMessage = {
      id: Date.now().toString(),
      content,
      sender: 'user',
      timestamp: new Date(),
      type
    };

    setMessages(prev => [...prev, userMessage]);
    queryMutation.mutate({ query: content, type });
  }, [queryMutation]);

  const sendQuickQuery = useCallback((type: string) => {
    queryMutation.mutate({ query: "", type });
  }, [queryMutation]);

  const clearMessages = useCallback(() => {
    setMessages([{
      id: '1',
      content: "👋 Hi! I'm your AI treasury assistant. I can help you analyze cash flows, explain market movements, generate reports, and answer questions about your corporate finance data.",
      sender: 'ai',
      timestamp: new Date()
    }]);
  }, []);

  return {
    messages,
    sendMessage,
    sendQuickQuery,
    clearMessages,
    isLoading: queryMutation.isPending,
    error: queryMutation.error
  };
}
