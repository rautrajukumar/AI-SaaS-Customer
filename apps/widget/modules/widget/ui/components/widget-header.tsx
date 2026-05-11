import { cn } from "@workspace/ui/lib/utils";

export const WidgetHeader = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <header className={cn(
      "relative z-10 border-b bg-background/80 px-4 py-3 backdrop-blur-md",
      className,
    )}>
      {children}
    </header>
  );
};
