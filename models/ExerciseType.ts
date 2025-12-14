import { Schema, model } from 'mongoose';
import { IExerciseType } from '../types';

const exerciseTypeSchema = new Schema<IExerciseType>({
    name: { type: String, required: true, unique: true },
    description: String,
    targetMuscles: [String],
    category: {
        type: String,
        enum: ['cardio', 'strength', 'flexibility', 'balance', 'mixed'],
        required: true
    },
    equipment: [String],
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'] },
    caloriesPerMinute: Number,
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

export default model<IExerciseType>('ExerciseType', exerciseTypeSchema);