import User from '../models/user.js';

const register = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email: email });
        if (user) 
            return res.status(401).json({ "message": "User already registered.", });

        const newUser = new User({ email, password, });

        await newUser.save();
        res.status(201).json({ message: "User added successfully!", });

    } catch (err) {
        res.status(500).json({ message: "Server error"});
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email: email }); 
        if (!user) 
            return res.status(401).json({ "message":"Invalid email or password"});
        
        if (user.password !== password)  
            return res.status(401).json({ "message":"Invalid email or password"});

        res.status(200).json({ message: "Login successful!"});

    } catch (err) {
        res.status(500).json({ message: "Server error"});
    }
};
const userid = async (req, res) => {
    try {
        const { email } = req.query; // Use query instead of body

        const user = await User.findOne({ email }); 
        if (!user) 
            return res.status(404).json({ "message":"User does not exist" });
        
        res.status(200).json({ userid: user._id });

    } catch (err) {
        res.status(500).json({ message: "Server error"});
    }
};

export { register, login, userid };
