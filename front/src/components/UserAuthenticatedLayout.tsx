import React from 'react';
import { Outlet } from 'react-router-dom';
import { AuthenticatedSidebar } from './AuthenticatedSidebar';
import { AuthenticatedHeader } from './AuthenticatedHeader';

const UserAuthenticatedLayout = () => {
  return (
    <div className="flex h-screen bg-arena-light-bg dark:bg-arena-dark">
      <AuthenticatedSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AuthenticatedHeader />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-arena-light-bg dark:bg-arena-dark p-4 sm:p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default UserAuthenticatedLayout; 