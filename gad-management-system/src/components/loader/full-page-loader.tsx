import { FC } from "react";
import { Loader2 } from "lucide-react";

interface FullPageLoaderProps {
  text?: string;
}

export const FullPageLoader: FC<FullPageLoaderProps> = ({ text }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="flex flex-col items-center justify-center space-y-4">
        <div className="relative">
          {/* Outer spinning ring */}
          <div className="h-16 w-16 rounded-full border-4 border-primary/20"></div>
          <div className="absolute inset-0 h-16 w-16 animate-spin rounded-full border-4 border-transparent border-t-primary"></div>

          {/* Inner icon */}
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
          </div>
        </div>

        {text && (
          <div className="text-center space-y-2">
            <p className="text-sm font-medium text-foreground">{text}</p>
            <div className="flex items-center justify-center space-x-1">
              <div className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]"></div>
              <div className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]"></div>
              <div className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce"></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
