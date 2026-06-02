import React, { useState, useEffect } from "react";
import { HYPERCARS } from "../data";
import { ConfiguredCar, Supercar } from "../types";
import { Save, Trash2, ShieldAlert, Check, Plus, Wrench, Sparkles } from "lucide-react";
import ThreeShowroom from "./ThreeShowroom";

export default function VirtualGarage() {
  // Configurator choice states
  const [selectedBaseId, setSelectedBaseId] = useState<string>("aetherius-v12");
  const [customName, setCustomName] = useState<string>("");
  const [paintHex, setPaintHex] = useState<string>("#990000");
  const [accentHex, setAccentHex] = useState<string>("#ff0033");
  const [neonHex, setNeonHex] = useState<string>("#ff0000");
  const [wheelType, setWheelType] = useState<string>("Forged Magnesium Carbon");
  const [hasSpoiler, setHasSpoiler] = useState<boolean>(true);
  const [carbonPackage, setCarbonPackage] = useState<boolean>(true);

  // Saved configs list
  const [savedCars, setSavedCars] = useState<ConfiguredCar[]>([]);
  const [notification, setNotification] = useState<string>("");

  const activeBaseCar = HYPERCARS.find((c) => c.id === selectedBaseId) || HYPERCARS[0];

  // Load configured states on car switch to match presets
  useEffect(() => {
    setPaintHex(activeBaseCar.colors[0].hex);
    setAccentHex(activeBaseCar.accentColors[0].hex);
    setNeonHex(activeBaseCar.neonGlows[0].hex);
    setWheelType(activeBaseCar.wheels[0].name);
    setCustomName(`EXO-${activeBaseCar.name.split(" ").pop()?.toUpperCase()}-X`);
  }, [selectedBaseId]);

  // Load builds from local storage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("hypercars_configured_builds");
      if (stored) {
        setSavedCars(JSON.parse(stored));
      }
    } catch (err) {
      console.error("Local storage error:", err);
    }
  }, []);

  const saveBuildToGarage = () => {
    const newBuild: ConfiguredCar = {
      id: `build-${Date.now()}`,
      baseCarId: selectedBaseId,
      customName: customName.trim() || `EXE-${activeBaseCar.codename}`,
      exteriorColor: paintHex,
      accentColor: accentHex,
      wheelType: wheelType,
      neonColor: neonHex,
      hasSpoiler: hasSpoiler,
      carbonPackage: carbonPackage,
      timestamp: Date.now(),
    };

    const updated = [newBuild, ...savedCars];
    setSavedCars(updated);
    localStorage.setItem("hypercars_configured_builds", JSON.stringify(updated));

    triggerNotification("BUILD SAVED TO COLD REPOSITORY ARCHIVE!");
  };

  const deleteBuild = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedCars.filter((item) => item.id !== id);
    setSavedCars(updated);
    localStorage.setItem("hypercars_configured_builds", JSON.stringify(updated));
    triggerNotification("BUILD REMOVED.");
  };

  const loadSavedBuild = (build: ConfiguredCar) => {
    setSelectedBaseId(build.baseCarId);
    setPaintHex(build.exteriorColor);
    setAccentHex(build.accentColor);
    setNeonHex(build.neonColor);
    setWheelType(build.wheelType);
    setHasSpoiler(build.hasSpoiler);
    setCarbonPackage(build.carbonPackage);
    setCustomName(build.customName);

    triggerNotification(`BUILD ${build.customName} MOUNTED TO 3D DECK.`);
  };

  const triggerNotification = (text: string) => {
    setNotification(text);
    setTimeout(() => {
      setNotification("");
    }, 2500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="hypercars_garage_builder">
      {/* 3D viewport and settings pane */}
      <div className="lg:col-span-8 flex flex-col space-y-4">
        {/* Render 3D dynamic viewport */}
        <ThreeShowroom
          car={activeBaseCar}
          selectedColor={paintHex}
          selectedAccent={accentHex}
          selectedNeon={neonHex}
          selectedWheel={wheelType}
          hasSpoiler={hasSpoiler}
          carbonPackage={carbonPackage}
        />

        {/* Builder controls config deck */}
        <div className="bg-neutral-950 p-6 rounded-xl border border-neutral-900 shadow-xl relative overflow-hidden">
          {/* Carbon background */}
          <div className="absolute inset-0 bg-[linear-gradient(45deg,#0e0e11_25%,transparent_25%),linear-gradient(-45deg,#0e0e11_25%,transparent_25%)] bg-[size:12px_12px] opacity-10 pointer-events-none" />

          {/* Configuration Title */}
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 border-b border-neutral-900 pb-4">
            <div>
              <h3 className="font-mono text-xs text-red-500 tracking-wider uppercase font-bold">SPEC LABS // BESPOKE LABS</h3>
              <h2 className="text-lg font-bold text-white uppercase tracking-tight flex items-center">
                <Wrench className="w-5 h-5 mr-2 text-red-500" />
                Hyper-Configurator Deck
              </h2>
            </div>

            {/* Custom vehicle nickname input */}
            <div className="flex items-center space-x-2 w-full md:w-auto">
              <span className="font-mono text-[10px] text-neutral-500 uppercase">Nickname:</span>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="bg-neutral-900 border border-neutral-850 rounded px-2.5 py-1.5 font-mono text-xs text-white uppercase tracking-wider outline-none focus:border-red-500 w-full md:w-44"
                placeholder="Give your beast a name..."
                id="vehicle_custom_nickname"
              />
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Color selectors split */}
            <div className="space-y-4">
              {/* Paint selection */}
              <div>
                <label className="block text-[10px] font-mono text-neutral-500 uppercase mb-2">
                  Carbon-Weave Shell Paint Finish
                </label>
                <div className="flex flex-wrap gap-2">
                  {activeBaseCar.colors.map((color) => {
                    const isSelected = paintHex === color.hex;
                    return (
                      <button
                        key={color.hex}
                        onClick={() => setPaintHex(color.hex)}
                        style={{ backgroundColor: color.hex }}
                        className={`w-10 h-10 rounded-lg cursor-pointer transition-all ${
                          isSelected ? "scale-110 ring-2 ring-red-500 shadow-md" : "opacity-75 hover:opacity-100"
                        }`}
                        title={color.name}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Accent selection */}
              <div>
                <label className="block text-[10px] font-mono text-neutral-500 uppercase mb-2">
                  Laser Stripe & Struts Accents
                </label>
                <div className="flex flex-wrap gap-2">
                  {activeBaseCar.accentColors.map((color) => {
                    const isSelected = accentHex === color.hex;
                    return (
                      <button
                        key={color.hex}
                        onClick={() => setAccentHex(color.hex)}
                        style={{ backgroundColor: color.hex }}
                        className={`w-8 h-8 rounded-full cursor-pointer transition-all ${
                          isSelected ? "scale-110 ring-2 ring-white shadow-md" : "opacity-60 hover:opacity-100"
                        }`}
                        title={color.name}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Neon Underglow choice */}
              <div>
                <label className="block text-[10px] font-mono text-neutral-500 uppercase mb-2">
                  Ground-Effect Neon tubes
                </label>
                <div className="flex flex-wrap gap-2">
                  {activeBaseCar.neonGlows.map((glow) => {
                    const isSelected = neonHex === glow.hex;
                    return (
                      <button
                        key={glow.hex}
                        onClick={() => setNeonHex(glow.hex)}
                        className={`w-7 h-7 rounded border font-mono flex items-center justify-center cursor-pointer transition-all ${
                          isSelected ? "border-white bg-[#ffffff20] scale-105" : "border-neutral-800 hover:border-neutral-600"
                        }`}
                        title={glow.name}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-sm"
                          style={{
                            backgroundColor: glow.hex,
                            boxShadow: isSelected ? `0 0 8px ${glow.hex}` : "",
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Aerodynamic package and hardware parts */}
            <div className="space-y-4">
              {/* Wheel designs */}
              <div>
                <label className="block text-[10px] font-mono text-neutral-500 uppercase mb-2">
                  High-Strength Wheels Setup
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {activeBaseCar.wheels.map((wh) => {
                    const isSelected = wheelType === wh.name;
                    return (
                      <button
                        key={wh.name}
                        onClick={() => setWheelType(wh.name)}
                        className={`p-3 rounded-lg border text-left font-mono text-xs cursor-pointer transition-all ${
                          isSelected
                            ? "bg-red-950/20 border-red-500 text-white"
                            : "bg-neutral-900 border-neutral-850 text-neutral-400 hover:bg-neutral-850"
                        }`}
                      >
                        <div className="font-bold flex justify-between">
                          <span>{wh.name}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-red-500" />}
                        </div>
                        <div className="text-[9px] text-neutral-500 uppercase mt-1">Material: {wh.type}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Aero wings switches */}
              <div>
                <label className="block text-[10px] font-mono text-neutral-500 uppercase mb-2">
                  Dynamic Carbon Aero Package
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setHasSpoiler(!hasSpoiler)}
                    className={`py-3 px-4 rounded-lg font-mono text-xs font-bold border transition-all cursor-pointer flex items-center justify-between ${
                      hasSpoiler
                        ? "bg-red-950/20 border-red-500/50 text-red-400"
                        : "bg-neutral-900 border-neutral-850 text-neutral-500"
                    }`}
                  >
                    <span>High Active Wing</span>
                    <span className={`w-2 h-2 rounded-full ${hasSpoiler ? "bg-red-500 shadow-[0_0_8px_#ff0000]" : "bg-neutral-800"}`} />
                  </button>

                  <button
                    onClick={() => setCarbonPackage(!carbonPackage)}
                    className={`py-3 px-4 rounded-lg font-mono text-xs font-bold border transition-all cursor-pointer flex items-center justify-between ${
                      carbonPackage
                        ? "bg-red-950/20 border-red-500/50 text-red-400"
                        : "bg-neutral-900 border-neutral-850 text-neutral-500"
                    }`}
                  >
                    <span>Raw Graphene Package</span>
                    <span className={`w-2 h-2 rounded-full ${carbonPackage ? "bg-red-500 shadow-[0_0_8px_#ff0000]" : "bg-neutral-800"}`} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Archive build trigger */}
          <div className="relative z-10 mt-6 pt-4 border-t border-neutral-900 flex justify-between items-center">
            <span className="font-mono text-[9px] text-neutral-600 uppercase">
              Chassis: {activeBaseCar.codename} // SV-Series
            </span>
            <button
              onClick={saveBuildToGarage}
              className="py-2.5 px-6 bg-red-950/40 border border-red-500 hover:bg-red-950 text-red-500   hover:text-white rounded-lg font-mono text-xs uppercase tracking-widest font-extrabold cursor-pointer transition-all flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>Save Spec Build</span>
            </button>
          </div>
        </div>
      </div>

      {/* Side bay: Base chassis options + Personal virtual garage */}
      <div className="lg:col-span-4 flex flex-col space-y-4">
        {/* Notification alerts HUD */}
        {notification && (
          <div className="bg-red-950/80 border border-red-500 text-red-500 p-3 rounded-lg text-center font-mono text-[10px] tracking-widest uppercase animate-bounce shadow-lg">
            {notification}
          </div>
        )}

        {/* Chassis selector cards */}
        <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-900 shadow-xl">
          <h3 className="font-mono text-xs text-red-500 tracking-wider uppercase font-bold mb-4">Base Aerodynamic Platforms</h3>
          <div className="space-y-2 max-h-[190px] overflow-y-auto pr-1">
            {HYPERCARS.map((car) => {
              const isSelected = selectedBaseId === car.id;
              return (
                <button
                  key={car.id}
                  onClick={() => setSelectedBaseId(car.id)}
                  className={`w-full p-2.5 rounded-lg border text-left font-mono text-xs cursor-pointer transition-all flex items-center justify-between ${
                    isSelected
                      ? "bg-red-950/20 border-red-500 text-white shadow-[0_0_10px_rgba(255,0,0,0.15)]"
                      : "bg-neutral-900/60 border-neutral-850 text-neutral-400 hover:bg-neutral-900 hover:text-white"
                  }`}
                >
                  <div>
                    <div className="font-extrabold uppercase">{car.name}</div>
                    <div className="text-[9px] text-neutral-500 uppercase mt-0.5 font-bold leading-none">{car.codename}</div>
                  </div>
                  <span className="text-[10px] font-bold text-red-500">${(car.price / 1000000).toFixed(1)}M</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Saved garage database */}
        <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-900 shadow-xl flex-1 flex flex-col min-h-[220px]">
          <h3 className="font-mono text-xs text-red-500 tracking-wider uppercase font-bold mb-4 flex items-center">
            <Plus className="w-4 h-4 mr-1.5" />
            Your Private Spec Garage
          </h3>

          {savedCars.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-4 border border-dashed border-neutral-900 rounded-lg text-neutral-500">
              <span className="font-mono text-[10px] uppercase block">[ GARAGE DRY BAY ]</span>
              <span className="text-[10px] text-neutral-600 mt-1 max-w-[200px] leading-tight">No bespoke specs recorded. Formulate a spec in the laboratory deck.</span>
            </div>
          ) : (
            <div className="space-y-2 overflow-y-auto max-h-[230px] pr-1 flex-1">
              {savedCars.map((build) => {
                const baseCar = HYPERCARS.find((c) => c.id === build.baseCarId)!;
                return (
                  <div
                    key={build.id}
                    onClick={() => loadSavedBuild(build)}
                    className="p-3 bg-neutral-900/45 hover:bg-neutral-900 border border-neutral-850 hover:border-neutral-800 rounded-lg font-mono text-xs cursor-pointer flex items-center justify-between transition-all group/item"
                  >
                    <div>
                      <div className="text-white font-extrabold uppercase hover:text-red-500">{build.customName}</div>
                      <div className="text-[9px] text-neutral-400 uppercase mt-1">Platform: {baseCar?.name.split(" ").pop()}</div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-neutral-800"
                        style={{ backgroundColor: build.exteriorColor }}
                        title="Bespoke Paint"
                      />
                      <button
                        onClick={(e) => deleteBuild(build.id, e)}
                        className="opacity-0 group-hover/item:opacity-100 p-1 bg-neutral-950 hover:bg-red-950/40 border border-neutral-800 hover:border-red-500/50 rounded text-neutral-500 hover:text-red-500 cursor-pointer transition-all"
                        title="Scrap Build Blueprint"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
