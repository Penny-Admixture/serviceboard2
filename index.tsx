import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import ReactDOM from 'react-dom/client';

// =========== TYPES ===========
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
}

export interface ServiceState {
  config: ServiceConfig;
  status: ServiceStatus;
}

// =========== ICONS ===========
type IconProps = React.SVGProps<SVGSVGElement>;

const PlayIcon: React.FC<IconProps> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 16 16" {...props}>
    <path d="m11.596 8.697-6.363 3.692c-.54.313-1.233-.066-1.233-.697V4.308c0-.63.692-1.01 1.233-.696l6.363 3.692a.802.802 0 0 1 0 1.393z" />
  </svg>
);

const StopIcon: React.FC<IconProps> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 16 16" {...props}>
    <path d="M5 3.5h6A1.5 1.5 0 0 1 12.5 5v6a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 11V5A1.5 1.5 0 0 1 5 3.5z" />
  </svg>
);

const CogIcon: React.FC<IconProps> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12a7.5 7.5 0 0015 0m-15 0a7.5 7.5 0 1115 0m-15 0H3m18 0h-1.5m-15 0a7.5 7.5 0 1115 0m-15 0H3m18 0h-1.5m-15 0a7.5 7.5 0 1115 0m-15 0H3m18 0h-1.5" />
  </svg>
);

const TerminalIcon: React.FC<IconProps> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
    </svg>
);

const SparklesIcon: React.FC<IconProps> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.624l-.219.642-.219-.642a2.25 2.25 0 00-1.48-1.48l-.642-.219.642-.219a2.25 2.25 0 001.48 1.48l.219-.642.219.642a2.25 2.25 0 001.48 1.48l.642.219-.642.219a2.25 2.25 0 00-1.48 1.48z" />
    </svg>
);

const ChevronDownIcon: React.FC<IconProps> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
    </svg>
);

const ExternalLinkIcon: React.FC<IconProps> = (props) => (
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
    </svg>
);

const QuestionMarkCircleIcon: React.FC<IconProps> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
  </svg>
);

// =========== CONFIGURATION ===========
const SERVICES_CONFIG: ServiceConfig[] = [
  {
    name: 'PostgreSQL 17',
    type: 'windowsService',
    description: "The main database server for roseglassdb. Note: pgAdmin requires its own master password set during installation.",
    dependsOn: [],
    openUrlWhenReady: 'http://127.0.0.1:5050',
    openUrlLabel: 'pgAdmin',
  },
  {
    name: 'PostgREST',
    type: 'process',
    description: "Exposes a RESTful API from PostgreSQL. Ensure its config file uses the correct 'postgres' user password (old00old).",
    port: 3000,
    dependsOn: ['PostgreSQL 17'],
  },
  {
    name: 'Cloudflared',
    type: 'process',
    description: 'Creates a secure tunnel for public access.',
    dependsOn: ['PostgREST'],
  },
  {
    name: 'Embedding API (local-bge)',
    type: 'process',
    description: 'Provides text embedding models via a local API.',
    port: 8811,
    dependsOn: [],
  },
  {
    name: 'ComfyUI',
    type: 'process',
    description: 'A powerful and modular stable diffusion GUI and backend.',
    port: 8188,
    openUrlWhenReady: 'http://127.0.0.1:8188',
    openUrlLabel: 'UI',
    dependsOn: [],
  },
  {
    name: 'Roseglass ModelRunner',
    type: 'process',
    description: 'Gradio UI for downloading and managing Hugging Face models.',
    port: 7860,
    openUrlWhenReady: 'http://127.0.0.1:7860',
    openUrlLabel: 'UI',
    dependsOn: [],
  },
   {
    name: 'ChromaDB',
    type: 'process',
    description: 'Vector database from C:\\roseglass\\chromadb. Typically runs via uvicorn on port 8000.',
    port: 8000,
    openUrlWhenReady: 'http://127.0.0.1:8000',
    openUrlLabel: 'API',
    dependsOn: [],
  },
  {
    name: 'Roseglass Audio Splitter',
    type: 'process',
    description: 'Launches a PowerShell GUI for splitting audio files.',
    dependsOn: [],
  },
];

// =========== MOCKED SERVICES ===========
const getTroubleshootingHelp = (
  serviceName: string,
  logs: string[]
): Promise<string> => {
  console.log("Simulating Gemini API call for:", serviceName);
  console.log("Providing logs as context:", logs);

  const lastLog = logs.length > 0 ? logs[logs.length - 1] : "No logs available.";

  return new Promise((resolve) => {
    setTimeout(() => {
      let advice = `### AI Troubleshooting for ${serviceName}\n\n`;
      if (serviceName === 'PostgreSQL 17') {
        advice += `
I understand you're sure the pgAdmin credentials are \`postgres\` and \`old00old\`. Let's clarify.

The login screen you see is for the **pgAdmin application itself**, which has a separate master password you created during its initial setup. The \`postgres\` / \`old00old\` credentials are for the **database connection**, which you enter *after* logging into the pgAdmin website.

Since the master password isn't working, the definitive solution is to reset it.

**How to Reset Your pgAdmin Master Password:**
1.  **Close pgAdmin 4**: Ensure it's fully closed (check the system tray).
2.  **Open File Explorer**: Paste \`%APPDATA%\\pgAdmin\` into the address bar and press Enter.
3.  **Rename File**: Find \`pgadmin4.db\` and rename it to \`pgadmin4.db.old\`.
4.  **Restart pgAdmin**: Launching it now will prompt you to create a new master password.

After logging in, you'll re-add your server connection, and that's when you'll use the \`old00old\` password.`;
      } else if (lastLog.toLowerCase().includes('error')) {
        advice += `It looks like there's an error. Here are some steps to take:\n\n1.  **Check Configuration**: Verify that the service's configuration files are correct, especially database connection strings or port numbers.\n2.  **Inspect Full Logs**: The snippet provided is useful, but the full log file may contain more context about the error's origin.\n3.  **Dependency Check**: Ensure that services like **${serviceName === 'PostgREST' ? 'PostgreSQL' : 'a database'}** are running and accessible.\n4.  **Restart the Service**: Sometimes, a simple restart can resolve transient issues.`;
      } else {
        advice += `The service appears to be running, but here are some general health checks:\n\n*   **Verify Port**: Use a tool like \`netstat\` or your browser to confirm the service is listening on its expected port.\n*   **API Health Endpoint**: If available, try accessing a \`/health\` or \`/status\` endpoint to get a structured status report.\n*   **Resource Usage**: Check CPU and memory usage for the process to ensure it's not resource-starved.`;
      }
      resolve(advice);
    }, 1500);
  });
};

