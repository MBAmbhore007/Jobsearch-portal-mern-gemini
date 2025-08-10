import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

//const mongoUrl = "mongodb://localhost:27017/JOB";
const mongoUrl = process.env.mongoLocalURI;

mongoose.connect(mongoUrl, {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;

db.on('connected', () => {
    console.log("MongoDB is Connected");
});

db.on('error', (err) => {
    console.log('some error');
});

db.on('disconnected', () => {
    console.log("MongoDB Disconnected");
});


export default db;
