const Tweet = require('../models/Tweet');
const User = require('../models/User');
const { cloudinary } = require('../utils/cloudinary');

// @desc    Get all tweets (Feed)
// @route   GET /api/tweets
// @access  Public or Private
const getTweets = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 20;
    const skip = (page - 1) * limit;

    const tweets = await Tweet.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'name username avatar');

    res.status(200).json(tweets);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving tweets' });
  }
};

// @desc    Create a tweet
// @route   POST /api/tweets
// @access  Private
const createTweet = async (req, res) => {
  try {
    const { text } = req.body;
    let image = '';
    let imagePublicId = '';

    if (req.file) {
      image = req.file.path;
      imagePublicId = req.file.filename;
    }

    if (!text && !image) {
      return res.status(400).json({ message: 'Tweet must contain text or an image' });
    }

    const tweet = await Tweet.create({
      user: req.user._id,
      text,
      image,
      imagePublicId,
    });

    const populatedTweet = await Tweet.findById(tweet._id).populate('user', 'name username avatar');

    res.status(201).json(populatedTweet);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating tweet' });
  }
};

// @desc    Delete a tweet
// @route   DELETE /api/tweets/:id
// @access  Private
const deleteTweet = async (req, res) => {
  try {
    const tweet = await Tweet.findById(req.params.id);

    if (!tweet) {
      return res.status(404).json({ message: 'Tweet not found' });
    }

    // Check user
    if (tweet.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'User not authorized to delete this tweet' });
    }

    // Delete image from cloudinary if it exists
    if (tweet.imagePublicId) {
      await cloudinary.uploader.destroy(tweet.imagePublicId);
    }

    await Tweet.findByIdAndDelete(req.params.id);

    res.status(200).json({ id: req.params.id, message: 'Tweet deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting tweet' });
  }
};

// @desc    Like or Unlike a tweet
// @route   PUT /api/tweets/:id/like
// @access  Private
const toggleLike = async (req, res) => {
  try {
    const tweet = await Tweet.findById(req.params.id);

    if (!tweet) {
      return res.status(404).json({ message: 'Tweet not found' });
    }

    const isLiked = tweet.likes.includes(req.user._id);

    if (isLiked) {
      // Unlike
      tweet.likes.pull(req.user._id);
    } else {
      // Like
      tweet.likes.push(req.user._id);
    }

    await tweet.save();

    res.status(200).json({ id: req.params.id, likes: tweet.likes });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error toggling like' });
  }
};

// @desc    Get liked tweets by a user
// @route   GET /api/tweets/likes/:userId
// @access  Public
const getUserLikedTweets = async (req, res) => {
  try {
    const userId = req.params.userId;
    const tweets = await Tweet.find({ likes: userId })
      .sort({ createdAt: -1 })
      .populate('user', 'name username avatar');

    res.status(200).json(tweets);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving liked tweets' });
  }
};

// @desc    Get user's tweets
// @route   GET /api/tweets/user/:userId
// @access  Public
const getUserTweets = async (req, res) => {
  try {
    const userId = req.params.userId;
    const tweets = await Tweet.find({ user: userId })
      .sort({ createdAt: -1 })
      .populate('user', 'name username avatar');

    res.status(200).json(tweets);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving user tweets' });
  }
};

module.exports = {
  getTweets,
  createTweet,
  deleteTweet,
  toggleLike,
  getUserLikedTweets,
  getUserTweets,
};
