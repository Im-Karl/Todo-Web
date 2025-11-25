import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User, { IUser } from "../models/User";

interface JwtPayloadWithId extends jwt.JwtPayload {
  id: string;
}

interface AuthRequest extends Request {
  user?: IUser;
}

const protect = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Not authorized, no token" });
  }

  const token = authHeader.split(" ")[1];
  const secret = process.env.JWT_SECRET; 

    if (!token) {
        return res.status(401).json({ message: "Not authorized, no token" });
    }
    if (!secret) {
        return res.status(500).json({ message: "Server configuration error: JWT_SECRET missing" });
    }

  try {
    const decoded = jwt.verify(token, secret) as jwt.JwtPayload;

    if (!decoded || typeof decoded !== "object" || !("id" in decoded)) {
      return res.status(401).json({ message: "Invalid token payload" });
    }

    const user = await User.findById((decoded as JwtPayloadWithId).id).select("-password");
    if (!user) {
        return res.status(401).json({ message: "User not found" });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("JWT Error:", error);
    return res.status(401).json({ message: "Not authorized, token failed" });
  }
};

export { protect };