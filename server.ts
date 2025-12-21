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
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';

dotenv.config();

const app: Application = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/gyms', gymRoutes);
app.use('/api/challenges', challengeRoutes);
app.use('/api/users', userRoutes);
app.use('/api/badges', badgeRoutes);

app.get('/', (req, res) => {
    res.send('Bienvenue sur l\'API TsPark, consultez /api-docs pour la documentation Swagger.');
})

const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'TsPark',
            version: '1.0.0',
            description: 'Une api pour le projet de node',
        },
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    in: 'header',
                    description: 'Entrez votre token JWT ici',
                },
            },
        },
    },
    apis: ['./routes/*.ts'],
};



const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

const vars = ["MONGODB_URI", "MONGODB_USER", "MONGODB_PASSWORD", "MONGODB_DATABASE"];

for (const varName of vars) {
    if (typeof process.env[varName] === 'undefined') {
        throw new Error(`Missing ${varName} env variable`);
    }
}
mongoose.connect(process.env.MONGODB_URI!, {
    auth: {
        username: process.env.MONGODB_USER!,
        password: process.env.MONGODB_PASSWORD!,
    },
    authSource: "admin",
    dbName: process.env.MONGODB_DATABASE!,
})
    .then(() => console.log('MongoDB connecté'))
    .catch(err => console.error('Erreur MongoDB:', err));

const PORT = process.env.PORT || 5008;
app.listen(PORT, () => console.log(`Serveur démarré sur le port ${PORT}`));
