import { Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import ControlTowerPage from './pages/P2ControlTower';
import DemandPage       from './pages/Demand';
import SopWorkspacePage from './pages/SopWorkspace';
import ConsensusPage    from './pages/Consensus';
import WhatIfPage       from './pages/P2WhatIf';
import MonitoringPage   from './pages/P2Monitoring';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<AppShell />}>
        <Route index element={<ControlTowerPage />} />
        <Route path="demand"     element={<DemandPage />} />
        <Route path="sop"        element={<SopWorkspacePage />} />
        <Route path="consensus"  element={<ConsensusPage />} />
        <Route path="what-if"    element={<WhatIfPage />} />
        <Route path="monitoring" element={<MonitoringPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
