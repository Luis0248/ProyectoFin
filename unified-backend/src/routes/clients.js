// routes/clients.js
import express from 'express';
import * as ctrl from '../controllers/clientsController.js';

const router = express.Router();

// CRUD
router.get('/', ctrl.listClients);
router.get('/:id', ctrl.getClient);
router.post('/', ctrl.createClient);
router.put('/:id', ctrl.updateClient);
router.delete('/:id', ctrl.deleteClient);

// Geo
router.get('/near', ctrl.getNearbyClients);

export default router;
