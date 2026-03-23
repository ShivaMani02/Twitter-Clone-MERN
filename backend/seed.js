require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Tweet = require('./models/Tweet');

// Random public images for realistic feel
const avatars = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&q=80',
  'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=150&q=80',
  'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=150&q=80',
];

const tweetImages = [
  'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=80', // coding
  'https://images.unsplash.com/photo-1627398225058-f4f4087336eb?w=600&q=80', // tech
  '', // text only
  '', // text only
  'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80', // nature
];

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for Seeding...');

    // Warning: This clears existing data to ensure a fresh clean state.
    await User.deleteMany();
    await Tweet.deleteMany();

    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash('password123', salt);

    // Create 4 Users
    const usersCreated = await User.insertMany([
      {
        name: 'John Developer',
        username: 'johndev',
        email: 'john@example.com',
        password,
        avatar: avatars[0],
        isVerified: true,
      },
      {
        name: 'Sarah Engineer',
        username: 'saraheng',
        email: 'sarah@example.com',
        password,
        avatar: avatars[1],
        isVerified: true,
      },
      {
        name: 'Tech Updates',
        username: 'techdaily',
        email: 'tech@example.com',
        password,
        avatar: avatars[2],
        isVerified: true,
      },
      {
        name: 'Emma Designer',
        username: 'emmaui',
        email: 'emma@example.com',
        password,
        avatar: avatars[3],
        isVerified: true,
      },
    ]);

    console.log(`Created ${usersCreated.length} users...`);

    // Let them follow each other
    await User.findByIdAndUpdate(usersCreated[0]._id, { following: [usersCreated[1]._id] });
    await User.findByIdAndUpdate(usersCreated[1]._id, { followers: [usersCreated[0]._id] });

    // Create Tweets
    const tweetsList = [
      {
        user: usersCreated[0]._id,
        text: 'Just finished pushing the deployment branch! Always feels great to get things into production. 🚀💻',
        image: tweetImages[0],
      },
      {
        user: usersCreated[1]._id,
        text: 'Exploring React 19 architecture patterns today. The new hooks look so clean!',
        image: tweetImages[1],
      },
      {
        user: usersCreated[2]._id,
        text: 'BREAKING: Global tech stacks are shifting towards full serverless architectures going into 2026. What do you guys think?',
        image: tweetImages[2],
      },
      {
        user: usersCreated[3]._id,
        text: 'Took a break from Figma today and stepped outside. The colors out here are giving me a lot of UI inspiration! 🌲🌿',
        image: tweetImages[4],
      },
      {
        user: usersCreated[0]._id,
        text: 'If your MERN stack feels slow, remember to setup proper indexers in MongoDB. Game changer.',
        image: tweetImages[3],
      },
    ];

    const tweetsCreated = await Tweet.insertMany(tweetsList);
    console.log(`Created ${tweetsCreated.length} tweets...`);

    // Add some random likes
    await Tweet.findByIdAndUpdate(tweetsCreated[0]._id, { likes: [usersCreated[1]._id, usersCreated[2]._id] });
    await Tweet.findByIdAndUpdate(tweetsCreated[1]._id, { likes: [usersCreated[0]._id] });

    console.log('--- SEEDING COMPLETE ---');
    console.log('You can now login with any seeded user:');
    console.log('Email: john@example.com');
    console.log('Password: password123');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
