import { useState, useEffect, useCallback } from 'react';
import { ServiceState, ServiceStatus, ServiceConfig } from '../types.js';

export const useServiceManager = () => {
  const [services, setServices] = useState<ServiceState[]>([]);

  const fetchServices = useCallback(async () => {
    try {
      const response = await fetch('/api/services');
      const config: ServiceConfig[] = await response.json();
      setServices(config.map(c => ({ config: c, status: ServiceStatus.STOPPED })));
    } catch (error) {
      console.error("Failed to fetch services config:", error);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const setServiceStatus = useCallback((serviceName: string, status: ServiceStatus) => {
    setServices((prevServices) =>
      prevServices.map((s) =>
        s.config.name === serviceName ? { ...s, status } : s
      )
    );
  }, []);

  const startService = useCallback(async (serviceName: string) => {
    try {
      setServiceStatus(serviceName, ServiceStatus.STARTING);
      const response = await fetch(`/api/services/${serviceName}/start`, { method: 'POST' });
      if (!response.ok) {
        throw new Error(`Failed to start service ${serviceName}`);
      }
    } catch (error) {
      console.error(error);
      setServiceStatus(serviceName, ServiceStatus.ERROR);
    }
  }, [setServiceStatus]);

  const stopService = useCallback(async (serviceName: string) => {
    try {
      setServiceStatus(serviceName, ServiceStatus.STOPPING);
      const response = await fetch(`/api/services/${serviceName}/stop`, { method: 'POST' });
      if (!response.ok) {
        throw new Error(`Failed to stop service ${serviceName}`);
      }
      setServiceStatus(serviceName, ServiceStatus.STOPPED);
    } catch (error) {
      console.error(error);
      setServiceStatus(serviceName, ServiceStatus.ERROR);
    }
  }, [setServiceStatus]);
    
  const startAll = useCallback(() => {
    services.forEach((s, index) => {
      setTimeout(() => {
        if(s.status === ServiceStatus.STOPPED) {
          startService(s.config.name);
        }
      }, index * 1000); 
    });
  }, [services, startService]);

  const stopAll = useCallback(() => {
    [...services].reverse().forEach((s, index) => {
      setTimeout(() => {
        if(s.status !== ServiceStatus.STOPPED) {
          stopService(s.config.name);
        }
      }, index * 500);
    });
  }, [services, stopService]);

  useEffect(() => {
    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsHost = window.location.host;
    const ws = new WebSocket(`${wsProtocol}//${wsHost}/ws`);
    
    ws.onmessage = (event) => {
      try {
        const { serviceName, log } = JSON.parse(event.data);
        const service = services.find(s => s.config.name === serviceName);
        if (!service) return;

        const currentStatus = services.find(s => s.config.name === serviceName)?.status;

        if (log.includes('Process exited')) {
          if(currentStatus !== ServiceStatus.STOPPED) setServiceStatus(serviceName, ServiceStatus.STOPPED);
        } else if (log.toLowerCase().includes('error') || log.toLowerCase().includes('failed')) {
           if(currentStatus !== ServiceStatus.ERROR) setServiceStatus(serviceName, ServiceStatus.ERROR);
        } else if (log.includes('[ready]') || log.includes('Application startup complete') || log.includes('Uvicorn running on') || log.includes('Running on local URL')) {
           if(currentStatus !== ServiceStatus.RUNNING) setServiceStatus(serviceName, ServiceStatus.RUNNING);
        }
      } catch (e) {
        console.error('Error processing WebSocket message:', e);
      }
    };

    return () => {
      ws.close();
    };
  }, [setServiceStatus, services]);

  return { services, startService, stopService, startAll, stopAll };
};