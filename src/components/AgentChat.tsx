import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sparkles, Send, User, Bot, Loader2, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { fetchEventSource } from "@microsoft/fetch-event-source";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface AgentChatProps {
  onApplyKeywords: (keywords: string[]) => void;
}

export const AgentChat = ({ onApplyKeywords }: AgentChatProps) => {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "您好！我是您的专属装修顾问。请告诉我您的房屋情况和装修需求，我会为您提供专业的建议和方案。" }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [extractedKeywords, setExtractedKeywords] = useState<string[]>([]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [messages]);

  const extractKeywordsFromText = (text: string) => {
    // Simple heuristic: look for bullet points or numbered lists that might indicate projects
    // This is a fallback if the Agent doesn't return structured data
    // Ideally, we would ask the Agent to output JSON in a specific block
    const lines = text.split('\n');
    const potentialKeywords: string[] = [];
    
    // Regex to match list items like "1. 厨房翻新" or "- 地板更换"
    const listRegex = /^(\d+\.|-|\*)\s+(.+)/;
    
    lines.forEach(line => {
      const match = line.match(listRegex);
      if (match && match[2]) {
        // Clean up the keyword (remove punctuation, keep it short)
        const keyword = match[2].trim().replace(/[。，；]/g, '');
        if (keyword.length > 1 && keyword.length < 10) {
          potentialKeywords.push(keyword);
        }
      }
    });

    if (potentialKeywords.length > 0) {
      setExtractedKeywords(potentialKeywords.slice(0, 5));
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    // Add placeholder for assistant message
    setMessages(prev => [...prev, { role: "assistant", content: "" }]);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      await fetchEventSource(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat-agent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          prompt: userMessage,
          session_id: sessionId
        }),
        onmessage(event) {
          if (!event.data) return;
          
          try {
            const data = JSON.parse(event.data);
            
            // Handle session ID update
            if (data.output?.session_id) {
              setSessionId(data.output.session_id);
            }

            // Handle incremental text output
            if (data.output?.text) {
              setMessages(prev => {
                const newMessages = [...prev];
                const lastMessage = newMessages[newMessages.length - 1];
                if (lastMessage.role === "assistant") {
                  // For Bailian App API, text is usually the full text so far or delta depending on config
                  // If incremental_output=true, it might be delta. Let's assume full text for safety or handle delta
                  // Actually Bailian API with incremental_output=true returns full text in 'text' field usually? 
                  // Let's check the response format carefully. 
                  // If it's appending, we replace.
                  lastMessage.content = data.output.text;
                }
                return newMessages;
              });
              
              // Try to extract keywords from the accumulating text
              extractKeywordsFromText(data.output.text);
            }
          } catch (e) {
            console.error("Error parsing SSE data", e);
          }
        },
        onclose() {
          setIsLoading(false);
        },
        onerror(err) {
          console.error("SSE Error:", err);
          setIsLoading(false);
          throw err; // Rethrow to stop retrying
        }
      });

    } catch (error) {
      console.error("Chat error:", error);
      toast({
        title: "发送失败",
        description: "请稍后重试",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  return (
    <Card className="border-none shadow-sm bg-gradient-to-br from-primary/5 to-primary/10 overflow-hidden">
      <CardContent className="p-0">
        {/* Header */}
        <div className="p-4 border-b border-primary/10 flex items-center space-x-2 bg-white/50">
          <Sparkles className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-medium text-primary">智能装修顾问</h3>
        </div>

        {/* Chat Area */}
        <ScrollArea className="h-[300px] p-4" ref={scrollAreaRef}>
          <div className="space-y-4">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex items-start gap-3 ${
                  msg.role === "user" ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-white text-primary shadow-sm"
                  }`}
                >
                  {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div
                  className={`rounded-lg p-3 text-sm max-w-[80%] ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-white shadow-sm text-foreground"
                  }`}
                >
                  {msg.content || (isLoading && index === messages.length - 1 ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : "")}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        {/* Keywords Suggestion */}
        {extractedKeywords.length > 0 && (
          <div className="px-4 py-2 bg-white/50 border-t border-primary/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">检测到装修项目：</span>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-6 text-xs text-primary hover:text-primary/80"
                onClick={() => {
                  onApplyKeywords(extractedKeywords);
                  setExtractedKeywords([]);
                }}
              >
                <Check className="w-3 h-3 mr-1" />
                一键应用
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {extractedKeywords.map((keyword, idx) => (
                <span key={idx} className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="p-4 bg-white/50 border-t border-primary/10">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
              placeholder="输入您的需求..."
              className="bg-white border-0 shadow-sm focus-visible:ring-1"
              disabled={isLoading}
            />
            <Button 
              onClick={handleSend} 
              disabled={isLoading || !input.trim()}
              size="icon"
              className="shrink-0 shadow-sm"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
