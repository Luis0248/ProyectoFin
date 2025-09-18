import { Router } from 'express';
import {
  listStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent
} from '../controllers/studentsController.js';

const router = Router();

router.get('/', listStudents);
router.get('/:estudianteId', getStudentById);
router.post('/', createStudent);
router.put('/:estudianteId', updateStudent);
router.delete('/:estudianteId', deleteStudent);

export default router;
