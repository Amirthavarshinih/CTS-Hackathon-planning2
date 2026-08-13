import React, { createContext, useContext, useState } from 'react';

// §24.1 — active scenario (for What-If engine).
// When isActive=true, API hooks pass scenarioId to their requests,
// triggering the P2→P1 cascade with the scenario's adjustments.

interface ScenarioContextValue {
  scenarioId: number | null;
  scenarioName: string | null;
  isActive: boolean;
  setScenario: (id: number, name: string) => void;
  clearScenario: () => void;
}

const ScenarioContext = createContext<ScenarioContextValue | null>(null);

export function ScenarioProvider({ children }: { children: React.ReactNode }) {
  const [scenarioId, setScenarioId] = useState<number | null>(null);
  const [scenarioName, setScenarioName] = useState<string | null>(null);

  return (
    <ScenarioContext.Provider
      value={{
        scenarioId,
        scenarioName,
        isActive: scenarioId !== null,
        setScenario: (id, name) => {
          setScenarioId(id);
          setScenarioName(name);
        },
        clearScenario: () => {
          setScenarioId(null);
          setScenarioName(null);
        },
      }}
    >
      {children}
    </ScenarioContext.Provider>
  );
}

export function useScenario(): ScenarioContextValue {
  const ctx = useContext(ScenarioContext);
  if (!ctx) {
    throw new Error('useScenario must be used within a ScenarioProvider');
  }
  return ctx;
}
