import { Router, Response } from 'express';
import { auth, authorize, AuthRequest } from '../middleware/auth';
import User from '../models/User';
import Workout from '../models/Workout';
import Badge from '../models/Badge';

const router = Router();

/**
 * @swagger
 * /api/users/profile:
 *   get:
 *     summary: Voir son profil complet
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profil utilisateur avec stats et badges
 *   put:
 *     summary: Mettre à jour son profil
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               profile:
 *                 type: object
 *                 properties:
 *                   weight:
 *                     type: number
 *                   height:
 *                     type: number
 *                   goals:
 *                     type: array
 *                     items:
 *                       type: string
 *     responses:
 *       200:
 *         description: Profil mis à jour
 */

/**
 * @swagger
 * /api/users/workouts:
 *   post:
 *     summary: Enregistrer une séance d'entraînement (clients)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               totalDuration:
 *                 type: number
 *                 example: 60
 *               caloriesBurned:
 *                 type: number
 *                 example: 450
 *               exercises:
 *                 type: array
 *                 items:
 *                   type: object
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Séance enregistrée, badges vérifiés
 *   get:
 *     summary: Voir son historique d'entraînements
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *     responses:
 *       200:
 *         description: Historique des entraînements
 */

/**
 * @swagger
 * /api/users/friends/{userId}:
 *   post:
 *     summary: Ajouter un ami
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Ami ajouté
 *   delete:
 *     summary: Retirer un ami
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Ami retiré
 */

/**
 * @swagger
 * /api/users/leaderboard:
 *   get:
 *     summary: Voir le classement général
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [score, challenges, workouts, calories]
 *           default: score
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *           default: 50
 *     responses:
 *       200:
 *         description: Classement des utilisateurs
 */

/**
 * @swagger
 * /api/users/search:
 *   get:
 *     summary: Rechercher des utilisateurs
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: query
 *         required: true
 *         schema:
 *           type: string
 *         example: john
 *     responses:
 *       200:
 *         description: Résultats de recherche
 */

router.get('/profile', auth, async (req: AuthRequest, res: Response) => {
    try {
        const user = await User.findById(req.user!._id)
            .select('-password')
            .populate('badges.badgeId')
            .populate('friends', 'firstName lastName email stats.score');

        res.json(user);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.put('/profile', auth, async (req: AuthRequest, res: Response) => {
    try {
        const allowedUpdates = ['firstName', 'lastName', 'profile'];
        const updates: any = {};

        Object.keys(req.body).forEach(key => {
            if (allowedUpdates.includes(key)) {
                updates[key] = req.body[key];
            }
        });

        const user = await User.findByIdAndUpdate(
            req.user!._id,
            updates,
            { new: true, runValidators: true }
        ).select('-password');

        res.json({ message: 'Profil mis à jour', user });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.post('/workouts', auth, authorize('client'), async (req: AuthRequest, res: Response) => {
    try {
        const workout = new Workout({
            ...req.body,
            user: req.user!._id
        });

        await workout.save();

        req.user!.stats.totalWorkouts += 1;
        req.user!.stats.totalCaloriesBurned += workout.caloriesBurned || 0;

        await req.user!.save();
        await checkAndAwardBadges(req.user!);

        res.status(201).json({ message: 'Séance enregistrée', workout });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.get('/workouts', auth, authorize('client'), async (req: AuthRequest, res: Response) => {
    try {
        const { startDate, endDate, limit = '50' } = req.query;
        const filter: any = { user: req.user!._id };

        if (startDate || endDate) {
            filter.date = {};
            if (startDate) filter.date.$gte = new Date(startDate as string);
            if (endDate) filter.date.$lte = new Date(endDate as string);
        }

        const workouts = await Workout.find(filter)
            .populate('challenge', 'title')
            .populate('exercises.exerciseType')
            .sort('-date')
            .limit(parseInt(limit as string));

        res.json(workouts);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.post('/friends/:userId', auth, authorize('client'), async (req: AuthRequest, res: Response) => {
    try {
        const friendId = req.params.userId;

        if (friendId === req.user!._id.toString()) {
            return res.status(400).json({ message: 'Vous ne pouvez pas vous ajouter vous-même' });
        }

        const friend = await User.findById(friendId);
        if (!friend) {
            return res.status(404).json({ message: 'Utilisateur non trouvé' });
        }

        if (req.user!.friends.some(f => f.toString() === friendId)) {
            return res.status(400).json({ message: 'Cet utilisateur est déjà votre ami' });
        }

        req.user!.friends.push(friend._id);
        await req.user!.save();

        res.json({ message: 'Ami ajouté', user: req.user });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.delete('/friends/:userId', auth, authorize('client'), async (req: AuthRequest, res: Response) => {
    try {
        req.user!.friends = req.user!.friends.filter(
            friendId => friendId.toString() !== req.params.userId
        );

        await req.user!.save();
        res.json({ message: 'Ami retiré' });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.get('/leaderboard', auth, async (req: AuthRequest, res: Response) => {
    try {
        const { type = 'score', limit = '50' } = req.query;

        let sortField = 'stats.score';
        if (type === 'challenges') sortField = 'stats.totalChallengesCompleted';
        if (type === 'workouts') sortField = 'stats.totalWorkouts';
        if (type === 'calories') sortField = 'stats.totalCaloriesBurned';

        const users = await User.find({ role: 'client', isActive: true })
            .select('firstName lastName stats badges')
            .sort(`-${sortField}`)
            .limit(parseInt(limit as string));

        res.json(users);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.get('/search', auth, async (req: AuthRequest, res: Response) => {
    try {
        const { query } = req.query;

        if (!query) {
            return res.status(400).json({ message: 'Paramètre de recherche requis' });
        }

        const users = await User.find({
            role: 'client',
            isActive: true,
            $or: [
                { firstName: new RegExp(query as string, 'i') },
                { lastName: new RegExp(query as string, 'i') },
                { email: new RegExp(query as string, 'i') }
            ]
        })
            .select('firstName lastName email stats.score')
            .limit(20);

        res.json(users);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

async function checkAndAwardBadges(user: any) {
    try {
        const badges = await Badge.find({ isActive: true });

        for (const badge of badges) {
            const hasBadge = user.badges.some((b: any) => b.badgeId.toString() === badge._id.toString());
            if (hasBadge) continue;

            let shouldAward = false;

            switch (badge.rules.type) {
                case 'challenges_completed':
                    shouldAward = user.stats.totalChallengesCompleted >= badge.rules.threshold;
                    break;
                case 'total_workouts':
                    shouldAward = user.stats.totalWorkouts >= badge.rules.threshold;
                    break;
                case 'calories_burned':
                    shouldAward = user.stats.totalCaloriesBurned >= badge.rules.threshold;
                    break;
                case 'score_reached':
                    shouldAward = user.stats.score >= badge.rules.threshold;
                    break;
                case 'friends_invited':
                    shouldAward = user.friends.length >= badge.rules.threshold;
                    break;
            }

            if (shouldAward) {
                user.badges.push({ badgeId: badge._id, earnedAt: new Date() });
                user.stats.score += badge.pointsValue;
            }
        }

        await user.save();
    } catch (error) {
        console.error('Erreur badges:', error);
    }
}

export default router;