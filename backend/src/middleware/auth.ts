import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';

const JWT_SECRET = 'wudong_group1_secret_key_2024';

export interface AuthRequest extends Request {
  adminId?: number;
  adminUsername?: string;
  adminRole?: string;
  shopName?: string;
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.json({ code: 401, message: '未登录或 token 已过期', data: null });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.adminId = decoded.id;
    req.adminUsername = decoded.username;
    req.adminRole = decoded.role || 'admin';
    next();
  } catch (err) {
    return res.json({ code: 401, message: 'token 无效或已过期', data: null });
  }
}

export { JWT_SECRET };
