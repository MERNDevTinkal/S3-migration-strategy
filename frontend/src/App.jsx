import { Navigate, Route, Routes } from "react-router-dom";
import { useSelector } from "react-redux";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import ProtectedRoute from "./components/ProtectedRoute";

const App = () => {
  const { token } = useSelector((state) => state.auth);

  return (
    <div className="app-shell">
      <Routes>
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={token ? <Navigate to="/" replace /> : <AuthPage mode="login" />} />
        <Route
          path="/signup"
          element={token ? <Navigate to="/" replace /> : <AuthPage mode="signup" />}
        />
      </Routes>
    </div>
  );
};

export default App;
