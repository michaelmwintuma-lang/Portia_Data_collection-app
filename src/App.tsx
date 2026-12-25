import { useState } from 'react';
import { Layout } from './components/Layout';
import { HomePage } from './components/HomePage';
import { Form1Worker } from './forms/Form1Worker';
import { Form2Observation } from './forms/Form2Observation';
import { Form3Facility } from './forms/Form3Facility';
import { Form4Department } from './forms/Form4Department';
import { ResearcherAuthGate } from './components/ResearcherAuthGate';
import { Dashboard } from './components/Dashboard';
import { DataRecords } from './components/DataRecords';
import { ExportData } from './components/ExportData';
import { SettingsView } from './components/SettingsView';
import type { RouteView } from './types/research';

export function App() {
  const [view, setView] = useState<RouteView>('home');

  return (
    <Layout currentView={view} onNavigate={setView}>
      {view === 'home' && <HomePage onSelectForm={setView} />}
      {view === 'form1' && <Form1Worker />}
      {view === 'form2' && <Form2Observation />}
      {view === 'form3' && <Form3Facility />}
      {view === 'form4' && <Form4Department />}
      {view === 'dashboard' && (
        <ResearcherAuthGate>
          {(dataset, refresh) => <Dashboard dataset={dataset} onRefresh={refresh} />}
        </ResearcherAuthGate>
      )}
      {view === 'records' && (
        <ResearcherAuthGate>
          {(dataset, refresh) => <DataRecords dataset={dataset} onRefresh={refresh} />}
        </ResearcherAuthGate>
      )}
      {view === 'export' && (
        <ResearcherAuthGate>
          {(dataset) => <ExportData dataset={dataset} />}
        </ResearcherAuthGate>
      )}
      {view === 'settings' && <SettingsView />}
    </Layout>
  );
}

export default App;
