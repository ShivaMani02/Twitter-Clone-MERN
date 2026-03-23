import { Link } from 'react-router-dom';

const Landing = () => {
  return (
    <div className="flex min-h-screen bg-black text-white">
      {/* Left side: Logo */}
      <div className="hidden lg:flex flex-1 items-center justify-center p-12">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="w-full max-w-[400px] h-auto fill-current text-white">
          <g><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></g>
        </svg>
      </div>
      
      {/* Right side: Content */}
      <div className="flex-1 flex flex-col justify-center p-8 lg:p-16">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="w-12 h-12 mb-16 lg:hidden fill-current text-white">
          <g><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></g>
        </svg>
        <h1 className="text-5xl sm:text-7xl font-extrabold mb-12 tracking-tight">Happening now</h1>
        <h2 className="text-3xl font-extrabold mb-8">Join today.</h2>
        
        <div className="max-w-sm flex flex-col gap-4">
          <Link to="/register" className="flex items-center justify-center bg-twitter-blue text-white font-bold h-10 rounded-full hover:bg-twitter-textHover transition-colors w-full">
            Create account
          </Link>
          
          <div className="flex items-center gap-2 my-2">
            <div className="h-px bg-gray-600 flex-1"></div>
            <span className="text-gray-500">or</span>
            <div className="h-px bg-gray-600 flex-1"></div>
          </div>
          
          <div className="flex flex-col gap-4">
            <h3 className="font-bold text-lg mb-2 text-white">Already have an account?</h3>
            <Link to="/login" className="flex items-center justify-center border border-gray-600 font-bold text-twitter-blue h-10 rounded-full hover:bg-twitter-blue/10 transition-colors w-full">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;
