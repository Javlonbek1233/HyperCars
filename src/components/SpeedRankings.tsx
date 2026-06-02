import React, { useState } from "react";
import { HYPERCARS } from "../data";
import { Supercar } from "../types";
import { Award, Zap, ChevronRight, Play, RotateCcw } from "lucide-react";

export default function SpeedRankings() {
  const [dragCar1, setDragCar1] = useState<string>("hydrogen-apex");
  const [dragCar2, setDragCar2] = useState<string>("vulcanus-w16");
  
  // Drag race simulation states
  const [isRacing, setIsRacing] = useState<boolean>(false);
  const [raceProgress, setRaceProgress] = useState<number>(0); // 0 to 100
  const [raceOutput, setRaceOutput] = useState<{
    winner: Supercar | null;
    time1: number;
    time2: number;
    speed1: number;
    speed2: number;
    reaction1: number;
    reaction2: number;
  } | null>(null);

  // Sorting cars by top velocity
  const rankedCars = [...HYPERCARS].sort((a, b) => b.stats.topSpeed - a.stats.topSpeed);

  const startDragRace = () => {
    setIsRacing(true);
    setRaceProgress(0);
    setRaceOutput(null);

    const c1 = HYPERCARS.find((c) => c.id === dragCar1)!;
    const c2 = HYPERCARS.find((c) => c.id === dragCar2)!;

    // Simulate drag times based loosely on stats (acceleration + top speed)
    // Map acceleration string (e.g. "1.55s", "1.75s") to numbers
    const acc1 = parseFloat(c1.stats.acceleration);
    const acc2 = parseFloat(c2.stats.acceleration);

    // Calculate approximate quarter mile timers
    // Faster acceleration & higher power equals lower ET
    const baseEt1 = 7.2 + acc1 * 0.9 - (c1.stats.power * 0.0001);
    const baseEt2 = 7.2 + acc2 * 0.9 - (c2.stats.power * 0.0001);

    // Add minor randomized human factor
    const reaction1 = 0.05 + Math.random() * 0.25;
    const reaction2 = 0.05 + Math.random() * 0.25;

    const totalEt1 = baseEt1 + reaction1;
    const totalEt2 = baseEt2 + reaction2;

    // Speeds crossing the line
    const trapspeed1 = Math.round(c1.stats.topSpeed * 0.72 + Math.random() * 15);
    const trapspeed2 = Math.round(c2.stats.topSpeed * 0.72 + Math.random() * 15);

    let progress = 0;
    const interval = setInterval(() => {
      progress += 2;
      setRaceProgress(progress);

      if (progress >= 100) {
        clearInterval(interval);
        setIsRacing(false);
        setRaceOutput({
          winner: totalEt1 < totalEt2 ? c1 : c2,
          time1: parseFloat(totalEt1.toFixed(3)),
          time2: parseFloat(totalEt2.toFixed(3)),
          speed1: trapspeed1,
          speed2: trapspeed2,
          reaction1: parseFloat(reaction1.toFixed(3)),
          reaction2: parseFloat(reaction2.toFixed(3)),
        });
      }
    }, 70); // ~3.5 seconds
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="hypercars_speed_rankings">
      {/* 1. Leaderboard panel */}
      <div className="bg-neutral-950 p-6 rounded-xl border border-neutral-900 shadow-xl flex flex-col justify-between">
        <div>
          <div className="mb-4">
            <h3 className="font-mono text-xs text-red-500 tracking-wider uppercase">GPS SATELLITE HUB // TOP VELOCITY</h3>
            <h2 className="text-xl font-bold text-white uppercase tracking-tight flex items-center">
              <Award className="w-5 h-5 mr-2 text-red-500" />
              Top Speed Leaderboard
            </h2>
          </div>

          <div className="space-y-3 mt-5">
            {rankedCars.map((car, idx) => {
              const maxVelocity = rankedCars[0].stats.topSpeed;
              const barPercent = (car.stats.topSpeed / maxVelocity) * 100;
              return (
                <div key={car.id} className="flex flex-col space-y-1">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="flex items-center text-neutral-300">
                      <span className="w-5 font-bold text-red-500">#{idx + 1}</span>
                      <span className="font-bold text-white uppercase">{car.name}</span>
                    </span>
                    <span className="text-red-500 font-extrabold">{car.stats.topSpeed} KM/H</span>
                  </div>
                  {/* Neon histogram line */}
                  <div className="h-2 bg-neutral-900 rounded-full overflow-hidden border border-neutral-950">
                    <div
                      className="h-full bg-linear-to-r from-neutral-800 to-red-600 rounded-full transition-all duration-1000 shadow-[0_0_8px_#ff003c]"
                      style={{ width: `${barPercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[9px] font-mono text-neutral-500 px-1">
                    <span>LAUNCH: {car.stats.acceleration} (0-100)</span>
                    <span>POWER: {car.stats.power} HP</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-neutral-900/40 text-[9px] font-mono text-neutral-500 text-center uppercase">
          Autonomous Telemetry Certified // FIA-Approved Lidar V2
        </div>
      </div>

      {/* 2. Drag Strip Simulator */}
      <div className="bg-neutral-950 p-6 rounded-xl border border-neutral-900 shadow-xl flex flex-col justify-between">
        <div>
          <div className="mb-4">
            <h3 className="font-mono text-xs text-teal-400 tracking-wider uppercase">SPATIAL SIMULATION // 1/4 MILE</h3>
            <h2 className="text-xl font-bold text-white uppercase tracking-tight flex items-center">
              <Zap className="w-5 h-5 mr-2 text-teal-400" />
              1/4 Mile Drag Simulator
            </h2>
          </div>

          {/* Car selectors */}
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="flex flex-col space-y-1">
              <label className="text-[10px] font-mono text-neutral-500 uppercase">Lane A Crew</label>
              <select
                value={dragCar1}
                onChange={(e) => setDragCar1(e.target.value)}
                disabled={isRacing}
                className="w-full bg-neutral-900 border border-neutral-850 rounded p-2 text-xs font-mono text-white tracking-tight cursor-pointer focus:border-red-500 outline-none"
              >
                {HYPERCARS.map((c) => (
                  <option key={c.id} value={c.id} disabled={c.id === dragCar2}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col space-y-1">
              <label className="text-[10px] font-mono text-neutral-500 uppercase">Lane B Crew</label>
              <select
                value={dragCar2}
                onChange={(e) => setDragCar2(e.target.value)}
                disabled={isRacing}
                className="w-full bg-neutral-900 border border-neutral-850 rounded p-2 text-xs font-mono text-white tracking-tight cursor-pointer focus:border-red-500 outline-none"
              >
                {HYPERCARS.map((c) => (
                  <option key={c.id} value={c.id} disabled={c.id === dragCar1}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Drag Strip visual arena */}
          <div className="mt-5 p-4 rounded bg-neutral-950 border border-neutral-900 relative overflow-hidden flex flex-col space-y-4">
            {/* Christmas tree starting light beam (Simulated) */}
            <div className="flex justify-center space-x-2.5">
              <div
                className={`w-4 h-4 rounded-full border border-neutral-800 ${
                  isRacing && raceProgress > 10 && raceProgress < 40 ? "bg-amber-500 shadow-[0_0_8px_#f59e0b]" : "bg-neutral-900"
                }`}
              />
              <div
                className={`w-4 h-4 rounded-full border border-neutral-850 ${
                  isRacing && raceProgress >= 40 ? "bg-emerald-500 shadow-[0_0_8px_#10b981]" : "bg-neutral-900"
                }`}
              />
            </div>

            {/* Lane A Line */}
            <div className="relative h-9 bg-neutral-900/40 rounded flex items-center border border-neutral-900">
              <div className="absolute top-1 left-2 text-[9px] font-mono text-neutral-500">LANE A // {HYPERCARS.find(c => c.id === dragCar1)?.name.split(" ").slice(-1)}</div>
              {/* Animated vehicle dot */}
              <div
                className="absolute text-sm transition-all duration-75"
                style={{ left: `calc(${isRacing ? raceProgress : raceOutput ? 100 : 0}% - 14px)` }}
              >
                🚗💨
              </div>
              <div className="absolute right-2 text-[10px] font-mono text-neutral-600 font-extrabold">FINISH</div>
            </div>

            {/* Lane B Line */}
            <div className="relative h-9 bg-neutral-900/40 rounded flex items-center border border-neutral-900">
              <div className="absolute top-1 left-2 text-[9px] font-mono text-neutral-500">LANE B // {HYPERCARS.find(c => c.id === dragCar2)?.name.split(" ").slice(-1)}</div>
              <div
                className="absolute text-sm transition-all duration-75"
                style={{ left: `calc(${isRacing ? raceProgress : raceOutput ? 100 : 0}% - 14px)` }}
              >
                🚗💨
              </div>
              <div className="absolute right-2 text-[10px] font-mono text-neutral-600 font-extrabold">FINISH</div>
            </div>
          </div>
        </div>

        {/* Action triggers and Outputs */}
        <div className="mt-6 flex flex-col space-y-4">
          <button
            onClick={startDragRace}
            disabled={isRacing}
            className="w-full py-3 px-4 bg-teal-950/40 border border-teal-500/50 hover:bg-teal-950 text-teal-400 hover:text-white rounded-xl font-mono text-xs uppercase tracking-widest font-bold cursor-pointer transition-all disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center space-x-2"
          >
            <Play className="w-4 h-4" />
            <span>{isRacing ? "RACING IN PROGRESS..." : "Launch Drag Racing"}</span>
          </button>

          {/* Race details output log */}
          {raceOutput && (
            <div className="p-4 bg-neutral-900/50 border border-neutral-855 rounded-xl font-mono text-xs">
              <div className="flex items-center text-teal-400 font-bold mb-3 uppercase tracking-wider text-[11px]">
                <Award className="w-4 h-4 mr-2" />
                WINNER: {raceOutput.winner?.name}
              </div>

              <div className="grid grid-cols-2 gap-4 text-[11px] text-neutral-300">
                <div className="bg-neutral-900 p-2.5 rounded border border-neutral-850">
                  <div className="text-[9px] text-neutral-500 uppercase">Lane A Statistics</div>
                  <div className="font-bold text-white mt-1">{HYPERCARS.find((c) => c.id === dragCar1)?.name}</div>
                  <div className="mt-1.5 flex justify-between">
                    <span>ET Time:</span> <span className="font-bold text-red-500">{raceOutput.time1}s</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Reaction:</span> <span className="text-neutral-400">{raceOutput.reaction1}s</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Trap Speed:</span> <span className="text-neutral-200">{raceOutput.speed1} km/h</span>
                  </div>
                </div>

                <div className="bg-neutral-900 p-2.5 rounded border border-neutral-850">
                  <div className="text-[9px] text-neutral-500 uppercase">Lane B Statistics</div>
                  <div className="font-bold text-white mt-1">{HYPERCARS.find((c) => c.id === dragCar2)?.name}</div>
                  <div className="mt-1.5 flex justify-between">
                    <span>ET Time:</span> <span className="font-bold text-red-500">{raceOutput.time2}s</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Reaction:</span> <span className="text-neutral-400">{raceOutput.reaction2}s</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Trap Speed:</span> <span className="text-neutral-200">{raceOutput.speed2} km/h</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
