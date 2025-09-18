import express from 'express';
import empresasRoutes from './empresas.js';
import clientsRoutes from './clients.js';
import categoriesRoutes from './categories.js';
import studentsRoutes from './students.js';
import { verifyFirebaseToken } from '../middlewares/verifyFirebaseToken.js';

const router = express.Router();

// Rutas protegidas con Firebase
router.use('/empresas', verifyFirebaseToken, empresasRoutes);
router.use('/clients', verifyFirebaseToken, clientsRoutes);
router.use('/categories', verifyFirebaseToken, categoriesRoutes);
router.use('/students', verifyFirebaseToken, studentsRoutes);

export default router;
