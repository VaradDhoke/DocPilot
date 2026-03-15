import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import ActivityList from './pages/ActivityList';
import CreateActivity from './pages/CreateActivity';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import PromotionRequests from './pages/PromotionRequests';
import Register from './pages/Register';
import UserList from './pages/UserList';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-100">
          <Navbar />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/activities" element={<ProtectedRoute><ActivityList /></ProtectedRoute>} />
            <Route path="/create-activity" element={<ProtectedRoute><CreateActivity /></ProtectedRoute>} />
            <Route path="/users" element={<ProtectedRoute><UserList /></ProtectedRoute>} />
            <Route path="/promotion-requests" element={<ProtectedRoute><PromotionRequests /></ProtectedRoute>} />
            <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

