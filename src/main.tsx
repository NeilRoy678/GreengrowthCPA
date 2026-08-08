import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import "./index.css";
import "./styles/app.css";
import "./styles/features.css";
import { AppShell } from "./components/AppShell";
import { ReturnStoreProvider } from "./store/returnStore";
import { Landing } from "./pages/Landing";
import { ReturnWorkspace } from "./pages/ReturnWorkspace";
import { WorkItems } from "./pages/WorkItems";
import { ReviewQueue } from "./pages/ReviewQueue";
import { ClientDocuments } from "./pages/client/ClientDocuments";
import { ClientMessages } from "./pages/client/ClientMessages";

/* HashRouter keeps deep links working on any static host with no
   server-side rewrite config — matches the "quick to host" brief. */
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <HashRouter>
      <ReturnStoreProvider>
      <AppShell>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/returns/:id" element={<ReturnWorkspace />} />
          <Route path="/items" element={<WorkItems />} />
          <Route path="/reviews" element={<ReviewQueue />} />
          <Route path="/client/documents" element={<ClientDocuments />} />
          <Route path="/client/messages" element={<ClientMessages />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
      </ReturnStoreProvider>
    </HashRouter>
  </React.StrictMode>
);
