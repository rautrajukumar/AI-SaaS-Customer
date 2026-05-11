"use client";

interface ActivityItemProps {
  icon: React.ElementType;
  iconBg: string;
  title: string;
  description: string;
  time: string;
  delay: number;
}

export function ActivityItem({
  icon: Icon,
  iconBg,
  title,
  description,
  time,
  delay,
}: ActivityItemProps) {
  return (
    <div
      className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-800/30 transition-colors animate-slide-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div
        className={`w-8 h-8 rounded-lg ${iconBg} flex items-center justify-center flex-shrink-0 mt-0.5`}
      >
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-slate-400 mt-0.5 truncate">
          {description}
        </p>
      </div>
      <span className="text-[10px] text-slate-500 whitespace-nowrap mt-1">
        {time}
      </span>
    </div>
  );
}
