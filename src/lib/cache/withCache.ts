
import { cacheProvider } from "./init";
import type { Request, Response, NextFunction } from "express";

export function withCache(ttl: number = 3600) {
    return async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const userId = req.user?.id;

            // Add user ID to avoid sharing private responses between users
            const userPart = userId ? `:user:${userId}` : "";

            const key = `${req.method}:${req.originalUrl}${userPart}`;

            const cached = await cacheProvider.get(key);

            if (cached !== null) {
                try {
                    res.setHeader("X-CACHE", "HIT");
                    res.json(JSON.parse(cached));
                    return;
                } catch {
                    // Remove invalid cached JSON
                    await cacheProvider.del(key);
                }
            }

            const originalJson = res.json.bind(res);

            res.json = ((body: unknown) => {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    void cacheProvider.set(
                        key,
                        JSON.stringify(body),
                        ttl
                    ).catch((error: Error) => {
                        console.error(
                            "Cache write error:",
                            error.message
                        );
                    });
                }

                res.setHeader("X-CACHE", "MISS");

                return originalJson(body);
            }) as Response["json"];

            next();
        } catch (error) {
            // Continue without caching if Redis is unavailable
            console.error("Cache middleware error:", error);
            next();
        }
    };
}
