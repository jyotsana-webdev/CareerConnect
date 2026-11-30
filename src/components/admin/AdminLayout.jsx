import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import AdminNavbar from './AdminNavbar';

const AdminLayout = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const toggleMobileSidebar = () => {
    setIsMobileOpen((prev) => !prev);
  };

  const closeMobileSidebar = () => {
    setIsMobileOpen(false);
  };

  return (
    <div className="admin-layout d-flex" style={{ minHeight: '100vh', background: '#f8fafc' }}>
      {/* Sidebar */}
      <AdminSidebar isMobileOpen={isMobileOpen} closeMobileSidebar={closeMobileSidebar} />

      {/* Main Area */}
      <div className="admin-main flex-grow-1 d-flex flex-column" style={{ minWidth: 0 }}>
        <AdminNavbar toggleMobileSidebar={toggleMobileSidebar} />
        <main className="admin-content flex-grow-1 p-3 p-md-4 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      <style>{`
        .hover-bg-navy:hover {
          background: rgba(255, 255, 255, 0.08) !important;
          color: #fff !important;
        }
        .hover-text-danger:hover {
          color: #ef4444 !important;
        }
        @media (max-width: 991.98px) {
          .admin-sidebar {
            position: fixed !important;
            left: 0;
            top: 0;
            bottom: 0;
            transform: translateX(-100%);
            z-index: 1050 !important;
          }
          .admin-sidebar.mobile-open {
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
};

export default AdminLayout;
