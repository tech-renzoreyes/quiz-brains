import { Toaster } from "@/components/ui/toaster"
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import ScrollToTop from './components/ScrollToTop';
import Dashboard from './pages/Dashboard';
import CreateQuiz from './pages/CreateQuiz';
import HostGame from './pages/HostGame';
import PlayerJoin from './pages/PlayerJoin';
import Login from './pages/Login';
import Register from './pages/Register';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  return (
    <>
      <Router>
        <ScrollToTop />
        <Routes>
          {/* Public Routes for Players */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Auth Routes for Teachers */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes for Teachers */}
          <Route path="/docente" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/create-quiz" element={<ProtectedRoute><CreateQuiz /></ProtectedRoute>} />
          <Route path="/create-quiz/:id" element={<ProtectedRoute><CreateQuiz /></ProtectedRoute>} />
          <Route path="/host/:sessionId" element={<ProtectedRoute><HostGame /></ProtectedRoute>} />
          
          {/* Legacy or Not Found */}
          <Route path="/play" element={<PlayerJoin />} />
          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </Router>
      <Toaster />
    </>
  )
}

export default App;