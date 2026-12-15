interface BarPoint {
  label: string;
  value: number;
  display: string;
}

interface DemoMiniChartProps {
  title: string;
  subtitle: string;
  data: BarPoint[];
  accentBarClass?: string;
  dark?: boolean;
}

export function DemoMiniChart({
  title,
  subtitle,
  data,
  accentBarClass = 'bg-violet-500',
  dark = false,
}: DemoMiniChartProps) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 ${
        dark
          ? 'border-zinc-800 bg-zinc-950 text-zinc-100'
          : 'border-slate-200/80 bg-white text-slate-900 shadow-xs'
      }`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <div className="text-xs font-bold tracking-wide uppercase">{title}</div>
          <div className={`text-[11px] ${dark ? 'text-zinc-400' : 'text-slate-500'}`}>
            {subtitle}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-6 items-end gap-2 sm:gap-3" style={{ height: 112 }}>
        {data.map((item) => {
          const pct = Math.max(12, Math.round((item.value / max) * 100));
          return (
            <div key={item.label} className="flex h-full flex-col items-center justify-end gap-1">
              <span
                className={`font-mono text-[9px] font-semibold ${
                  dark ? 'text-zinc-400' : 'text-slate-500'
                }`}
              >
                {item.display}
              </span>
              <div
                className={`w-full max-w-[36px] rounded-t-md transition-all duration-500 ${accentBarClass}`}
                style={{ height: `${pct}%` }}
              />
              <span
                className={`text-[10px] font-medium ${
                  dark ? 'text-zinc-400' : 'text-slate-600'
                }`}
              >
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
