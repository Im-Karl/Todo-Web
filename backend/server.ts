import express from "express";
import dotenv from 'dotenv';
import cors from "cors";
import mongoose  from  "mongoose";
import todoRoutes from './routes/todos';
import authRoutes from './routes/auth'

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGO_URI || '';


app.use(cors({
    origin: 'http://localhost:5173'
}));
app.use(express.json());

mongoose.connect(mongoUri)
    .then(() => console.log("MongoDB connected successfully"))
    .catch(err => console.error("MongoDB connection error: ", err));

app.use('/api/todos', todoRoutes);
app.use('/api/auth', authRoutes);

app.get("/", (req,res) => res.send('Todo API is running!'));

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});