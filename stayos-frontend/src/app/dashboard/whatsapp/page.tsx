"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare, Bot, User, Phone, Search, Send,
  Mic, Image, MoreVertical, CheckCheck, Circle,
  Zap, AlertCircle, UserCheck
} from "lucide-react";
import { useApi, useApiMutation } from "@/lib/hooks/useApi";
import { cn } from "@/lib/utils";

function ConvItem({ conv, active, onClick }: { conv: any; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-muted/50 transition-colors border-b border-border",
        active && "bg-primary/5 border-l-2 border-l-primary"
      )}
    >
      <div className="relative shrink-0">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-sm font-medium">
          {(conv.guest_name?.[0] ?? "?").toUpperCase()}
        </div>
        <span className={cn(
          "absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-background",
          conv.status === "bot" ? "bg-blue-500" : conv.status === "human" ? "bg-green-500" : "bg-gray-400"
        )} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium truncate">{conv.guest_name ?? conv.guest_wa_phone}</span>
          <span className="text-[10px] text-muted-foreground shrink-0 ml-2">
            {conv.last_message_at ? new Date(conv.last_message_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
          </span>
        </div>
        <p className="text-xs text-muted-foreground truncate mt-0.5">{conv.last_message ?? "No messages yet"}</p>
        <div className="flex items-center gap-1 mt-1">
          {conv.status === "bot" && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-blue-100 px-1.5 py-0.5 text-[10px] text-blue-700">
              <Bot className="h-2.5 w-2.5" /> AI
            </span>
          )}
          {conv.status === "human" && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-green-100 px-1.5 py-0.5 text-[10px] text-green-700">
              <UserCheck className="h-2.5 w-2.5" /> Live
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

function MessageBubble({ msg }: { msg: any }) {
  const isOut = msg.direction === "outbound";
  return (
    <div className={cn("flex", isOut ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[70%] rounded-2xl px-3.5 py-2 text-sm",
          isOut
            ? "rounded-br-sm bg-primary text-primary-foreground"
            : "rounded-bl-sm bg-muted text-foreground"
        )}
      >
        {msg.ai_generated && isOut && (
          <div className="flex items-center gap-1 mb-1 opacity-70">
            <Bot className="h-2.5 w-2.5" />
            <span className="text-[10px]">AI</span>
          </div>
        )}
        <p className="whitespace-pre-wrap leading-relaxed">{msg.body}</p>
        <div className={cn("flex items-center justify-end gap-1 mt-0.5", isOut ? "opacity-70" : "opacity-50")}>
          <span className="text-[10px]">
            {msg.created_at ? new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
          </span>
          {isOut && <CheckCheck className="h-3 w-3" />}
        </div>
      </div>
    </div>
  );
}

export default function WhatsAppPage() {
  const { data: convData, refetch: refetchConvs } = useApi("/whatsapp/conversations?per_page=30");
  const [activeConv, setActiveConv]               = useState<any>(null);
  const { data: msgData, refetch: refetchMsgs }   = useApi(activeConv ? `/whatsapp/conversations/${activeConv.id}/messages` : null);
  const { mutate: sendReply }                     = useApiMutation("", "POST");
  const { mutate: handover }                      = useApiMutation("", "POST");

  const [text, setText]         = useState("");
  const [search, setSearch]     = useState("");
  const [filter, setFilter]     = useState<"all" | "bot" | "human">("all");
  const messagesEndRef          = useRef<HTMLDivElement>(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgData]);

  // Poll for new messages every 5s when a conversation is open
  useEffect(() => {
    if (!activeConv) return;
    const id = setInterval(refetchMsgs, 5000);
    return () => clearInterval(id);
  }, [activeConv]);

  const convs = (convData?.data ?? []).filter((c: any) => {
    if (filter !== "all" && c.status !== filter) return false;
    if (search && !c.guest_name?.toLowerCase().includes(search.toLowerCase()) && !c.guest_wa_phone?.includes(search)) return false;
    return true;
  });

  const handleSend = async () => {
    if (!text.trim() || !activeConv) return;
    await sendReply({ body: text }, `/whatsapp/conversations/${activeConv.id}/reply`);
    setText("");
    refetchMsgs();
  };

  const handleHandover = async (toHuman: boolean) => {
    if (!activeConv) return;
    await handover({ status: toHuman ? "human" : "bot" }, `/whatsapp/conversations/${activeConv.id}/handover`);
    refetchConvs();
    setActiveConv((c: any) => ({ ...c, status: toHuman ? "human" : "bot" }));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">WhatsApp AI Inbox</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage conversations · AI replies automatically</p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5">
          <Zap className="h-3.5 w-3.5 text-blue-600" />
          <span className="text-xs font-medium text-blue-700">AI Chatbot active</span>
        </div>
      </div>

      <div className="flex h-[calc(100vh-200px)] rounded-xl border border-border bg-card overflow-hidden">

        {/* Sidebar */}
        <div className="w-72 flex flex-col border-r border-border shrink-0">
          {/* Search */}
          <div className="p-3 border-b border-border">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                className="w-full rounded-lg border border-border bg-background pl-8 pr-3 py-1.5 text-sm focus:outline-none"
                placeholder="Search conversations…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-1 mt-2">
              {(["all", "bot", "human"] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "flex-1 rounded-md py-1 text-xs font-medium transition-colors",
                    filter === f ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  {f === "all" ? "All" : f === "bot" ? "🤖 AI" : "👤 Live"}
                </button>
              ))}
            </div>
          </div>

          {/* Conversations list */}
          <div className="flex-1 overflow-y-auto">
            {convs.map((c: any) => (
              <ConvItem key={c.id} conv={c} active={activeConv?.id === c.id} onClick={() => setActiveConv(c)} />
            ))}
            {!convs.length && (
              <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
                <MessageSquare className="h-8 w-8 mb-2 opacity-30" />
                <p className="text-xs">No conversations</p>
              </div>
            )}
          </div>
        </div>

        {/* Chat area */}
        {activeConv ? (
          <div className="flex flex-1 flex-col">
            {/* Chat header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-sm font-medium">
                  {(activeConv.guest_name?.[0] ?? "?").toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium">{activeConv.guest_name ?? activeConv.guest_wa_phone}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Phone className="h-2.5 w-2.5" />
                    {activeConv.guest_wa_phone}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {activeConv.status === "bot" ? (
                  <button
                    onClick={() => handleHandover(true)}
                    className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs hover:bg-muted transition-colors"
                  >
                    <UserCheck className="h-3.5 w-3.5" /> Take over
                  </button>
                ) : (
                  <button
                    onClick={() => handleHandover(false)}
                    className="flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs text-blue-700 hover:bg-blue-100 transition-colors"
                  >
                    <Bot className="h-3.5 w-3.5" /> Return to AI
                  </button>
                )}
                <button className="p-1.5 rounded-lg hover:bg-muted"><MoreVertical className="h-4 w-4 text-muted-foreground" /></button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {(msgData?.data ?? []).map((msg: any) => (
                <MessageBubble key={msg.id} msg={msg} />
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Mode indicator */}
            {activeConv.status === "bot" && (
              <div className="mx-4 mb-2 flex items-center gap-2 rounded-lg bg-blue-50 border border-blue-100 px-3 py-2">
                <Bot className="h-3.5 w-3.5 text-blue-600" />
                <span className="text-xs text-blue-700">AI is handling this conversation automatically</span>
              </div>
            )}

            {/* Input */}
            <div className="flex items-center gap-2 border-t border-border p-3">
              <input
                className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                placeholder={activeConv.status === "human" ? "Type a message…" : "AI is replying — take over to type manually"}
                value={text}
                onChange={e => setText(e.target.value)}
                onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSend()}
                disabled={activeConv.status === "bot"}
              />
              <button
                onClick={handleSend}
                disabled={!text.trim() || activeConv.status === "bot"}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center text-muted-foreground gap-3">
            <MessageSquare className="h-12 w-12 opacity-20" />
            <p className="text-sm">Select a conversation to start</p>
          </div>
        )}
      </div>
    </div>
  );
}
