import { Router, Response } from 'express';
import { auth, authorize, AuthRequest } from '../middleware/auth';
import Gym from '../models/Gym';
import ExerciseType from '../models/ExerciseType';
import Badge from '../models/Badge';
import User from '../models/User';

const router = Router();

router.use(auth, authorize('super_admin'));

// Approuver une salle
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

// Rejeter une salle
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

// Obtenir les salles en attente
router.get('/gyms/pending', async (req: AuthRequest, res: Response) => {
    try {
        const gyms = await Gym.find({ status: 'pending' }).populate('owner', 'firstName lastName email');
        res.json(gyms);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

// Supprimer une salle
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

// Créer un type d'exercice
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

// Modifier un type d'exercice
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

// Supprimer un type d'exercice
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

// Créer un badge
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

// Modifier un badge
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

// Supprimer un badge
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

// Obtenir tous les badges
router.get('/badges', async (req: AuthRequest, res: Response) => {
    try {
        const badges = await Badge.find();
        res.json(badges);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

// Désactiver un utilisateur
router.patch('/users/:id/deactivate', async (req: AuthRequest, res: Response) => {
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

// Réactiver un utilisateur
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

// Supprimer un utilisateur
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

// Obtenir tous les utilisateurs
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
