import React from 'react';
import { PlayIcon, StopIcon, CogIcon } from './icons.js';

interface DashboardControlsProps {
  onStartAll: () => void;
  onStopAll: () => void;
}

export const DashboardControls: React.FC<DashboardControlsProps> = ({
  onStartAll,
  onStopAll,
}) => {
  const handleEditConfig = () => {
    alert("Configuration is managed in the `src/constants.ts` file. Reload the app after making changes.");
  };

  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={onStartAll}
        className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-md transition-all duration-200 text-white font-semibold"
      >
        <PlayIcon className="w-5 h-5" />
        Start All
      </button>
      <button
        onClick={onStopAll}
        className="flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-md transition-all duration-200 text-white font-semibold"
      >
        <StopIcon className="w-5 h-5" />
        Stop All
      </button>
      <button
        onClick={handleEditConfig}
        className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-md transition-all duration-200 text-white font-semibold"
      >
        <CogIcon className="w-5 h-5" />
        Edit Config
      </button>
    </div>
  );
};