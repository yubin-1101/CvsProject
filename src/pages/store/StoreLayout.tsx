import React from 'react';
import { Outlet } from 'react-router-dom';
import StoreHeader from '../../components/store/StoreHeader';
import StoreSidebar from '../../components/store/StoreSidebar';

const StoreLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-secondary-50/30">
      <StoreHeader />
      <div className="flex">
        <StoreSidebar />
        <main className="flex-1 p-6 lg:p-8 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default StoreLayout; 