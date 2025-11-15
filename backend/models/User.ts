import mongoose, {Document, Schema} from "mongoose";
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
    username: string;
    email: string;
    password: string;
    matchPassword(enteredPassword: string): Promise<boolean>;
}

const UserSchema: Schema = new Schema({
    username: { type: String, require: true, unique: true, trim: true},
    email: {type: String, require: true, unique: true, trim: true},
    password: {type: String, require: true},
});


UserSchema.pre<IUser>('save', async function (next) {
    if(!this.isModified('password')) {
        return next();
    }

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

UserSchema.methods.matchPassword = async function (enteredPassword: string): Promise<boolean> {
    return await bcrypt.compare(enteredPassword, this.password);
}

export default mongoose.model<IUser>('User', UserSchema);