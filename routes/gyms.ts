import { Router, Response } from 'express';
import { auth, authorize, AuthRequest } from '../middleware/auth';
import Gym from '../models/Gym';

const router = Router();

/**
 * @swagger
 * /api/gyms:
 *   post:
 *     summary: Créer une demande de salle de sport (gym_owner)
 *     tags: [Gyms]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: FitZone Pro
 *               address:
 *                 type: object
 *               contact:
 *                 type: object
 *               description:
 *                 type: string
 *                 example: Petite description de la salle
 *     responses:
 *       201:
 *         description: Salle créée en attente d'approbation
 *   get:
 *     summary: Lister toutes les salles approuvées
 *     tags: [Gyms]
 *     parameters:
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *       - in: query
 *         name: equipment
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Liste des salles
 */

/**
 * @swagger
 * /api/gyms/my-gym:
 *   get:
 *     summary: Voir sa propre salle (gym_owner)
 *     tags: [Gyms]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Détails de ma salle
 */

/**
 * @swagger
 * /api/gyms/{id}:
 *   get:
 *     summary: Voir les détails d'une salle
 *     tags: [Gyms]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Détails de la salle
 *   put:
 *     summary: Modifier une salle (owner ou admin)
 *     tags: [Gyms]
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
 *         description: Salle mise à jour
 */

/**
 * @swagger
 * /api/gyms/{id}/rooms:
 *   post:
 *     summary: Ajouter une salle d'entraînement dans la gym
 *     tags: [Gyms]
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
 *               name:
 *                 type: string
 *                 example: Salle Cardio
 *               capacity:
 *                 type: number
 *                 example: 30
 *               equipment:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: [Tapis de course, Vélos]
 *     responses:
 *       201:
 *         description: Salle d'entraînement ajoutée
 */

/**
 * @swagger
 * /api/gyms/{gymId}/rooms/{roomId}:
 *   delete:
 *     summary: Supprimer une salle d'entraînement
 *     tags: [Gyms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: gymId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: roomId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Salle d'entraînement supprimée
 */

router.post('/', auth, authorize('gym_owner'), async (req: AuthRequest, res: Response) => {
    try {
        const existingGym = await Gym.findOne({ owner: req.user!._id });
        if (existingGym) {
            return res.status(400).json({ message: 'Vous avez déjà une salle enregistrée' });
        }

        const gym = new Gym({
            ...req.body,
            owner: req.user!._id
        });

        await gym.save();

        req.user!.gymId = gym._id;
        await req.user!.save();

        res.status(201).json({ message: 'Demande de salle créée, en attente d\'approbation', gym });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.get('/my-gym', auth, authorize('gym_owner'), async (req: AuthRequest, res: Response) => {
    try {
        const gym = await Gym.findOne({ owner: req.user!._id });

        if (!gym) {
            return res.status(404).json({ message: 'Aucune salle trouvée' });
        }

        res.json(gym);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.put('/:id', auth, async (req: AuthRequest, res: Response) => {
    try {
        const gym = await Gym.findById(req.params.id);

        if (!gym) {
            return res.status(404).json({ message: 'Salle non trouvée' });
        }

        if (req.user!.role !== 'super_admin' && gym.owner.toString() !== req.user!._id.toString()) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        Object.assign(gym, req.body);
        await gym.save();

        res.json({ message: 'Salle mise à jour', gym });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.post('/:id/rooms', auth, async (req: AuthRequest, res: Response) => {
    try {
        const gym = await Gym.findById(req.params.id);

        if (!gym) {
            return res.status(404).json({ message: 'Salle non trouvée' });
        }

        if (req.user!.role !== 'super_admin' && gym.owner.toString() !== req.user!._id.toString()) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        gym.rooms.push(req.body);
        await gym.save();

        res.status(201).json({ message: 'Salle d\'entraînement ajoutée', gym });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.delete('/:gymId/rooms/:roomId', auth, async (req: AuthRequest, res: Response) => {
    try {
        const gym = await Gym.findById(req.params.gymId);

        if (!gym) {
            return res.status(404).json({ message: 'Salle non trouvée' });
        }

        if (req.user!.role !== 'super_admin' && gym.owner.toString() !== req.user!._id.toString()) {
            return res.status(403).json({ message: 'Accès refusé' });
        }

        gym.rooms = gym.rooms.filter(room => room._id!.toString() !== req.params.roomId);
        await gym.save();

        res.json({ message: 'Salle d\'entraînement supprimée', gym });
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.get('/', async (req: AuthRequest, res: Response) => {
    try {
        const { city, equipment } = req.query;
        const filter: any = { status: 'approved', isActive: true };

        if (city) filter['address.city'] = new RegExp(city as string, 'i');
        if (equipment) filter.facilities = { $in: [equipment] };

        const gyms = await Gym.find(filter).populate('owner', 'firstName lastName');
        res.json(gyms);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
    try {
        const gym = await Gym.findById(req.params.id).populate('owner', 'firstName lastName email');

        if (!gym) {
            return res.status(404).json({ message: 'Salle non trouvée' });
        }

        res.json(gym);
    } catch (error: any) {
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
});

export default router;
