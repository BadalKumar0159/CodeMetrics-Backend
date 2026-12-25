import userList from '../models/list.js';

const add = async (req, res) => {
    try {
        let { username } = req.body;
        const userid = req.userId;

        username = username?.trim();

        if (!username) 
            return res.status(400).json({ message: "Username is required"});

        const response = await fetch(`https://codeforces.com/api/user.info?handles=${username}`);
        
        if(!response.ok)
            return res.status(400).json({message: "Invalid codeforces username"});

        const userData = await response.json();
        if(userData.status !== "OK")
            return res.status(400).json({message: "Invalid codeforces username"});

        let leaderboard = await userList.findOne({ userid }); 

        if (leaderboard) {
            if (leaderboard.usernames.includes(username))
                return res.status(409).json({ message: "Username already exists!" });

            leaderboard.usernames.push(username);
            await leaderboard.save();

            return res.status(201).json({ message: "Username added successfully!", });
        }

        await userList.create({ userid, usernames: [username] });
        return res.status(201).json({ message: "List added successfully!", });

    } catch (error) {
        console.error("Error:", error); 
        return res.status(500).json({ message: "Server error"});
    }
};


const remove = async (req, res) => {
    try {
        let { username } = req.body;
        const userid = req.userId;

        username = username?.trim();

        if (!username) 
            return res.status(400).json({ message: "Username is required"});

        let leaderboard = await userList.findOne({userid});

        if (leaderboard) {
            const initialLength = leaderboard.usernames.length;
            leaderboard.usernames = leaderboard.usernames.filter(e => e !== username);

            if (leaderboard.usernames.length === initialLength)
                return res.status(404).json({ message: "Username not found!" });

            await leaderboard.save();
            return res.status(200).json({ message: "Username deleted successfully!" });
        }

        return res.status(404).json({ message: "List not found!", });
    } catch (err) {
        console.error("Error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};

const fetchusernames = async (req, res) => {
    try {
        const userid = req.userId;

        const leaderboard = await userList.findOne({ userid });

        if (!leaderboard) {
            return res.status(404).json({  message: "Leaderboard not found" });
        }

        return res.status(200).json({ data: leaderboard.usernames });
    } catch (err) {
        console.error("Error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};

export { add, remove, fetchusernames };
