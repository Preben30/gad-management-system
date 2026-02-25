import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  Package,
  UserCog,
} from "lucide-react";

type Submenu = {
  href: string;
  label: string;
  active: boolean;
};

type Menu = {
  href: string;
  label: string;
  active: boolean;
  icon: any;
  submenus: Submenu[];
};

type Group = {
  groupLabel: string;
  menus: Menu[];
};

export function getMenuList(pathname: string, userRole: string): Group[] {
  const isGadHead = userRole === "GAD Head";
  const isSecretariat = userRole === "Secretariat";
  const isTechWorkGroup = userRole === "Tech Work Group";
  const isExecutiveCommittee = userRole === "Executive Committee";
  const isChairperson = userRole === "Chairperson";

  // Define GAD submenus based on role
  const gadSubmenus: Submenu[] = [];

  // Plans and Budget - All roles can view
  gadSubmenus.push({
    href: "/gad/plans",
    label: "Plans and Budget",
    active: pathname.includes("/gad/plans"),
  });

  // AI Generate - Tech Work Group, Executive Committee, Chairperson
  if (isTechWorkGroup || isExecutiveCommittee || isChairperson) {
    gadSubmenus.push({
      href: "/gad/ai-generate",
      label: "AI Generate",
      active: pathname.includes("/gad/ai-generate"),
    });
  }

  // Report Automation - GAD Head, Tech Work Group, Secretariat
  if (isGadHead || isTechWorkGroup || isSecretariat) {
    gadSubmenus.push({
      href: "/gad/reports",
      label: "Reports",
      active: pathname.includes("/gad/reports"),
    });
  }

  // Review - GAD Head, Executive Committee, Chairperson (those who approve)
  if (isGadHead || isExecutiveCommittee || isChairperson) {
    gadSubmenus.push({
      href: "/gad/review",
      label: "Review & Approval",
      active: pathname.includes("/gad/review"),
    });
  }

  // Budget Sources - GAD Head, Secretariat, Tech Work Group
  if (isGadHead || isSecretariat || isTechWorkGroup) {
    // Budget Settings removed - now accessible from GAD Plans page
    gadSubmenus.push({
      href: "/gad/budget-sources",
      label: "Budget Sources",
      active: pathname.includes("/gad/budget-sources"),
    });
  }

  // Offices and Units - GAD Head, Secretariat, Tech Work Group
  if (isGadHead || isSecretariat || isTechWorkGroup) {
    gadSubmenus.push({
      href: "/gad/offices-units",
      label: "Offices and Units",
      active: pathname.includes("/gad/offices-units"),
    });
  }

  // Agencies - GAD Head, Secretariat, Tech Work Group
  if (isGadHead || isSecretariat || isTechWorkGroup) {
    gadSubmenus.push({
      href: "/gad/agencies",
      label: "Agencies",
      active: pathname.includes("/gad/agencies"),
    });
  }

  // // Personnel Management - GAD Head, Secretariat, Tech Work Group
  // if (isGadHead || isSecretariat || isTechWorkGroup) {
  //   gadSubmenus.push({
  //     href: "/gad/personnel",
  //     label: "Personnel",
  //     active: pathname.includes("/gad/personnel"),
  //   });
  // }

  // PS Attribution - GAD Head, Secretariat, Tech Work Group
  if (isGadHead || isSecretariat || isTechWorkGroup) {
    gadSubmenus.push({
      href: "/gad/ps-attribution",
      label: "PS Attribution",
      active: pathname.includes("/gad/ps-attribution"),
    });
  }

  // Events - GAD Head, Secretariat, Tech Work Group
  if (isGadHead || isSecretariat || isTechWorkGroup) {
    gadSubmenus.push({
      href: "/gad/events",
      label: "Events",
      active:
        pathname.includes("/gad/events") &&
        !pathname.includes("/gad/my-event-attendances"),
    });
  }

  // My Event Attendances - All roles (personal view)
  gadSubmenus.push({
    href: "/gad/my-event-attendances",
    label: "My Attendances",
    active: pathname.includes("/gad/my-event-attendances"),
  });

  // Assessment & Surveys - GAD Head, Tech Work Group, Secretariat
  if (isGadHead || isTechWorkGroup || isSecretariat) {
    gadSubmenus.push({
      href: "/gad/assessments",
      label: "Assessments & Surveys",
      active: pathname.includes("/gad/assessments"),
    });
  }

  // Prescriptive Analytics - GAD Head, Tech Work Group, Executive Committee, Chairperson
  if (isGadHead || isTechWorkGroup || isExecutiveCommittee || isChairperson) {
    gadSubmenus.push({
      href: "/gad/analytics",
      label: "Analytics",
      active: pathname.includes("/gad/analytics"),
    });
  }

  return [
    {
      groupLabel: "General",
      menus: [
        {
          href: "/",
          label: "Dashboard",
          active: pathname === "/",
          icon: LayoutDashboard,
          submenus: [],
        },
        // Users - Tech Work Group only (System Administration)
        isTechWorkGroup && {
          href: "/users",
          label: "Users",
          active: pathname.includes("/users"),
          icon: Users,
          submenus: [],
        },
        // Documents - Secretariat, GAD Head
        // (isSecretariat || isGadHead) && {
        //   href: "/documents",
        //   label: "Documents",
        //   active: pathname.includes("/documents"),
        //   icon: NotebookText,
        //   submenus: [],
        // },
        // Communications - All roles (for collaboration and coordination)
        {
          href: "/chats",
          label: "Communications",
          active: pathname.includes("/chats"),
          icon: ShoppingCart,
          submenus: [],
        },
        // GAD - All roles have access but with different submenus
        {
          href: "/gad",
          label: "GAD",
          active:
            pathname.includes("/gad") ||
            pathname.includes("/gad/plans") ||
            pathname.includes("/gad/activities") ||
            pathname.includes("/gad/review") ||
            pathname.includes("/gad/budget") ||
            pathname.includes("/gad/budget-sources") ||
            pathname.includes("/gad/offices-units") ||
            pathname.includes("/gad/agencies") ||
            pathname.includes("/gad/ai-generate") ||
            pathname.includes("/gad/report-automation") ||
            pathname.includes("/gad/ps-attribution") ||
            pathname.includes("/gad/events") ||
            pathname.includes("/gad/assessments") ||
            pathname.includes("/gad/analytics"),
          // pathname.includes("/gad/personnel") ||
          // pathname.includes("/gad/proposals") ||
          // pathname.includes("/gad/evaluation"),
          icon: Package,
          submenus: gadSubmenus,
        },
      ].filter(Boolean) as Menu[],
    },

    {
      groupLabel: "Other",
      menus: [
        {
          href: "/settings",
          label: "Settings",
          active:
            pathname === "/settings" ||
            pathname.includes("/settings/account") ||
            pathname.includes("/settings/appearance") ||
            pathname.includes("/settings/notifications") ||
            pathname.includes("/settings/display"),
          icon: UserCog,
          submenus: [
            {
              href: "/settings",
              label: "General",
              active: pathname === "/settings",
            },
            {
              href: "/settings/account",
              label: "Account",
              active: pathname.includes("/settings/account"),
            },
          ],
        },
        // {
        //   href: "/help-center",
        //   label: "Help Center",
        //   active: pathname.includes("/help-center"),
        //   icon: ChartLine,
        //   submenus: [],
        // },
      ].filter(Boolean) as Menu[],
    },
  ].filter(Boolean) as Group[];
}
