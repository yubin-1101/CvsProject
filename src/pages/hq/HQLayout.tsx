import React from 'react';
import { Outlet } from 'react-router-dom';
import HQHeader from '../../components/hq/HQHeader';
import HQSidebar from '../../components/hq/HQSidebar';

const HQLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-accent-50/30">
      <HQHeader />
      <div className="flex">
        <HQSidebar />
        <main className="flex-1 p-6 lg:p-8 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default HQLayout; 