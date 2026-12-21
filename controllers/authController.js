import User from '../models/user.js';
import validator from 'validator';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const register = async (req, res) => {
    try {
        let { email, password, handle, name } = req.body;
        
        if(!email || !password || !handle || !name)
            return res.status(400).json({message: "All fields are required"})

        if(!validator.isEmail(email)){
            return res.status(400).json({message: "Please enter a valid email address"})
        }

        email = email.trim().toLowerCase();
        const existingUser = await User.findOne({ email });
        if (existingUser) 
            return res.status(409).json({ "message": "User already registered.", });
        
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({ name, email, password: hashedPassword, handle});
        const userData = newUser.toObject();
        delete userData.password;

        const token = jwt.sign({id: newUser._id}, process.env.JWT_SECRET, {expiresIn: "1d"})

        return res.status(201).json({ message: "Registration successful", token, user: userData});

    } catch (error) {
        console.log("Registraion error: ", error);
        return res.status(500).json({ message: "Registration failed"});
    }
};

const login = async (req, res) => {
    try {
        let { email, password } = req.body;

        if(!email || !password)
            return res.status(400).json({ message: "All fields are required" });

        if (!validator.isEmail(email))
            return res.status(400).json({ message: "Please enter a valid email address" });

        email = email.trim().toLowerCase();

        const user = await User.findOne({ email }); 

        if (!user)
            return res.status(404).json({ message: "User not found" });
        
        const isPasswordValid = await bcrypt.compare(password, user.password);
       
        if (!isPasswordValid)  
            return res.status(401).json({ message :"Invalid credentials"});

        const userData = user.toObject();
        delete userData.password;

        const token = jwt.sign({id: user._id}, process.env.JWT_SECRET, {expiresIn: "1d"})

        return res.status(200).json({ message: "Login successful!", token, user: userData});

    } catch (error) {
        console.log("Login error:", error);
        return res.status(500).json({ message: "Login failed" });
    }
};

export { register, login };
