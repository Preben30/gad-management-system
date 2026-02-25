import { Navbar } from "@/components/admin-panel/navbar";
import { cn } from "@/lib/utils";

interface ContentLayoutProps {
  title: string;
  children: React.ReactNode;
}

export function ContentLayout({
  children,
  className,
}: ContentLayoutProps & { className?: string }) {
  return (
    <div>
      <Navbar />
      <div className={cn("pt-4 pb-8 px-4 sm:px-8 w-full", className ?? "")}>
        {children}
      </div>
    </div>
  );
}
