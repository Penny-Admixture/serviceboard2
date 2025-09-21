import { useState, useEffect } from 'react';

interface LogState {
  [key: string]: string[];
}

export const useWebSocketLogs = () => {
  const [logs, setLogs] = useState<LogState>({});

  useEffect(() => {
    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsHost = window.location.host;
    const ws = new WebSocket(`${wsProtocol}//${wsHost}/ws`);

    ws.onopen = () => {
      console.log('WebSocket connection established for logs.');
    };

    ws.onmessage = (event) => {
      try {
        const { serviceName, log } = JSON.parse(event.data);
        if (serviceName && log) {
          setLogs((prevLogs) => {
            const serviceLogs = prevLogs[serviceName] ? [...prevLogs[serviceName], log] : [log];
            if (serviceLogs.length > 200) {
              serviceLogs.splice(0, serviceLogs.length - 100);
            }
            return { ...prevLogs, [serviceName]: serviceLogs };
          });
        }
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    ws.onclose = () => {
      console.log('WebSocket connection closed.');
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    return () => {
      ws.close();
    };
  }, []);

  return logs;
};