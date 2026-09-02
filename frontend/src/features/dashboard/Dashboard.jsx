import React from "react";
import { useAuth } from "../../context/AuthContext";
import AdminDashboard from "./AdminDashboard";
import CashierDashboard from "./CashierDashboard";
import CustomerDashboard from "./CustomerDashboard";

const Dashboard = () => {
  const { user } = useAuth();

  if (!user) return null;

  switch (user.role) {
    case 'admin':
      return <AdminDashboard />;
    case 'user':
      return <CashierDashboard />;
    case 'customer':
      return <CustomerDashboard />;
    default:
      return (
        <div className="w-full flex items-center justify-center p-12 text-slate-500">
          Unknown role or unauthorized.
        </div>
      );
  }
};

export default Dashboard;
