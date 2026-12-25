import userList from "../models/list.js";
import { getLeaderboardData } from "../services/codeforces/leaderboardService.js"
import { getUserProfileData } from "../services/codeforces/profileService.js";
import { getSolvedProblemIds } from "../services/codeforces/cp31Service.js"
import { fetchContestData } from "../services/codeforces/contestService.js"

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

const getProfileData = async (req, res) => {
    try{ 
        const {username} = req.params;

        const profileData = await getUserProfileData(username);

        return res.status(200).json({profileData});
    } catch(error){
        console.log("Error fetching user profile data:", error);
        return res.status(500).json({ message: "Failed to fetch user profile" });
    }
}

const getCP31Progress = async (req, res) => {
    try{
        const {username} = req.params;
        const solvedProblemIds = await getSolvedProblemIds(username);

        return res.status(200).json( {solvedProblemIds } );
    } catch (error) {
        console.error("Error fetching CP31 progress:", error);
        return res.status(500).json({ message: "Failed to fetch CP31 progress" });
    }
}

const getUpcomingContests = async (req, res) => {
    try{
        const contestData = await fetchContestData();
        return res.status(200).json({ contestData });
    }
    catch (error) {
        console.log("Error fetching contest details", error);
        return res.status(500).json({ message: "Failed to fetch contest data"});
    }
}

export {getLeaderboard, getProfileData, getCP31Progress, getUpcomingContests};