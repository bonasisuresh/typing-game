import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import SoloGamePage from './pages/SoloGamePage';
import SoloPlayPage from './pages/SoloPlayPage';
import MultiplayerHomePage from './pages/MultiplayerHomePage';
import MultiplayerRoomPage from './pages/MultiplayerRoomPage';
import LeaderboardPage from './pages/LeaderboardPage';
import ProfilePage from './pages/ProfilePage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <SocketProvider>
            <div className="min-h-screen flex flex-col">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/auth" element={<AuthPage />} />
                  <Route path="/solo" element={<SoloGamePage />} />
                  <Route path="/solo/play" element={<SoloPlayPage />} />
                  <Route path="/leaderboard" element={<LeaderboardPage />} />
                  <Route
                    path="/multiplayer"
                    element={
                      <ProtectedRoute>
                        <MultiplayerHomePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/multiplayer/room/:roomCode"
                    element={
                      <ProtectedRoute>
                        <MultiplayerRoomPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />
                </Routes>
              </main>
              <footer className="border-t border-[#F5DEDE] bg-[#F9EEEE]/60 py-6 text-center text-xs text-[#7D5C60]">
                Typing Battle Arena &copy; {new Date().getFullYear()} • Real-Time Multiplayer Typing
                Platform
              </footer>
            </div>
          </SocketProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
