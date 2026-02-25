// Utility functions for chat

export const formatTime = (date: Date | string): string => {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diffInHours = (now.getTime() - dateObj.getTime()) / (1000 * 60 * 60);

  if (diffInHours < 24) {
    return dateObj.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } else if (diffInHours < 48) {
    return "Yesterday";
  } else {
    return dateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  }
};

export const getInitials = (firstName: string, lastName: string): string => {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
};

export const getRoleLabel = (role?: string | null): string => {
  if (!role) return "User";

  const roleMap: Record<string, string> = {
    gad_head: "GAD Head",
    secretariat: "Secretariat",
    tech_work_group: "Tech Group",
    executive_committee: "Executive",
    chairperson: "Chairperson",
  };
  return roleMap[role] || role;
};
