import { Search } from "lucide-react";

export const ChatEmptyState = () => {
  return (
    <div className="flex-1 flex items-center justify-center p-8 text-center">
      <div className="max-w-md">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <Search className="h-10 w-10 text-primary" />
        </div>
        <h3 className="text-xl font-semibold mb-2">Select a conversation</h3>
        <p className="text-muted-foreground">
          Choose a user from the list to start messaging or search for someone
          new to chat with.
        </p>
      </div>
    </div>
  );
};
