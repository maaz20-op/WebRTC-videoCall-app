import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { SocketProvider } from "./context/socketContext.jsx";
import { PeerProvider } from "./context/peerContext.jsx";

createRoot(document.getElementById("root")).render(
  <SocketProvider>
    <PeerProvider2>
      <App />
    </PeerProvider2>
  </SocketProvider>,
);