// =========== UI COMPONENTS ===========
declare const THREE: any;

const GalaxyBackground: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof THREE === 'undefined') {
      console.error("Three.js is not loaded");
      return;
    }

    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;
    const renderer = new THREE.WebGLRenderer({ alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const particlesGeometry = new THREE.BufferGeometry();
    const count = 7000;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 15;
    }
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particlesMaterial = new THREE.PointsMaterial({
      size: 0.015,
      sizeAttenuation: true,
      color: 0x8f99fb,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particles);

    const mouse = new THREE.Vector2();
    const handleMouseMove = (event: MouseEvent) => {
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove);

    const clock = new THREE.Clock();
    const animate = () => {
      const elapsedTime = clock.getElapsedTime();
      particles.rotation.y = elapsedTime * 0.05;
      particles.rotation.x = elapsedTime * 0.02;
      particles.position.x = mouse.x * 0.2;
      particles.position.y = mouse.y * 0.2;
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };
    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      if (mount && renderer.domElement) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} style={{ position: 'fixed', top: 0, left: 0, zIndex: -1, width: '100vw', height: '100vh' }} />;
};

const StatusIndicator: React.FC<{ status: ServiceStatus }> = ({ status }) => {
  const { color, pulse } = useMemo(() => {
    switch (status) {
      case ServiceStatus.RUNNING: return { color: 'bg-green-500', pulse: false };
      case ServiceStatus.STARTING:
      case ServiceStatus.STOPPING: return { color: 'bg-yellow-500', pulse: true };
      case ServiceStatus.ERROR: return { color: 'bg-red-500', pulse: false };
      case ServiceStatus.STOPPED:
      default: return { color: 'bg-gray-500', pulse: false };
    }
  }, [status]);

  return (
    <div className="flex items-center gap-2">
      <div className="relative flex h-3 w-3">
        <span className={`absolute inline-flex h-full w-full rounded-full ${color} opacity-75 ${pulse ? 'animate-ping' : ''}`}></span>
        <span className={`relative inline-flex rounded-full h-3 w-3 ${color}`}></span>
      </div>
      <span className={`text-sm font-medium ${status === ServiceStatus.RUNNING ? 'text-green-400' : 'text-text-secondary'}`}>{status}</span>
    </div>
  );
};

const Console: React.FC<{ logs: string[] }> = ({ logs }) => {
  const consoleEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="mt-4 bg-console-bg rounded-lg border border-border-color p-3 h-48 overflow-y-auto">
      <pre className="text-sm font-mono text-text-secondary whitespace-pre-wrap break-all text-[14px]">
        {logs.length > 0 ? logs.join('\n') : 'Console output will appear here...'}
        <div ref={consoleEndRef} />
      </pre>
    </div>
  );
};

const GeminiTroubleshooter: React.FC<{ serviceName: string; logs: string[]; onClose: () => void; }> = ({ serviceName, logs, onClose }) => {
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
  }, [serviceName, logs]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-card-bg/90 backdrop-blur-md rounded-lg shadow-xl w-full max-w-2xl border border-border-color p-6 m-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2 text-text-primary"><SparklesIcon className="w-6 h-6 text-accent-periwinkle"/>AI Troubleshooter</h2>
          <button onClick={onClose} className="text-text-secondary hover:text-text-primary text-2xl leading-none">&times;</button>
        </div>
        <div className="bg-console-bg p-4 rounded-md min-h-[200px]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-full text-text-secondary">
               <svg className="animate-spin h-8 w-8 text-accent-periwinkle" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              <p className="mt-4">Analyzing logs and preparing suggestions...</p>
            </div>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none text-text-primary" dangerouslySetInnerHTML={{ __html: advice.replace(/\n/g, '<br />') }}/>
          )}
        </div>
        <div className="text-right mt-4">
          <button onClick={onClose} className="px-4 py-2 bg-accent-periwinkle/80 hover:bg-accent-periwinkle text-white font-semibold rounded-md transition-colors">Close</button>
        </div>
      </div>
    </div>
  );
};

const Header: React.FC = () => (
  <header className="mb-6"><div className="flex items-center space-x-4"><h1 className="text-2xl sm:text-3