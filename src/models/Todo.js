import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const TodoSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String },
    completed: { type: Boolean, default: false },
    dueDate: { type: Date },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

const Todo = model('Todo', TodoSchema);

export default Todo;
