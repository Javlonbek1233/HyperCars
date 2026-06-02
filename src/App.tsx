/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { HYPERCARS } from "./data";
import VirtualGarage from "./components/VirtualGarage";
import SoundSimulator from "./components/SoundSimulator";
import CarComparer from "./components/CarComparer";
import SpeedRankings from "./components/SpeedRankings";
import Encyclopedia from "./components/Encyclopedia";
import AiConcierge from "./components/AiConcierge";
import BookingSystem from "./components/BookingSystem";
import { 
  Plus, 
  Wrench, 
  Waves, 
  GitCompare, 
  Award, 
  BookOpen, 
  Bot, 
  Compass,
  Gauge, 
  Eye, 
  Orbit 
} from "lucide-react";

type ActiveTab = "showroom" | "sound" | "compare" | "advisor" | "booking";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("showroom");
  const [displayCarId, setDisplayCarId] = useState<string>("aetherius-v12");

  const currentHighlightCar = HYPERCARS.find((c) => c.id === displayCarId) || HYPERCARS[0];

  return (
    <div className="min-h-screen bg-[#050505] carbon-mesh text-white flex flex-col font-sans select-none overflow-x-hidden pb-12 border-4 border-[#1a1a1a] relative shadow-2xl">
      {/* 2. ATMOSPHERIC RED GLOW EFFECTS */}
      <div className="fixed top-[-10%] left-[10%] w-[400px] h-[400px] bg-[#ff1e1e]/10 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="fixed bottom-[15%] right-[5%] w-[350px] h-[350px] bg-[#ff1e1e]/5 rounded-full blur-[140px] pointer-events-none z-0" />

      {/* 3. MAIN HEADER BAR */}
      <nav className="relative h-[70px] w-full bg-black/80 backdrop-blur-md border-b-2 border-[#ff1e1e]/40 px-4 md:px-8 flex items-center justify-between z-50">
        <div className="flex items-center gap-4">
          {/* Skewed Red Racing Logo */}
          <div className="w-10 h-10 bg-[#ff1e1e] flex items-center justify-center transform skew-x-[-12deg] shadow-[0_0_15px_rgba(255,30,30,0.5)]">
            <span className="text-black font-black text-2xl skew-x-[12deg]">H</span>
          </div>
          <span className="text-2xl font-black tracking-tighter italic uppercase text-white">
            HYPER<span className="text-[#ff1e1e]">CARS</span>
          </span>
        </div>

        {/* Dynamic Status Array */}
        <div className="hidden md:flex items-center space-x-6 text-[10px] uppercase tracking-widest text-neutral-400 font-bold font-mono">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#ff1e1e] animate-pulse" />
            <span>LIDAR ARRAY ACTIVE</span>
          </div>
          <span className="text-neutral-600">|</span>
          <span>CHASSIS QUANTUM TRACKING SYSTEM</span>
        </div>

        {/* Right side simple badge */}
        <button className="px-5 py-2 bg-transparent border border-white/20 hover:border-[#ff1e1e] hover:bg-[#ff1e1e]/10 uppercase text-[10px] font-bold tracking-widest transition-all">
          SYS_GEN_V
        </button>
      </nav>

      {/* 4. CURRENT MODEL HUD BRIEFING */}
      <section className="relative z-10 max-w-7xl mx-auto w-full px-4 md:px-6 mt-6">
        <div className="bg-black/90 border-2 border-neutral-900/40 rounded-2xl p-5 md:p-6 backdrop-blur-md shadow-2xl flex flex-col md:flex-row justify-between gap-6 items-stretch">
          {/* Left specification overview using the requested style */}
          <div className="flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-mono text-[#ff1e1e] uppercase tracking-widest font-bold">Active Model Deck</span>
                <span className="text-[9px] font-mono bg-[#ff1e1e]/10 border border-[#ff1e1e]/40 text-[#ff1e1e] px-2 py-0.5 rounded uppercase font-bold">
                  {currentHighlightCar.category}
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-black italic uppercase leading-none mt-2 text-white">
                {currentHighlightCar.name} <span className="text-[#ff1e1e] block text-base font-mono not-italic mt-1">[{currentHighlightCar.codename}]</span>
              </h1>
              <p className="text-xs font-mono text-neutral-400 mt-3 max-w-2xl leading-relaxed">
                {currentHighlightCar.description}
              </p>
            </div>

            {/* Structured spec values with clear left borders as seen in the mockup guidelines */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 border-t border-neutral-900/60 pt-4">
              <div className="border-l-2 border-[#ff1e1e] pl-4">
                <span className="text-[9px] text-neutral-500 uppercase tracking-tight block">Terminal Speed</span>
                <span className="text-xl font-bold font-mono text-[#ff1e1e]">{currentHighlightCar.stats.topSpeed} <span className="text-[10px] text-white/50">KM/H</span></span>
              </div>
              <div className="border-l-2 border-[#ff1e1e] pl-4">
                <span className="text-[9px] text-neutral-500 uppercase tracking-tight block">Peak Power</span>
                <span className="text-xl font-bold font-mono text-white">{currentHighlightCar.stats.power} <span className="text-[10px] text-white/50">HP</span></span>
              </div>
              <div className="border-l-2 border-[#ff1e1e] pl-4">
                <span className="text-[9px] text-neutral-500 uppercase tracking-tight block">0-100 KM/H</span>
                <span className="text-xl font-bold font-mono text-white">{currentHighlightCar.stats.acceleration}</span>
              </div>
              <div className="border-l-2 border-[#ff1e1e] pl-4">
                <span className="text-[9px] text-neutral-500 uppercase tracking-tight block">Active Downforce</span>
                <span className="text-xl font-bold font-mono text-teal-400">+{currentHighlightCar.stats.downforce} <span className="text-[10px] text-teal-500/80">KG</span></span>
              </div>
            </div>
          </div>

          {/* Quick interactive side selector widget */}
          <div className="md:w-72 bg-white/5 border border-white/10 p-4.5 rounded-xl flex flex-col justify-between backdrop-blur-sm">
            <span className="font-mono text-[9px] text-neutral-500 uppercase tracking-widest block mb-2.5">
              Select Chassis Platform
            </span>
            <div className="space-y-1.5 flex-1 overflow-y-auto max-h-[140px] pr-1.5">
              {HYPERCARS.map((car) => (
                <button
                  key={car.id}
                  onClick={() => setDisplayCarId(car.id)}
                  className={`w-full p-2 rounded text-left font-mono text-[11px] cursor-pointer transition-all flex items-center justify-between ${
                    displayCarId === car.id
                      ? "bg-[#ff1e1e]/10 border border-[#ff1e1e]/60 text-white font-extrabold"
                      : "bg-neutral-900/40 border border-neutral-950 text-neutral-400 hover:bg-neutral-900/80 hover:text-white"
                  }`}
                >
                  <span className="truncate pr-1 uppercase">{car.name}</span>
                  <span className="text-neutral-500 font-normal">[{car.codename.split(" ").pop()}]</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. CYBERNETIC DECK TAB SWITCHES (Sport / Modern Style) */}
      <section className="relative z-10 max-w-7xl mx-auto w-full px-4 md:px-6 mt-8">
        <div className="bg-black/90 border border-neutral-900 rounded-xl p-1.5 flex flex-wrap gap-1 md:flex-nowrap">
          {/* Showroom configurator */}
          <button
            onClick={() => setActiveTab("showroom")}
            className={`flex-1 py-3 px-4 rounded-lg font-mono text-xs uppercase tracking-wider font-bold transition-all cursor-pointer flex items-center justify-center space-x-2.5 ${
              activeTab === "showroom"
                ? "bg-[#ff1e1e]/10 border border-[#ff1e1e]/60 text-[#ff1e1e] shadow-[inset_0_0_8px_rgba(255,30,30,0.15)]"
                : "bg-transparent hover:bg-neutral-900 text-neutral-450 hover:text-white"
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>Showroom Builder</span>
          </button>

          {/* Engine sound */}
          <button
            onClick={() => setActiveTab("sound")}
            className={`flex-1 py-3 px-4 rounded-lg font-mono text-xs uppercase tracking-wider font-bold transition-all cursor-pointer flex items-center justify-center space-x-2.5 ${
              activeTab === "sound"
                ? "bg-[#ff1e1e]/10 border border-[#ff1e1e]/60 text-[#ff1e1e] shadow-[inset_0_0_8px_rgba(255,30,30,0.15)]"
                : "bg-transparent hover:bg-neutral-900 text-neutral-450 hover:text-white"
            }`}
          >
            <Waves className="w-4 h-4" />
            <span>Aero Synthesizer</span>
          </button>

          {/* Data comparator */}
          <button
            onClick={() => setActiveTab("compare")}
            className={`flex-1 py-3 px-4 rounded-lg font-mono text-xs uppercase tracking-wider font-bold transition-all cursor-pointer flex items-center justify-center space-x-2.5 ${
              activeTab === "compare"
                ? "bg-[#ff1e1e]/10 border border-[#ff1e1e]/60 text-[#ff1e1e] shadow-[inset_0_0_8px_rgba(255,30,30,0.15)]"
                : "bg-transparent hover:bg-neutral-900 text-neutral-450 hover:text-white"
            }`}
          >
            <GitCompare className="w-4 h-4" />
            <span>Drag Racing & Comparison</span>
          </button>

          {/* CO-pilot advisor */}
          <button
            onClick={() => setActiveTab("advisor")}
            className={`flex-1 py-3 px-4 rounded-lg font-mono text-xs uppercase tracking-wider font-bold transition-all cursor-pointer flex items-center justify-center space-x-2.5 ${
              activeTab === "advisor"
                ? "bg-[#ff1e1e]/10 border border-[#ff1e1e]/60 text-[#ff1e1e] shadow-[inset_0_0_8px_rgba(255,30,30,0.15)]"
                : "bg-transparent hover:bg-neutral-900 text-neutral-450 hover:text-white"
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>AI Concierge</span>
          </button>

          {/* Test booking & physics */}
          <button
            onClick={() => setActiveTab("booking")}
            className={`flex-1 py-3 px-4 rounded-lg font-mono text-xs uppercase tracking-wider font-bold transition-all cursor-pointer flex items-center justify-center space-x-2.5 ${
              activeTab === "booking"
                ? "bg-[#ff1e1e]/10 border border-[#ff1e1e]/60 text-[#ff1e1e] shadow-[inset_0_0_8px_rgba(255,30,30,0.15)]"
                : "bg-transparent hover:bg-neutral-900 text-neutral-450 hover:text-white"
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Physics & Trial</span>
          </button>
        </div>
      </section>

      {/* 6. CONSOLE VIEWS RENDER STACK */}
      <main className="relative z-10 max-w-7xl mx-auto w-full px-4 md:px-6 mt-6 flex-1">
        {/* Dynamic pane switching */}
        {activeTab === "showroom" && <VirtualGarage />}

        {activeTab === "sound" && (
          <div className="space-y-6">
            <SoundSimulator car={currentHighlightCar} />
          </div>
        )}

        {activeTab === "compare" && (
          <div className="space-y-6">
            <CarComparer />
            <SpeedRankings />
          </div>
        )}

        {activeTab === "advisor" && <AiConcierge />}

        {activeTab === "booking" && (
          <div className="space-y-6">
            <Encyclopedia />
            <BookingSystem />
          </div>
        )}
      </main>

      {/* FOOTER - Professional global availability stats rail as seen in layout floor */}
      <footer className="relative z-10 max-w-7xl mx-auto w-full px-4 md:px-6 mt-12 bg-black border border-neutral-900 flex flex-col md:flex-row items-stretch rounded-xl overflow-hidden shadow-xl">
        <div className="w-full md:w-[260px] flex flex-col justify-center p-6 border-r border-[#1a1a1a] bg-[#050505]">
           <span className="text-[10px] text-white/40 uppercase tracking-[0.2em] font-mono">Bespoke Availability</span>
           <div className="mt-2 text-xs font-mono font-bold">
              <div className="flex justify-between mb-1.5 hover:text-[#ff1e1e] transition-colors">
                 <span>1. Aetherius V12 Custom</span>
                 <span className="text-[#ff1e1e]">12 SECURED</span>
              </div>
              <div className="flex justify-between mb-1 opacity-60">
                 <span>2. Valkyrie Carbon Aero</span>
                 <span>08 SECURED</span>
              </div>
           </div>
        </div>
        
        <div className="flex-grow flex p-5 items-center justify-between gap-4 bg-black/60 backdrop-blur-sm">
           <div className="text-left font-mono">
              <span className="text-[9px] text-neutral-500 block uppercase tracking-widest">PROPULSION ENGINEERING LAB</span>
              <span className="text-xs text-white/80 font-bold uppercase mt-1 block">Active Telemetry Feed // ONLINE</span>
           </div>
           
           <div className="hidden sm:flex py-1 px-3 border border-dashed border-[#ff1e1e]/40 rounded-lg bg-[#ff1e1e]/5 items-center gap-2">
             <span className="w-2 h-2 rounded bg-emerald-500 animate-ping"></span>
             <span className="text-[9px] text-[#ff1e1e] font-bold font-mono">TELEMETRY LOCK OK</span>
           </div>
        </div>

        <div className="w-full md:w-[280px] bg-[#ff1e1e] flex flex-col items-center justify-center text-black p-6 font-mono">
           <span className="text-[10px] font-black tracking-widest uppercase">Global Availability Status</span>
           <div className="text-2xl font-black italic mt-1">04 / 50 <span className="text-xs uppercase font-medium">Bespoke Units Left</span></div>
           <div className="mt-2.5 w-full h-1 bg-black/20 rounded-full overflow-hidden">
              <div className="w-[12%] h-full bg-black"></div>
           </div>
        </div>
      </footer>
    </div>
  );
}
