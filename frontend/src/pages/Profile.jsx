import { useState, useEffect, useContext, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import TweetBlock from '../components/TweetBlock';
import { Calendar, ArrowLeft, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

const Profile = () => {
  const { username } = useParams();
  const { user, updateProfile } = useContext(AuthContext);

  const [profileUser, setProfileUser] = useState(null);
  const [tweetCount, setTweetCount] = useState(0);
  const [tweets, setTweets] = useState([]);
  const [likedTweets, setLikedTweets] = useState([]);
  const [activeTab, setActiveTab] = useState('tweets');
  const [loading, setLoading] = useState(true);

  // Edit Profile States
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editAvatar, setEditAvatar] = useState(null);
  const [editAvatarPreview, setEditAvatarPreview] = useState('');
  const fileRef = useRef(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Modals for followers/following
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState('followers'); // or 'following'

  const isOwnProfile = user?.username === username;

  useEffect(() => {
    const fetchProfileData = async () => {
      setLoading(true);
      try {
        const profileRes = await axios.get(`/api/users/${username}`);
        setProfileUser(profileRes.data.user);
        setTweetCount(profileRes.data.tweetCount);

        const tweetsRes = await axios.get(`/api/tweets/user/${profileRes.data.user._id}`);
        setTweets(tweetsRes.data);

        const likedRes = await axios.get(`/api/tweets/likes/${profileRes.data.user._id}`);
        setLikedTweets(likedRes.data);
      } catch (err) {
      toast.error('User not found');
      console.error(err);
    } finally {
        setLoading(false);
      }
    };
    fetchProfileData();
  }, [username]);

  const handleFollow = async () => {
    try {
      await axios.put(`/api/users/${profileUser._id}/follow`);
      // Re-fetch to update details
      const profileRes = await axios.get(`/api/users/${username}`);
      setProfileUser(profileRes.data.user);
    } catch (err) {
      console.error(err);
      toast.error('Failed to update follow status');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    const formData = new FormData();
    if (editName) formData.append('name', editName);
    if (editAvatar) formData.append('avatar', editAvatar);

    try {
      const updatedUser = await updateProfile(formData);
      setProfileUser({ ...profileUser, name: updatedUser.name, avatar: updatedUser.avatar });
      setIsEditing(false);
      toast.success('Profile updated');
    } catch (err) {
      console.error(err);
      toast.error('Failed to update profile');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditAvatar(file);
      setEditAvatarPreview(URL.createObjectURL(file));
      e.target.value = '';
    }
  };

  if (loading) return <div className="p-8 text-center"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-twitter-blue mx-auto"></div></div>;
  if (!profileUser) return <div className="p-8 text-center text-white font-bold text-2xl">User not found</div>;

  const isFollowing = profileUser.followers.some(f => f._id === user?._id);

  return (
    <div className="w-full relative">
      {/* Header */}
      <div className="flex items-center gap-4 p-4 sticky top-0 bg-black/80 backdrop-blur-md z-10">
        <Link to="/" className="p-2 hover:bg-white/10 rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5 text-white" />
        </Link>
        <div>
          <h1 className="text-xl font-bold">{profileUser.name}</h1>
          <p className="text-sm text-gray-500">{tweetCount} posts</p>
        </div>
      </div>

      {/* Cover / Banner (Dummy) */}
      <div className="w-full h-32 sm:h-48 bg-[#333639]"></div>

      {/* Info */}
      <div className="px-4 pb-4">
        <div className="flex justify-between items-start">
          <div className="relative -mt-12 sm:-mt-16 border-4 border-black rounded-full shadow-sm bg-black">
            <img
              src={profileUser.avatar || `https://ui-avatars.com/api/?name=${profileUser.name}&background=random`}
              alt="Avatar"
              className="w-24 h-24 sm:w-32 sm:h-32 rounded-full object-cover bg-black"
            />
          </div>

          <div className="mt-4">
            {isOwnProfile ? (
              <button
                onClick={() => {
                  setEditName(profileUser.name);
                  setEditAvatarPreview(profileUser.avatar || '');
                  setIsEditing(true);
                }}
                className="font-bold rounded-full py-1.5 px-4 border border-gray-500 hover:bg-white/10 transition-colors text-white"
              >
                Edit profile
              </button>
            ) : (
              <button
                onClick={handleFollow}
                className={`font-bold rounded-full py-1.5 px-4 transition-colors ${
                  isFollowing ? 'bg-transparent border border-gray-500 text-white hover:border-red-500 hover:text-red-500 hover:bg-red-500/10' : 'bg-white text-black hover:bg-gray-200'
                }`}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            )}
          </div>
        </div>

        <div className="mt-2">
          <h2 className="text-xl font-extrabold">{profileUser.name}</h2>
          <p className="text-gray-500">@{profileUser.username}</p>
        </div>

        <div className="flex items-center gap-2 mt-3 text-gray-500 text-sm">
          <Calendar className="w-4 h-4" />
          <span>Joined {format(new Date(profileUser.createdAt), 'MMMM yyyy')}</span>
        </div>

        <div className="flex items-center gap-4 mt-3 text-sm">
          <button
            onClick={() => { setModalType('following'); setModalOpen(true); }}
            className="hover:underline flex gap-1"
          >
            <span className="font-bold text-white">{profileUser.following.length}</span>
            <span className="text-gray-500">Following</span>
          </button>
          <button
            onClick={() => { setModalType('followers'); setModalOpen(true); }}
            className="hover:underline flex gap-1"
          >
            <span className="font-bold text-white">{profileUser.followers.length}</span>
            <span className="text-gray-500">Followers</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-800">
        <button
          className={`flex-1 p-4 font-bold relative hover:bg-white/5 transition-colors ${activeTab === 'tweets' ? 'text-white' : 'text-gray-500'}`}
          onClick={() => setActiveTab('tweets')}
        >
          Posts
          {activeTab === 'tweets' && <div className="absolute bottom-0 w-16 h-1 bg-twitter-blue rounded-full left-1/2 -translate-x-1/2"></div>}
        </button>
        <button
          className={`flex-1 p-4 font-bold relative hover:bg-white/5 transition-colors ${activeTab === 'likes' ? 'text-white' : 'text-gray-500'}`}
          onClick={() => setActiveTab('likes')}
        >
          Likes
          {activeTab === 'likes' && <div className="absolute bottom-0 w-16 h-1 bg-twitter-blue rounded-full left-1/2 -translate-x-1/2"></div>}
        </button>
      </div>

      {/* Feed */}
      <div className="flex flex-col w-full pb-20 sm:pb-0">
        {activeTab === 'tweets' &&
          (tweets.length > 0 ? (
            tweets.map((t) => <TweetBlock key={t._id} tweet={t} onDeleteSelected={(id) => setTweets(tweets.filter(tw => tw._id !== id))} />)
          ) : (
            <div className="p-8 text-center text-gray-500">No tweets yet.</div>
          ))}

        {activeTab === 'likes' &&
          (likedTweets.length > 0 ? (
            likedTweets.map((t) => <TweetBlock key={t._id} tweet={t} />)
          ) : (
            <div className="p-8 text-center text-gray-500">No liked tweets yet.</div>
          ))}
      </div>

      {/* Edit Profile Modal */}
      {isEditing && (
        <div className="fixed inset-0 bg-white/10 z-50 flex justify-center items-center p-4">
          <div className="bg-black border border-gray-800 rounded-2xl w-full max-w-md p-4">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-4">
                <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-white/10 rounded-full">
                  <X className="w-5 h-5 text-white" />
                </button>
                <h2 className="text-xl font-bold">Edit Profile</h2>
              </div>
              <button
                onClick={handleEditSubmit}
                disabled={isUpdating}
                className="bg-white text-black font-bold py-1.5 px-4 rounded-full disabled:opacity-50"
              >
                Save
              </button>
            </div>

            <div className="relative mb-8 w-fit mx-auto">
              <img
                src={editAvatarPreview || `https://ui-avatars.com/api/?name=${profileUser.name}&background=random`}
                alt="Avatar Edit"
                className="w-24 h-24 rounded-full object-cover"
              />
              <button
                onClick={() => fileRef.current?.click()}
                className="absolute inset-0 bg-black/40 flex justify-center items-center rounded-full transition-colors cursor-pointer"
              >
                <span className="text-white text-xs font-bold bg-black/60 px-2 py-1 rounded-full">Change</span>
              </button>
              <input type="file" ref={fileRef} hidden accept="image/*" onChange={handleImageChange} />
            </div>

            <div className="mb-4 text-left">
              <label className="text-sm text-gray-400 pl-2 block mb-1">Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full bg-transparent border border-gray-700 rounded-md p-3 text-white focus:outline-none focus:border-twitter-blue"
              />
            </div>
          </div>
        </div>
      )}

      {/* Follower/Following Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-white/10 z-50 flex justify-center items-center p-4" onClick={(e) => {if(e.target===e.currentTarget) setModalOpen(false)}}>
          <div className="bg-black border border-gray-800 rounded-2xl w-full max-w-sm h-96 flex flex-col overflow-hidden">
            <div className="flex items-center gap-4 p-4 border-b border-gray-800 sticky top-0 bg-black/80 backdrop-blur-md">
              <button onClick={() => setModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full">
                <X className="w-5 h-5 text-white" />
              </button>
              <h2 className="text-xl font-bold">{modalType === 'followers' ? 'Followers' : 'Following'}</h2>
            </div>
            
            <div className="overflow-y-auto flex-1 p-2 bg-black">
              {profileUser[modalType].length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  {modalType === 'followers' ? 'No followers yet.' : 'Not following anyone yet.'}
                </div>
              ) : (
                profileUser[modalType].map((u) => (
                  <Link
                    key={u._id}
                    to={`/profile/${u.username}`}
                    onClick={() => setModalOpen(false)}
                    className="flex items-center gap-3 p-3 hover:bg-white/5 transition-colors rounded-lg"
                  >
                    <img src={u.avatar || `https://ui-avatars.com/api/?name=${u.name}&background=random`} alt={u.name} className="w-10 h-10 object-cover rounded-full" />
                    <div className="flex flex-col">
                      <span className="font-bold text-white text-sm hover:underline">{u.name}</span>
                      <span className="text-gray-500 text-sm">@{u.username}</span>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
