import mongoose, {Document, Schema} from  "mongoose";
import { title } from "process";

export interface ITodo extends Document {
    title: string;
    description: string;
    isCompleted: boolean;
    createdAt: Date;
    user: mongoose.Schema.Types.ObjectId;
}

const TodoSchema: Schema = new Schema({
    title: {type: String, require: true, trim: true},
    description: { type: String, require: false, default: ''},
    isCompleted: {type: Boolean, default: false},
    createdAt: { type: Date, default: Date.now},
    user: { 
        type: mongoose.Schema.Types.ObjectId, 
        required: true, 
        ref: 'User' // <-- Liên kết (reference) tới User Model
    },
});

export default mongoose.model<ITodo>('Todo', TodoSchema);