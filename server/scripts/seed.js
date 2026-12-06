
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import connectDB from '../src/config/db.js';
import Category from '../src/models/Category.js';
import Blog from '../src/models/Blog.js';

dotenv.config();

const categories = [
  {
    name: 'Technology',
    slug: 'technology',
    description: 'Latest technology, software and innovations.',
  },
  {
    name: 'Web Development',
    slug: 'web-development',
    description: 'Frontend, backend and full-stack development.',
  },
  {
    name: 'Programming',
    slug: 'programming',
    description: 'Programming languages, coding and problem solving.',
  },
  {
    name: 'Lifestyle',
    slug: 'lifestyle',
    description: 'Lifestyle, productivity and personal growth.',
  },
  {
    name: 'Design',
    slug: 'design',
    description: 'UI, UX and creative design inspiration.',
  },
];

const seedBlogs = [
  {
    title: 'The Future of Artificial Intelligence',
    slug: 'future-of-artificial-intelligence',
    excerpt: 'Explore how AI is transforming our everyday lives.',
    content: 'Artificial Intelligence is changing the way we work, learn and communicate. From automation to intelligent assistants, AI is creating new opportunities across industries.',
    categorySlug: 'technology',
    tags: ['AI', 'Technology', 'Future'],
    isFeatured: true,
  },
  {
    title: 'Getting Started with React',
    slug: 'getting-started-with-react',
    excerpt: 'Learn the fundamentals of building modern interfaces with React.',
    content: 'React is a JavaScript library for building user interfaces. Components, props and state are some of its core concepts.',
    categorySlug: 'web-development',
    tags: ['React', 'JavaScript', 'Frontend'],
  },
  {
    title: 'Understanding Node.js and Express',
    slug: 'understanding-nodejs-express',
    excerpt: 'A beginner-friendly introduction to backend development.',
    content: 'Node.js allows JavaScript to run on the server. Express makes building APIs and web applications easier.',
    categorySlug: 'web-development',
    tags: ['Node.js', 'Express', 'Backend'],
  },
  {
    title: 'JavaScript Concepts Every Developer Should Know',
    slug: 'javascript-concepts-every-developer-should-know',
    excerpt: 'Understand the important concepts behind JavaScript.',
    content: 'Closures, promises, asynchronous programming and the event loop are essential JavaScript concepts.',
    categorySlug: 'programming',
    tags: ['JavaScript', 'Coding', 'Programming'],
  },
  {
    title: 'Building Better Coding Habits',
    slug: 'building-better-coding-habits',
    excerpt: 'Simple habits that can improve your programming journey.',
    content: 'Consistency, practice, reading documentation and building projects help developers improve their skills.',
    categorySlug: 'programming',
    tags: ['Coding', 'Productivity', 'Learning'],
  },
  {
    title: 'The Importance of Work-Life Balance',
    slug: 'importance-of-work-life-balance',
    excerpt: 'Why balancing work and personal life matters.',
    content: 'A healthy work-life balance supports productivity, creativity and long-term personal well-being.',
    categorySlug: 'lifestyle',
    tags: ['Lifestyle', 'Balance', 'Wellness'],
  },
  {
    title: 'How to Stay Productive as a Student',
    slug: 'stay-productive-as-a-student',
    excerpt: 'Practical ways to manage your time and studies.',
    content: 'Setting clear goals, planning your day and taking regular breaks can make studying more effective.',
    categorySlug: 'lifestyle',
    tags: ['Student', 'Productivity', 'Study'],
  },
  {
    title: 'UI Design Principles for Beginners',
    slug: 'ui-design-principles-for-beginners',
    excerpt: 'Learn the basic principles of clean and usable interfaces.',
    content: 'Visual hierarchy, consistency, spacing, typography and contrast are important principles of UI design.',
    categorySlug: 'design',
    tags: ['UI', 'Design', 'Typography'],
  },
  {
    title: 'Creating User-Friendly Web Experiences',
    slug: 'creating-user-friendly-web-experiences',
    excerpt: 'Make websites easier and more enjoyable to use.',
    content: 'Good user experiences come from understanding users, simplifying navigation and providing clear feedback.',
    categorySlug: 'design',
    tags: ['UX', 'Web Design', 'Accessibility'],
  },
  {
    title: 'Why Every Developer Needs a Portfolio',
    slug: 'why-every-developer-needs-a-portfolio',
    excerpt: 'Showcase your skills and projects with a strong portfolio.',
    content: 'A developer portfolio helps communicate your skills, demonstrate real projects and make your work easier to discover.',
    categorySlug: 'technology',
    tags: ['Portfolio', 'Career', 'Development'],
  },
];

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all(categories.map(({ slug, ...fields }) =>
      Category.updateOne({ slug }, { $set: fields, $setOnInsert: { slug } }, { upsert: true })
    ));
    const createdCategories = await Category.find({ slug: { $in: categories.map(({ slug }) => slug) } });

    const categoryMap = {};

    createdCategories.forEach((category) => {
      categoryMap[category.slug] = category._id;
    });

    const blogs = seedBlogs.map((blog) => ({
      ...blog,
      category: categoryMap[blog.categorySlug],
      status: 'published',
      isFeatured: blog.isFeatured ?? false,
    }));

    blogs.forEach((blog) => delete blog.categorySlug);

    await Promise.all(blogs.map(({ slug, ...fields }) =>
      Blog.updateOne({ slug }, { $set: fields, $setOnInsert: { slug } }, { upsert: true, runValidators: true })
    ));

    console.log('Seed data upserted successfully; unrelated database records were preserved.');
    console.log(`Categories: ${createdCategories.length}`);
    console.log(`Sample blogs upserted: ${blogs.length}`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedData();
