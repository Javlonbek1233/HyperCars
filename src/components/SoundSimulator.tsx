import React, { useEffect, useRef, useState } from "react";
import { Supercar } from "../types";
import { Activity, Power, Volume2, Waves } from "lucide-react";

interface SoundSimulatorProps {
  car: Supercar;
}

export default function SoundSimulator({ car }: SoundSimulatorProps) {
  const [isIgnited, setIsIgnited] = useState<boolean>(false);
  const [throttle, setThrottle] = useState<number>(0); // 0 to 100
  const [rpm, setRpm] = useState<number>(car.engine.idleRpm || 900);
  const [volume, setVolume] = useState<number>(0.5); // 0 to 1
  const [soundEffect, setSoundEffect] = useState<string>("");

  // Web Audio pointers and references
  const audioCtxRef = useRef<AudioContext | null>(null);
  const osc1Ref = useRef<OscillatorNode | null>(null);
  const osc2Ref = useRef<OscillatorNode | null>(null);
  const noiseOscRef = useRef<AudioWorkletNode | OscillatorNode | null>(null); // for intake noise / turbo
  const noiseGainRef = useRef<GainNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const rpmAnimationRef = useRef<number | null>(null);

  // Sound Engine config depending on car
  const config = {
    "aetherius-v12": {
      baseFreq: 55,
      harmonicMultiplier: 3.0,
      wave1: "sawtooth" as OscillatorType,
      wave2: "sawtooth" as OscillatorType,
      whineVolume: 0.15,
      rumbleVolume: 0.8,
    },
    "vulcanus-w16": {
      baseFreq: 42,
      harmonicMultiplier: 1.5,
      wave1: "sawtooth" as OscillatorType,
      wave2: "triangle" as OscillatorType,
      whineVolume: 0.35, // High turbo whistle
      rumbleVolume: 0.95,
    },
    "zephyrus-evr": {
      baseFreq: 110,
      harmonicMultiplier: 4.0,
      wave1: "sine" as OscillatorType,
      wave2: "triangle" as OscillatorType,
      whineVolume: 0.9, // Electric whine dominates
      rumbleVolume: 0.1,
    },
    "hydrogen-apex": {
      baseFreq: 48,
      harmonicMultiplier: 5.5, // Jet engine whine
      wave1: "sawtooth" as OscillatorType,
      wave2: "sine" as OscillatorType,
      whineVolume: 0.7,
      rumbleVolume: 0.75,
    },
    "aura-roadster": {
      baseFreq: 52,
      harmonicMultiplier: 2.2,
      wave1: "sawtooth" as OscillatorType,
      wave2: "triangle" as OscillatorType,
      whineVolume: 0.2,
      rumbleVolume: 0.7,
    },
  }[car.id] || {
    baseFreq: 50,
    harmonicMultiplier: 2.5,
    wave1: "sawtooth" as OscillatorType,
    wave2: "sawtooth" as OscillatorType,
    whineVolume: 0.3,
    rumbleVolume: 0.7,
  };

  // Safely cleanup audio context and nodes
  const stopEngine = () => {
    setIsIgnited(false);
    setThrottle(0);
    setRpm(0);

    if (rpmAnimationRef.current) {
      cancelAnimationFrame(rpmAnimationRef.current);
    }

    try {
      if (osc1Ref.current) {
        osc1Ref.current.stop();
        osc1Ref.current.disconnect();
        osc1Ref.current = null;
      }
      if (osc2Ref.current) {
        osc2Ref.current.stop();
        osc2Ref.current.disconnect();
        osc2Ref.current = null;
      }
      if (noiseGainRef.current) {
        noiseGainRef.current.disconnect();
      }
      if (filterRef.current) {
        filterRef.current.disconnect();
        filterRef.current = null;
      }
      if (masterGainRef.current) {
        masterGainRef.current.disconnect();
        masterGainRef.current = null;
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    } catch (e) {
      console.error("Audio stop error:", e);
    }
  };

  // Build the Audio Synthesis Graph on ignition
  const startEngine = () => {
    try {
      // 1. Create Context
      const AudioCtxConstructor = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtxConstructor();
      audioCtxRef.current = ctx;

      // 2. Base Nodes
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0, ctx.currentTime); // fade on start
      masterGain.connect(ctx.destination);
      masterGainRef.current = masterGain;

      // 3. Filter for exhaust/muffling
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(450, ctx.currentTime);
      filter.connect(masterGain);
      filterRef.current = filter;

      // 4. Low-rev main rumble oscillator (The pistons)
      const osc1 = ctx.createOscillator();
      osc1.type = config.wave1;
      osc1.frequency.setValueAtTime(config.baseFreq, ctx.currentTime);
      
      const osc1Gain = ctx.createGain();
      osc1Gain.gain.setValueAtTime(config.rumbleVolume * 0.5, ctx.currentTime);
      
      osc1.connect(osc1Gain);
      osc1Gain.connect(filter);
      osc1.start();
      osc1Ref.current = osc1;

      // 5. Higher-pitched turbine whine / electric whine
      const osc2 = ctx.createOscillator();
      osc2.type = config.wave2;
      osc2.frequency.setValueAtTime(config.baseFreq * config.harmonicMultiplier, ctx.currentTime);

      const osc2Gain = ctx.createGain();
      osc2Gain.gain.setValueAtTime(config.whineVolume * 0.15, ctx.currentTime);

      osc2.connect(osc2Gain);
      osc2Gain.connect(masterGain); // connects directly to bypass filter muffling
      osc2.start();
      osc2Ref.current = osc2;

      // 6. Turbo charger white noise generator simulation
      // Procedurally generate safe buffer noise for authentic spool screams
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = buffer;
      noiseSource.loop = true;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = "bandpass";
      noiseFilter.frequency.setValueAtTime(1000, ctx.currentTime);
      noiseFilter.Q.setValueAtTime(3.0, ctx.currentTime);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.005, ctx.currentTime); // very subtle base spool

      noiseSource.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(masterGain);
      noiseSource.start();
      noiseGainRef.current = noiseGain;

      // 7. Fire up engine (igniting starter sound)
      masterGain.gain.linearRampToValueAtTime(volume * 0.6, ctx.currentTime + 0.15);
      
      // Starter crank motor pop
      if (filterRef.current) {
        filterRef.current.frequency.setValueAtTime(150, ctx.currentTime);
        filterRef.current.frequency.linearRampToValueAtTime(600, ctx.currentTime + 0.25);
      }

      setIsIgnited(true);
      triggerSoundEffect("starter");

      // Set idle RPM first
      setRpm(car.engine.idleRpm);
    } catch (e) {
      console.error("Failed to ignite audio context:", e);
    }
  };

  const triggerSoundEffect = (type: string) => {
    setSoundEffect(type);
    setTimeout(() => {
      setSoundEffect("");
    }, 1200);
  };

  // Play custom backfire exhausting explosion pop
  const triggerBackfirePop = () => {
    if (!audioCtxRef.current || !isIgnited) return;
    const ctx = audioCtxRef.current;
    
    // Quick burst osc
    const popOsc = ctx.createOscillator();
    popOsc.type = "triangle";
    popOsc.frequency.setValueAtTime(80 + Math.random() * 50, ctx.currentTime);
    popOsc.frequency.exponentialRampToValueAtTime(10, ctx.currentTime + 0.15);

    const popGain = ctx.createGain();
    popGain.gain.setValueAtTime(volume * 0.9, ctx.currentTime);
    popGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.18);

    popOsc.connect(popGain);
    popGain.connect(ctx.destination);
    popOsc.start();
    popOsc.stop(ctx.currentTime + 0.2);

    triggerSoundEffect("BACKFIRE POP💥");
  };

  // Play custom twin turbo blow-off valve release "pssshhhh"
  const triggerBlowoffValve = () => {
    if (!audioCtxRef.current || !isIgnited) return;
    const ctx = audioCtxRef.current;

    const bufferSize = ctx.sampleRate * 0.6; // short hiss
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.setValueAtTime(4000, ctx.currentTime);
    noiseFilter.Q.setValueAtTime(1.5, ctx.currentTime);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(volume * 0.45, ctx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    noise.start();
    noise.stop(ctx.currentTime + 0.55);

    triggerSoundEffect("BLOW-OFF VALVE💨");
  };

  // Handle throttle changes: modify synth state instantly
  useEffect(() => {
    if (!audioCtxRef.current || !isIgnited) return;
    const ctx = audioCtxRef.current;

    // Map throttle 0-100 to target RPM
    const idle = car.engine.idleRpm;
    const limit = car.engine.rpmLimit;
    const targetRpm = idle + (throttle / 100) * (limit - idle);

    // Smoothly animate the UI RPM meter
    let currentRpm = rpm;
    const step = () => {
      const diff = targetRpm - currentRpm;
      if (Math.abs(diff) > 5) {
        currentRpm += diff * 0.16; // rapid friction tracking
        setRpm(Math.round(currentRpm));
        rpmAnimationRef.current = requestAnimationFrame(step);
      } else {
        setRpm(Math.round(targetRpm));
      }
    };
    if (rpmAnimationRef.current) cancelAnimationFrame(rpmAnimationRef.current);
    rpmAnimationRef.current = requestAnimationFrame(step);

    // Audio node mathematical mappings
    const time = ctx.currentTime;
    const ratio = throttle / 100;

    // 1. Rumble frequency tracking cylinder speed
    if (osc1Ref.current) {
      const targetFreq = config.baseFreq + ratio * config.baseFreq * 2.8;
      osc1Ref.current.frequency.setValueAtTime(targetFreq, time);
    }

    // 2. Whine frequency mapping turbo boost or motor coils
    if (osc2Ref.current) {
      const targetWhineFreq =
        config.baseFreq * config.harmonicMultiplier +
        ratio * config.baseFreq * config.harmonicMultiplier * 3.5;
      osc2Ref.current.frequency.setValueAtTime(targetWhineFreq, time);
    }

    // 3. Muffler opening filter (throttle opens up sound and lets higher tones escape)
    if (filterRef.current) {
      const targetFilter = 420 + ratio * 2400;
      filterRef.current.frequency.setValueAtTime(targetFilter, time);
    }

    // 4. White noise spool tracking (only turbo systems like Vulcanus, Apex)
    if (noiseGainRef.current) {
      const spoolGain = 0.002 + ratio * (car.id === "vulcanus-w16" ? 0.08 : 0.03);
      noiseGainRef.current.gain.setValueAtTime(spoolGain, time);
    }

  }, [throttle, isIgnited, car.id]);

  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setValueAtTime(volume * 0.6, audioCtxRef.current.currentTime);
    }
  }, [volume]);

  // Handle sudden throttle drops to trigger BOV or crackle pops
  const prevThrottle = useRef(0);
  useEffect(() => {
    if (isIgnited && prevThrottle.current > 75 && throttle < 15) {
      // Sudden deceleration of high revving engine!
      if (car.id === "vulcanus-w16" || car.id === "hydrogen-apex") {
        triggerBlowoffValve();
      } else if (car.id === "aetherius-v12" || car.id === "aura-roadster") {
        triggerBackfirePop();
      }
    }
    prevThrottle.current = throttle;
  }, [throttle, isIgnited, car.id]);

  // Clean up on unmount or car change
  useEffect(() => {
    return () => {
      stopEngine();
    };
  }, [car.id]);

  // RPM Circular dial arcs mapping
  const rpmPercent = rpm / car.engine.rpmLimit;
  const redlineRpm = car.engine.rpmLimit * 0.85;
  const isRedline = rpm >= redlineRpm;

  return (
    <div className="bg-black/90 rounded-xl p-6 border-2 border-neutral-900/40 shadow-2xl flex flex-col relative overflow-hidden group">
      {/* Carbon mesh background */}
      <div className="absolute inset-0 carbon-mesh opacity-20 pointer-events-none" />

      <div className="relative z-10 flex flex-col h-full">
        {/* Title and stats summary */}
        <div className="flex items-center justify-between mb-4 border-b border-[#ff1e1e]/20 pb-4">
          <div>
            <h3 className="font-mono text-[9px] text-[#ff1e1e] tracking-widest uppercase font-extrabold">V-Aero Synth // Core Propulsion</h3>
            <h2 className="text-xl font-black italic text-white uppercase tracking-tight flex items-center mt-1">
              <Waves className="w-5 h-5 mr-2 text-[#ff1e1e] animate-pulse" />
              Engine Acoustic Simulator
            </h2>
          </div>
          <div className="flex items-center space-x-2 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 backdrop-blur-xs">
            <Volume2 className="w-4 h-4 text-neutral-500" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-16 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-[#ff1e1e]"
              title="Simulator Core volume"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          {/* Circular HUD Tachometer resembling luxury hypercar meters */}
          <div className="flex flex-col items-center justify-center py-4 bg-white/5 rounded-xl border border-white/10 p-4 relative backdrop-blur-sm">
            <div className="relative w-44 h-44 flex items-center justify-center">
              {/* Radial background circle */}
              <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                <circle
                  cx="88"
                  cy="88"
                  r="74"
                  className="stroke-neutral-900"
                  strokeWidth="6"
                  fill="transparent"
                />
                <circle
                  cx="88"
                  cy="88"
                  r="74"
                  className={`transition-all duration-75 ${
                    isRedline ? "stroke-[#ff1e1e] shadow-[0_0_15px_rgba(255,30,30,0.6)]" : "stroke-[#ff1e1e]/60"
                  }`}
                  strokeWidth="8"
                  strokeDasharray={2 * Math.PI * 74}
                  strokeDashoffset={2 * Math.PI * 74 * (1 - rpmPercent * 0.75)}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>

              {/* Central readout */}
              <div className="text-center z-10 flex flex-col items-center">
                <span className="text-[10px] font-mono tracking-widest text-[#ff1e1e]/60 font-bold">RPM CORE</span>
                <span
                  className={`text-3.5xl font-black font-mono tracking-tighter ${
                    isRedline ? "text-[#ff1e1e] animate-pulse" : "text-white"
                  }`}
                >
                  {isIgnited ? rpm : "0"}
                </span>
                <span className="text-[9px] font-mono text-neutral-500 max-w-[124px] truncate uppercase">
                  LIMIT: {car.engine.rpmLimit}
                </span>

                {isIgnited && (
                  <span
                    className={`mt-1.5 px-2 py-0.5 rounded text-[8px] font-mono border font-bold uppercase ${
                      isRedline
                        ? "bg-[#ff1e1e]/15 text-[#ff1e1e] border-[#ff1e1e] animate-bounce"
                        : "bg-neutral-800/80 text-neutral-450 border-neutral-700"
                    }`}
                  >
                    {isRedline ? "REDLINE CRITICAL" : "STABLE IDLE"}
                  </span>
                )}
              </div>
            </div>

            {/* Backfire pop notifier badge */}
            {soundEffect && (
              <div className="absolute top-3 right-3 bg-red-950/90 border border-[#ff1e1e] px-2.5 py-1 rounded text-[9px] font-mono text-[#ff1e1e] uppercase tracking-widest animate-bounce z-25 font-bold">
                {soundEffect}
              </div>
            )}

            <div className="mt-2 text-center text-xs font-mono font-bold text-neutral-400">
              [ {car.engine.type} ]
            </div>
          </div>

          {/* Interactive controls and switches */}
          <div className="flex flex-col space-y-5">
            {/* Ignition and system launch button */}
            <div className="flex space-x-3">
              <button
                onClick={() => {
                  if (isIgnited) stopEngine();
                  else startEngine();
                }}
                className={`flex-1 py-4 px-4 rounded-lg font-mono text-xs uppercase tracking-widest font-black border transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                  isIgnited
                    ? "bg-[#ff1e1e]/10 border-[#ff1e1e] text-[#ff1e1e] shadow-[0_0_15px_rgba(255,30,30,0.3)] hover:bg-neutral-900 hover:text-white hover:border-neutral-800"
                    : "bg-neutral-950 border-neutral-800 text-neutral-400 hover:bg-neutral-900 hover:border-neutral-700 hover:text-white"
                }`}
              >
                <Power className={`w-4 h-4 ${isIgnited ? "animate-spin text-[#ff1e1e]" : ""}`} />
                <span>{isIgnited ? "Core Deactivation" : "Ignite Propulsion Core"}</span>
              </button>
            </div>

            {/* Simulated Accelerator Pedal */}
            <div className={`p-4 rounded-xl border transition-all bg-white/5 border-white/10 backdrop-blur-sm ${isIgnited ? 'opacity-100' : 'opacity-35 pointer-events-none'}`}>
              <div className="flex justify-between text-[11px] font-mono text-neutral-300 mb-2">
                <span className="flex items-center font-bold">
                  <Activity className="w-3 h-3 text-[#ff1e1e] mr-1.5" /> ACCELERATOR LEVEL (DRAG TO REV)
                </span>
                <span className="text-[#ff1e1e] font-black">{throttle}%</span>
              </div>
              
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={throttle}
                  onChange={(e) => setThrottle(parseInt(e.target.value))}
                  onMouseUp={() => {
                    setThrottle(0);
                  }}
                  onTouchEnd={() => {
                    setThrottle(0);
                  }}
                  className="flex-1 h-3 bg-black rounded-lg appearance-none cursor-pointer accent-[#ff1e1e] shadow-[inset_0_0_4px_#000]"
                  id="gas_pedal_slider"
                />
              </div>

              <div className="flex justify-between text-[9px] font-mono text-neutral-500 mt-2 font-bold">
                <span>[ RELEASE SLIDER TO DEVEER ]</span>
                <span className="text-right">[ ACTIVE COMBUSTION ]</span>
              </div>
            </div>

            {/* Quick sound FX trigger pad */}
            <div className="grid grid-cols-2 gap-2">
              <button
                disabled={!isIgnited}
                onClick={triggerBackfirePop}
                className="py-2.5 rounded bg-black hover:bg-[#ff1e1e]/10 border border-neutral-800 hover:border-[#ff1e1e]/50 text-[10px] font-mono uppercase text-[#ff1e1e] font-bold tracking-wider cursor-pointer transition-colors disabled:opacity-30 disabled:pointer-events-none"
              >
                Trigger Backfire💥
              </button>
              <button
                disabled={!isIgnited || (car.id !== "vulcanus-w16" && car.id !== "hydrogen-apex")}
                onClick={triggerBlowoffValve}
                className="py-2.5 rounded bg-black hover:bg-neutral-800 border border-neutral-800 hover:border-neutral-700 text-[10px] font-mono uppercase text-teal-400 font-bold tracking-wider cursor-pointer disabled:opacity-30 disabled:pointer-events-none"
                title="Only available on W16 / Hydrogen Forced Induction setups"
              >
                Dump Boost Valve💨
              </button>
            </div>
          </div>
        </div>

        {/* Technical brief footer note */}
        <div className="mt-5 pt-3.5 border-t border-neutral-900/60 flex justify-between items-center text-[9px] font-mono text-neutral-500 font-bold">
          <span>Synthesizer Core: WebAudio-v4</span>
          <span>Symmetric harmonics: 8-pole filtering</span>
        </div>
      </div>
    </div>
  );
}
