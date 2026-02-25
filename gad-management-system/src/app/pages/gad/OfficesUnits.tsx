import OfficeUnitTable from "@/app/_features/gad/offices/offices-unit-table";

const OfficesUnits = () => {
  return (
    <div className="container mx-auto">
      <div className="flex items-center justify-between my-2">
        <div className="flex flex-col">
          <h1 className="text-lg font-bold text-primary font-poppin dark:text-white">
            Offices & Units
          </h1>
          <p className="text-muted-foreground">
            Manage organizational offices and units here.
          </p>
        </div>

        <div className="flex items-center gap-2"></div>
      </div>
      <div>
        <OfficeUnitTable />
      </div>
    </div>
  );
};

export default OfficesUnits;
