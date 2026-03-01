import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors'; 
import authRouter from './routes/auth_routes.js';
import userRouter from './routes/user_routes.js';
import mongoose from 'mongoose';
import connectDB from './db/connectDB.js';
dotenv.config();
const app = express();

const port = process.env.PORT || 8000;
const DATABASE_URL = process.env.DATABASE_URL;
await connectDB(DATABASE_URL);

app.use(
    cors({
      origin: "*",
      methods: ["GET", "POST", "DELETE", "PUT"],
      allowedHeaders: [
        "Content-Type",
        "Authorization",
        "Cache-Control",
        "Expires",
        "Pragma",
      ],
      credentials: true,
    })
  );
  

app.use(express.json());
app.use("/api/auth", authRouter);  
app.use("/api/user", userRouter);  

app.listen(port, () => {
    console.log(`Server is running on PORT ${port}`);
});
