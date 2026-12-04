"use client";

import { TemperatureUnit } from "@/utils/types";

interface UnitToggleProps {
  unit: TemperatureUnit;
  onChange: (unit: TemperatureUnit) => void;
}

export default function UnitToggle({ unit, onChange }: UnitToggleProps) {
  return (
    <div
      role="group"
      aria-label="Temperature unit"
      className="inline-flex items-center rounded-xl border border-white/15 bg-white/[0.06] p-1 backdrop-blur-xl"
    >
      {(["C", "F"] as TemperatureUnit[]).map((u) => {
        const active = unit === u;
        return (
          <button
            key={u}
            type="button"
            onClick={() => onChange(u)}
            aria-pressed={active}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              active
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-300 hover:text-white"
            }`}
          >
            °{u}
          </button>
        );
      })}
    </div>
  );
}
