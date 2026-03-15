import mongoose from 'mongoose';
import 'dotenv/config';

const connectDB = async () => {
    try{
        const mongodb = await mongoose.connect(process.env.MONGO_URI, {
            autoIndex: false,
        });

        console.log(`MongoDB connected: ${mongodb.connection.host}`);
    } catch (error) {
        console.error("Connection to Database failed!");
        console.error(error.message);
        process.exit(1);
    }
};

export default connectDB;