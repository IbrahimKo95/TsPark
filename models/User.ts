import { Schema, model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { IUser } from '../types';

const userSchema = new Schema<IUser>({
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    role: {
        type: String,
        enum: ['super_admin', 'gym_owner', 'client'],
        default: 'client'
    },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    gymId: { type: Schema.Types.ObjectId, ref: 'Gym' },
    profile: {
        weight: Number,
        height: Number,
        goals: [String],
        favoriteExerciseTypes: [{ type: Schema.Types.ObjectId, ref: 'ExerciseType' }]
    },
    stats: {
        totalChallengesCompleted: { type: Number, default: 0 },
        totalCaloriesBurned: { type: Number, default: 0 },
        totalWorkouts: { type: Number, default: 0 },
        score: { type: Number, default: 0 }
    },
    badges: [{
        badgeId: { type: Schema.Types.ObjectId, ref: 'Badge' },
        earnedAt: { type: Date, default: Date.now }
    }],
    friends: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    isActive: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: false }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

userSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
    return await bcrypt.compare(candidatePassword, this.password);
};

export default model<IUser>('User', userSchema);
