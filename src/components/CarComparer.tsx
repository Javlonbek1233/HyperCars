import React, { useState } from "react";
import { HYPERCARS } from "../data";
import { Supercar } from "../types";
import { GitCompare, Sparkles, Trophy, X } from "lucide-react";

export default function CarComparer() {
  const [selectedIds, setSelectedIds] = useState<string[]>(["aetherius-v12", "vulcanus-w16"]);

  const handleAddCar = (id: string) => {
    if (selectedIds.includes(id)) return;
    if (selectedIds.length >= 3) {
      // Remove first, push new
      setSelectedIds([...selectedIds.slice(1), id]);
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleRemoveCar = (id: string) => {
    setSelectedIds(selectedIds.filter((item) => item !== id));
  };

  const carsToCompare = selectedIds
    .map((id) => HYPERCARS.find((c) => c.id === id))
    .filter(Boolean) as Supercar[];

  // Helper selectors to highlight the best static specs in comparison charts
  const getBestSpec = (specName: keyof Supercar["stats"], type: "max" | "min" = "max") => {
    if (carsToCompare.length < 2) return null;
    let values = carsToCompare.map((c) => c.stats[specName] as number);
    let targetVal = type === "max" ? Math.max(...values) : Math.min(...values);
    return targetVal;
  };

  const bestSpeed = getBestSpec("topSpeed", "max");
  const bestPower = getBestSpec("power", "max");
  const bestWeight = getBestSpec("weight", "min");
  const bestTorque = getBestSpec("torque", "max");
  const bestDownforce = getBestSpec("downforce", "max");

  const bestPrice = carsToCompare.length >= 2 
    ? Math.min(...carsToCompare.map((c) => c.price)) 
    : null;

  return (
    <div id="hypercars_comparator" className="bg-neutral-950 p-6 rounded-xl border border-neutral-900 shadow-xl relative overflow-hidden group">
      {/* Title block */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h3 className="font-mono text-xs text-red-500 tracking-wider uppercase">LIDAR TELEMETRY // DATA COMPARE</h3>
          <h2 className="text-xl font-bold text-white uppercase tracking-tight flex items-center">
            <GitCompare className="w-5 h-5 mr-2 text-red-500" />
            Hyperclass Comparison Matrix
          </h2>
        </div>

        {/* Quick car loaded dropdown selector */}
        <div className="flex flex-wrap gap-1.5">
          {HYPERCARS.map((car) => {
            const isSelected = selectedIds.includes(car.id);
            return (
              <button
                key={car.id}
                onClick={() => (isSelected ? handleRemoveCar(car.id) : handleAddCar(car.id))}
                className={`py-1.5 px-3 rounded text-[10px] uppercase font-mono tracking-wider border cursor-pointer transition-all ${
                  isSelected
                    ? "bg-red-950/40 border-red-500 text-red-500"
                    : "bg-neutral-900/60 border-neutral-800 text-neutral-400 hover:bg-neutral-800"
                }`}
              >
                {isSelected ? "- " : "+ "} {car.name.split(" ").pop()}
              </button>
            );
          })}
        </div>
      </div>

      {carsToCompare.length === 0 ? (
        <div className="py-12 text-center text-neutral-500 border border-dashed border-neutral-800 rounded-lg">
          <p className="font-mono text-sm">[ NO HYPERCARS SELECTED FOR ANALYSIS ]</p>
          <p className="text-xs text-neutral-600 mt-1">Activate hypercar telemetry indicators using the pills above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {carsToCompare.map((car) => (
            <div
              key={car.id}
              className="bg-neutral-950 border border-neutral-900 shadow-xl rounded-xl p-5 flex flex-col justify-between relative group/card hover:border-neutral-800 transition-all"
            >
              {/* Close selector absolute switch */}
              <button
                onClick={() => handleRemoveCar(car.id)}
                className="absolute top-4 right-4 text-neutral-500 hover:text-red-500 p-1 rounded-md bg-neutral-900 border border-neutral-800 cursor-pointer"
                title="Remove Selection"
              >
                <X className="w-3.5 h-3.5" />
              </button>

              <div>
                {/* Profile card summary */}
                <div>
                  <span className="font-mono text-[9px] uppercase font-bold text-red-500 bg-red-950/20 px-2 py-0.5 rounded border border-red-900/40">
                    {car.category}
                  </span>
                  <h4 className="text-sm font-mono text-neutral-500 mt-2 uppercase">{car.brand}</h4>
                  <h3 className="text-lg font-bold text-white uppercase mt-0.5 tracking-tight">
                    {car.name}
                  </h3>
                  <p className="text-[11px] text-neutral-400 font-mono italic mt-1 line-clamp-2">
                    &quot;{car.tagline}&quot;
                  </p>
                </div>

                {/* Technical matrices table */}
                <div className="mt-5 space-y-2.5 font-mono text-xs">
                  {/* Power HP */}
                  <div className="flex justify-between items-center py-1.5 border-b border-neutral-900/60">
                    <span className="text-neutral-500">Peak Power</span>
                    <span className="flex items-center font-bold text-neutral-250">
                      {car.stats.power} HP
                      {bestPower !== null && car.stats.power === bestPower && (
                        <Trophy className="w-3.5 h-3.5 text-yellow-500 ml-1.5 animate-bounce" title="Category Peak Leader" />
                      )}
                    </span>
                  </div>

                  {/* Top Speed */}
                  <div className="flex justify-between items-center py-1.5 border-b border-neutral-900/60">
                    <span className="text-neutral-500">Top Velocity</span>
                    <span className="flex items-center font-bold text-neutral-250">
                      {car.stats.topSpeed} km/h
                      {bestSpeed !== null && car.stats.topSpeed === bestSpeed && (
                        <Trophy className="w-3.5 h-3.5 text-yellow-500 ml-1.5 animate-bounce" title="Category Peak Leader" />
                      )}
                    </span>
                  </div>

                  {/* Weight */}
                  <div className="flex justify-between items-center py-1.5 border-b border-neutral-900/60">
                    <span className="text-neutral-500">Dry Mass</span>
                    <span className="flex items-center font-bold text-neutral-250">
                      {car.stats.weight} kg
                      {bestWeight !== null && car.stats.weight === bestWeight && (
                        <Sparkles className="w-3.5 h-3.5 text-teal-400 ml-1.5" title="Lowest Mass Weight" />
                      )}
                    </span>
                  </div>

                  {/* Torque */}
                  <div className="flex justify-between items-center py-1.5 border-b border-neutral-900/60">
                    <span className="text-neutral-500">Torque Force</span>
                    <span className="flex items-center font-bold text-neutral-250">
                      {car.stats.torque} Nm
                      {bestTorque !== null && car.stats.torque === bestTorque && (
                        <Trophy className="w-3.5 h-3.5 text-yellow-500 ml-1.5" />
                      )}
                    </span>
                  </div>

                  {/* Downforce */}
                  <div className="flex justify-between items-center py-1.5 border-b border-neutral-900/60">
                    <span className="text-neutral-500">Downforce @300</span>
                    <span className="flex items-center font-bold text-neutral-250">
                      {car.stats.downforce} kg
                      {bestDownforce !== null && car.stats.downforce === bestDownforce && (
                        <Trophy className="w-3.5 h-3.5 text-yellow-500 ml-1.5" />
                      )}
                    </span>
                  </div>

                  {/* Engine Transmission */}
                  <div className="flex flex-col space-y-1 py-1.5 border-b border-neutral-900/60">
                    <span className="text-[10px] text-neutral-500 uppercase">Engine Configuration</span>
                    <span className="font-bold text-neutral-300 text-[11px] truncate leading-tight">
                      {car.engine.type}
                    </span>
                  </div>

                  {/* Propulsion layout */}
                  <div className="flex flex-col space-y-1 py-1.5 border-b border-neutral-900/60">
                    <span className="text-[10px] text-neutral-500 uppercase">Drivetrain Configuration</span>
                    <span className="font-bold text-neutral-300 text-[11px] truncate leading-tight">
                      {car.engine.propulsion}
                    </span>
                  </div>

                  {/* Propulsion layout */}
                  <div className="flex flex-col space-y-1 py-1.5 border-b border-neutral-900/60">
                    <span className="text-[10px] text-neutral-500 uppercase">Active Monocoque</span>
                    <span className="font-bold text-neutral-300 text-[11px] leading-tight">
                      {car.chassis.split("with")[0]}
                    </span>
                  </div>
                </div>
              </div>

              {/* Price Tag with loaded highlighted state */}
              <div className="mt-6 pt-4 border-t border-neutral-900 flex justify-between items-center font-mono">
                <span className="text-neutral-500 text-xs">Acquisition MSRP</span>
                <span className={`text-base font-extrabold tracking-tight ${
                  bestPrice !== null && car.price === bestPrice ? "text-emerald-400" : "text-white"
                }`}>
                  ${(car.price / 1000000).toFixed(1)}M
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
