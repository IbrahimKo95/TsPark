import { Document, Types } from 'mongoose';

export interface IUser extends Document {
    email: string;
    password: string;
    role: 'super_admin' | 'gym_owner' | 'client';
    firstName: string;
    lastName: string;
    gymId?: Types.ObjectId;
    profile: {
        weight?: number;
        height?: number;
        goals?: string[];
        favoriteExerciseTypes?: Types.ObjectId[];
    };
    stats: {
        totalChallengesCompleted: number;
        totalCaloriesBurned: number;
        totalWorkouts: number;
        score: number;
    };
    badges: Array<{
        badgeId: Types.ObjectId;
        earnedAt: Date;
    }>;
    friends: Types.ObjectId[];
    isActive: boolean;
    isVerified: boolean;
    comparePassword(candidatePassword: string): Promise<boolean>;
}

export interface IGym extends Document {
    // _id?: Types.ObjectId;
    name: string;
    owner: Types.ObjectId;
    address: {
        street?: string;
        city?: string;
        postalCode?: string;
        country?: string;
    };
    contact: {
        phone?: string;
        email?: string;
        website?: string;
    };
    description?: string;
    facilities?: string[];
    rooms: IRoom[];
    status: 'pending' | 'approved' | 'rejected';
    approvedBy?: Types.ObjectId;
    approvedAt?: Date;
    stats: {
        totalChallengesProposed: number;
        totalMembers: number;
        score: number;
    };
    isActive: boolean;
}

export interface IRoom {
    _id: Types.ObjectId;
    name: string;
    capacity: number;
    equipment: string[];
    exerciseTypes: Types.ObjectId[];
    difficultyLevel?: 'beginner' | 'intermediate' | 'advanced' | 'all';
}

export interface IExerciseType extends Document {
    name: string;
    description?: string;
    targetMuscles: string[];
    category: 'cardio' | 'strength' | 'flexibility' | 'balance' | 'mixed';
    equipment: string[];
    difficulty?: 'beginner' | 'intermediate' | 'advanced';
    caloriesPerMinute?: number;
    createdBy?: Types.ObjectId;
}

export interface IChallenge extends Document {
    title: string;
    description: string;
    creator: Types.ObjectId;
    creatorType: 'client' | 'gym_owner';
    gym?: Types.ObjectId;
    objectives: Array<{
        description: string;
        target: number;
        unit: string;
    }>;
    exercises: Array<{
        exerciseType: Types.ObjectId;
        sets?: number;
        reps?: number;
        duration?: number;
        notes?: string;
    }>;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    duration: {
        value: number;
        unit: 'days' | 'weeks' | 'months';
    };
    challengeType: 'individual' | 'collaborative' | 'competitive';
    participants: Array<{
        user: Types.ObjectId;
        joinedAt: Date;
        status: 'active' | 'completed' | 'abandoned';
        progress: number;
        completedAt?: Date;
    }>;
    stats: {
        totalParticipants: number;
        totalCompleted: number;
        averageCompletionRate: number;
    };
    rewards: {
        points: number;
        badges: Types.ObjectId[];
    };
    startDate?: Date;
    endDate?: Date;
    isActive: boolean;
    isPublic: boolean;
}

export interface IBadge extends Document {
    name: string;
    description: string;
    icon?: string;
    rules: {
        type: 'challenges_completed' | 'total_workouts' | 'calories_burned' |
            'consecutive_days' | 'score_reached' | 'friends_invited' | 'gym_challenges_completed';
        threshold: number;
        conditions?: any;
    };
    category: 'bronze' | 'silver' | 'gold' | 'platinum' | 'special';
    pointsValue: number;
    createdBy?: Types.ObjectId;
    isActive: boolean;
}

export interface IWorkout extends Document {
    user: Types.ObjectId;
    challenge?: Types.ObjectId;
    exercises: Array<{
        exerciseType: Types.ObjectId;
        sets?: number;
        reps?: number;
        duration?: number;
        weight?: number;
        notes?: string;
    }>;
    totalDuration: number;
    caloriesBurned?: number;
    gym?: Types.ObjectId;
    location?: string;
    notes?: string;
    difficulty?: 'easy' | 'medium' | 'hard';
    mood?: 'great' | 'good' | 'okay' | 'tired';
    date: Date;
}
