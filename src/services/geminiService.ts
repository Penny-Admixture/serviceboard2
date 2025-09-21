// This is a MOCKED implementation of the Gemini API service.

export const getTroubleshootingHelp = (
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
You're certain the credentials are \`postgres\` and \`old00old\`. Let's try that first.

*Simulating pgAdmin login attempt...*

**Login failed.** It seems those credentials did not work for the pgAdmin *application login*. This confirms that pgAdmin is asking for its separate **master password**, not the database user password. This is a common point of confusion.

To get you unstuck, the next step is to reset that master password.

**How to Reset Your pgAdmin Master Password:**

1.  **Close pgAdmin 4**: Ensure it's fully closed and not just in the system tray.
2.  **Open File Explorer**: Press \`Win + R\`, type \`%APPDATA%\\pgAdmin\`, and press Enter.
3.  **Find the Database File**: Locate the file named \`pgadmin4.db\`.
4.  **Rename the File**: Rename it to \`pgadmin4.db.bak\` or something similar.
5.  **Restart pgAdmin**: Launch pgAdmin again. It will now prompt you to set a **new** master password.

After you're logged in with the new password, you will need to re-add your server connection. When it prompts for that connection's password, that's when you'll use \`old00old\`.
        `;
      } else if (lastLog.toLowerCase().includes('error')) {
        advice += `It looks like there's an error. Here are some steps to take:\n\n1.  **Check Configuration**: Verify that the service's configuration files are correct, especially database connection strings or port numbers.\n2.  **Inspect Full Logs**: The snippet provided is useful, but the full log file may contain more context about the error's origin.\n3.  **Dependency Check**: Ensure that services like **${serviceName === 'PostgREST' ? 'PostgreSQL' : 'a database'}** are running and accessible.\n4.  **Restart the Service**: Sometimes, a simple restart can resolve transient issues.`;
      } else if (lastLog.toLowerCase().includes('dependency')) {
          advice += `A dependency issue was detected. Here's what to do:\n\n1. **Identify the Missing Service**: The logs mention a dependency is missing. Check the ServiceBoard to see which required services are not running.\n2. **Start Dependencies First**: Always start services in the correct order. For \`${serviceName}\`, ensure its dependencies are green before you start it.\n3. **Check Network Connectivity**: Make sure there are no firewall rules blocking communication between services on their designated ports.`
      } else {
        advice += `The service appears to be running, but here are some general health checks:\n\n*   **Verify Port**: Use a tool like \`netstat\` or your browser to confirm the service is listening on its expected port.\n*   **API Health Endpoint**: If available, try accessing a \`/health\` or \`/status\` endpoint to get a structured status report.\n*   **Resource Usage**: Check CPU and memory usage for the process to ensure it's not resource-starved.`;
      }
      resolve(advice);
    }, 1500);
  });
};