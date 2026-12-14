require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Site = require('./models/Site');
const User = require('./models/User');
const Post = require('./models/Post');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const defs = [
    { name: 'Site A', slug: 'site-a', domain: 'site-a.com', settings: { primaryColor: '#2563eb', tagline: 'Welcome to Site A' } },
    { name: 'Site B', slug: 'site-b', domain: 'site-b.com', settings: { primaryColor: '#16a34a', tagline: 'Welcome to Site B' } },
    { name: 'Site C', slug: 'site-c', domain: 'site-c.com', settings: { primaryColor: '#dc2626', tagline: 'Welcome to Site C' } },
  ];
  for (const d of defs) {
    const site = await Site.findOneAndUpdate({ slug: d.slug }, d, { upsert: true, new: true });
    await Post.findOneAndUpdate({ site: site._id, slug: 'hello-world' },
      { site: site._id, slug: 'hello-world', title: `Hello from ${d.name}`, excerpt: 'First post', content: 'This is a sample post.', published: true },
      { upsert: true });
  }

  const email = 'admin@client.com';
  if (!(await User.findOne({ email }))) {
    await User.create({ name: 'Super Admin', email, password: await bcrypt.hash('Admin@12345', 10), role: 'superadmin' });
  }
  console.log('Seeded. Login: admin@client.com / Admin@12345 (change it!)');
  process.exit(0);
})();
