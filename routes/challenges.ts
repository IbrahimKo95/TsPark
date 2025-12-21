import { Router, Response } from 'express';
import { auth, authorize, AuthRequest } from '../middleware/auth';
import Challenge from '../models/Challenge';
import Gym from '../models/Gym';

const router = Router();

/**
 * @swagger
 * /api/challenges:
 *   post:
 *     summary: Créer un nouveau défi
 *     tags: [Challenges]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: 30 jours de cardio
 *               description:
 *                 type: string
 *                 example: Améliore ta santé cardiovasculaire avec ce défi de 30 jours.
 *               difficulty:
 *                 type: string
 *                 enum: [beginner, intermediate, advanced]
 *               challengeType:
 *                 type: string
 *                 enum: [individual, collaborative, competitive]
 *               duration:
 *                 type: object
 *                 properties:
 *                   value:
 *                     type: number
 *                     example: 30
 *                   unit:
 *                     type: string
 *                     enum: [days, weeks, months]
 *     responses:
 *       201:
 *         description: Défi créé
 *   get:
 *     summary: Lister tous les défis avec filtres
 *     tags: [Challenges]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: difficulty
 *         schema:
 *           type: string
 *       - in: query
 *         name: gymId
 *         schema:
 *           type: string
 *       - in: query
 *         name: creatorType
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Liste des défis
 */

/**
 * @swagger
 * /api/challenges/{id}:
 *   get:
 *     summary: Voir les détails d'un défi
 *     tags: [Challenges]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Détails du défi
 *   put:
 *     summary: Modifier un défi (créateur uniquement)
 *     tags: [Challenges]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Défi modifié
 *   delete:
 *     summary: Supprimer un défi (créateur ou admin)
 *     tags: [Challenges]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Défi supprimé
 */

/**
 * @swagger
 * /api/challenges/{id}/join:
 *   post:
 *     summary: Rejoindre un défi (clients uniquement)
 *     tags: [Challenges]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Défi rejoint
 */

/**
 * @swagger
 * /api/challenges/{id}/progress:
 *   patch:
 *     summary: Mettre à jour sa progression (clients)
 *     tags: [Challenges]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               progress:
 *                 type: number
 *                 example: 75
 *                 description: Pourcentage de progression (0-100)
 *     responses:
 *       200:
 *         description: Progression mise à jour
 */

/**
 * @swagger
 * /api/challenges/{id}/abandon:
 *   post:
 *     summary: Abandonner un défi
 *     tags: [Challenges]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Défi abandonné
 */

/**
 * @swagger
 * /api/challenges/my/participating:
 *   get:
 *     summary: Mes défis en cours (clients)
 *     tags: [Challenges]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des défis auxquels je participe
 */

/**
 * @swagger
 * /api/challenges/my/created:
 *   get:
 *     summary: Mes défis créés
 *     tags: [Challenges]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des défis que j'ai créés
 */

