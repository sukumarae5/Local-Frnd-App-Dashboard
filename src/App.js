import React from "react";
import { RouterProvider } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { ThemeProvider } from "context/ThemeContext";
import { SidebarProvider } from "context/SidebarContext";
import router from "routes";

function App() {
  return (
    <ThemeProvider>
      <SidebarProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
          }}
        />

        <RouterProvider router={router} />
      </SidebarProvider>
    </ThemeProvider>
  );
}

export default App;