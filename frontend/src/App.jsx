import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import Cadastro from "./pages/Cadastro";
import Estabelecimentos from "./components/Estabelecimentos";
import ProtectedRoute from "./routes/ProtectedRoute";

function App() {
  return (
    <Routes>
      {/* Rotas públicas */}
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />

      {/* Rotas protegidas */}
      <Route element={<ProtectedRoute />}>
        <Route
          path="/estabelecimentos"
          element={<Estabelecimentos />}
        />
      </Route>

      {/* Redirecionamento padrão */}
      <Route
        path="*"
        element={<Navigate to="/estabelecimentos" replace />}
      />
    </Routes>
  );
}

export default App;