"use client";

import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Sparkles, Plus, Copy, Check, Terminal, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import axios from "axios";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;

    setError("");
    const userMessage: Message = { role: "user", content: input };
    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setInput("");
    setIsSending(true);

    try {
      const response = await axios.post("/api/chat", {
        messages: updatedMessages,
        sessionId,
      });

      setSessionId(response.data.sessionId);
      setMessages([...updatedMessages, response.data.message]);
    } catch (err: any) {
      setError(err.response?.data?.error || "An error occurred. Check your network client.");
    } finally {
      setIsSending(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setSessionId(null);
  };

  return (
    <div className="flex h-[calc(100vh-7.5rem)] gap-6 max-w-6xl mx-auto">
      {/* Sidebar Panel - Current Sessions info */}
      <div className="hidden lg:flex flex-col w-64 shrink-0 glass-card rounded-2xl border border-white/5 p-4 justify-between h-full">
        <div className="space-y-4">
          <Button
            onClick={clearChat}
            variant="outline"
            className="w-full justify-start gap-2 border-white/10 hover:bg-white/5 h-10 text-xs rounded-xl"
          >
            <Plus className="w-4 h-4" />
            New Chat Session
          </Button>

          <div className="space-y-1">
            <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-2">Active Thread</h4>
            {sessionId ? (
              <div className="flex items-center justify-between text-xs px-3 py-2.5 rounded-lg border border-brand-purple-500/10 bg-brand-purple-500/5 text-brand-purple-300">
                <span className="truncate max-w-[150px]">Current Chat</span>
                <button onClick={clearChat} className="text-muted-foreground hover:text-red-400">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground/60 px-3 py-2 italic">No active session</p>
            )}
          </div>
        </div>

        <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-[11px] text-muted-foreground leading-relaxed">
          Supports prompt brainstorming, code debugging, and structuring. Costs 1 credit per query.
        </div>
      </div>

      {/* Main Conversation viewport */}
      <div className="flex-1 flex flex-col glass-card border border-white/5 rounded-2xl overflow-hidden h-full">
         <div className="flex-1 p-6 overflow-y-auto space-y-6">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 max-w-md mx-auto">
                 <div className="p-4 bg-brand-purple-500/10 border border-brand-purple-500/20 rounded-2xl shadow-brand-sm text-brand-purple-400">
                   <MessageSquare className="w-8 h-8" />
                 </div>
                 <div className="space-y-1">
                   <h3 className="font-display font-bold text-lg text-white">AI Assistant Chat</h3>
                   <p className="text-xs text-muted-foreground leading-relaxed">
                     Ask anything, generate schemas, write code snippets, or configure prompts. Ready to assist.
                   </p>
                 </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex gap-3 max-w-[85%] ${msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                  >
                     <div className={`p-1.5 h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border text-xs font-semibold ${msg.role === "user" ? "bg-brand-purple-500/15 border-brand-purple-500/25 text-brand-purple-300" : "bg-white/5 border-white/5 text-white/80"}`}>
                       {msg.role === "user" ? "U" : "AI"}
                     </div>
                     <div className={`p-4 rounded-2xl border text-sm leading-relaxed ${msg.role === "user" ? "bg-brand-purple-500/10 border-brand-purple-500/20 rounded-tr-none text-white/95" : "bg-white/5 border-white/5 rounded-tl-none text-muted-foreground"}`}>
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                     </div>
                  </div>
                ))}

                {isSending && (
                  <div className="flex gap-3 max-w-[80%] mr-auto">
                     <div className="p-1.5 h-8 w-8 rounded-lg flex items-center justify-center shrink-0 bg-white/5 border border-white/5 text-white/80">
                       AI
                     </div>
                     <div className="p-4 bg-white/5 border border-white/5 rounded-2xl rounded-tl-none flex items-center gap-1.5 text-xs text-muted-foreground">
                        <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                     </div>
                  </div>
                )}

                {error && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs text-center font-medium max-w-sm mx-auto">
                    {error}
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
         </div>

         {/* User message input box */}
         <form onSubmit={handleSend} className="p-4 border-t border-white/5 bg-[#08070b]/40 flex gap-3 z-10">
           <Input
             value={input}
             onChange={(e) => setInput(e.target.value)}
             placeholder="Discuss prompts or code files..."
             className="focus-visible:ring-brand-purple-500 bg-background/50 h-11 rounded-xl"
             disabled={isSending}
           />
           <Button
             type="submit"
             disabled={isSending || !input.trim()}
             className="h-11 px-5 bg-brand-gradient hover:opacity-90 rounded-xl shrink-0 border-0"
           >
             <Send className="w-4 h-4" />
           </Button>
         </form>
      </div>
    </div>
  );
}
