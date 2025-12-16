import express, { Application } from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import adminRoutes from './routes/admin';
import gymRoutes from './routes/gyms';
import challengeRoutes from './routes/challenges';
import userRoutes from './routes/users';
import badgeRoutes from './routes/badges';

dotenv.config();

const app: Application = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/gyms', gymRoutes);
app.use('/api/challenges', challengeRoutes);
app.use('/api/users', userRoutes);
app.use('/api/badges', badgeRoutes);

// Connexion MongoDB
mongoose.connect(process.env.MONGODB_URI as string)
    .then(() => console.log('MongoDB connecté'))
    .catch(err => console.error('Erreur MongoDB:', err));

const PORT = process.env.PORT || 5008;
app.listen(PORT, () => console.log(`Serveur démarré sur le port ${PORT}`));
