import React, { createContext, useState, useCallback, useMemo } from "react";

export const SidebarContext = createContext(null);

export const SidebarProvider = ({ children }) => {
  // Collapsed = desktop icon-only mode. MobileOpen = slide-over on small screens.
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const toggleCollapsed = useCallback(() => setIsCollapsed((v) => !v), []);
  const toggleMobile = useCallback(() => setIsMobileOpen((v) => !v), []);
  const closeMobile = useCallback(() => setIsMobileOpen(false), []);

  const value = useMemo(
    () => ({ isCollapsed, isMobileOpen, toggleCollapsed, toggleMobile, closeMobile }),
    [isCollapsed, isMobileOpen, toggleCollapsed, toggleMobile, closeMobile]
  );

  return <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>;
};
