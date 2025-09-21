import React, { useEffect, useRef } from 'react';

interface ConsoleProps {
  logs: string[];
}

export const Console: React.FC<ConsoleProps> = ({ logs }) => {
  const consoleEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="mt-4 bg-console-bg rounded-lg border border-border-color p-3 h-48 overflow-y-auto">
      <pre className="text-sm font-mono text-text-secondary whitespace-pre-wrap break-all text-[15px]">
        {logs.length > 0 ? logs.join('\n') : 'Console output will appear here...'}
        <div ref={consoleEndRef} />
      </pre>
    </div>
  );
};