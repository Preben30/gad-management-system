import AgenciesTable from "@/app/_features/gad/agencies/agencies-table";

const Agency = () => {
  return (
    <div className="container mx-auto">
      <div className="flex items-center justify-between my-2">
        <div className="flex flex-col">
          <h1 className="text-lg font-bold text-primary font-poppin dark:text-white">
            Agencies
          </h1>
          <p className="text-muted-foreground">
            Manage GAD-related agencies here.
          </p>
        </div>

        <div className="flex items-center gap-2"></div>
      </div>
      <div>
        <AgenciesTable />
      </div>
    </div>
  );
};

export default Agency;
