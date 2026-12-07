import React from "react";

interface SlideHeaderProps {
  agendaCode: string;
  category: string;
  periodName: string;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}

export const SlideHeader: React.FC<SlideHeaderProps> = ({
  agendaCode,
  category,
  periodName,
  title,
  subtitle,
  actions,
}) => {
  return (
    <div className="mb-8 pb-6 border-b border-slate-200 flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div className="max-w-3xl">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-emerald-800 mb-2">
          <span className="font-mono font-semibold tabular-nums">Agenda {agendaCode}</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>{category}</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="text-slate-500">{periodName}</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
          {title}
        </h2>
        <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">{subtitle}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
};
