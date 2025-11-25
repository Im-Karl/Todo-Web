import express, { Request, Response } from 'express';
import Todo, { ITodo } from '../models/Todo';
import { protect } from '../middleware/authMiddleware'; 
import mongoose from 'mongoose';

type CreateTodoDto = {
  title: string;
  description?: string;
  subtasks?: { name: string }[];
};

interface AuthRequest<P = {}, ResBody = any, ReqBody = any, ReqQuery = any>
    extends Request<P, ResBody, ReqBody, ReqQuery> {
    user?: { _id: mongoose.Types.ObjectId };
}

const router = express.Router();
const PAGE_SIZE = 10;

router.get("/", protect, async (req: AuthRequest, res: Response) => {
    const userId = req.user!._id;
    try {
        const pageParam = parseInt(req.query.pageParam as string) || 0;
        const skip = pageParam * PAGE_SIZE;

        const todos = await Todo.find({ user: userId })
            .sort({createdAt: -1})
            .skip(skip)
            .limit(PAGE_SIZE);

        const totalCount = await Todo.countDocuments({ user: userId }); 
        const nextCursor = (skip + todos.length) < totalCount ? pageParam + 1 : undefined;

        res.status(200).json({ data: todos, nextCursor: nextCursor });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching todos'});
    }
});

router.post("/", protect, async (req: AuthRequest<{},{}, CreateTodoDto>, res: Response) => {
    const newTodoData = req.body;
    const userId = req.user!._id; 
    
    try {
        const newTodo = new Todo({ ...newTodoData, user: userId }); 
        const savedTodo = await newTodo.save();
        res.status(201).json(savedTodo);
    } catch (error) {
        res.status(500).json({ message: "Error creating todo"});
    }
});

router.put('/:id', protect, async (req: AuthRequest<{ id: string }, {}, Partial<ITodo>>, res: Response) => {
    const userId = req.user!._id;
    try {
        const updatedTodo = await Todo.findOneAndUpdate(
            { _id: req.params.id, user: userId },
            req.body,
            { new: true }
        );
        
        if (!updatedTodo) {
             return res.status(404).json({ message: "Todo not found or not owned by user"});
        }
        res.status(200).json(updatedTodo);
    } catch (error) {
        res.status(500).json({message: "error updating todo" });
    }
});

router.get('/:id', protect, async (req: AuthRequest<{ id: string }>, res: Response) => {
    const userId = req.user!._id;
    try {
        const todo = await Todo.findOne({ _id: req.params.id, user: userId });
        if (!todo) return res.status(404).json({ message: 'Todo not found or not owned by user' });
        res.status(200).json(todo);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching todo' });
    }
});

router.delete('/:id', protect, async (req: AuthRequest<{ id: string }>, res: Response) => {
    const userId = req.user!._id;
    try {
        const deletedTodo = await Todo.findOneAndDelete({ _id: req.params.id, user: userId });

        if (!deletedTodo) {
            return res.status(404).json({ message: 'Todo not found or not owned by user' });
        }
        res.status(200).json({ message: 'Todo deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting todo' });
    }
});

router.put('/:todoId/subtasks/:subtaskId', protect, async (req: AuthRequest<{ todoId: string, subtaskId: string }>, res: Response) => {
    const userId = req.user!._id;
    const { todoId, subtaskId } = req.params;
    const { isCompleted } = req.body;

    try {
        // Tìm Todo và subtask bên trong Todo
        const todo = await Todo.findOne({ _id: todoId, user: userId });

        if (!todo) {
            return res.status(404).json({ message: 'Todo not found or not owned by user' });
        }

        const subtask = todo.subtasks?.find(sub => sub.id === subtaskId);

        if (!subtask) {
            return res.status(404).json({ message: 'Subtask not found' });
        }

        subtask.isCompleted = isCompleted;

        await todo.save(); 

        res.status(200).json(todo); 
    } catch (error) {
        res.status(500).json({ message: 'Error updating subtask' });
    }
});


export default router;