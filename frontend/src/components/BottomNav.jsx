import { Link, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Home, User, Search } from 'lucide-react';

const BottomNav = () => {
  const { user } = useContext(AuthContext);
  const location = useLocation();

  const navItems = [
    { name: 'Home', path: '/', icon: Home },
    // A mobile-only search fallback or search page. Let's redirect to a Search route if mobile.
    // However, it's easier to just show right sidebar mostly. We'll skip search for now or add a dummy.
    { name: 'Profile', path: `/profile/${user?.username}`, icon: User },
  ];

  return (
    <div className="flex justify-around items-center h-14 bg-black/90 backdrop-blur-md">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        const Icon = item.icon;
        return (
          <Link key={item.name} to={item.path} className="p-2 flex-1 flex justify-center items-center relative">
            <Icon className={`w-6 h-6 ${isActive ? 'stroke-[2.5px] text-twitter-blue' : 'stroke-2 text-white'}`} />
            {isActive && <div className="absolute top-0 w-8 h-1 bg-twitter-blue rounded-b-full"></div>}
          </Link>
        );
      })}
    </div>
  );
};

export default BottomNav;
