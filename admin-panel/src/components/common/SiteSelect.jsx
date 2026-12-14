"use client";

import { Globe } from "lucide-react";

export default function SiteSelect({ sites, value, onChange }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3">
      <Globe size={17} className="text-slate-400" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Website"
        className="bg-transparent py-3 pr-2 text-sm font-medium text-slate-700 outline-none"
      >
        {sites.map((s) => (
          <option key={s._id} value={s._id}>
            {s.name}
          </option>
        ))}
      </select>
    </div>
  );
}