'use client'

import React, { PropsWithChildren } from "react";
import { SupabaseProvider } from "@/providers/supabase-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";

const AppProvider = ({ children }: PropsWithChildren) => {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <SupabaseProvider>
        {children}
      </SupabaseProvider>
    </ThemeProvider>
  );
};
export default AppProvider;
