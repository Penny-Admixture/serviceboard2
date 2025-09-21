import { ServiceConfig } from './types.js';

export const SERVICES_CONFIG: ServiceConfig[] = [
  {
    name: 'PostgreSQL 17',
    type: 'windowsService',
    description: "The main database server for roseglassdb. Note: pgAdmin requires its own master password set during installation.",
    dependsOn: [],
    openUrlWhenReady: 'http://127.0.0.1:5050',
    openUrlLabel: 'pgAdmin',
    start: {
      command: 'powershell',
      args: ['-Command', 'Start-Service', '-Name', 'postgresql-x64-17'],
      cwd: 'C:\\'
    }
  },
  {
    name: 'PostgREST',
    type: 'process',
    description: "Exposes a RESTful API from PostgreSQL. Ensure its config file uses the correct 'postgres' user password (old00old).",
    port: 3000,
    dependsOn: ['PostgreSQL 17'],
    start: {
      command: 'C:\\roseglass\\postgrest\\postgrest.exe',
      args: ['C:\\roseglass\\postgrest\\postgrest.conf'],
      cwd: 'C:\\roseglass\\postgrest'
    }
  },
  {
    name: 'Cloudflared',
    type: 'process',
    description: 'Creates a secure tunnel for public access.',
    dependsOn: ['PostgREST'],
    start: {
      command: 'C:\\Program Files\\cloudflared\\cloudflared.exe',
      args: ['tunnel', '--url', 'http://127.0.0.1:3000', '--edge-ip-version', 'auto', '--no-autoupdate'],
      cwd: 'C:\\Program Files\\cloudflared'
    }
  },
  {
    name: 'Embedding API (local-bge)',
    type: 'process',
    description: 'Provides text embedding models via a local API.',
    port: 8811,
    dependsOn: [],
    start: {
      command: 'C:\\Users\\llm_development\\local-bge\\server\\.venv\\Scripts\\python.exe',
      args: ['-m', 'uvicorn', 'server:app', '--host', '127.0.0.1', '--port', '8811'],
      cwd: 'C:\\Users\\llm_development\\local-bge\\server'
    }
  },
  {
    name: 'ComfyUI',
    type: 'process',
    description: 'A powerful and modular stable diffusion GUI and backend.',
    port: 8188,
    openUrlWhenReady: 'http://127.0.0.1:8188',
    openUrlLabel: 'UI',
    dependsOn: [],
    start: {
      command: 'C:\\Users\\llm_development\\comfy shell\\ComfyUI\\.venv\\Scripts\\python.exe',
      args: ['main.py'],
      cwd: 'C:\\Users\\llm_development\\comfy shell\\ComfyUI'
    }
  },
  {
    name: 'Roseglass ModelRunner',
    type: 'process',
    description: 'Gradio UI for downloading and managing Hugging Face models.',
    port: 7860,
    openUrlWhenReady: 'http://127.0.0.1:7860',
    openUrlLabel: 'UI',
    dependsOn: [],
    start: {
      command: 'C:\\roseglass\\roseglass-modelrunner\\.venv\\Scripts\\python.exe',
      args: ['hf_model_gui.py'],
      cwd: 'C:\\roseglass\\roseglass-modelrunner'
    }
  },
   {
    name: 'ChromaDB',
    type: 'process',
    description: 'Vector database from C:\\roseglass\\chromadb. Typically runs via uvicorn on port 8000.',
    port: 8000,
    openUrlWhenReady: 'http://127.0.0.1:8000',
    openUrlLabel: 'API',
    dependsOn: [],
    start: {
      command: 'C:\\Users\\llm_development\\chroma\\.venv\\Scripts\\python.exe',
      args: ['-m', 'uvicorn', 'chromadb.app:app', '--host', '127.0.0.1', '--port', '8000'],
      cwd: 'C:\\Users\\llm_development\\chroma'
    }
  },
  {
    name: 'Roseglass Audio Splitter',
    type: 'process',
    description: 'Launches a PowerShell GUI for splitting audio files.',
    dependsOn: [],
    start: {
      command: 'powershell',
      args: ['-ExecutionPolicy', 'Bypass', '-File', 'C:\\roseglass\\roseglass-audio-splitter\\split-audio-gui.ps1'],
      cwd: 'C:\\roseglass\\roseglass-audio-splitter'
    }
  },
];