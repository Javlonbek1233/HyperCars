import React, { useState } from "react";
import { HYPERCARS } from "../data";
import { BookingSlot } from "../types";
import { Calendar, CheckCircle, Compass, MapPin, Sparkles, CreditCard, Clock } from "lucide-react";

export default function BookingSystem() {
  const [selectedCarId, setSelectedCarId] = useState<string>("aetherius-v12");
  const [trackName, setTrackName] = useState<string>("Monza Autodromo // Italy");
  const [date, setDate] = useState<string>("");
  const [timeSlot, setTimeSlot] = useState<string>("14:00 - 15:30 (Thermal Window)");
  const [telemetryMode, setTelemetryMode] = useState<BookingSlot["telemetryMode"]>("Telemetry Logging");
  const [ticket, setTicket] = useState<BookingSlot | null>(null);

  const tracks = [
    { name: "Monza Autodromo // Italy", desc: "Long high-speed straightaways challenging raw aerodynamic threshold." },
    { name: "Spa-Francorchamps // Belgium", desc: "Elevation gains and legendary sharp corners like Eau Rouge." },
    { name: "Nürburgring Nordschleife // Germany", desc: "20.8 km of treacherous, relentless asphalt testing chassis monocoques." },
    { name: "Tokyo Bay C1 Loop // Japan", desc: "Futuristic highway loop under neon cityscapes, wet night conditions." },
  ];

  const handleBookTestDrive = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) return;

    const newTicket: BookingSlot = {
      id: `DRV-${Date.now().toString().slice(-6)}-X`,
      carId: selectedCarId,
      trackName: trackName,
      date: date,
      timeSlot: timeSlot,
      telemetryMode: telemetryMode,
    };

    setTicket(newTicket);
  };

  const chosenCar = HYPERCARS.find((c) => c.id === selectedCarId) || HYPERCARS[0];

  return (
    <div className="bg-neutral-950 p-6 rounded-xl border border-neutral-900 shadow-xl relative overflow-hidden group" id="hypercars_testdrive_booking">
      {/* Carbon fiber grid effect background */}
      <div className="absolute inset-0 bg-[radial-gradient(#1c1c1f_1px,transparent_1px)] [background-size:16px_16px] opacity-25 pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row gap-6">
        {/* Reservation form block */}
        <div className="flex-1">
          <div className="mb-5">
            <h3 className="font-mono text-xs text-red-500 tracking-wider uppercase font-bold">LIDAR TRIAL PLATFORM // ACCESS KEY</h3>
            <h2 className="text-xl font-bold text-white uppercase tracking-tight flex items-center">
              <Compass className="w-5 h-5 mr-3 text-red-500" />
              Racetrack Test Drive Booking
            </h2>
          </div>

          <form onSubmit={handleBookTestDrive} className="space-y-4 font-mono text-xs">
            {/* Supercar options */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-neutral-500 uppercase text-[10px]">Select Hypercar Shell</label>
              <select
                value={selectedCarId}
                onChange={(e) => setSelectedCarId(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-850 rounded p-2.5 text-white outline-none cursor-pointer focus:border-red-500"
              >
                {HYPERCARS.map((car) => (
                  <option key={car.id} value={car.id}>
                    {car.name} [{car.codename}]
                  </option>
                ))}
              </select>
            </div>

            {/* Track selector */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-neutral-500 uppercase text-[10px]">Select Racetrack Circuit</label>
              <select
                value={trackName}
                onChange={(e) => setTrackName(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-850 rounded p-2.5 text-white outline-none cursor-pointer focus:border-red-500"
              >
                {tracks.map((track) => (
                  <option key={track.name} value={track.name}>
                    {track.name}
                  </option>
                ))}
              </select>
              <span className="text-[10px] text-neutral-500 italic">
                {tracks.find((t) => t.name === trackName)?.desc}
              </span>
            </div>

            {/* Date time picks */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col space-y-1.5">
                <label className="text-neutral-500 uppercase text-[10px]">Target Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full bg-neutral-900 border border-neutral-850 rounded p-2 text-white outline-none focus:border-red-500 cursor-pointer"
                  style={{ colorScheme: "dark" }}
                  id="booking_target_date"
                />
              </div>

              <div className="flex flex-col space-y-1.5">
                <label className="text-neutral-500 uppercase text-[10px]">Thermal window slot</label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-850 rounded p-2 text-white outline-none cursor-pointer focus:border-red-500"
                >
                  <option value="09:00 - 10:30 (Cool Track Window)">09:00 - 10:30 (Cool Track Window)</option>
                  <option value="14:00 - 15:30 (Thermal Window)">14:00 - 15:30 (Thermal Window)</option>
                  <option value="20:00 - 21:30 (Wet Night Window)">20:00 - 21:30 (Wet Night Window)</option>
                </select>
              </div>
            </div>

            {/* Telemetry modes */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-neutral-500 uppercase text-[10px]">Access Level Telemetry Mode</label>
              <div className="grid grid-cols-3 gap-2">
                {(["Telemetry Logging", "Pro-Coach Assist", "Maximum Unlocked"] as const).map((mode) => {
                  const isSelected = telemetryMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setTelemetryMode(mode)}
                      className={`p-2.5 rounded-lg border cursor-pointer text-center font-bold tracking-tight transition-all text-[9.5px] ${
                        isSelected
                          ? "bg-red-950/20 border-red-500 text-red-400"
                          : "bg-neutral-900 border-neutral-850 text-neutral-500 hover:bg-neutral-850"
                      }`}
                    >
                      {mode}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Launch trigger */}
            <button
              type="submit"
              className="w-full py-3.5 bg-red-950/40 border border-red-500 hover:bg-red-950/60 text-red-500 hover:text-white rounded-xl font-bold uppercase tracking-wider cursor-pointer transition-all flex items-center justify-center space-x-2.5 mt-2"
            >
              <Calendar className="w-4 h-4" />
              <span>Confirm Trial Reservation</span>
            </button>
          </form>
        </div>

        {/* Digital Boarding Pass ticket */}
        <div className="flex-1 flex flex-col justify-center items-center">
          {ticket ? (
            <div className="w-full max-w-[340px] bg-neutral-950 border border-red-500/50 rounded-xl overflow-hidden shadow-[0_0_15px_rgba(255,0,0,0.15)] animate-fade-in relative">
              {/* Neon accent striping */}
              <div className="h-1 bg-red-600 w-full" />

              <div className="p-5 flex flex-col justify-between h-full font-mono">
                {/* Header ticket */}
                <div className="flex justify-between items-start border-b border-neutral-900 pb-3">
                  <div>
                    <h4 className="text-[9px] text-red-500 font-bold uppercase tracking-widest">BOARDING TICKET</h4>
                    <span className="text-[14px] font-extrabold text-white uppercase tracking-tight">{ticket.id}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] text-neutral-500 uppercase">TELEMETRY</span>
                    <p className="text-[11px] font-bold text-teal-400 uppercase leading-none mt-0.5">{ticket.telemetryMode}</p>
                  </div>
                </div>

                {/* Main parameters */}
                <div className="space-y-4 my-5 text-neutral-300 text-xs">
                  <div>
                    <span className="text-[8px] text-neutral-500 uppercase font-bold block">Vehicle Blueprint</span>
                    <span className="text-[13px] font-bold text-white uppercase tracking-tight">{chosenCar.name}</span>
                    <p className="text-[9px] text-neutral-500 uppercase leading-none mt-0.5">{chosenCar.engine.type}</p>
                  </div>

                  <div>
                    <span className="text-[8px] text-neutral-500 uppercase font-bold block">Target Circuit</span>
                    <span className="text-[12px] font-bold text-white uppercase tracking-tight flex items-center mt-0.5">
                      <MapPin className="w-3.5 h-3.5 mr-1 text-red-500 shrink-0" />
                      {ticket.trackName.split("//")[0]}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-b border-neutral-900/60 py-3">
                    <div>
                      <span className="text-[8px] text-neutral-500 uppercase font-bold block">Launch Date</span>
                      <span className="text-[11px] font-bold text-white font-mono">{ticket.date}</span>
                    </div>

                    <div>
                      <span className="text-[8px] text-neutral-500 uppercase font-bold block flex items-center">
                        <Clock className="w-2.5 h-2.5 text-neutral-500 mr-1" /> Time Slot
                      </span>
                      <span className="text-[9.5px] font-bold text-white font-mono leading-tight block mt-0.5">{ticket.timeSlot.split("(")[0]}</span>
                    </div>
                  </div>
                </div>

                {/* Barcode and security indicators */}
                <div className="flex flex-col items-center pt-2">
                  <div className="text-neutral-600 select-none text-2xl font-mono tracking-[4px] leading-none mb-1 text-center">
                    |||||||||||||||||||||||||||||||||
                  </div>
                  <span className="text-[7.5px] text-neutral-500 uppercase tracking-widest text-center block">
                    Secured by HyperCars Quantum Core
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-[340px] h-[340px] border border-dashed border-neutral-900 rounded-xl flex flex-col justify-center items-center text-center p-6 text-neutral-500">
              <CreditCard className="w-10 h-10 text-neutral-700 mb-3 animate-pulse" />
              <span className="font-mono text-[10px] uppercase block">Ticket Queue Cleared</span>
              <span className="text-[10px] text-neutral-600 mt-1.5 max-w-[210px] leading-relaxed">
                A digitally signed VIP test-drive pass will form here once a correct trial reservation is submitted.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
