import { Outlet } from 'react-router-dom';
import Sidebar from '../Sidebar';
import BottomNav from '../BottomNav';
import RightSidebar from '../RightSidebar';

const MainLayout = () => {
  return (
    <div className="min-h-screen bg-black text-white max-w-7xl mx-auto flex justify-center">
      {/* Desktop Sidebar (Left) - hidden on mobile */}
      <div className="hidden sm:block w-20 xl:w-72 border-r border-gray-800 bg-black sticky top-0 h-screen">
        <Sidebar />
      </div>

      {/* Main Content Area */}
      <main className="w-full sm:w-[600px] border-r border-gray-800 min-h-screen pb-16 sm:pb-0">
        <Outlet />
      </main>

      {/* Desktop Search / Suggestions (Right) - hidden on small screens */}
      <div className="hidden lg:block w-80 pl-8 pt-4 sticky top-0 h-screen">
        <RightSidebar />
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-black border-t border-gray-800 z-50">
        <BottomNav />
      </div>
    </div>
  );
};

export default MainLayout;
