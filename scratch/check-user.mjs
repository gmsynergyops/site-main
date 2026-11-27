import dotenv from 'dotenv';
dotenv.config();
import { MongoClient } from 'mongodb';

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log("No MONGODB_URI in env");
    process.exit(1);
  }
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db();
  const users = await db.collection('users').find({}).toArray();
  console.log("=== USERS COUNT:", users.length, "===");
  for (const u of users) {
    console.log(JSON.stringify({
      id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      isActive: u.isActive,
      authProvider: u.authProvider,
      passwordHash: u.passwordHash,
      isTempPassword: u.isTempPassword
    }, null, 2));
  }
  await client.close();
  process.exit(0);
}

run().catch(err => {
  console.error("Error:", err);
  process.exit(1);
});

