import React, { createContext, useContext, useState, ReactNode } from "react";

interface AppContextType {
  composeVisible: boolean;
  setComposeVisible: (v: boolean) => void;
  editingPostId: number | null;
  setEditingPostId: (id: number | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [composeVisible, setComposeVisible] = useState(false);
  const [editingPostId, setEditingPostId] = useState<number | null>(null);

  return (
    <AppContext.Provider
      value={{ composeVisible, setComposeVisible, editingPostId, setEditingPostId }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
}
