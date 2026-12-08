import { Routes, Route } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { AuthProvider } from "./features/auth/AuthContext";
import { ProtectedRoute } from "./features/auth/ProtectedRoute";
import { LoginPage } from "./features/auth/LoginPage";
import { HomePage } from "./features/home/HomePage";
import { ChatPage } from "./features/chat/ChatPage";
import { ExplorePage } from "./features/explore/ExplorePage";
import { DiscussionsPage } from "./features/discussions/DiscussionsPage";
import { AdminPage } from "./features/admin/AdminPage";
import { FluidDistortionDefs } from "./components/effects/FluidDistortionDefs";
import { CursorAura } from "./components/effects/CursorAura";

export default function App() {
  return (
    <AuthProvider>
      <FluidDistortionDefs />
      <CursorAura />
      
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/discussions" element={<DiscussionsPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["admin", "contributor"]}>
                <AdminPage />
              </ProtectedRoute>
            }
          />
        </Routes>

    </AuthProvider>
  );
}