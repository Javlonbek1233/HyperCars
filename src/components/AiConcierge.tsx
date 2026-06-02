import React, { useState, useRef, useEffect } from "react";
import { ChatMessage } from "../types";
import { Bot, Send, Sparkles, User, AlertTriangle } from "lucide-react";

export default function AiConcierge() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "model",
      text: "Affirmative. Ignition sequence authenticated. I am the HyperCars AI propulsion advisor. State your speed goals, aerodynamic parameters, or powertrain layouts and we will configure your racing metrics.",
      timestamp: Date.now(),
    },
  ]);
  const [userInput, setUserInput] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<string>("");
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const sampleSuggestions = [
    "What is the physical difference between a W16 Quad-Turbo and a V12 Supercapacitor?",
    "Recommend a track monster with at least 1000 kg of aerodynamic downforce.",
    "Tell me about the engineering benefits of Carbon-Titanium Carbo-Titanium monocoques.",
    "Help me design a hypercar configuration maximizing drag reduction efficiency.",
  ];

  // Auto-scroll chat to latest messages
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Animated loading messages
  useEffect(() => {
    if (!isLoading) return;
    const steps = [
      "Warming dual sequential combustion injectors...",
      "Analyzing variable Venturi ground-effect structures...",
      "Polling telemetry logs from Spa-Francorchamps servers...",
      "Resolving drag coefficients and downforce curves...",
    ];
    let idx = 0;
    setLoadingStep(steps[0]);
    const interval = setInterval(() => {
      idx = (idx + 1) % steps.length;
      setLoadingStep(steps[idx]);
    }, 1100);

    return () => clearInterval(interval);
  }, [isLoading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      role: "user",
      text: textToSend,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setUserInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/ai-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: textToSend,
          // Extract last 6 messages to preserve history context
          chatHistory: messages.slice(-6).map((msg) => ({
            role: msg.role,
            text: msg.text,
          })),
        }),
      });

      const data = await response.json();
      if (response.ok && data.text) {
        setMessages((prev) => [
          ...prev,
          {
            role: "model",
            text: data.text,
            timestamp: Date.now(),
          },
        ]);
      } else {
        throw new Error(data.error || "Telemetry connection lost.");
      }
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: `[PROPULSION CONCIERGE ERROR]: Ignition interrupted. ${err.message || "Failed to parse telemetry logs."}`,
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-black/90 rounded-xl border-2 border-neutral-900/40 shadow-2xl overflow-hidden flex flex-col h-[560px]" id="hypercars_ai_concierge">
      {/* Title banner with the glass look and active pulse */}
      <div className="bg-white/5 p-4 border-b border-white/10 flex justify-between items-center backdrop-blur-sm">
        <div className="flex items-center space-x-2.5">
          <Bot className="w-5 h-5 text-[#ff1e1e] animate-pulse" />
          <div>
            <h3 className="font-mono text-[10px] text-[#ff1e1e] tracking-wider uppercase font-extrabold gap-1.5 flex items-center">
              GEMINI CO-PILOT
            </h3>
            <h2 className="text-sm font-black text-white uppercase tracking-tight leading-none mt-0.5">Propulsion AI Co-Pilot</h2>
          </div>
        </div>
        
        {/* Glowing glass tag */}
        <div className="flex items-center gap-1.5 bg-[#ff1e1e]/10 border border-[#ff1e1e]/30 px-2.5 py-1 rounded">
          <span className="w-2 h-2 rounded-full bg-[#ff1e1e] animate-pulse" />
          <span className="text-[9px] font-bold text-[#ff1e1e] tracking-widest font-mono">LIVE_ADVISOR_ACTIVE</span>
        </div>
      </div>

      {/* Messages viewport */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-[#0a0a0d]/60 font-mono text-xs">
        {messages.map((msg, idx) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={idx}
              className={`flex items-start gap-3 rounded-lg max-w-[85%] ${
                isUser ? "ml-auto flex-row-reverse" : "mr-auto"
              }`}
            >
              <div
                className={`w-7 h-7 rounded-sm flex items-center justify-center border shrink-0 ${
                  isUser
                    ? "bg-neutral-950 border-neutral-800 text-white"
                    : "bg-[#ff1e1e]/10 border-[#ff1e1e]/30 text-[#ff1e1e]"
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`p-3.5 rounded-xl border leading-relaxed ${
                  isUser
                    ? "bg-neutral-900 border-neutral-800/80 text-neutral-300"
                    : "bg-white/5 border-white/10 text-neutral-200 backdrop-blur-xs"
                }`}
              >
                <p className="whitespace-pre-line text-neutral-300">
                  {msg.text}
                </p>
              </div>
            </div>
          );
        })}

        {/* Loading engine state */}
        {isLoading && (
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-sm flex items-center justify-center bg-[#ff1e1e]/10 border border-[#ff1e1e]/30 text-[#ff1e1e] animate-pulse">
              <Sparkles className="w-4 h-4 animate-spin" />
            </div>
            <div className="p-3 bg-white/5 border border-white/10 rounded-xl font-mono text-[11px] text-[#ff1e1e] animate-pulse flex items-center backdrop-blur-xs">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#ff1e1e] animate-ping mr-2"></span>
              {loadingStep}
            </div>
          </div>
        )}
        <div ref={chatBottomRef} />
      </div>

      {/* Suggestions and query input form */}
      <div className="p-4 bg-white/5 border-t border-white/10 backdrop-blur-xs">
        {/* Suggestion capsules */}
        {messages.length === 1 && (
          <div className="mb-4">
            <p className="text-[9px] font-mono text-neutral-500 uppercase tracking-wider mb-2 font-bold">Suggested Analytical queries:</p>
            <div className="flex flex-wrap gap-1.5">
              {sampleSuggestions.map((sug, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(sug)}
                  className="py-1.5 px-2.5 text-[9px] font-mono text-neutral-400 hover:text-white bg-black/60 hover:bg-[#ff1e1e]/10 hover:border-[#ff1e1e]/40 rounded border border-neutral-800 transition-all cursor-pointer text-left uppercase leading-snug"
                >
                  {sug}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input box with professional sport accent button */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(userInput);
          }}
          className="flex space-x-2"
        >
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Interrogate co-pilot regarding power, active downforce, KERS setups, or chassis physics..."
            className="flex-1 bg-black/85 border border-neutral-800 rounded-lg p-3 text-xs font-mono text-white placeholder-neutral-500 outline-none focus:border-[#ff1e1e] transition-colors"
            disabled={isLoading}
            id="advisor_chat_input"
          />
          <button
            type="submit"
            disabled={isLoading || !userInput.trim()}
            className="px-5 bg-[#ff1e1e] text-black font-black uppercase text-xs tracking-wider flex items-center justify-center gap-2 hover:bg-white hover:text-black transition-colors disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
          >
            <Send className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">SEND</span>
          </button>
        </form>
      </div>
    </div>
  );
}
