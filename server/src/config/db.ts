import mongoose from 'mongoose'

export const connectDB = async () => {

    if (!process.env.MONGO_URI) {
        console.error('MONGO_URI is not defined in environment variables');
        process.exit(1);
      }

  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected to MongoDB')
  } catch (error) {
    console.log(error)
    process.exit(1);
  }
}