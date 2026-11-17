import { BrowserRouter as Router, Navigate, Routes, Route } from 'react-router-dom';
import Setup from './pages/Setup';
import Login from './pages/Login';
import Dashboard from './pages/admin/Dashboard';
import Materials from './pages/admin/Materials';
import MaterialDetail from './pages/admin/MaterialDetail';
import Products from './pages/admin/Products';
import ProductForm from './pages/admin/ProductForm';
import Orders from './pages/admin/Orders';
import OrderForm from './pages/admin/OrderForm';
import OrderDetail from './pages/admin/OrderDetail';
import Team from './pages/admin/Team';
import MyOrders from './pages/operator/MyOrders';
import OperatorOrderDetail from './pages/operator/OrderDetail';
import History from './pages/operator/History';
import Profile from './pages/operator/Profile';
import Forbidden from './pages/errors/Forbidden';
import NotFound from './pages/errors/NotFound';
import ProtectedRoute from './components/ProtectedRoute';
import { useInstallationGuard } from './hooks/useInstallationGuard';
import { useAuth } from './context/AuthContext';

function RoleRedirect() {
  const { user } = useAuth();
  const isOperator = user?.role === 'OPERATOR' || user?.role === 'OPERATEUR';
  return <Navigate to={isOperator ? '/operator/orders' : '/dashboard'} replace />;
}

function AppRoutes() {
  const loading = useInstallationGuard();
  if (loading) {
    return (
      <div role="status" className="flex min-h-screen items-center justify-center bg-fog text-sm font-semibold text-urbanfog">
        Chargement…
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<RoleRedirect />} />
      <Route path="/setup" element={<Setup />} />
      <Route path="/login" element={<Login />} />

      {/* Administration */}
      <Route path="/dashboard" element={<ProtectedRoute role="admin"><Dashboard /></ProtectedRoute>} />
      <Route path="/materials" element={<ProtectedRoute role="admin"><Materials /></ProtectedRoute>} />
      <Route path="/materials/:id" element={<ProtectedRoute role="admin"><MaterialDetail /></ProtectedRoute>} />
      <Route path="/products" element={<ProtectedRoute role="admin"><Products /></ProtectedRoute>} />
      <Route path="/products/new" element={<ProtectedRoute role="admin"><ProductForm /></ProtectedRoute>} />
      <Route path="/products/:id/edit" element={<ProtectedRoute role="admin"><ProductForm /></ProtectedRoute>} />
      <Route path="/orders" element={<ProtectedRoute role="admin"><Orders /></ProtectedRoute>} />
      <Route path="/orders/new" element={<ProtectedRoute role="admin"><OrderForm /></ProtectedRoute>} />
      <Route path="/orders/:id" element={<ProtectedRoute role="admin"><OrderDetail /></ProtectedRoute>} />
      <Route path="/team" element={<ProtectedRoute role="admin"><Team /></ProtectedRoute>} />

      {/* Espace opérateur */}
      <Route path="/operator/orders" element={<ProtectedRoute role="operator"><MyOrders /></ProtectedRoute>} />
      <Route path="/operator/orders/:id" element={<ProtectedRoute role="operator"><OperatorOrderDetail /></ProtectedRoute>} />
      <Route path="/operator/history" element={<ProtectedRoute role="operator"><History /></ProtectedRoute>} />
      <Route path="/operator/profile" element={<ProtectedRoute role="operator"><Profile /></ProtectedRoute>} />

      {/* Erreurs */}
      <Route path="/403" element={<Forbidden />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

export default App;
