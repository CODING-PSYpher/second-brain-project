import type { NextFunction, Request,Response } from "express";
import { JWT_secret } from "./config.js";
import jwt from "jsonwebtoken";


export const userMiddleware= (req:Request, res:Response, next: NextFunction)=>{
    const header= req.headers["authorization"];
   if (!header) {
    return res.status(401).json({ message: "Missing token" });
  }

  try {
    const decoded: any = jwt.verify(header, JWT_secret);
    (req as any).userId = decoded.id;
    next();
  } catch (error) {
    res.status(403).json({ message: "You are not logged in!" });
  }
}