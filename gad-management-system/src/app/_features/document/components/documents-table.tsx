import { useEffect, useState } from "react";
import { DataTable } from "@/components/data-table/data-table";
import { Document } from "@/app/schema";
import { faker } from "@faker-js/faker";
import { columns, DocumentTableToolbar } from ".";

faker.seed(10);

// Mock data generator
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

interface DocumentsTableProps {
  filter?: "all" | "report" | "plan" | "assessment" | "archived";
}

export function DocumentsTable({ filter = "all" }: DocumentsTableProps) {
  const [documents, setDocuments] = useState<Document[]>([]);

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

    // TODO: Replace with actual API call
    // async function fetchDocuments() {
    //   try {
    //     const res = await axios.get(
    //       `${import.meta.env.VITE_PUBLIC_API_URL}/api/documents`,
    //       { withCredentials: true, params: { filter } }
    //     );
    //     setDocuments(res.data);
    //   } catch (error) {
    //     console.error("Error fetching documents:", error);
    //   }
    // }
    // fetchDocuments();
  }, [filter]);

  return (
    <DataTable
      columns={columns}
      data={documents}
      ToolbarComponent={DocumentTableToolbar}
    />
  );
}
