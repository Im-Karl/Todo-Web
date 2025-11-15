import express, {Request, Response} from 'express';
import User, {IUser} from '../models/User';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your_default_secret_key';

const generateToken = (id: mongoose.Types.ObjectId) => {
    return jwt.sign({id}, JWT_SECRET, {
        expiresIn: '30d',
    });
};

router.post('/register', async (req: Request, res: Response) => {
    const {username, email, password} = req.body;

    try {
        const userExists = await User.findOne({email});
        if(userExists){
            return res.status(400).json({message: 'User already exists'});
        }
        const user = await User.create({ username, email, password});

        res.status(201).json({
            _id: user._id,
            username: user.username,
            email: user.email,
            token: generateToken(user._id as mongoose.Types.ObjectId),
        });
    } catch (error) {
        res.status(500).json({ message: 'Error registering user' });
    }
});

router.post('/login', async (req: Request, res:Response) => {
    const {email, password} = req.body;
    try {
        const user = await User.findOne({email});

        if(user && (await user.matchPassword(password))){
            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                token: generateToken(user._id as mongoose.Types.ObjectId),
            });
        }else{
            res.status(401).json({ message: "Invalid email or password"});
        }
    } catch (error) {
        res.status(500).json({ message: "Error logging in"});
    }
});

export default router;