router.post('/', auth, async (req: AuthRequest, res: Response) => {
    try {
        const challengeData: any = {
            ...req.body,
            creator: req.user!._id,
            creatorType: req.user!.role === 'gym_owner' ? 'gym_owner' : 'client'
        };

        if (req.user!.role === 'gym_owner' && req.user!.gymId) {
            challengeData.gym = req.user!.gymId;

            await Gym.findByIdAndUpdate(req.user!.gymId, {
                $inc: { 'stats.totalChallengesProposed': 1, 'stats.score': 5 }
            });
        }

        const challenge = new Challenge(challengeData);
        await challenge.save();

        res.status(201).json({ message: 'Défi créé avec succès', challenge });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});


router.get('/', auth, async (req: AuthRequest, res: Response) => {
    try {
        const { difficulty, gymId, creatorType, isPublic } = req.query;
        const filter: any = { isActive: true };

        if (difficulty) filter.difficulty = difficulty;
        if (gymId) filter.gym = gymId;
        if (creatorType) filter.creatorType = creatorType;
        if (isPublic !== undefined) filter.isPublic = isPublic === 'true';

        const challenges = await Challenge.find(filter)
            .populate('creator', 'firstName lastName')
            .populate('gym', 'name address')
            .populate('exercises.exerciseType')
            .sort('-createdAt');

        res.json(challenges);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.get('/:id', auth, async (req: AuthRequest, res: Response) => {
    try {
        const challenge = await Challenge.findById(req.params.id)
            .populate('creator', 'firstName lastName')
            .populate('gym', 'name address')
            .populate('exercises.exerciseType')
            .populate('participants.user', 'firstName lastName');

        if (!challenge) {
            return res.status(404).json({ message: 'Défi non trouvé' });
        }

        res.json(challenge);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.post('/:id/join', auth, authorize('client'), async (req: AuthRequest, res: Response) => {
    try {
        const challenge = await Challenge.findById(req.params.id);

        if (!challenge) {
            return res.status(404).json({ message: 'Défi non trouvé' });
        }

        const alreadyParticipating = challenge.participants.some(
            p => p.user.toString() === req.user!._id.toString()
        );

        if (alreadyParticipating) {
            return res.status(400).json({ message: 'Vous participez déjà à ce défi' });
        }

        challenge.participants.push({
            user: req.user!._id,
            joinedAt: new Date(),
            status: 'active',
            progress: 0
        });

        challenge.stats.totalParticipants += 1;
        await challenge.save();

        res.json({ message: 'Vous avez rejoint le défi', challenge });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.patch('/:id/progress', auth, authorize('client'), async (req: AuthRequest, res: Response) => {
    try {
        const { progress } = req.body;

        const challenge = await Challenge.findById(req.params.id);

        if (!challenge) {
            return res.status(404).json({ message: 'Défi non trouvé' });
        }

        const participant = challenge.participants.find(
            p => p.user.toString() === req.user!._id.toString()
        );

        if (!participant) {
            return res.status(400).json({ message: 'Vous ne participez pas à ce défi' });
        }

        participant.progress = progress;

        if (progress >= 100 && participant.status === 'active') {
            participant.status = 'completed';
            participant.completedAt = new Date();

            challenge.stats.totalCompleted += 1;

            req.user!.stats.totalChallengesCompleted += 1;
            req.user!.stats.score += challenge.rewards.points;

            if (challenge.rewards.badges && challenge.rewards.badges.length > 0) {
                challenge.rewards.badges.forEach(badgeId => {
                    if (!req.user!.badges.some(b => b.badgeId.toString() === badgeId.toString())) {
                        req.user!.badges.push({ badgeId, earnedAt: new Date() });
                    }
                });
            }

            await req.user!.save();
        }

        const totalProgress = challenge.participants.reduce((sum, p) => sum + p.progress, 0);
        challenge.stats.averageCompletionRate = totalProgress / challenge.participants.length;

        await challenge.save();

        res.json({ message: 'Progression mise à jour', challenge });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.post('/:id/abandon', auth, authorize('client'), async (req: AuthRequest, res: Response) => {
    try {
        const challenge = await Challenge.findById(req.params.id);

        if (!challenge) {
            return res.status(404).json({ message: 'Défi non trouvé' });
        }

        const participant = challenge.participants.find(
            p => p.user.toString() === req.user!._id.toString()
        );

        if (!participant) {
            return res.status(400).json({ message: 'Vous ne participez pas à ce défi' });
        }

        participant.status = 'abandoned';
        await challenge.save();

        res.json({ message: 'Vous avez abandonné le défi' });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.put('/:id', auth, async (req: AuthRequest, res: Response) => {
    try {
        const challenge = await Challenge.findById(req.params.id);

        if (!challenge) {
            return res.status(404).json({ message: 'Défi non trouvé' });
        }

        if (challenge.creator.toString() !== req.user!._id.toString()) {
            return res.status(403).json({ message: 'Seul le créateur peut modifier ce défi' });
        }

        Object.assign(challenge, req.body);
        await challenge.save();

        res.json({ message: 'Défi mis à jour', challenge });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.delete('/:id', auth, async (req: AuthRequest, res: Response) => {
    try {
        const challenge = await Challenge.findById(req.params.id);

        if (!challenge) {
            return res.status(404).json({ message: 'Défi non trouvé' });
        }

        if (req.user!.role !== 'super_admin' && challenge.creator.toString() !== req.user!._id.toString()) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        await challenge.deleteOne();
        res.json({ message: 'Défi supprimé' });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.get('/my/participating', auth, authorize('client'), async (req: AuthRequest, res: Response) => {
    try {
        const challenges = await Challenge.find({
            'participants.user': req.user!._id,
            isActive: true
        })
            .populate('creator', 'firstName lastName')
            .populate('gym', 'name address')
            .populate('exercises.exerciseType');

        res.json(challenges);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.get('/my/created', auth, async (req: AuthRequest, res: Response) => {
    try {
        const challenges = await Challenge.find({
            creator: req.user!._id
        })
            .populate('gym', 'name address')
            .populate('exercises.exerciseType')
            .sort('-createdAt');

        res.json(challenges);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

export default router;
