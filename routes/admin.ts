import { Router, Response } from 'express';
import { auth, authorize, AuthRequest } from '../middleware/auth';
import Gym from '../models/Gym';
import ExerciseType from '../models/ExerciseType';
import Badge from '../models/Badge';
import User from '../models/User';

const router = Router();

router.use(auth, authorize('super_admin'));

/**
 * @swagger
 * /api/admin/gyms/pending:
 *   get:
 *     summary: Récupérer les salles en attente d'approbation
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des salles en attente
 */
router.get('/gyms/pending', async (req: AuthRequest, res: Response) => {
    try {
        const gyms = await Gym.find({ status: 'pending' }).populate('owner', 'firstName lastName email');
        res.json(gyms);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

/**
 * @swagger
 * /api/admin/gyms/{id}/approve:
 *   patch:
 *     summary: Approuver une salle de sport
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: 507f1f77bcf86cd799439011
 *     responses:
 *       200:
 *         description: Salle approuvée
 */
router.patch('/gyms/:id/approve', async (req: AuthRequest, res: Response) => {
    try {
        const gym = await Gym.findByIdAndUpdate(
            req.params.id,
            {
                status: 'approved',
                approvedBy: req.user!._id,
                approvedAt: new Date()
            },
            { new: true }
        );

        if (!gym) {
            return res.status(404).json({ message: 'Salle non trouvée' });
        }

        res.json({ message: 'Salle approuvée', gym });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

/**
 * @swagger
 * /api/admin/gyms/{id}/reject:
 *   patch:
 *     summary: Rejeter une salle de sport
 *     tags: [Admin]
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
 *         description: Salle rejetée
 */
router.patch('/gyms/:id/reject', async (req: AuthRequest, res: Response) => {
    try {
        const gym = await Gym.findByIdAndUpdate(
            req.params.id,
            { status: 'rejected' },
            { new: true }
        );

        if (!gym) {
            return res.status(404).json({ message: 'Salle non trouvée' });
        }

        res.json({ message: 'Salle rejetée', gym });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

/**
 * @swagger
 * /api/admin/gyms/{id}:
 *   delete:
 *     summary: Supprimer une salle de sport
 *     tags: [Admin]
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
 *         description: Salle supprimée
 */
router.delete('/gyms/:id', async (req: AuthRequest, res: Response) => {
    try {
        const gym = await Gym.findByIdAndDelete(req.params.id);

        if (!gym) {
            return res.status(404).json({ message: 'Salle non trouvée' });
        }

        res.json({ message: 'Salle supprimée' });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

/**
 * @swagger
 * /api/admin/exercise-types:
 *   post:
 *     summary: Créer un type d'exercice
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Squat
 *               description:
 *                 type: string
 *                 example: Exercice de renforcement des jambes
 *               category:
 *                 type: string
 *                 enum: [cardio, strength, flexibility, balance, mixed]
 *                 example: strength
 *               targetMuscles:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: [Quadriceps, Fessiers]
 *     responses:
 *       201:
 *         description: Type d'exercice créé
 */
router.post('/exercise-types', async (req: AuthRequest, res: Response) => {
    try {
        const exerciseType = new ExerciseType({
            ...req.body,
            createdBy: req.user!._id
        });

        await exerciseType.save();
        res.status(201).json(exerciseType);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

/**
 * @swagger
 * /api/admin/exercise-types/{id}:
 *   put:
 *     summary: Modifier un type d'exercice
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Type d'exercice modifié
 */
router.put('/exercise-types/:id', async (req: AuthRequest, res: Response) => {
    try {
        const exerciseType = await ExerciseType.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!exerciseType) {
            return res.status(404).json({ message: 'Type d\'exercice non trouvé' });
        }

        res.json(exerciseType);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

/**
 * @swagger
 * /api/admin/exercise-types/{id}:
 *   delete:
 *     summary: Supprimer un type d'exercice
 *     tags: [Admin]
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
 *         description: Type d'exercice supprimé
 */
router.delete('/exercise-types/:id', async (req: AuthRequest, res: Response) => {
    try {
        const exerciseType = await ExerciseType.findByIdAndDelete(req.params.id);

        if (!exerciseType) {
            return res.status(404).json({ message: 'Type d\'exercice non trouvé' });
        }

        res.json({ message: 'Type d\'exercice supprimé' });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

/**
 * @swagger
 * /api/admin/badges:
 *   post:
 *     summary: Créer un badge
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Champion
 *               description:
 *                 type: string
 *                 example: Complétez 10 défis
 *               rules:
 *                 type: object
 *                 properties:
 *                   type:
 *                     type: string
 *                     enum: [challenges_completed, total_workouts, calories_burned, score_reached, friends_invited]
 *                     example: challenges_completed
 *                   threshold:
 *                     type: number
 *                     example: 10
 *               category:
 *                 type: string
 *                 enum: [bronze, silver, gold, platinum, special]
 *               pointsValue:
 *                 type: number
 *                 example: 100
 *     responses:
 *       201:
 *         description: Badge créé
 */
router.post('/badges', async (req: AuthRequest, res: Response) => {
    try {
        const badge = new Badge({
            ...req.body,
            createdBy: req.user!._id
        });

        await badge.save();
        res.status(201).json(badge);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

/**
 * @swagger
 * /api/admin/badges/{id}:
 *   put:
 *     summary: Modifier un badge
 *     tags: [Admin]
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
 *         description: Badge modifié
 */
router.put('/badges/:id', async (req: AuthRequest, res: Response) => {
    try {
        const badge = await Badge.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!badge) {
            return res.status(404).json({ message: 'Badge non trouvé' });
        }

        res.json(badge);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

/**
 * @swagger
 * /api/admin/badges/{id}:
 *   delete:
 *     summary: Supprimer un badge
 *     tags: [Admin]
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
 *         description: Badge supprimé
 */
router.delete('/badges/:id', async (req: AuthRequest, res: Response) => {
    try {
        const badge = await Badge.findByIdAndDelete(req.params.id);

        if (!badge) {
            return res.status(404).json({ message: 'Badge non trouvé' });
        }

        res.json({ message: 'Badge supprimé' });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

/**
 * @swagger
 * /api/admin/badges:
 *   get:
 *     summary: Récupérer tous les badges
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des badges
 */
router.get('/badges', async (req: AuthRequest, res: Response) => {
    try {
        const badges = await Badge.find();
        res.json(badges);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

/**
 * @swagger
 * /api/admin/users/{id}/disable:
 *   patch:
 *     summary: Désactiver un utilisateur
 *     tags: [Admin]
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
 *         description: Utilisateur désactivé
 */
router.patch('/users/:id/disable', async (req: AuthRequest, res: Response) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ message: 'Utilisateur non trouvé' });
        }

        res.json({ message: 'Utilisateur désactivé', user });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

/**
 * @swagger
 * /api/admin/users/{id}/activate:
 *   patch:
 *     summary: Réactiver un utilisateur
 *     tags: [Admin]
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
 *         description: Utilisateur réactivé
 */
router.patch('/users/:id/activate', async (req: AuthRequest, res: Response) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { isActive: true },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ message: 'Utilisateur non trouvé' });
        }

        res.json({ message: 'Utilisateur réactivé', user });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

/**
 * @swagger
 * /api/admin/users/{id}:
 *   delete:
 *     summary: Supprimer un utilisateur (et sa salle si gym_owner)
 *     tags: [Admin]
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
 *         description: Utilisateur supprimé
 */
router.delete('/users/:id', async (req: AuthRequest, res: Response) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'Utilisateur non trouvé' });
        }

        if (user.role === 'gym_owner' && user.gymId) {
            await Gym.findByIdAndDelete(user.gymId);
        }

        res.json({ message: 'Utilisateur supprimé' });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     summary: Récupérer tous les utilisateurs avec filtres
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [client, gym_owner, super_admin]
 *         description: Filtrer par rôle
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filtrer par statut actif/inactif
 *     responses:
 *       200:
 *         description: Liste des utilisateurs
 */
router.get('/users', async (req: AuthRequest, res: Response) => {
    try {
        const { role, isActive } = req.query;
        const filter: any = {};

        if (role) filter.role = role;
        if (isActive !== undefined) filter.isActive = isActive === 'true';

        const users = await User.find(filter).select('-password');
        res.json(users);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

export default router;