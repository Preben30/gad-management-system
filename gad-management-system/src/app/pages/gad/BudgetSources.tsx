import BudgetSourcesTable from "@/app/_features/gad/sources/sources-table";

const BudgetSources = () => {
  return (
    <div className="container mx-auto">
      <div className="flex items-center justify-between my-2">
        <div className="flex flex-col">
          <h1 className="text-lg font-bold text-primary font-poppin dark:text-white">
            Budget Sources
          </h1>
          <p className="text-muted-foreground">
            Manage your budget sources here.
          </p>
        </div>

        <div className="flex items-center gap-2"></div>
      </div>
      <div>
        {" "}
        <div>
          <BudgetSourcesTable />
        </div>
      </div>
    </div>
  );
};

export default BudgetSources;
