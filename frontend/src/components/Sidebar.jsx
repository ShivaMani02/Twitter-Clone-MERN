import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Home, User, LogOut } from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Profile', path: `/profile/${user?.username}`, icon: User },
  ];

  return (
    <div className="flex flex-col h-full items-center xl:items-start xl:pl-8 py-4 justify-between">
      <div className="w-full flex flex-col items-center xl:items-start gap-4">
        <Link to="/" className="p-3 hover:bg-gray-900 rounded-full transition-colors inline-block w-fit">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-8 w-8 text-white fill-current">
            <g>
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path>
            </g>
          </svg>
        </Link>

        <nav className="flex flex-col gap-2 mt-4 w-full">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`p-3 xl:py-3 xl:px-4 flex items-center gap-4 w-fit xl:w-full rounded-full transition-colors text-xl ${
                  isActive ? 'font-bold bg-gray-900' : 'hover:bg-gray-900'
                }`}
              >
                <Icon className={`w-7 h-7 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
                <span className="hidden xl:inline">{item.name}</span>
              </Link>
            );
          })}

          <button
            onClick={handleLogout}
            className="p-3 xl:py-3 xl:px-4 flex items-center gap-4 w-fit xl:w-full rounded-full hover:bg-gray-900 transition-colors text-xl font-normal text-red-500 mt-2"
          >
            <LogOut className="w-7 h-7" />
            <span className="hidden xl:inline">Logout</span>
          </button>
        </nav>
      </div>

      <div className="mb-4 xl:w-full xl:pr-8">
        <div className="p-3 flex items-center gap-3 w-fit xl:w-full rounded-full hover:bg-gray-900 transition-colors cursor-pointer">
          <img
            src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name}&background=random`}
            alt="avatar"
            className="w-10 h-10 rounded-full object-cover"
          />
          <div className="hidden xl:flex flex-col">
            <span className="font-bold text-sm">{user?.name}</span>
            <span className="text-gray-500 text-sm">@{user?.username}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
