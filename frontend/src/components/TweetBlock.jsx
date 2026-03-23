import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Heart, Trash2, MessageCircle, Repeat } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { formatDistanceToNowStrict } from 'date-fns';
import { toast } from 'react-hot-toast';

const TweetBlock = ({ tweet, onDeleteSelected }) => {
  const { user } = useContext(AuthContext);
  const [likes, setLikes] = useState(tweet.likes);
  const [isLiked, setIsLiked] = useState(tweet.likes.includes(user?._id));

  const handleLike = async () => {
    try {
      // Optimistic UI update
      setIsLiked(!isLiked);
      setLikes((prev) =>
        isLiked ? prev.filter((id) => id !== user._id) : [...prev, user._id]
      );

      await axios.put(`/api/tweets/${tweet._id}/like`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to like tweet');
      // Revert optimistic update
      setIsLiked(isLiked);
      setLikes(tweet.likes);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this tweet?')) {
      try {
        await axios.delete(`/api/tweets/${tweet._id}`);
        toast.success('Tweet deleted successfully');
        if (onDeleteSelected) onDeleteSelected(tweet._id);
      } catch (err) {
        console.error(err);
        toast.error('Failed to delete tweet');
      }
    }
  };

  return (
    <article className="border-b border-gray-800 p-4 hover:bg-white/5 transition-colors flex gap-3 cursor-pointer">
      <Link to={`/profile/${tweet.user.username}`} className="flex-shrink-0" onClick={(e) => e.stopPropagation()}>
        <img
          src={tweet.user.avatar || `https://ui-avatars.com/api/?name=${tweet.user.name}&background=random`}
          alt="Avatar"
          className="w-10 h-10 rounded-full object-cover"
        />
      </Link>
      
      <div className="flex flex-col w-full overflow-hidden">
        <div className="flex justify-between items-start">
          <Link to={`/profile/${tweet.user.username}`} className="flex gap-1 items-center truncate" onClick={(e) => e.stopPropagation()}>
            <span className="font-bold hover:underline text-white truncate">{tweet.user.name}</span>
            <span className="text-gray-500 text-sm truncate">@{tweet.user.username}</span>
            <span className="text-gray-500 text-sm">·</span>
            <span className="text-gray-500 text-sm hover:underline shrink-0">
              {formatDistanceToNowStrict(new Date(tweet.createdAt))}
            </span>
          </Link>

          {user?._id === tweet.user._id && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDelete();
              }}
              className="text-gray-500 hover:text-red-500 hover:bg-red-500/10 p-2 rounded-full transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        <p className="text-white mt-1 whitespace-pre-wrap break-words">{tweet.text}</p>
        
        {tweet.image && (
          <div className="mt-3 relative w-full overflow-hidden rounded-2xl border border-gray-800">
            <img src={tweet.image} alt="Tweet media" className="w-full object-cover max-h-96" />
          </div>
        )}

        <div className="flex justify-between text-gray-500 mt-3 max-w-md w-full">
          <button className="flex items-center group gap-1 transition-colors" disabled>
            <div className="p-2 rounded-full group-hover:text-blue-500 group-hover:bg-blue-500/10">
              <MessageCircle className="w-5 h-5" />
            </div>
          </button>
          <button className="flex items-center group gap-1 transition-colors" disabled>
            <div className="p-2 rounded-full group-hover:text-green-500 group-hover:bg-green-500/10">
              <Repeat className="w-5 h-5" />
            </div>
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleLike();
            }}
            className={`flex items-center group gap-1 transition-colors ${
              isLiked ? 'text-red-500' : ''
            }`}
          >
            <div
              className={`p-2 rounded-full group-hover:text-red-500 group-hover:bg-red-500/10 ${
                isLiked ? 'text-red-500 bg-red-500/10' : ''
              }`}
            >
              <Heart
                className="w-5 h-5"
                fill={isLiked ? 'currentColor' : 'none'}
              />
            </div>
            <span className={`text-sm group-hover:text-red-500 ${isLiked ? 'text-red-500' : ''}`}>
              {likes.length > 0 && likes.length}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
};

export default TweetBlock;
