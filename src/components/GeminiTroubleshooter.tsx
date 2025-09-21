import React, { useState, useEffect } from 'react';
import { getTroubleshootingHelp } from '../services/geminiService.js';
import { SparklesIcon } from './icons.js';

interface GeminiTroubleshooterProps {
  serviceName: string;
  logs: string[];
  onClose: () => void;
}

export const GeminiTroubleshooter: React.FC<GeminiTroubleshooterProps> = ({ serviceName, logs, onClose }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [advice, setAdvice] = useState('');

  useEffect(() => {
    const fetchAdvice = async () => {
      setIsLoading(true);
      const result = await getTroubleshootingHelp(serviceName, logs);
      setAdvice(result);
      setIsLoading(false);
    };

    fetchAdvice();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serviceName, logs]);

  return (
    <div 
        className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50"
        onClick={onClose}
    >
      <div 
        className="bg-card-bg/90 backdrop-blur-md rounded-lg shadow-xl w-full max-w-2xl border border-border-color p-6 m-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2 text-text-primary">
            <SparklesIcon className="w-6 h-6 text-accent-periwinkle"/>
            AI Troubleshooter
          </h2>
          <button onClick={onClose} className="text-text-secondary hover:text-text-primary text-2xl leading-none">&times;</button>
        </div>

        <div className="bg-console-bg p-4 rounded-md min-h-[200px]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-full text-text-secondary">
               <svg className="animate-spin h-8 w-8 text-accent-periwinkle" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="mt-4">Analyzing logs and preparing suggestions...</p>
            </div>
          ) : (
            <div 
              className="prose prose-invert prose-sm max-w-none text-text-primary" 
              dangerouslySetInnerHTML={{ __html: advice.replace(/\n/g, '<br />') }}
            />
          )}
        </div>
        <div className="text-right mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-accent-periwinkle/80 hover:bg-accent-periwinkle text-white font-semibold rounded-md transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};