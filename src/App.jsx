import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./Pages/Login";
import Movielist from "./Pages/Movielist";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route
          path="/movies"
          element={
            <ProtectedRoute>
              <Movielist />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
