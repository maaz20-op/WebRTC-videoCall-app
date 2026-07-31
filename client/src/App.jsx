import { BrowserRouter, Route, Routes } from "react-router-dom";

import { Lobby } from "./pages/lobby";

function App() {
  return (
    <div className="h-screen bg-black w-full text-white flex justify-center items-center">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Lobby />} />

          <Route />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
