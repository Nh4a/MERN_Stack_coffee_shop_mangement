import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Layout Imports
import Dashboard from "./layouts/Dashboard.layout";

// Page Views (Replace with your actual component paths)
import Login from "./pages/Login";
import Pos from "./pages/Pos";
import Category from "./pages/Category";
import Dashboard_Page from "./pages/Dashboard_Page";
import Sale from "./pages/Sale";
import Product from "./pages/Product";
import Inventory from "./pages/Inventory";
import Supplier from "./pages/Supplier";
import User from "./pages/User";
import OrdersPage from "./pages/OrdersPage";

const DashboardHome = () => <h2>Welcome to the Admin Dashboard</h2>;
const ProductList = () => <h2>Product Management View</h2>;
const UserList = () => <h2>User Management View</h2>;
const NotFound = () => <h2>404 - Page Not Found</h2>;

function App() {
  const [user, setUser] = useState(null);

  return (
    <BrowserRouter>
      <Routes>
        {/* ================= PUBLIC ROUTES ================= */}
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/pos" element={<Pos />} />
        <Route path="/orders" element={<OrdersPage />} />

        <Route path="/dashboard" element={<Dashboard />}>
          <Route path="index" element={<Dashboard_Page />} />
          <Route path="product" element={<Product />} />
          <Route path="category" element={<Category />} />
          <Route path="sale" element={<Sale />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="supplier" element={<Supplier />} />
          <Route path="user" element={<User />} />
        </Route>

        <Route path="/" element={<Navigate to="dashboard/index" replace />} />
        <Route path="dashboard/" element={<Navigate to="/" replace />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
