import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors'; 
import authRouter from './routes/authRoutes.js';
import userRouter from './routes/userRoutes.js';
import codeforcesRouter from './routes/codeforcesRoutes.js'
import connectDB from './db/connectDB.js';

dotenv.config();
const app = express();

const port = process.env.PORT || 8000;
const DATABASE_URL = process.env.DATABASE_URL;
await connectDB(DATABASE_URL);

app.use(cors());
  
app.use(express.json());
app.use("/api/auth", authRouter);  
app.use("/api/user", userRouter);  
app.use("/api/codeforces", codeforcesRouter);

app.listen(port, () => {
    console.log(`Server is running on PORT ${port}`);
});
