import React, { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  BarChart3, 
  Users, 
  UserCog, 
  LogOut,
  Menu,
  X,
  Droplet,
  Activity,
  Truck,
  History
} from "lucide-react";

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: <LayoutDashboard size={20} />, roles: ["admin", "user"] },
    { name: "Inventory", path: "/inventory", icon: <Package size={20} />, roles: ["admin", "user"] },
    { name: "Sales", path: "/sales", icon: <ShoppingCart size={20} />, roles: ["admin", "user"] },
    { name: "Customers", path: "/customers", icon: <Users size={20} />, roles: ["admin", "user"] },
    { name: "Suppliers", path: "/suppliers", icon: <Truck size={20} />, roles: ["admin"] },
    { name: "Delivery History", path: "/delivery-history", icon: <History size={20} />, roles: ["admin"] },
    { name: "Reports", path: "/reports", icon: <BarChart3 size={20} />, roles: ["admin"] },
    { name: "Staff", path: "/staff", icon: <UserCog size={20} />, roles: ["admin"] },
    { name: "Audit Logs", path: "/audit-logs", icon: <Activity size={20} />, roles: ["admin"] },
  ];

  const visibleNavItems = navItems.filter(item => item.roles.includes(user?.role));

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setSidebarOpen(false)} 
        />
      )}

      {/* Sidebar (Blue Theme) */}
      <aside className={`fixed md:sticky top-0 left-0 h-screen w-[280px] bg-blue-700 text-white flex flex-col z-50 transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0 shadow-2xl md:shadow-none"}`}>
        <div className="p-6 flex items-center gap-3 border-b border-blue-600">
          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
            <Droplet size={24} className="text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Nettovo</h2>
          <button className="md:hidden ml-auto text-blue-200 hover:text-white bg-blue-800 rounded-md p-1" onClick={() => setSidebarOpen(false)}>
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 p-4 flex flex-col gap-1 overflow-y-auto">
          <div className="text-xs font-semibold text-blue-300 uppercase tracking-wider mb-2 px-4 mt-4">Menu</div>
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) => 
                `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors relative ${
                  isActive 
                    ? "bg-blue-800 text-white shadow-inner" 
                    : "text-blue-100 hover:bg-blue-600/50 hover:text-white"
                }`
              }
              onClick={() => setSidebarOpen(false)}
            >
              {({ isActive }) => (
                <>
                  {item.icon}
                  <span>{item.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-blue-600">
          <div className="bg-blue-800 rounded-xl p-4 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white shadow-inner border border-blue-500">
                {user?.username?.charAt(0).toUpperCase()}
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="font-semibold text-white truncate">{user?.username}</span>
                <span className="text-xs text-blue-300 capitalize">{user?.role} Account</span>
              </div>
            </div>
            <button 
              onClick={handleLogout} 
              className="flex items-center justify-center gap-2 w-full p-2.5 bg-blue-700 text-blue-100 rounded-lg hover:bg-blue-600 hover:text-white font-medium transition-colors"
            >
              <LogOut size={18} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content (White/Light Theme) */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-slate-50">
        <header className="h-[72px] bg-white border-b border-slate-200 flex items-center px-4 md:px-8 shrink-0 shadow-sm z-10">
          <button className="md:hidden p-2 -ml-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors mr-3" onClick={() => setSidebarOpen(true)}>
            <Menu size={24} />
          </button>
          <div className="flex-1">
            <h1 className="text-lg md:text-xl font-semibold text-slate-800">
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user?.username}
            </h1>
          </div>
        </header>
        
        <div className="flex-1 p-4 md:p-8 overflow-y-auto w-full">
          <div className="w-full">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
