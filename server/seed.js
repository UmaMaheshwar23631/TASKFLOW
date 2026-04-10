/**
 * Seed script — populates the DB with demo users and tasks.
 *
 * Usage:
 *   node server/seed.js           # seed
 *   node server/seed.js --clear   # wipe all data
 */
require('dotenv').config({ path: `${__dirname}/.env` });
const mongoose = require('mongoose');
const User = require('./models/User');
const Task = require('./models/Task');
const Comment = require('./models/Comment');

const USERS = [
  { name: 'Alice Johnson', email: 'alice@demo.com', password: 'password123' },
  { name: 'Bob Smith',     email: 'bob@demo.com',   password: 'password123' },
  { name: 'Carol White',   email: 'carol@demo.com', password: 'password123' },
];

const makeTasks = (alice, bob, carol) => [
  {
    title: 'Set up CI/CD pipeline',
    description: 'Configure GitHub Actions for automated testing and deployment to Render.',
    status: 'done',
    priority: 'high',
    owner: alice,
    assignee: alice,
    dueDate: new Date(Date.now() - 7 * 86400000),
  },
  {
    title: 'Design the database schema',
    description: 'Define models for User, Task, and Comment with proper indexing.',
    status: 'done',
    priority: 'high',
    owner: alice,
    assignee: bob,
    dueDate: new Date(Date.now() - 3 * 86400000),
  },
  {
    title: 'Build the REST API',
    description: 'Implement all CRUD endpoints with JWT auth and input validation.',
    status: 'in-progress',
    priority: 'high',
    owner: alice,
    assignee: alice,
    dueDate: new Date(Date.now() + 2 * 86400000),
  },
  {
    title: 'Create React frontend',
    description: 'Login, register, dashboard, and task management pages.',
    status: 'in-progress',
    priority: 'high',
    owner: bob,
    assignee: bob,
    dueDate: new Date(Date.now() + 4 * 86400000),
  },
  {
    title: 'Write API test suite',
    description: 'Cover auth and task CRUD with Jest + Supertest.',
    status: 'todo',
    priority: 'medium',
    owner: alice,
    assignee: carol,
    dueDate: new Date(Date.now() + 7 * 86400000),
  },
  {
    title: 'Add dark mode',
    description: 'Implement CSS variable-based dark mode toggle.',
    status: 'todo',
    priority: 'low',
    owner: bob,
    assignee: null,
    dueDate: null,
  },
  {
    title: 'Deploy to production',
    description: 'Backend on Render, frontend on Vercel, DB on Atlas.',
    status: 'todo',
    priority: 'high',
    owner: carol,
    assignee: carol,
    dueDate: new Date(Date.now() + 10 * 86400000),
  },
  {
    title: 'Fix overdue login bug',
    description: 'Users report being logged out unexpectedly after 1 hour.',
    status: 'todo',
    priority: 'high',
    owner: bob,
    assignee: alice,
    dueDate: new Date(Date.now() - 1 * 86400000), // overdue
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB');

  if (process.argv.includes('--clear')) {
    await Promise.all([User.deleteMany({}), Task.deleteMany({}), Comment.deleteMany({})]);
    console.log('🗑️  All data cleared');
    process.exit(0);
  }

  // Wipe existing seed users by email
  // await User.deleteMany({ email: { $in: USERS.map((u) => u.email) } });
  await User.deleteMany({});

  // Create users (pre-save hook hashes passwords)
  // const [alice, bob, carol] = await User.insertMany(
  //   USERS.map((u) => new User(u))
  // );
  // Create users properly (with password hashing)
const savedUsers = await Promise.all(
  USERS.map((u) => {
    const user = new User(u);
    return user.save(); // triggers bcrypt hashing
  })
);

const [a, b, c] = savedUsers;
console.log(`👥 Created ${savedUsers.length} users`);

  // insertMany skips hooks — save individually to trigger bcrypt
  // const savedUsers = await Promise.all(
  //   [alice, bob, carol].map((u) => {
  //     const user = new User({ name: u.name, email: u.email, password: USERS.find(x => x.email === u.email).password });
  //     return user.save();
  //   })
  // );
  // const [a, b, c] = savedUsers;
  // console.log(`👥 Created ${savedUsers.length} users`);

  // Wipe and recreate tasks
  await Task.deleteMany({ owner: { $in: savedUsers.map((u) => u._id) } });
  const tasks = await Task.insertMany(makeTasks(a._id, b._id, c._id));
  console.log(`📋 Created ${tasks.length} tasks`);

  // Add a couple of sample comments
  await Comment.insertMany([
    { task: tasks[2]._id, author: b._id, body: 'Auth endpoints are done, moving on to tasks.' },
    { task: tasks[2]._id, author: a._id, body: 'Great — make sure to add rate limiting too!' },
    { task: tasks[3]._id, author: c._id, body: 'Designs are ready whenever you need them.' },
  ]);
  console.log('💬 Added sample comments');

  console.log('\n🎉 Seed complete! Demo credentials:');
  USERS.forEach((u) => console.log(`   ${u.email}  /  ${u.password}`));

  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
