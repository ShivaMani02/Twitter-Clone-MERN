const User = require('../models/User');
const Tweet = require('../models/Tweet');
const { cloudinary } = require('../utils/cloudinary');

// @desc    Get user profile
// @route   GET /api/users/:username
// @access  Public
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('-password')
      .populate('followers', 'name username avatar')
      .populate('following', 'name username avatar');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const tweetCount = await Tweet.countDocuments({ user: user._id });

    res.status(200).json({ user, tweetCount });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving profile' });
  }
};

// @desc    Update user profile & Avatar
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.name = req.body.name || user.name;
    // Allow username change but check for conflicts
    if (req.body.username && req.body.username !== user.username) {
      const usernameExists = await User.findOne({ username: req.body.username });
      if (usernameExists) {
        return res.status(400).json({ message: 'Username already taken' });
      }
      user.username = req.body.username;
    }

    if (req.file) {
      // If user uploads a new avatar, delete old one from Cloudinary first
      if (user.avatarPublicId) {
        await cloudinary.uploader.destroy(user.avatarPublicId);
      }

      user.avatar = req.file.path;
      user.avatarPublicId = req.file.filename;
    }

    const updatedUser = await user.save();

    res.status(200).json({
      _id: updatedUser._id,
      name: updatedUser.name,
      username: updatedUser.username,
      email: updatedUser.email,
      avatar: updatedUser.avatar,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating profile' });
  }
};

// @desc    Follow or Unfollow user
// @route   PUT /api/users/:id/follow
// @access  Private
const toggleFollow = async (req, res) => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.user._id;

    if (targetUserId.toString() === currentUserId.toString()) {
      return res.status(400).json({ message: 'You cannot follow yourself' });
    }

    const targetUser = await User.findById(targetUserId);
    const currentUser = await User.findById(currentUserId);

    if (!targetUser || !currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isFollowing = currentUser.following.includes(targetUserId);

    if (isFollowing) {
      // Unfollow
      currentUser.following.pull(targetUserId);
      targetUser.followers.pull(currentUserId);
    } else {
      // Follow
      currentUser.following.push(targetUserId);
      targetUser.followers.push(currentUserId);
    }

    await currentUser.save();
    await targetUser.save();

    res.status(200).json({
      following: currentUser.following,
      followers: targetUser.followers,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error toggling follow' });
  }
};

// @desc    Search Users
// @route   GET /api/users/search?q=query
// @access  Public
const searchUsers = async (req, res) => {
  try {
    const query = req.query.q;
    let users = [];

    if (query) {
      // Search by name or username using regex
      users = await User.find({
        $or: [
          { name: { $regex: query, $options: 'i' } },
          { username: { $regex: query, $options: 'i' } },
        ],
      })
        .select('name username avatar')
        .limit(10);
    } else {
      // Random follow suggestions (aggregate sample)
      users = await User.aggregate([
        { $sample: { size: 5 } },
        { $project: { password: 0, email: 0, followers: 0, following: 0, avatarPublicId: 0 } },
      ]);
      // Populate mongoose models to match structure if needed, but simple objects are fine for suggestions
    }

    res.status(200).json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error searching users' });
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile,
  toggleFollow,
  searchUsers,
};
