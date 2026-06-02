import React, { useState } from "react";
import { BookOpen, Cpu, Shield, Wind } from "lucide-react";

interface TechArticle {
  id: string;
  title: string;
  category: string;
  pioneer: string;
  summary: string;
  physicsFormula?: string;
  icon: React.ReactNode;
  details: string[];
}

export default function Encyclopedia() {
  const [activeArticle, setActiveArticle] = useState<string>("monocoque");

  const articles: TechArticle[] = [
    {
      id: "monocoque",
      title: "Carbon-Titanium Monocoques",
      category: "Structural Safety & Rigidity",
      pioneer: "Pagani & McLaren",
      summary: "A structural passenger survival cell composed of high-strength woven carbon fibers fused with titanium alloy threads (Carbo-Titanium), absorbing massive impact energy while preserving extreme torsional rigidity.",
      physicsFormula: "Torsional Stiffness = T / θ (Newton-meters per radian)",
      icon: <Shield className="w-5 h-5 text-red-500" />,
      details: [
        "Limits chassis twisting or flex, allowing suspension geometries to handle 100% of tire loads with absolute precision.",
        "Combining titanium with carbon ensures that in high-severity crash loads, the carbon fibers do not splinter or shatter recursively, but bend and absorb impact forces.",
        "Weighs up to 60% less than high-strength steel counterparts while offering five times the tensile strength.",
      ],
    },
    {
      id: "aerodynamics",
      title: "Active DRS & Vector Aerodynamics",
      category: "Aerodynamics & Traction",
      pioneer: "Ferrari & Porsche",
      summary: "Dynamic computer-controlled front underbody flaps and rear multi-tier wings that change angles within milliseconds depending on speed, side-slip indexes, and deceleration feedback.",
      physicsFormula: "Downforce (L) = 1/2 * ρ * v² * Cl * A",
      icon: <Wind className="w-5 h-5 text-red-500" />,
      details: [
        "Straight-Line Mode: Rear wings flatten to minimize negative drag coefficients and reach record high top velocities.",
        "Cornering Mode: Flaps deploy asymmetrically on internal and external hinges, applying downforce vectoring on the inner tire to increase slip angles.",
        "Air-Brake Assist: Deploys rear wing vertically (up to 85° angle of attack) under heavy braking, acting as a massive pneumatic parachute.",
      ],
    },
    {
      id: "hybridization",
      title: "KERS & Supercapacitor Energy Hubs",
      category: "Propulsion Engineering",
      pioneer: "AeroSport & Lamborghini",
      summary: "Unlike heavy chemical lithium-ion batteries, supercapacitor setups capture heat and kinetic energy during deceleration and discharge it within seconds to give torque-fill during gear changes.",
      physicsFormula: "Capacitor Energy (E) = 1/2 * C * V²",
      icon: <Cpu className="w-5 h-5 text-red-500" />,
      details: [
        "Near-Instantaneous Dispatch: Provides prompt torque assistance, fully bridging the micro-seconds gaps when internal combustion turbos are spooling or gear clutches are swapping plates.",
        "Symmetric Power Loops: Can accept high charger current inputs and discharge completely thousands of times without thermal breakdown.",
        "Saves massive weight—usually three times lighter than standard battery modules pushing equivalent electric power outputs.",
      ],
    },
  ];

  const currentArticle = articles.find((art) => art.id === activeArticle) || articles[0];

  return (
    <div className="bg-neutral-950 p-6 rounded-xl border border-neutral-900 shadow-xl relative overflow-hidden group" id="hypercars_encyclopedia">
      <div>
        <h3 className="font-mono text-xs text-red-500 tracking-wider uppercase font-bold">EDUCATIONAL ENG // PHYSICS BREAKTHROUGH</h3>
        <h2 className="text-xl font-bold text-white uppercase tracking-tight flex items-center mb-6">
          <BookOpen className="w-5 h-5 mr-2 text-red-500" />
          Supercar Encyclopedia
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {/* Navigation articles */}
        <div className="space-y-2 flex flex-row md:flex-col flex-wrap md:flex-nowrap gap-2 md:gap-0">
          {articles.map((art) => (
            <button
              key={art.id}
              onClick={() => setActiveArticle(art.id)}
              className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer font-mono flex items-start space-x-3 ${
                activeArticle === art.id
                  ? "bg-red-950/20 border-red-500 text-white shadow-[inset_0_0_8px_rgba(255,0,0,0.15)]"
                  : "bg-neutral-900/40 border-neutral-850 text-neutral-400 hover:bg-neutral-900 hover:text-white"
              }`}
            >
              <div className="mt-0.5">{art.icon}</div>
              <div>
                <div className="text-xs font-bold uppercase tracking-tight leading-tight">{art.title}</div>
                <div className="text-[9px] text-neutral-500 uppercase mt-1 leading-none">{art.category}</div>
              </div>
            </button>
          ))}
        </div>

        {/* Content reader */}
        <div className="md:col-span-2 p-5 bg-neutral-900/30 rounded-xl border border-neutral-900 flex flex-col justify-between h-full min-h-[290px]">
          <div>
            <div className="flex justify-between items-center text-xs font-mono border-b border-neutral-900 pb-3">
              <span className="text-neutral-500 uppercase">PIONEER DEVELOPERS: <strong className="text-neutral-300">{currentArticle.pioneer}</strong></span>
              <span className="text-[10px] bg-red-950/20 text-red-500 border border-red-900/30 px-1.5 py-0.5 rounded leading-none uppercase font-bold">{currentArticle.category}</span>
            </div>

            <h3 className="text-lg font-bold text-white uppercase mt-4 tracking-tight leading-none">
              {currentArticle.title}
            </h3>

            <p className="text-xs font-mono text-neutral-400 mt-3 leading-relaxed">
              {currentArticle.summary}
            </p>

            {currentArticle.physicsFormula && (
              <div className="mt-4 p-3.5 bg-neutral-950 rounded border border-neutral-850 font-mono text-center">
                <div className="text-[9px] text-neutral-500 uppercase tracking-widest mb-1.5">Thermodynamics / Racetrack Physics Equation</div>
                <span className="text-xs text-red-400 font-extrabold">{currentArticle.physicsFormula}</span>
              </div>
            )}

            <div className="mt-5 space-y-2 font-mono text-[11px] text-neutral-400">
              {currentArticle.details.map((detail, idx) => (
                <div key={idx} className="flex items-start">
                  <span className="text-red-500 mr-2 font-bold">•</span>
                  <p className="leading-tight">{detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-3 border-t border-neutral-905 flex justify-between items-center text-[9px] font-mono text-neutral-500">
            <span>Reference: HyperCars Physics-Vault R-70</span>
            <span>Update: Stable Rev // Standard</span>
          </div>
        </div>
      </div>
    </div>
  );
}
