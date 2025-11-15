import express , {Request, Response} from 'express';
import Todo, {ITodo} from "../models/Todo";
import { protect } from '../middleware/authMiddleware';
import mongoose from 'mongoose';

interface AuthRequest extends Request {
    user?: {_id: mongoose.Types.ObjectId};
}

const router = express.Router();
const PAGE_SIZE = 10;

router.get("/",protect, async (req: Request, res: Response) => {
    try {
        const pageParam = parseInt(req.query.pageParam as string) || 0;
        const skip = pageParam * PAGE_SIZE;

        const todos = await Todo.find()
            .sort({createdAt: -1})
            .skip(skip)
            .limit(PAGE_SIZE);

        const totalCount = await Todo.countDocuments();
        const nextCursor = (skip + todos.length) < totalCount ? pageParam + 1 : undefined;

        res.status(200).json({
            data: todos,
            nextCursor: nextCursor,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching todos'});
    }
});

router.post("/", protect, async (req: Request<{},{},ITodo>, res: Response) => {
    const {title,description} = req.body;
    try {
        const newTodo = new Todo({ title,description});
        const savedTodo = await newTodo.save();
        res.status(201).json(savedTodo);
    } catch (error) {
        res.status(500).json({ message: "Error creating todo"});
    }
})

router.put('/:id',protect, async (req: Request<{ id: string }, {}, Partial<ITodo>>, res: Response) => {
    try {
        const updatedTodo = await Todo.findByIdAndUpdate(
            req.params.id,
            req.body,
            {new: true}
        );
        if(!updatedTodo) return res.status(404).json({ message: "Todo not found"});
        res.status(200).json(updatedTodo);
    } catch (error) {
        res.status(500).json({message: "error updating todo" });
    }
});

router.get('/:id', protect, async (req: Request<{ id: string }>, res: Response) => {
    try {
        const todo = await Todo.findById(req.params.id);
        if (!todo) return res.status(404).json({ message: 'Todo not found' });
        res.status(200).json(todo);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching todo' });
    }
});


router.delete('/:id', protect, async (req: Request<{ id: string }>, res: Response) => {
    try {
        const deletedTodo = await Todo.findByIdAndDelete(req.params.id);
        if (!deletedTodo) return res.status(404).json({ message: 'Todo not found' });
        res.status(200).json({ message: 'Todo deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting todo' });
    }
});

export default router;