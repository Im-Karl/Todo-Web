import mongoose, {Document, Schema} from  "mongoose";
import { title } from "process";

export interface ITodo extends Document {
    title: string;
    description: string;
    isCompleted: boolean;
    createdAt: Date;
}

const TodoSchema: Schema = new Schema({
    title: {type: String, require: true, trim: true},
    description: { type: String, require: false, default: ''},
    isCompleted: {type: Boolean, default: false},
    createdAt: { type: Date, default: Date.now},
});

export default mongoose.model<ITodo>('Todo', TodoSchema);