import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import CreateTweet from '../components/CreateTweet';
import TweetBlock from '../components/TweetBlock';
import { useInView } from 'react-intersection-observer';

const Home = () => {
  const [tweets, setTweets] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  const { ref, inView } = useInView({
    threshold: 0.5,
  });

  const fetchTweets = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const res = await axios.get(`/api/tweets?page=${page}`);
      
      if (res.data.length === 0 || res.data.length < 20) {
        setHasMore(false);
      }
      
      setTweets((prev) => [...prev, ...res.data]);
      setPage((prev) => prev + 1);
    } catch (err) {
      console.error('Error fetching tweets', err);
    } finally {
      setLoading(false);
    }
  }, [page, loading, hasMore]);

  useEffect(() => {
    // Initial fetch
    if (page === 1 && tweets.length === 0) {
      fetchTweets();
    }
  }, [fetchTweets, page, tweets.length]);

  // Infinite Scroll Trigger
  useEffect(() => {
    if (inView && hasMore && !loading) {
      fetchTweets();
    }
  }, [inView, fetchTweets, hasMore, loading]);

  const handleTweetCreated = (newTweet) => {
    setTweets((prev) => [newTweet, ...prev]);
  };

  const handleDeleteSelected = (tweetId) => {
    setTweets((prev) => prev.filter((t) => t._id !== tweetId));
  };

  return (
    <div className="w-full">
      {/* Header */}
      <h1 className="text-xl font-bold p-4 bg-black/80 backdrop-blur-md sticky top-0 z-10 border-b border-gray-800">
        Home
      </h1>

      <CreateTweet onTweetCreated={handleTweetCreated} />

      {/* Tweet Feed */}
      <div className="flex flex-col w-full">
        {tweets.map((tweet) => (
          <TweetBlock key={tweet._id} tweet={tweet} onDeleteSelected={handleDeleteSelected} />
        ))}
      </div>

      {/* Infinite Scroll Indicator */}
      {hasMore ? (
        <div ref={ref} className="p-4 flex justify-center text-gray-500">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-twitter-blue"></div>
        </div>
      ) : (
        <div className="p-4 text-center text-gray-500 text-sm">
          No more tweets to show.
        </div>
      )}
    </div>
  );
};

export default Home;
