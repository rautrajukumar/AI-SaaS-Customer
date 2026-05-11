"use client";

interface QuickStatProps {
  label: string;
  value: string | number;
  icon: React.ElementType;
}

export function QuickStat({
  label,
  value,
  icon: Icon,
}: QuickStatProps) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/30 hover:bg-slate-800/50 transition-colors">
      <Icon className="w-4 h-4 text-slate-400" />
      <div>
        <p className="text-lg font-bold">{value}</p>
        <p className="text-[10px] text-slate-500">{label}</p>
      </div>
    </div>
  );
}
