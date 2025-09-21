import React from 'react';
import { Header } from './components/Header.js';
import { DashboardControls } from './components/DashboardControls.js';
import { ServiceCard } from './components/ServiceCard.js';
import { useServiceManager } from './hooks/useServiceManager.js';
import { useWebSocketLogs } from './hooks/useWebSocketLogs.js';
import GalaxyBackground from './components/GalaxyBackground.js';

const App: React.FC = () => {
  const {
    services,
    startService,
    stopService,
    startAll,
    stopAll,
  } = useServiceManager();

  const logs = useWebSocketLogs();

  return (
    <>
      <GalaxyBackground />
      <div className="min-h-screen text-text-primary p-4 sm:p-6 md:p-8 relative z-10">
        <div className="max-w-7xl mx-auto">
          <Header />
          <DashboardControls onStartAll={startAll} onStopAll={stopAll} />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
            {services.map((service) => (
              <ServiceCard
                key={service.config.name}
                service={service}
                onStart={() => startService(service.config.name)}
                onStop={() => stopService(service.config.name)}
                logs={logs[service.config.name] || []}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default App;