import { Router, Response } from 'express';
import { auth, AuthRequest } from '../middleware/auth';
import Badge from '../models/Badge';

const router = Router();

/**
 * @swagger
 * /api/badges:
 *   get:
 *     summary: Lister tous les badges disponibles
 *     tags: [Badges]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des badges actifs
 */

/**
 * @swagger
 * /api/badges/{id}:
 *   get:
 *     summary: Voir les détails d'un badge
 *     tags: [Badges]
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
 *         description: Détails du badge avec règles d'obtention
 */


router.get('/', auth, async (req: AuthRequest, res: Response) => {
    try {
        const badges = await Badge.find({ isActive: true });
        res.json(badges);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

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