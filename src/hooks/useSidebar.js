import { useContext } from "react";
import { SidebarContext } from "context/SidebarContext";

const useSidebar = () => {
  const ctx = useContext(SidebarContext);
  if (!ctx) throw new Error("useSidebar must be used inside a <SidebarProvider>");
  return ctx;
};

export default useSidebar;
