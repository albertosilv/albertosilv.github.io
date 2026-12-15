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
  const peak = data.reduce((best, cur) => (cur.value > best.value ? cur : best), data[0]);

  return (
    <div
      className={`rounded-2xl border p-5 transition ${
        dark
          ? 'border-white/[0.08] bg-[#0E0E11] text-zinc-100'
          : 'border-slate-200/80 bg-white text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold tracking-tight">{title}</div>
          <div className={`mt-0.5 text-xs ${dark ? 'text-zinc-400' : 'text-slate-500'}`}>
            {subtitle}
          </div>
        </div>
        {peak && (
          <div
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold tabular-nums ${
              dark
                ? 'border-white/[0.08] bg-white/[0.04] text-zinc-200'
                : 'border-slate-200/80 bg-slate-50 text-slate-700'
            }`}
          >
            <span className={dark ? 'text-zinc-400' : 'text-slate-500'}>Pico ({peak.label}):</span>
            <span>{peak.display}</span>
          </div>
        )}
      </div>

      <div className="relative mt-6">
        {/* Subtle horizontal reference lines */}
        <div className="pointer-events-none absolute inset-x-0 top-2 bottom-6 flex flex-col justify-between">
          {[0, 1, 2].map((line) => (
            <div
              key={line}
              className={`border-t border-dashed ${dark ? 'border-white/[0.06]' : 'border-slate-200/70'}`}
            />
          ))}
        </div>

        <div className="relative z-10 grid grid-cols-6 items-end gap-2 sm:gap-4" style={{ height: 140 }}>
          {data.map((item) => {
            const pct = Math.max(14, Math.round((item.value / max) * 100));
            const isPeak = peak && item.label === peak.label;
            return (
              <div key={item.label} className="group flex h-full flex-col items-center justify-end gap-1.5">
                <span
                  className={`font-mono text-[10px] font-semibold tabular-nums transition ${
                    isPeak
                      ? dark
                        ? 'text-white'
                        : 'text-slate-900'
                      : dark
                        ? 'text-zinc-500 group-hover:text-zinc-200'
                        : 'text-slate-400 group-hover:text-slate-700'
                  }`}
                >
                  {item.display}
                </span>
                <div className="flex w-full flex-1 items-end justify-center">
                  <div
                    className={`w-full max-w-[34px] rounded-t-lg transition-all duration-300 group-hover:brightness-110 ${accentBarClass} ${
                      isPeak ? 'opacity-100 shadow-sm' : 'opacity-75 group-hover:opacity-100'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <span
                  className={`text-[11px] font-medium ${
                    isPeak
                      ? dark
                        ? 'text-zinc-200'
                        : 'text-slate-900'
                      : dark
                        ? 'text-zinc-500'
                        : 'text-slate-500'
                  }`}
                >
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
