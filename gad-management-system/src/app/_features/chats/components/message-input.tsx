import { Send, Paperclip, Smile } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface MessageInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onKeyPress: (e: React.KeyboardEvent) => void;
}

export const MessageInput = ({
  value,
  onChange,
  onSend,
  onKeyPress,
}: MessageInputProps) => {
  return (
    <div className="border-t p-4 flex-shrink-0">
      <div className="flex items-end gap-2">
        <Button variant="ghost" size="icon" className="mb-1">
          <Paperclip className="h-5 w-5" />
        </Button>
        <div className="flex-1 relative">
          <Input
            placeholder="Type a message..."
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyPress={onKeyPress}
            className="pr-10"
          />
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 -translate-y-1/2"
          >
            <Smile className="h-5 w-5" />
          </Button>
        </div>
        <Button onClick={onSend} disabled={!value.trim()} className="mb-1">
          <Send className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
};
