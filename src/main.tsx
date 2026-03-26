import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

import App from "./App.tsx";
import { AppWrapper } from "./components/common/PageMeta.tsx";
import { AuthProvider } from "@/contexts/AuthContext.tsx";
import { LanguageProvider } from "@/contexts/LanguageContext.tsx";

console.log('Main component loading...');

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppWrapper>
      <LanguageProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </LanguageProvider>
    </AppWrapper>
  </StrictMode>
);
