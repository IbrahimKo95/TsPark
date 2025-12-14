import { Schema, model } from 'mongoose';
import { IGym } from '../types';

const gymSchema = new Schema<IGym>({
    name: { type: String, required: true },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    address: {
        street: String,
        city: String,
        postalCode: String,
        country: String
    },
    contact: {
        phone: String,
        email: String,
        website: String
    },
    description: String,
    facilities: [String],
    rooms: [{
        name: { type: String, required: true },
        capacity: { type: Number, required: true },
        equipment: [String],
        exerciseTypes: [{ type: Schema.Types.ObjectId, ref: 'ExerciseType' }],
        difficultyLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced', 'all'] }
    }],
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    approvedAt: Date,
    stats: {
        totalChallengesProposed: { type: Number, default: 0 },
        totalMembers: { type: Number, default: 0 },
        score: { type: Number, default: 0 }
    },
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default model<IGym>('Gym', gymSchema);