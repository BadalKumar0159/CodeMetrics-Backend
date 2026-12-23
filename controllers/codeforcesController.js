import userList from "../models/list.js";
import { getLeaderboardData } from "../services/codeforcesService.js"

const getLeaderboard = async (req, res) => {
    try{
        const userid = req.userId;
        const timeRange = Number(req.query.timeRange) || 7;

        const leaderboard = await userList.findOne({ userid });

        if(!leaderboard)
            return res.status(200).json({ data: [] });

        const usernames = leaderboard.usernames;
        const data = await getLeaderboardData(usernames, timeRange);

        return res.status(200).json({ data })
        
    } catch (error) {
        console.log("Error fetching Leaderboard:", error);
        return res.status(500).json({ message: "Failed to fetch leaderboard data"});
    }
}

export {getLeaderboard};