import { Schema, model } from 'mongoose';
import { IBadge } from '../types';

const badgeSchema = new Schema<IBadge>({
    name: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    icon: String,
    rules: {
        type: {
            type: String,
            enum: [
                'challenges_completed',
                'total_workouts',
                'calories_burned',
                'consecutive_days',
                'score_reached',
                'friends_invited',
                'gym_challenges_completed'
            ],
            required: true
        },
        threshold: { type: Number, required: true },
        conditions: Schema.Types.Mixed
    },
    category: {
        type: String,
        enum: ['bronze', 'silver', 'gold', 'platinum', 'special'],
        default: 'bronze'
    },
    pointsValue: { type: Number, default: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default model<IBadge>('Badge', badgeSchema);