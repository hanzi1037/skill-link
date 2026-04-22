import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import VerifyEmail from './pages/VerifyEmail.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Gigs from './pages/Gigs.jsx';
import GigDetail from './pages/GigDetail.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import ClientDashboard from './pages/ClientDashboard.jsx';
import Profile from './pages/Profile.jsx';
import Orders from './pages/Orders.jsx';
import OrderDetail from './pages/OrderDetail.jsx';
import Chat from './pages/Chat.jsx';
import AdminPanel from './pages/AdminPanel.jsx';
import NotFound from './pages/NotFound.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';

function Home() {
  const { user } = useAuth();
  if (!user) return <Landing />;
  if (user.role === 'admin') return <Navigate to="/admin" />;
  if (user.role === 'student') return <Navigate to="/dashboard/student" />;
  return <Navigate to="/dashboard/client" />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/gigs" element={<Gigs />} />
        <Route path="/gigs/:id" element={<GigDetail />} />
        <Route path="/users/:id" element={<Profile />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard/student" element={<StudentDashboard />} />
          <Route path="/dashboard/client" element={<ClientDashboard />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/chat/:orderId" element={<Chat />} />
          <Route path="/me" element={<Profile />} />
        </Route>
        <Route element={<ProtectedRoute role="admin" />}>
          <Route path="/admin" element={<AdminPanel />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
