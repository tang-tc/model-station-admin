import type { Request, Response, NextFunction } from 'express';

/** RBAC 权限中间件工厂 */
export function requirePermission(code: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ code: 401, data: null, message: '未登录' });
      return;
    }

    if (req.user.permissions.includes(code)) {
      next();
      return;
    }

    res.status(403).json({ code: 403, data: null, message: `无权限: ${code}` });
  };
}
