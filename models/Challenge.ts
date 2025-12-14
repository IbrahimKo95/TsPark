import { Schema, model } from 'mongoose';
import { IChallenge } from '../types';

const challengeSchema = new Schema<IChallenge>({
    title: { type: String, required: true },
    description: { type: String, required: true },
    creator: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    creatorType: {
        type: String,
        enum: ['client', 'gym_owner'],
        required: true
    },
    gym: { type: Schema.Types.ObjectId, ref: 'Gym' },
    objectives: [{
        description: String,
        target: Number,
        unit: String
    }],
    exercises: [{
        exerciseType: { type: Schema.Types.ObjectId, ref: 'ExerciseType' },
        sets: Number,
        reps: Number,
        duration: Number,
        notes: String
    }],
    difficulty: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced'],
        required: true
    },
    duration: {
        value: { type: Number, required: true },
        unit: { type: String, enum: ['days', 'weeks', 'months'], default: 'days' }
    },
    challengeType: {
        type: String,
        enum: ['individual', 'collaborative', 'competitive'],
        default: 'individual'
    },
    participants: [{
        user: { type: Schema.Types.ObjectId, ref: 'User' },
        joinedAt: { type: Date, default: Date.now },
        status: {
            type: String,
            enum: ['active', 'completed', 'abandoned'],
            default: 'active'
        },
        progress: { type: Number, default: 0 },
        completedAt: Date
    }],
    stats: {
        totalParticipants: { type: Number, default: 0 },
        totalCompleted: { type: Number, default: 0 },
        averageCompletionRate: { type: Number, default: 0 }
    },
    rewards: {
        points: { type: Number, default: 10 },
        badges: [{ type: Schema.Types.ObjectId, ref: 'Badge' }]
    },
    startDate: Date,
    endDate: Date,
    isActive: { type: Boolean, default: true },
    isPublic: { type: Boolean, default: true }
}, { timestamps: true });

export default model<IChallenge>('Challenge', challengeSchema);
