import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Document } from "@/app/schema";
import { format } from "date-fns";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  FileText,
  Calendar,
  User,
  Tag,
  HardDrive,
  FileType,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface ViewDocumentDialogProps {
  document: Document;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ViewDocumentDialog({
  document,
  open,
  onOpenChange,
}: ViewDocumentDialogProps) {
  const typeConfig = {
    report: {
      label: "Report",
      className:
        "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950 dark:text-blue-300",
    },
    plan: {
      label: "Plan",
      className:
        "bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950 dark:text-purple-300",
    },
    assessment: {
      label: "Assessment",
      className:
        "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950 dark:text-orange-300",
    },
    policy: {
      label: "Policy",
      className:
        "bg-green-100 text-green-800 border-green-200 dark:bg-green-950 dark:text-green-300",
    },
    other: {
      label: "Other",
      className:
        "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-950 dark:text-gray-300",
    },
  };

  const statusConfig = {
    active: {
      label: "Active",
      className:
        "bg-green-100 text-green-800 border-green-200 dark:bg-green-950 dark:text-green-300",
    },
    archived: {
      label: "Archived",
      className:
        "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-950 dark:text-gray-300",
    },
  };

  const typeLabel = typeConfig[document.type];
  const statusLabel = statusConfig[document.status];

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Document Details</DialogTitle>
          <DialogDescription>
            View complete information about this document
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[500px] pr-4">
          <div className="space-y-6">
            {/* Title & File Name */}
            <div className="flex items-start gap-3">
              <FileText className="h-5 w-5 text-muted-foreground mt-1" />
              <div className="flex-1">
                <label className="text-sm font-medium text-muted-foreground">
                  Title
                </label>
                <p className="mt-1 text-lg font-semibold">{document.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {document.fileName}
                </p>
              </div>
            </div>

            {/* Type & Status */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Document Type
                </label>
                <div className="mt-1">
                  <Badge variant="outline" className={typeLabel.className}>
                    {typeLabel.label}
                  </Badge>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Status
                </label>
                <div className="mt-1">
                  <Badge variant="outline" className={statusLabel.className}>
                    {statusLabel.label}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Description */}
            {document.description && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Description
                </label>
                <p className="mt-1 text-sm text-muted-foreground whitespace-pre-wrap">
                  {document.description}
                </p>
              </div>
            )}

            {/* File Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-2">
                <HardDrive className="h-4 w-4 text-muted-foreground mt-1" />
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    File Size
                  </label>
                  <p className="mt-1 text-sm">
                    {formatFileSize(document.fileSize)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <FileType className="h-4 w-4 text-muted-foreground mt-1" />
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    File Type
                  </label>
                  <p className="mt-1 text-sm">{document.mimeType}</p>
                </div>
              </div>
            </div>

            {/* Tags */}
            {document.tags && document.tags.length > 0 && (
              <div className="flex items-start gap-3">
                <Tag className="h-5 w-5 text-muted-foreground mt-1" />
                <div className="flex-1">
                  <label className="text-sm font-medium text-muted-foreground">
                    Tags
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {document.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Uploader */}
            <div className="flex items-start gap-3">
              <User className="h-5 w-5 text-muted-foreground mt-1" />
              <div className="flex-1">
                <label className="text-sm font-medium text-muted-foreground">
                  Uploaded By
                </label>
                <p className="mt-1 text-base">
                  {document.uploader
                    ? `${document.uploader.firstName} ${document.uploader.lastName}`
                    : "Unknown"}
                </p>
                {document.uploader && (
                  <p className="text-sm text-muted-foreground">
                    {document.uploader.email}
                  </p>
                )}
              </div>
            </div>

            {/* Timestamps */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div className="flex items-start gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground mt-1" />
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Uploaded At
                  </label>
                  <p className="mt-1 text-xs">
                    {format(new Date(document.createdAt), "MMM dd, yyyy HH:mm")}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground mt-1" />
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Last Modified
                  </label>
                  <p className="mt-1 text-xs">
                    {format(new Date(document.updatedAt), "MMM dd, yyyy HH:mm")}
                  </p>
                </div>
              </div>
            </div>

            {/* ID */}
            <div className="pt-2 border-t">
              <label className="text-xs font-medium text-muted-foreground">
                Document ID
              </label>
              <p className="mt-1 text-xs font-mono text-muted-foreground">
                {document.id}
              </p>
            </div>

            {/* Action Button */}
            <div className="pt-4">
              <Button
                className="w-full"
                onClick={() => window.open(document.fileUrl, "_blank")}
              >
                Open Document
              </Button>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
