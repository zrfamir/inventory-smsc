
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { ErrorBoundary } from "./components/ErrorBoundary";

// Global error handler for unhandled errors
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
});

// Ensure root element exists
const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element not found");
}

try {
  createRoot(rootElement).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>
  );
} catch (error) {
  console.error('Failed to render app:', error);
  // Fallback rendering
  rootElement.innerHTML = `
    <div style="
      display: flex; 
      flex-direction: column; 
      align-items: center; 
      justify-content: center; 
      height: 100vh; 
      font-family: system-ui, sans-serif;
      background: #020817;
      color: #f8fafc;
      padding: 2rem;
      text-align: center;
    ">
      <h1 style="margin-bottom: 1rem; color: #ef4444;">Application Error</h1>
      <p style="margin-bottom: 2rem; color: #94a3b8;">Failed to initialize the application. Please refresh the page.</p>
      <button onclick="location.reload()" style="
        padding: 0.75rem 1.5rem; 
        background: #22c55e; 
        color: white; 
        border: none; 
        border-radius: 0.5rem; 
        cursor: pointer;
        font-size: 1rem;
      ">Refresh Page</button>
    </div>
  `;
}
