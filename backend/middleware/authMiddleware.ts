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

  // 1. Kiểm tra có Bearer token không
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }

  const token = authHeader.split(" ")[1];
  const secret = process.env.JWT_SECRET;

  // 2. Kiểm tra token và secret có rỗng không
  if (!token || !secret) {
    return res
      .status(secret ? 401 : 500)
      .json({ message: secret ? "Invalid token" : "JWT_SECRET missing" });
  }

  try {
    // BÂY GIỜ: token và secret ĐỀU LÀ STRING → TS KHÔNG LA NỮA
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