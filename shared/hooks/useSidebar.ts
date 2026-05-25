// features/sidebar/useSidebar.ts
import { useState } from "react";

export const useSidebar = (onNavigate?: (id: string) => void) => {
  const [activeId, setActiveId] = useState<string>("");

  const handleNav = (id: string) => {
    setActiveId(id);
    onNavigate?.(id);
  };

  return { activeId, handleNav };
};