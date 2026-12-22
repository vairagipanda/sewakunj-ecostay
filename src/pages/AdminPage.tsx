import React from 'react';
import { useAdminStore } from '@/store';
import { AdminLogin } from '@/components/admin/AdminLogin';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

const AdminPage: React.FC = () => {
  const { isAuthenticated } = useAdminStore();

  if (!isAuthenticated) {
    return <AdminLogin />;
  }

  return <AdminDashboard />;
};

export default AdminPage;
