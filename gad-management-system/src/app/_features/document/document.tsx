import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Upload, Archive, Grid3X3, List } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  UploadDocumentDialog,
  DocumentsTable,
  DocumentsGrid,
} from "./components";

export default function Documents() {
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"table" | "grid">("grid");

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">
            Document Management
          </h1>
          <p className="text-muted-foreground">
            Upload, store, and archive GAD reports and documents
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Toggle */}
          <div className="flex items-center gap-1 border rounded-md p-1">
            <Button
              variant={viewMode === "grid" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className="h-8 w-8 p-0"
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "table" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("table")}
              className="h-8 w-8 p-0"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>

          <Dialog
            open={isUploadDialogOpen}
            onOpenChange={setIsUploadDialogOpen}
          >
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Upload className="h-4 w-4" />
                Upload Document
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <UploadDocumentDialog
                onSuccess={() => setIsUploadDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Content with Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Documents</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="plans">Plans</TabsTrigger>
          <TabsTrigger value="assessments">Assessments</TabsTrigger>
          <TabsTrigger value="archived" className="gap-2">
            <Archive className="h-4 w-4" />
            Archived
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {viewMode === "grid" ? (
            <DocumentsGrid filter="all" />
          ) : (
            <DocumentsTable filter="all" />
          )}
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          {viewMode === "grid" ? (
            <DocumentsGrid filter="report" />
          ) : (
            <DocumentsTable filter="report" />
          )}
        </TabsContent>

        <TabsContent value="plans" className="space-y-4">
          {viewMode === "grid" ? (
            <DocumentsGrid filter="plan" />
          ) : (
            <DocumentsTable filter="plan" />
          )}
        </TabsContent>

        <TabsContent value="assessments" className="space-y-4">
          {viewMode === "grid" ? (
            <DocumentsGrid filter="assessment" />
          ) : (
            <DocumentsTable filter="assessment" />
          )}
        </TabsContent>

        <TabsContent value="archived" className="space-y-4">
          {viewMode === "grid" ? (
            <DocumentsGrid filter="archived" />
          ) : (
            <DocumentsTable filter="archived" />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
