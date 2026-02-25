import { useEffect, useState } from "react";
import { Document } from "@/app/schema";
import { faker } from "@faker-js/faker";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import {
  FileText,
  FileSpreadsheet,
  File,
  Download,
  Eye,
  MoreVertical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { ViewDocumentDialog, EditDocumentDialog } from ".";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

faker.seed(10);

// Mock data generator (reuse from documents-table)
const generateMockDocuments = (count: number): Document[] => {
  return Array.from({ length: count }, () => {
    const types = ["report", "plan", "assessment", "policy", "other"] as const;
    const statuses = ["active", "archived"] as const;
    const mimeTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ];

    const type = faker.helpers.arrayElement(types);
    const mimeType = faker.helpers.arrayElement(mimeTypes);
    const extension = mimeType.includes("pdf")
      ? ".pdf"
      : mimeType.includes("word")
      ? ".docx"
      : ".xlsx";

    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const middleName = faker.helpers.maybe(() => faker.person.middleName(), {
      probability: 0.6,
    });
    const suffix = faker.helpers.maybe(() => faker.person.suffix(), {
      probability: 0.2,
    });

    return {
      id: faker.string.uuid(),
      planId:
        faker.helpers.maybe(() => faker.string.uuid(), { probability: 0.3 }) ??
        null,
      title: faker.lorem.sentence({ min: 3, max: 8 }),
      description:
        faker.helpers.maybe(() => faker.lorem.sentence(), {
          probability: 0.7,
        }) ?? null,
      type,
      fileUrl: faker.internet.url(),
      fileName: `${faker.lorem.slug()}-${type}${extension}`,
      fileSize: faker.number.int({ min: 50000, max: 5000000 }),
      mimeType,
      uploadedBy: faker.string.uuid(),
      status: faker.helpers.arrayElement(statuses),
      tags: faker.helpers.maybe(
        () =>
          faker.helpers.arrayElements(
            ["2024", "quarterly", "annual", "gender-audit", "compliance"],
            { min: 1, max: 3 }
          ),
        { probability: 0.6 }
      ),
      createdAt: faker.date.past({ years: 1 }),
      updatedAt: faker.date.recent({ days: 30 }),
      uploader: {
        id: faker.number.int({ min: 1, max: 1000 }),
        email: faker.internet.email({ firstName }).toLowerCase(),
        firstName,
        middleName: middleName ?? null,
        lastName,
        suffix: suffix ?? null,
        status: faker.helpers.arrayElement([
          "Active",
          "Inactive",
          "Invited",
          "Suspended",
        ]),
        roleName: faker.helpers.arrayElement([
          "GAD Head",
          "Secretariat",
          "Tech Work Group",
          "Executive Committee",
          "Chairperson",
        ]),
        createdAt: faker.date.past({ years: 2 }),
        updatedAt: faker.date.recent({ days: 10 }),
      },
    };
  });
};

interface DocumentsGridProps {
  filter?: "all" | "report" | "plan" | "assessment" | "archived";
}

export function DocumentsGrid({ filter = "all" }: DocumentsGridProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(
    null
  );
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);

  useEffect(() => {
    // Generate mock data
    const mockData = generateMockDocuments(25);

    // Filter data based on filter prop
    let filteredData = mockData;
    if (filter === "archived") {
      filteredData = mockData.filter((doc) => doc.status === "archived");
    } else if (filter !== "all") {
      filteredData = mockData.filter(
        (doc) => doc.type === filter && doc.status === "active"
      );
    } else {
      filteredData = mockData.filter((doc) => doc.status === "active");
    }

    setDocuments(filteredData);
  }, [filter]);

  const getFileIcon = (mimeType: string) => {
    if (mimeType.includes("pdf"))
      return <FileText className="h-12 w-12 text-red-500" />;
    if (mimeType.includes("spreadsheet") || mimeType.includes("excel"))
      return <FileSpreadsheet className="h-12 w-12 text-green-500" />;
    return <File className="h-12 w-12 text-blue-500" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const typeConfig = {
    report: {
      label: "Report",
      className:
        "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
    },
    plan: {
      label: "Plan",
      className:
        "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300",
    },
    assessment: {
      label: "Assessment",
      className:
        "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
    },
    policy: {
      label: "Policy",
      className:
        "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
    },
    other: {
      label: "Other",
      className:
        "bg-gray-100 text-gray-800 dark:bg-gray-950 dark:text-gray-300",
    },
  };

  const handleView = (doc: Document) => {
    setSelectedDocument(doc);
    setShowViewDialog(true);
  };

  const handleEdit = (doc: Document) => {
    setSelectedDocument(doc);
    setShowEditDialog(true);
  };

  const handleDownload = (doc: Document) => {
    toast.success("Downloading document...");
    window.open(doc.fileUrl, "_blank");
  };

  // Filter documents based on search query
  const filteredDocuments = documents.filter(
    (doc) =>
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Grid */}
      {filteredDocuments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <FileText className="h-16 w-16 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold">No documents found</h3>
          <p className="text-sm text-muted-foreground mt-2">
            {searchQuery
              ? "Try adjusting your search query"
              : "Upload your first document to get started"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredDocuments.map((doc) => {
            const typeLabel = typeConfig[doc.type as keyof typeof typeConfig];

            return (
              <Card
                key={doc.id}
                className="group relative overflow-hidden hover:shadow-lg transition-shadow duration-200"
              >
                <div className="p-4">
                  {/* File Icon */}
                  <div className="flex items-center justify-between mb-3">
                    {getFileIcon(doc.mimeType)}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleView(doc)}>
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDownload(doc)}>
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleEdit(doc)}>
                          Edit
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  {/* Title */}
                  <h3 className="font-semibold text-sm line-clamp-2 mb-2 min-h-[2.5rem]">
                    {doc.title}
                  </h3>

                  {/* Type Badge */}
                  <div className="mb-3">
                    <Badge variant="outline" className={typeLabel.className}>
                      {typeLabel.label}
                    </Badge>
                  </div>

                  {/* Description */}
                  {doc.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                      {doc.description}
                    </p>
                  )}

                  {/* Meta Info */}
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <p className="truncate">{doc.fileName}</p>
                    <p>{formatFileSize(doc.fileSize)}</p>
                    <p>{format(new Date(doc.createdAt), "MMM dd, yyyy")}</p>
                  </div>

                  {/* Tags */}
                  {doc.tags && doc.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {doc.tags.slice(0, 3).map((tag, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="text-xs"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Dialogs */}
      {selectedDocument && (
        <>
          <ViewDocumentDialog
            document={selectedDocument}
            open={showViewDialog}
            onOpenChange={setShowViewDialog}
          />
          <EditDocumentDialog
            document={selectedDocument}
            open={showEditDialog}
            onOpenChange={setShowEditDialog}
          />
        </>
      )}
    </>
  );
}
