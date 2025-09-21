import React, { useState, useMemo } from 'react';
import { ServiceState, ServiceStatus } from '../types.js';
import { Console } from './Console.js';
import { StatusIndicator } from './StatusIndicator.js';
import { PlayIcon, StopIcon, TerminalIcon, SparklesIcon, ChevronDownIcon, ExternalLinkIcon, QuestionMarkCircleIcon } from './icons.js';
import { GeminiTroubleshooter } from './GeminiTroubleshooter.js';

interface ServiceCardProps {
  service: ServiceState;
  onStart: () => void;
  onStop: () => void;
  logs: string[];
}

const ActionButton: React.FC<{
  onClick?: () => void;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
  className?: string;
}> = ({ onClick, disabled, title, children, className = '' }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`flex items-center gap-1.5 px-3 py-1.5 bg-gray-700/50 rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm ${className}`}
    title={title}
  >
    {children}
  </button>
);


export const ServiceCard: React.FC<ServiceCardProps> = ({ service, onStart, onStop, logs }) => {
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);
  const [isTroubleshooterOpen, setIsTroubleshooterOpen] = useState(false);
  
  const { config, status } = service;
  const isRunning = status === ServiceStatus.RUNNING;
  const isStopped = status === ServiceStatus.STOPPED;
  const isTransitioning = status === ServiceStatus.STARTING || status === ServiceStatus.STOPPING;

  const cardClasses = useMemo(() => {
    const base = "bg-card-bg/80 backdrop-blur-sm rounded-xl border transition-all duration-500 p-4 flex flex-col";
    if (isRunning) {
      return `${base} border-accent-periwinkle shadow-glow-periwinkle`;
    }
    return `${base} border-border-color`;
  }, [isRunning]);

  const handleOpenUrl = () => {
    if (config.openUrlWhenReady) {
      window.open(config.openUrlWhenReady, '_blank');
    }
  };

  return (
    <div className={cardClasses}>
      <div className="grid grid-cols-[1fr_auto] gap-4 items-start">
        <div>
            <div className="flex items-center gap-3">
                 <StatusIndicator status={status} />
                 <h2 className="text-lg font-bold text-text-primary">{config.name}</h2>
            </div>
            <p className="text-sm text-text-secondary mt-1">{config.description}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-end">
            <ActionButton
                onClick={onStart}
                disabled={!isStopped}
                title="Start Service"
                className="hover:bg-green-600/80"
            >
                <PlayIcon className="w-4 h-4"/>
                <span>Start</span>
            </ActionButton>
            <ActionButton
                onClick={onStop}
                disabled={isStopped || isTransitioning}
                title="Stop Service"
                className="hover:bg-red-600/80"
            >
                <StopIcon className="w-4 h-4"/>
                <span>Stop</span>
            </ActionButton>
             {config.openUrlWhenReady && (
                <div className="flex items-center gap-1.5">
                  <ActionButton
                      onClick={handleOpenUrl}
                      disabled={!isRunning}
                      title={`Open ${config.openUrlLabel || 'UI'}`}
                      className="hover:bg-blue-600/80"
                  >
                      <ExternalLinkIcon className="w-4 h-4" />
                      <span>{config.openUrlLabel || 'UI'}</span>
                  </ActionButton>
                  {config.name === 'PostgreSQL 17' && (
                    <div title="pgAdmin requires the master password you created during its setup.">
                        <QuestionMarkCircleIcon className="w-5 h-5 text-text-secondary cursor-help" />
                    </div>
                  )}
                </div>
            )}
        </div>
      </div>
      
      <div className="mt-4 pt-4 border-t border-border-color flex items-center justify-between">
          <button
            onClick={() => setIsConsoleOpen(!isConsoleOpen)}
            className="flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary"
          >
            <TerminalIcon className="w-5 h-5" />
            <span>Console</span>
            <ChevronDownIcon className={`w-5 h-5 transition-transform ${isConsoleOpen ? 'rotate-180' : ''}`}/>
          </button>
          <button
             onClick={() => setIsTroubleshooterOpen(true)}
             className="flex items-center gap-2 text-sm text-accent-periwinkle hover:opacity-80 transition-opacity"
          >
              <SparklesIcon className="w-5 h-5" />
              <span>Troubleshoot with AI</span>
          </button>
      </div>

      {isConsoleOpen && <Console logs={logs} />}

      {isTroubleshooterOpen && (
        <GeminiTroubleshooter
          serviceName={config.name}
          logs={logs}
          onClose={() => setIsTroubleshooterOpen(false)}
        />
      )}
    </div>
  );
};