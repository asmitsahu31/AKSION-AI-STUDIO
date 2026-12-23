"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useUser } from "@clerk/nextjs";
import { getUserCredits } from "@/actions/user.action";

type CreditsContextType = {
  credits: number;
  setCredits: (credits: number) => void;
  fetchCredits: () => Promise<void>;
};

const CreditsContext = createContext<CreditsContextType>({
  credits: 0,
  setCredits: () => {},
  fetchCredits: async () => {},
});

export const useCredits = () => useContext(CreditsContext);

export const CreditsProvider = ({ children }: { children: ReactNode }) => {
  const [credits, setCredits] = useState<number>(10);
  const { user, isLoaded } = useUser();

  const fetchCredits = async () => {
    if (user?.id) {
      const dbCredits = await getUserCredits(user.id);
      setCredits(dbCredits);
    }
  };

  useEffect(() => {
    if (isLoaded && user) {
      fetchCredits();
    }
  }, [user, isLoaded]);

  return (
    <CreditsContext.Provider value={{ credits, setCredits, fetchCredits }}>
      {children}
    </CreditsContext.Provider>
  );
};
