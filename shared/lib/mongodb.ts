import mongoose, { type Mongoose } from "mongoose"

declare global {
  var mongoose: {
    conn: Mongoose | null
    promise: Promise<Mongoose> | null
  } | undefined
}

let cached = global.mongoose

if (!cached) {
  cached = global.mongoose = {
    conn: null,
    promise: null,
  }
}

export async function connectDB(): Promise<Mongoose> {
  if (cached!.conn) {
    return cached!.conn
  }

  if (!cached!.promise) {
    const uri = process.env.MONGODB_URI
    if (!uri) {
      throw new Error("Please define the MONGODB_URI environment variable")
    }

    cached!.promise = mongoose.connect(uri, {
      bufferCommands: false,
      dbName: "synergy_hospital",
      serverSelectionTimeoutMS: 5000,
    })
  }

  try {
    cached!.conn = await cached!.promise
  } catch (err) {
    cached!.promise = null
    throw err
  }
  return cached!.conn
}