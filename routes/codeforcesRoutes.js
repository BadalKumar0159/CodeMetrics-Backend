import express from 'express'
import protect from '../middlewares/authMiddleware.js'
import { getLeaderboard, getProfileData, getCP31Progress, getUpcomingContests } from '../controllers/codeforcesController.js'

const router = express.Router();

router.get("/leaderboard", protect, getLeaderboard);
router.get("/profile/:username", getProfileData);
router.get("/cp31/:username", getCP31Progress);
router.get("/contests", getUpcomingContests);

export default router;