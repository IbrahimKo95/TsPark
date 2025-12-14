import { Schema, model } from 'mongoose';
import { IWorkout } from '../types';

const workoutSchema = new Schema<IWorkout>({
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    challenge: { type: Schema.Types.ObjectId, ref: 'Challenge' },
    exercises: [{
        exerciseType: { type: Schema.Types.ObjectId, ref: 'ExerciseType' },
        sets: Number,
        reps: Number,
        duration: Number,
        weight: Number,
        notes: String
    }],
    totalDuration: { type: Number, required: true },
    caloriesBurned: Number,
    gym: { type: Schema.Types.ObjectId, ref: 'Gym' },
    location: String,
    notes: String,
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'] },
    mood: { type: String, enum: ['great', 'good', 'okay', 'tired'] },
    date: { type: Date, default: Date.now }
}, { timestamps: true });

export default model<IWorkout>('Workout', workoutSchema);
