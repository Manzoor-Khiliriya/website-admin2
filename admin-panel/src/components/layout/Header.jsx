
"use client";

import {
  Menu,
  Search,
  Bell,
  ChevronDown,
} from "lucide-react";

export default function Header({ onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Admin Workspace
          </h2>
          <p className="hidden text-xs text-slate-500 sm:block">
            Manage all your websites from one place
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <button className="hidden rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-500 sm:flex sm:items-center sm:gap-2">
          <Search size={17} />
          Search
          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
            /
          </span>
        </button>

        <button className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100">
          <Bell size={20} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
        </button>

        <div className="h-8 w-px bg-slate-200" />

        <button className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
            SA
          </div>

          <div className="hidden text-left sm:block">
            <p className="text-sm font-semibold text-slate-800">
              Super Admin
            </p>
            <p className="text-xs text-slate-500">Administrator</p>
          </div>

          <ChevronDown size={16} className="hidden text-slate-400 sm:block" />
        </button>
      </div>
    </header>
  );
}
