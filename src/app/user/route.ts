
import { Router } from "express";

import { container } from "../../lib/di/container";
import { TOKENS } from "../../lib/di/tokens";

import type { UserController } from "./controller/user.controller";

import { authGuard } from "../../lib/auth/authGuard";
import { multerUploadSingle } from "../../lib/media/multer";

export const userRouter = Router();

const userController = container.resolve<UserController>(
    TOKENS.UserController
);

// ==========================================
// PROFILE
// ==========================================

// Get current user profile
userRouter.get(
    "/profile",
    authGuard,
    userController.getProfile
);

// Update current user profile
userRouter.put(
    "/profile",
    authGuard,
    userController.updateProfile
);

// Get public user profile
userRouter.get(
    "/:userId/profile",
    authGuard,
    userController.getPublicProfile
);

// Upload profile picture through backend
userRouter.post(
    "/upload-profile-pic",
    authGuard,
    multerUploadSingle("pp"),
    userController.uploadProfilePicture
);

// Generate Presigned URL using file metadata
userRouter.post(
    "/generate-presigned-url",
    authGuard,
    userController.generatePresignedUrl
);

// ==========================================
// FCM TOKEN
// ==========================================

userRouter.post(
    "/fcm-token",
    authGuard,
    userController.registerFCMToken
);

userRouter.delete(
    "/fcm-token",
    authGuard,
    userController.removeFCMToken
);

// ==========================================
// FOLLOW / UNFOLLOW
// ==========================================

userRouter.post(
    "/:userId/follow",
    authGuard,
    userController.followUser
);

userRouter.delete(
    "/:userId/follow",
    authGuard,
    userController.unfollowUser
);

// ==========================================
// SEARCH / SUGGESTIONS
// ==========================================

userRouter.get(
    "/search",
    authGuard,
    userController.searchUsers
);

userRouter.get(
    "/suggestions",
    authGuard,
    userController.getSuggestions
);

// ==========================================
// BLOCK LIST
// ==========================================

userRouter.get(
    "/blocked",
    authGuard,
    userController.getBlockedUsers
);

userRouter.post(
    "/:userId/block",
    authGuard,
    userController.blockUser
);

userRouter.delete(
    "/:userId/block",
    authGuard,
    userController.unblockUser
);

// ==========================================
// FRIEND REQUEST
// ==========================================

userRouter.get(
    "/friend-requests/received",
    authGuard,
    userController.getReceivedFriendRequests
);

userRouter.get(
    "/friend-requests/sent",
    authGuard,
    userController.getSentFriendRequests
);

userRouter.post(
    "/:userId/friend-request",
    authGuard,
    userController.sendFriendRequest
);

userRouter.delete(
    "/:userId/friend-request",
    authGuard,
    userController.cancelFriendRequest
);

userRouter.patch(
    "/:userId/friend-request/accept",
    authGuard,
    userController.acceptFriendRequest
);

userRouter.patch(
    "/:userId/friend-request/reject",
    authGuard,
    userController.rejectFriendRequest
);



userRouter.get(
    "/friends",
    authGuard,
    userController.getFriends
);

userRouter.delete(
    "/:userId/friend",
    authGuard,
    userController.removeFriend
);
