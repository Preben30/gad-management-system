import GADPlanTable from "@/app/_features/gad/plan/plan-table";
import AddNewPlanForm from "@/app/_features/gad/plan/add/add";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Bot, Settings } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const GadPlans = () => {
  const navigate = useNavigate();
  const [dialogContent, setDialogContent] = useState<React.ReactNode | null>(
    null
  );
  const handleAddClick = () => {
    setDialogContent(<AddNewPlanForm />);
  };

  const handleAIGenerateClick = () => {
    navigate("/gad/ai-generate");
  };

  const handleBudgetSettingsClick = () => {
    navigate("/gad/budget");
  };

  return (
    <div className="container mx-auto">
      <div className="flex items-center justify-between my-2">
        <div className="flex flex-col">
          <h1 className="text-lg font-bold text-primary font-poppin dark:text-white">
            GAD Budget Plans
          </h1>
          <p className="text-muted-foreground">
            Manage your budget plans here.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleBudgetSettingsClick}>
            <Settings className="mr-2 h-4 w-4" />
            Budget Settings
          </Button>
          <Dialog>
            <DialogTrigger asChild onClick={handleAddClick}>
              {/* <Button
                size="sm"
                variant="default"
                className="text-white flex items-center gap-2"
              >
                Add Budget Plan
                <Plus size={18} />
              </Button> */}
            </DialogTrigger>
            {dialogContent && <DialogContent>{dialogContent}</DialogContent>}
          </Dialog>
          <Button onClick={handleAIGenerateClick}>
            <Bot className="mr-2 h-4 w-4" />
            GAD Plan and Budget
          </Button>
        </div>
      </div>
      <div>
        {" "}
        <div>
          <GADPlanTable />
        </div>
      </div>
    </div>
  );
};

export default GadPlans;
