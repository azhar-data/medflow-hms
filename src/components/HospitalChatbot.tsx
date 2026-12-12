"use client";

import { useEffect, useState } from "react";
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

/**
 * Floating MedFlow AI Assistant widget backed by /api/chat.
 */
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
      text: `Welcome to **${settings.clinicName}**. Ask about specialists, symptoms, ICU bed availability, pharmacy stock, or billing.`,
    },
  ]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: "user", text: trimmed },
    ]);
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
            "I could not process that query. Try asking about doctors or beds.",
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
          text: "Connection error while contacting the hospital assistant.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const formatText = (text: string) =>
    text.split("\n").map((line, i) => (
      <span key={i} className="block">
        {line.split(/(\*\*.*?\*\*)/g).map((part, idx) =>
          part.startsWith("**") && part.endsWith("**") ? (
            <strong key={idx} className="font-semibold">
              {part.slice(2, -2)}
            </strong>
          ) : (
            part
          )
        )}
      </span>
    ));

  return (
    <div className="no-print fixed bottom-5 right-5 z-40">
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white shadow-lg transition"
        >
          <MessageSquare className="w-4 h-4" />
          <div className="text-left">
            <span className="text-xs font-semibold block leading-none">
              MedFlow Assistant
            </span>
            <span className="text-[11px] text-teal-100">Triage & Ops</span>
          </div>
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="MedFlow Hospital Assistant"
          className="w-[340px] sm:w-[380px] h-[500px] bg-white rounded-xl shadow-xl border border-slate-200 flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[#0F766E] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">MedFlow Assistant</h3>
                <p className="text-[11px] text-teal-100">
                  Live Hospital Triage & Ops
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/10 text-teal-100 transition"
              aria-label="Close assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm space-y-1 ${
                    m.sender === "user"
                      ? "bg-[#0F766E] text-white"
                      : "bg-white text-[#0F172A] border border-slate-200"
                  }`}
                >
                  {formatText(m.text)}
                </div>
                {m.actionTab && m.actionLabel && (
                  <button
                    type="button"
                    onClick={() => {
                      onNavigateTab(m.actionTab!);
                      setOpen(false);
                    }}
                    className="mt-1.5 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-[#0F766E] border border-teal-200 text-xs font-medium transition"
                  >
                    {m.actionLabel}
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
            {loading && (
              <div className="text-xs text-slate-400 px-1">
                Checking hospital records...
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-teal-50 hover:text-[#0F766E] text-slate-600 whitespace-nowrap transition"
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
              aria-label="Message hospital assistant"
              className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 focus:border-[#0F766E]"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="p-2 rounded-lg bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-50 text-white transition"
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
