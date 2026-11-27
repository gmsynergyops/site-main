import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

await mongoose.connect(process.env.MONGODB_URI, { dbName: "synergy_hospital" });
const db = mongoose.connection.db;

const mediaassets = await db.collection("mediaassets").find({}).toArray();
console.log("mediaassets count:", mediaassets.length);
mediaassets.forEach(m => console.log(m));

await mongoose.disconnect();
