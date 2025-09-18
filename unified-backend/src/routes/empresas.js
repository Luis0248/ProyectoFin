import { Router } from 'express';
import {
  listCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany,
  getNearbyCompanies   // 👈 importar
} from '../controllers/companiesController.js';

const router = Router();

router.get('/', listCompanies);
router.get('/nearby', getNearbyCompanies);  // 👈 nueva ruta
router.get('/:empresaId', getCompanyById);
router.post('/', createCompany);
router.put('/:empresaId', updateCompany);
router.delete('/:empresaId', deleteCompany);

export default router;
