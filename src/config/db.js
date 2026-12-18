import mongoose from "mongoose";

const connectDB = async () => {
    try {
      const mongoUri = process.env.MONGO_URI;
      if (!mongoUri) {
        throw new Error("MONGO_URI is not set. Add it to src/.env or the environment.");
      }

      await mongoose.connect(mongoUri);
      console.log(`MongoDB Connected Successfully`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
}

export default connectDB;