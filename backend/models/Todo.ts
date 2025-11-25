import mongoose, {Document, Schema} from  "mongoose";

export interface ISubtask extends Document {
    name: string;
    isCompleted: boolean;
}

export interface ITodo extends Document {
    title: string;
    description: string;
    isCompleted: boolean;
    createdAt: Date;
    user: mongoose.Schema.Types.ObjectId;
    subtasks?: ISubtask[];
}

const SubtaskSchema: Schema = new Schema({
    name: { type: String, required: true },
    isCompleted: { type: Boolean, default: false } 
});

const TodoSchema: Schema = new Schema({
    title: {type: String, require: true, trim: true},
    description: { type: String, require: false, default: ''},
    isCompleted: {type: Boolean, default: false},
    createdAt: { type: Date, default: Date.now},
    user: { 
        type: mongoose.Schema.Types.ObjectId, 
        required: true, 
        ref: 'User' 
    },
    subtasks: [SubtaskSchema],
});

export default mongoose.model<ITodo>('Todo', TodoSchema);