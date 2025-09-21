export enum ServiceStatus {
  STOPPED = 'Stopped',
  STARTING = 'Starting',
  RUNNING = 'Running',
  STOPPING = 'Stopping',
  ERROR = 'Error',
}

export interface ServiceConfig {
  name: string;
  description: string;
  dependsOn: string[];
  port?: number;
  openUrlWhenReady?: string;
  openUrlLabel?: string;
  type: 'process' | 'windowsService';
  start?: {
    command: string;
    args: string[];
    cwd: string;
  };
}

export interface ServiceState {
  config: ServiceConfig;
  status: ServiceStatus;
}
