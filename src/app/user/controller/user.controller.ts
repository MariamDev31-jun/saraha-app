
import type { Request, Response, NextFunction } from "express";

import { injectable, inject } from "tsyringe";
import type { UserService } from "../service/user.service";
import type { TUserPayload } from "../../../lib/interface/user.payLoad";

import { AppError } from "../../../lib/error/error";
import { toSafeUser } from "../../auth/utils";
import { TOKENS } from "../../../lib/di/tokens";

@injectable()
export class UserController {
    constructor(
        @inject(TOKENS.UserService)
        private readonly userService: UserService
    ) {}

    // ==========================================
    // PROFILE
    // ==========================================

    // GET current user profile
    getProfile = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const user = await this.userService.getProfile(currentUser.id);

            return res.status(200).json({
                message: "Profile retrieved successfully",
                success: true,
                data: user
            });
        } catch (error) {
            next(error);
        }
    };

    // UPDATE current user profile
    updateProfile = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const {
                userName,
                bio,
                profilePicture,
                phoneNumber,
                gender,
                isPrivate
            } = req.body;

            const updatedUser = await this.userService.updateProfile(
                currentUser.id,
                {
                    userName,
                    bio,
                    profilePicture,
                    phoneNumber,
                    gender,
                    isPrivate
                }
            );

            const safeUser = toSafeUser(updatedUser);

            return res.status(200).json({
                message: "Profile updated successfully",
                success: true,
                data: safeUser
            });
        } catch (error) {
            next(error);
        }
    };

    // UPLOAD profile picture through backend
    uploadProfilePicture = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            if (!req.file) {
                return next(
                    new AppError("Profile picture file is required", 400)
                );
            }

            const key = await this.userService.uploadProfilePicture(
                req.file,
                currentUser.id
            );

            return res.status(200).json({
                success: true,
                message: "Profile picture uploaded successfully",
                data: { key }
            });
        } catch (error) {
            next(error);
        }
    };

    // GENERATE Presigned URL using file metadata
    generatePresignedUrl = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const { fileName, contentType } = req.body as {
                fileName?: string;
                contentType?: string;
            };

            if (
                typeof fileName !== "string" ||
                !fileName.trim() ||
                typeof contentType !== "string" ||
                !contentType.trim()
            ) {
                return next(
                    new AppError(
                        "fileName and contentType are required",
                        400
                    )
                );
            }

            const upload = await this.userService.generatePresignedUrl(
                {
                    fileName: fileName.trim(),
                    contentType: contentType.trim()
                },
                currentUser.id
            );

            return res.status(200).json({
                success: true,
                message: "Presigned URL generated successfully",
                data: {
                    url: upload.url,
                    key: upload.key
                }
            });
        } catch (error) {
            next(error);
        }
    };

    // ==========================================
    // FOLLOW / UNFOLLOW
    // ==========================================

    // FOLLOW another user
    followUser = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const result = await this.userService.followUser(
                currentUser.id,
                String(req.params.userId)
            );

            return res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            next(error);
        }
    };

    // UNFOLLOW another user
    unfollowUser = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const result = await this.userService.unfollowUser(
                currentUser.id,
                String(req.params.userId)
            );

            return res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            next(error);
        }
    };

    // ==========================================
    // SEARCH / SUGGESTIONS
    // ==========================================

    // SEARCH USERS
    searchUsers = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const search = String(req.query.query ?? "").trim();

            const users = await this.userService.searchUsers(
                search,
                currentUser.id
            );

            return res.status(200).json({
                success: true,
                message: "Users retrieved successfully",
                data: users
            });
        } catch (error) {
            next(error);
        }
    };

    // GET USER SUGGESTIONS
    getSuggestions = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const suggestions = await this.userService.getSuggestions(
                currentUser.id
            );

            return res.status(200).json({
                success: true,
                message: "User suggestions retrieved successfully",
                data: suggestions
            });
        } catch (error) {
            next(error);
        }
    };

    // GET ANOTHER USER'S PROFILE
    getPublicProfile = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const user = await this.userService.getPublicProfile(
                String(req.params.userId),
                currentUser.id
            );

            return res.status(200).json({
                success: true,
                message: "Profile retrieved successfully",
                data: user
            });
        } catch (error) {
            next(error);
        }
    };

    // ==========================================
    // FCM TOKEN
    // ==========================================

    // REGISTER FCM TOKEN
    registerFCMToken = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const { token } = req.body as {
                token?: string;
            };

            if (typeof token !== "string" || !token.trim()) {
                return next(
                    new AppError("Valid FCM token is required", 400)
                );
            }

            const result = await this.userService.registerFCMToken(
                currentUser.id,
                token.trim()
            );

            return res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            next(error);
        }
    };

    // REMOVE FCM TOKEN
    removeFCMToken = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const { token } = req.body as {
                token?: string;
            };

            if (typeof token !== "string" || !token.trim()) {
                return next(
                    new AppError("Valid FCM token is required", 400)
                );
            }

            const result = await this.userService.removeFCMToken(
                currentUser.id,
                token.trim()
            );

            return res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            next(error);
        }
    };

    // ==========================================
    // BLOCK LIST
    // ==========================================

    // BLOCK USER
    blockUser = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const result = await this.userService.blockUser(
                currentUser.id,
                String(req.params.userId)
            );

            return res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            next(error);
        }
    };

    // UNBLOCK USER
    unblockUser = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const result = await this.userService.unblockUser(
                currentUser.id,
                String(req.params.userId)
            );

            return res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            next(error);
        }
    };

    // GET BLOCKED USERS
    getBlockedUsers = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const users = await this.userService.getBlockedUsers(
                currentUser.id
            );

            return res.status(200).json({
                success: true,
                message: "Blocked users retrieved successfully",
                data: users
            });
        } catch (error) {
            next(error);
        }
    };

    // ==========================================
    // FRIEND REQUEST
    // ==========================================

    // SEND FRIEND REQUEST
    sendFriendRequest = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const result = await this.userService.sendFriendRequest(
                currentUser.id,
                String(req.params.userId)
            );

            return res.status(201).json({
                success: true,
                ...result
            });
        } catch (error) {
            next(error);
        }
    };

    // CANCEL FRIEND REQUEST
    cancelFriendRequest = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const result = await this.userService.cancelFriendRequest(
                currentUser.id,
                String(req.params.userId)
            );

            return res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            next(error);
        }
    };

    // ACCEPT FRIEND REQUEST
    acceptFriendRequest = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const result = await this.userService.acceptFriendRequest(
                currentUser.id,
                String(req.params.userId)
            );

            return res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            next(error);
        }
    };

    // REJECT FRIEND REQUEST
    rejectFriendRequest = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const result = await this.userService.rejectFriendRequest(
                currentUser.id,
                String(req.params.userId)
            );

            return res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            next(error);
        }
    };

    // GET RECEIVED FRIEND REQUESTS
    getReceivedFriendRequests = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const requests =
                await this.userService.getReceivedFriendRequests(
                    currentUser.id
                );

            return res.status(200).json({
                success: true,
                message: "Received friend requests retrieved successfully",
                data: requests
            });
        } catch (error) {
            next(error);
        }
    };

    // GET SENT FRIEND REQUESTS
    getSentFriendRequests = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const requests = await this.userService.getSentFriendRequests(
                currentUser.id
            );

            return res.status(200).json({
                success: true,
                message: "Sent friend requests retrieved successfully",
                data: requests
            });
        } catch (error) {
            next(error);
        }
    };


    // GET FRIENDS
    getFriends = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const friends = await this.userService.getFriends(
                currentUser.id
            );

            return res.status(200).json({
                success: true,
                message: "Friends retrieved successfully",
                data: friends
            });
        } catch (error) {
            next(error);
        }
    };

    // REMOVE FRIEND
    removeFriend = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const currentUser = req.user as TUserPayload;

            if (!currentUser?.id) {
                return next(new AppError("Unauthorized", 401));
            }

            const result = await this.userService.removeFriend(
                currentUser.id,
                String(req.params.userId)
            );

            return res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            next(error);
        }
    };
}
