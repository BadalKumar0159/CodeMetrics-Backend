import jwt from "jsonwebtoken";

const protect = (req, res, next) => {
    try{
        const token = req.headers.authorization;
        if(!token)
            return res.status(401).json({message: "Authentication required" });

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.userId = decoded.id;

        next();
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError)
            return res.status(401).json({ message: "Token expired" });

        if (error instanceof jwt.JsonWebTokenError)
            return res.status(401).json({ message: "Invalid token" });

        console.log(error);
        return res.status(500).json({ message: "Internal server error" });
    }
}

export default protect