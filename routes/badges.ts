import { Router, Response } from 'express';
import { auth, AuthRequest } from '../middleware/auth';
import Badge from '../models/Badge';

const router = Router();

// Obtenir tous les badges
router.get('/', auth, async (req: AuthRequest, res: Response) => {
    try {
        const badges = await Badge.find({ isActive: true });
        res.json(badges);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

// Obtenir un badge
router.get('/:id', auth, async (req: AuthRequest, res: Response) => {
    try {
        const badge = await Badge.findById(req.params.id);

        if (!badge) {
            return res.status(404).json({ message: 'Badge non trouvé' });
        }

        res.json(badge);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

export default router;