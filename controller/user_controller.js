import List from '../models/list.js';
import mongoose from 'mongoose';

const add = async (req, res) => {
    try {
        console.log("Request received:", req.body); // Debugging

        const { userid, username } = req.body;

        if (!userid || !username) 
            return res.status(400).json({ message: "Missing userid or username"});

        let leaderboard = await List.findOne({ userid }); // Changed from findById to findOne

        if (leaderboard) {
            leaderboard.usernames.push(username);
            await leaderboard.save();

            return res.status(201).json({ message: "Username added successfully!", });
        }

        const newLeaderboard = new List({ userid, usernames: [username] });
        await newLeaderboard.save();

        res.status(201).json({ message: "List added successfully!", });
    } catch (err) {
        console.error("Error:", err); // Log the error to debug
        res.status(500).json({ message: "Server error"});
    }
};


const remove = async (req, res) => {
    try {
        const { username, userid } = req.body;

        let leaderboard = await List.findOne({userid});
        if (leaderboard) {
            leaderboard.usernames = leaderboard.usernames.filter(e => e !== username);
            await leaderboard.save();

            return res.status(201).json({ message: "Username deleted successfully!" });
        }

        return res.status(404).json({ message: "List not found!", });
    } catch (err) {
        res.status(500).json({ message: "Server error", });
    }
};

const fetchusernames = async (req, res) => {
    try {
        const userid = req.query.userid;
        const leaderboard = await List.findOne({userid:userid});
        if (!leaderboard) {
            return res.status(404).json({  message: "Leaderboard not found" });
        }

        return res.status(200).json({ data: leaderboard.usernames });
    } catch (err) {
        res.status(500).json({  message: "Internal server error" });
    }
};

export { add, remove, fetchusernames };
