import React, { useMemo } from 'react';
import { ServiceStatus } from '../types.js';

interface StatusIndicatorProps {
  status: ServiceStatus;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status }) => {
  const { color, text, pulse } = useMemo(() => {
    switch (status) {
      case ServiceStatus.RUNNING:
        return { color: 'bg-green-500', text: 'Running', pulse: false };
      case ServiceStatus.STARTING:
        return { color: 'bg-yellow-500', text: 'Starting', pulse: true };
      case ServiceStatus.STOPPING:
        return { color: 'bg-yellow-500', text: 'Stopping', pulse: true };
      case ServiceStatus.ERROR:
        return { color: 'bg-red-500', text: 'Error', pulse: false };
      case ServiceStatus.STOPPED:
      default:
        return { color: 'bg-gray-500', text: 'Stopped', pulse: false };
    }
  }, [status]);

  return (
    <div className="flex items-center gap-2">
      <div className="relative flex h-3 w-3">
        <span className={`absolute inline-flex h-full w-full rounded-full ${color} opacity-75 ${pulse ? 'animate-ping' : ''}`}></span>
        <span className={`relative inline-flex rounded-full h-3 w-3 ${color}`}></span>
      </div>
      <span className={`text-sm font-medium ${status === ServiceStatus.RUNNING ? 'text-green-400' : 'text-text-secondary'}`}>{text}</span>
    </div>
  );
};