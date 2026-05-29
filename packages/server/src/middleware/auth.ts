import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET ?? 'model-station-dev-secret';

export interface AuthUser {
  userId: number;
  username: string;
  role: string;
  permissions: string[];
  availableEnvs: string[];
}

// 扩展 Express Request
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

/** JWT 认证中间件 */
export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ code: 401, data: null, message: '未登录' });
    return;
  }

  try {
    const token = header.slice(7);
    const payload = jwt.verify(token, JWT_SECRET) as AuthUser;
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ code: 401, data: null, message: 'token 无效或已过期' });
  }
}

/** 签发 JWT */
export function signToken(user: Omit<AuthUser, 'permissions' | 'availableEnvs'>) {
  return jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });
}

export { JWT_SECRET };
