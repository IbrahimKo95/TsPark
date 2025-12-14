import { Router, Response } from 'express';
import { auth, authorize, AuthRequest } from '../middleware/auth';
import Gym from '../models/Gym';

const router = Router();

// Créer une demande de salle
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

// Obtenir sa propre salle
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

// Modifier sa salle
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

// Ajouter une salle d'entraînement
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

// Supprimer une salle d'entraînement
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

// Obtenir toutes les salles approuvées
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

// Obtenir une salle spécifique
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
