import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import Gig from '../models/Gig.js';

async function run() {
  await connectDB();
  console.log('[seed] connected');

  // Admin
  const adminEmail = 'admin@skill-link.local';
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = new User({
      name: 'Skill-Link Admin',
      email: adminEmail,
      role: 'admin',
      emailVerified: true,
      status: 'active',
    });
    await admin.setPassword('Admin@12345');
    await admin.save();
    console.log(`[seed] admin created: ${adminEmail} / Admin@12345`);
  }

  // Demo student
  const studentEmail = 'asad@nust.edu.pk';
  let student = await User.findOne({ email: studentEmail });
  if (!student) {
    student = new User({
      name: 'Asad Khan',
      email: studentEmail,
      role: 'student',
      university: 'NUST',
      skills: ['React', 'Node.js', 'MongoDB'],
      bio: 'Full-stack web developer student at NUST.',
      emailVerified: true,
      verificationStatus: 'approved',
    });
    await student.setPassword('Student@12345');
    await student.save();
  }

  // Demo client
  const clientEmail = 'client@example.com';
  let client = await User.findOne({ email: clientEmail });
  if (!client) {
    client = new User({
      name: 'Sarah Client',
      email: clientEmail,
      role: 'client',
      emailVerified: true,
    });
    await client.setPassword('Client@12345');
    await client.save();
  }

  // Demo gig
  const gigTitle = 'I will build you a full-stack MERN web app';
  const existingGig = await Gig.findOne({ title: gigTitle });
  if (!existingGig) {
    await Gig.create({
      student: student._id,
      title: gigTitle,
      description:
        'I will design and build a production-ready MERN stack web app with authentication, dashboard, and deployment.',
      price: 120,
      deliveryDays: 7,
      category: 'web-development',
      skills: ['React', 'Node.js', 'MongoDB', 'Express'],
    });
  }

  console.log('[seed] done');
  await disconnectDB();
  process.exit(0);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
