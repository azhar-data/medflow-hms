"use client";

import { useState } from "react";
import {
  Appointment,
  ClinicSettings,
  Doctor,
  HospitalBed,
  Invoice,
  MedicineItem,
  NavTab,
} from "@/lib/types";
import {
  ArrowRight,
  Bot,
  MessageSquare,
  Send,
  Sparkles,
  X,
} from "lucide-react";

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  actionTab?: NavTab;
  actionLabel?: string;
}

interface HospitalChatbotProps {
  doctors: Doctor[];
  beds: HospitalBed[];
  medicines: MedicineItem[];
  appointments: Appointment[];
  invoices: Invoice[];
  settings: ClinicSettings;
  onNavigateTab: (tab: NavTab) => void;
}

const QUICK_PROMPTS = [
  "Find a Cardiologist",
  "Check ICU bed availability",
  "Low stock medicines",
  "Pending invoices",
  "Hospital timings & address",
];

export default function HospitalChatbot({
  doctors,
  beds,
  medicines,
  appointments,
  invoices,
  settings,
  onNavigateTab,
}: HospitalChatbotProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text: `Assalam-o-Alaikum! Welcome to **${settings.clinicName}**. Ask me about doctors, symptoms, ICU beds, pharmacy stock, or billing!`,
    },
  ]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          context: {
            doctors,
            beds,
            medicines,
            appointments,
            invoices,
            settings,
          },
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: "bot",
          text:
            data.reply ||
            "Sorry, I couldn't understand that. Try asking about doctors or beds!",
          actionTab: data.actionTab,
          actionLabel: data.actionLabel,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "bot",
          text: "Connection issue while contacting the hospital assistant.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const formatText = (text: string) => {
    return text.split("\n").map((line, i) => (
      <span key={i} className="block">
        {line.split(/(\*\*.*?\*\*)/g).map((part, idx) =>
          part.startsWith("**") && part.endsWith("**") ? (
            <strong key={idx} className="font-bold">
              {part.slice(2, -2)}
            </strong>
          ) : (
            part
          )
        )}
      </span>
    ));
  };

  return (
    <div className="no-print fixed bottom-5 right-5 z-40">
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="group flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xl shadow-blue-600/30 hover:scale-105 transition-all"
        >
          <span className="w-8 h-8 rounded-xl bg-white/15 text-white flex items-center justify-center">
            <MessageSquare className="w-4 h-4" />
          </span>
          <div className="text-left">
            <span className="text-xs font-bold block leading-none">
              MedFlow AI
            </span>
            <span className="text-[10px] text-blue-100">
              Hospital Assistant
            </span>
          </div>
        </button>
      )}

      {open && (
        <div className="w-[340px] sm:w-[390px] h-[520px] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-700 to-indigo-700 text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-white">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm flex items-center gap-1.5">
                  MedFlow AI
                  <Sparkles className="w-3.5 h-3.5 text-blue-200" />
                </h3>
                <p className="text-[11px] text-blue-100">
                  Live Hospital Triage & Ops
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/10 text-blue-100 transition"
              aria-label="Close chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f4f7fb]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm space-y-1 ${
                    m.sender === "user"
                      ? "bg-blue-600 text-white rounded-br-sm"
                      : "bg-white text-slate-800 border border-slate-200/80 rounded-bl-sm"
                  }`}
                >
                  {formatText(m.text)}
                </div>
                {m.actionTab && m.actionLabel && (
                  <button
                    onClick={() => {
                      onNavigateTab(m.actionTab!);
                      setOpen(false);
                    }}
                    className="mt-1.5 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[11px] font-bold transition"
                  >
                    {m.actionLabel}
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
            {loading && (
              <div className="text-xs text-slate-400 italic px-1">
                MedFlow AI is checking hospital records...
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 whitespace-nowrap transition"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about symptoms, beds, stock..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white transition"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
