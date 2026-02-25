import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/index.css";
import App from "./App.tsx";
import { setupAxiosInterceptors } from "./lib/axios-interceptor";

// Setup axios interceptors for automatic token refresh
setupAxiosInterceptors();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
