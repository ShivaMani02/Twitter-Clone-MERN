import { useState, useEffect, useContext, useCallback } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const RightSidebar = () => {
  const { user } = useContext(AuthContext); // Rely on api
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchUsers = useCallback(async (searchQuery) => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/users/search?q=${searchQuery}`);
      // Filter out current user from results to avoid following self
      const filtered = res.data.filter((u) => u._id !== user?._id);
      setResults(filtered);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [user?._id]);

  // Initial fetch for suggestions
  useEffect(() => {
    fetchUsers('');
  }, [fetchUsers]);

  // Debounce search
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchUsers(query);
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [query, fetchUsers]);


  // Handle follow removed since unused directly here

  return (
    <div className="w-full flex-col gap-4">
      {/* Search Bar */}
      <div className="sticky top-0 bg-black pt-4 pb-2 z-10 w-full mb-4">
        <label className="relative block group">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-5 w-5 text-gray-500 group-focus-within:text-twitter-blue transition-colors" />
          </span>
          <input
            className="placeholder-gray-500 text-white bg-[#202327] rounded-full py-3 pl-10 pr-4 w-full focus:outline-none focus:ring-1 focus:ring-twitter-blue focus:bg-black transition-colors"
            placeholder="Search users"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>

      {/* Results / Suggestions Block */}
      <div className="bg-[#16181c] rounded-2xl overflow-hidden w-full max-w-[348px]">
        <h2 className="font-extrabold text-xl p-4 text-white">
          {query ? 'Search Results' : 'Who to follow'}
        </h2>

        {loading && <div className="p-4 text-gray-400">Loading...</div>}

        {!loading && results.length === 0 && (
          <div className="p-4 text-gray-500 text-sm">No users found.</div>
        )}

        <div className="flex flex-col">
          {!loading &&
            results.map((u) => (
              <div
                key={u._id}
                className="flex items-center justify-between p-4 hover:bg-white/5 transition-colors cursor-pointer"
              >
                <Link to={`/profile/${u.username}`} className="flex items-center gap-3 w-full">
                  <img
                    src={u.avatar || `https://ui-avatars.com/api/?name=${u.name}&background=random`}
                    alt={u.username}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div className="flex flex-col truncate w-full">
                    <span className="font-bold text-white text-sm hover:underline truncate">
                      {u.name}
                    </span>
                    <span className="text-gray-500 text-sm truncate">@{u.username}</span>
                  </div>
                </Link>
                {/* Normally we'd check if user follows this u._id to toggle 'Follow/Unfollow' text. For simplicity and since we don't have deep local tracking here, jumping to profile is fine, or simple follow button */}
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default RightSidebar;
