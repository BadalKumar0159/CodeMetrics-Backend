import express from 'express';
import { add, remove, fetchusernames } from '../controllers/userController.js';
import protect from '../middlewares/authMiddleware.js'

const router = express.Router();

router.post("/add", protect, add);
router.post("/remove", protect, remove);
router.get("/fetchusernames", protect, fetchusernames);

export default router;
