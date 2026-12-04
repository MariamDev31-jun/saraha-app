
import { injectable, inject } from "tsyringe";

import { UserRepository } from "../repository/user.repository";
import { BlockListRepository } from "../repository/block-list.repository";
import { FriendListRepository } from "../repository/friend-list.repository";
import { FriendRequestRepository } from "../repository/friend-request.repository";

import type { IUser } from "../interface/user.interface";

import { AppError } from "../../../lib/error/error";

import type {
    ICloudProvider,
    PresignedUpload,
    UploadFileMetadata
} from "../../../pkg/cloud/cloud.interface";

import type { ICacheProvider } from "../../../pkg/cache/cache.interface";

import { TOKENS } from "../../../lib/di/tokens";

type UpdateProfileData = Pick<
    IUser,
    "userName" | "bio" | "profilePicture" | "phoneNumber" | "gender" | "isPrivate"
>;

const FRIENDS_CACHE_TTL = 300;
const EMPTY_FRIENDS_CACHE = "__EMPTY_FRIENDS_CACHE__";

@injectable()
export class UserService {
    constructor(
        @inject(TOKENS.UserRepository)
        private readonly userRepository: UserRepository,

        @inject(TOKENS.BlockListRepository)
        private readonly blockListRepository: BlockListRepository,

        @inject(TOKENS.FriendListRepository)
        private readonly friendListRepository: FriendListRepository,

        @inject(TOKENS.FriendRequestRepository)
        private readonly friendRequestRepository: FriendRequestRepository,

        @inject(TOKENS.CloudProvider)
        private readonly cloudProvider: ICloudProvider,

        @inject(TOKENS.CacheProvider)
        private readonly cacheProvider: ICacheProvider
    ) {}

    // ==========================================
    // FRIENDS CACHE HELPERS
    // ==========================================

    private getFriendsCacheKey(userId: string): string {
        return `friends:${userId}`;
    }

    // Add one friend ID to an existing Redis Set.
    private async addFriendToCache(
        userId: string,
        friendId: string
    ): Promise<void> {
        const cacheKey = this.getFriendsCacheKey(userId);

        try {
            const members = await this.cacheProvider.sMembers(cacheKey);

            // Do not create an incomplete cache if it does not exist.
            if (members.length === 0) {
                return;
            }

            // Remove the empty-cache marker if it exists.
            if (members.includes(EMPTY_FRIENDS_CACHE)) {
                await this.cacheProvider.sRem(
                    cacheKey,
                    EMPTY_FRIENDS_CACHE
                );
            }

            // Add only the new friend ID.
            await this.cacheProvider.sAdd(
                cacheKey,
                friendId,
                FRIENDS_CACHE_TTL
            );
        } catch (error) {
            console.error("Redis add friend error:", error);
        }
    }

    // Remove one friend ID from a Redis Set.
    private async removeFriendFromCache(
        userId: string,
        friendId: string
    ): Promise<void> {
        const cacheKey = this.getFriendsCacheKey(userId);

        try {
            const members = await this.cacheProvider.sMembers(cacheKey);

            // Do not create a cache if it does not exist.
            if (members.length === 0) {
                return;
            }

            // Remove only the specified friend ID.
            await this.cacheProvider.sRem(
                cacheKey,
                friendId
            );

            const remainingMembers =
                await this.cacheProvider.sMembers(cacheKey);

            // Preserve cached empty results.
            if (remainingMembers.length === 0) {
                await this.cacheProvider.sAdd(
                    cacheKey,
                    EMPTY_FRIENDS_CACHE,
                    FRIENDS_CACHE_TTL
                );
            }
        } catch (error) {
            console.error("Redis remove friend error:", error);
        }
    }

    // ==========================================
    // USER PROFILE
    // ==========================================

    // 1. Get current user's profile
    getProfile = async (userId: string) => {
        const user = await this.userRepository.findById(userId);

        if (!user) {
            throw new AppError("User not found", 404);
        }

        return user;
    };

    // 2. Get another user's profile with privacy check
    getPublicProfile = async (
        targetUserId: string,
        currentUserId: string
    ) => {
        const targetUser = await this.userRepository.findProfileById(
            targetUserId
        );

        if (!targetUser) {
            throw new AppError("User not found", 404);
        }

        if (!targetUser.isPrivate || targetUserId === currentUserId) {
            return targetUser;
        }

        const isFollower = (targetUser.followers ?? []).some(
            (followerId) => followerId.toString() === currentUserId
        );

        if (!isFollower) {
            throw new AppError("Private account", 403);
        }

        return targetUser;
    };

    // 3. Update user profile
    updateProfile = async (
        userId: string,
        updateData: UpdateProfileData
    ) => {
        const user = await this.userRepository.update(
            { _id: userId },
            updateData,
            { new: true }
        );

        if (!user) {
            throw new AppError("User not found", 404);
        }

        return user;
    };

    // ==========================================
    // FOLLOW SYSTEM
    // ==========================================

    // 4. Follow user
    followUser = async (
        currentUserId: string,
        targetUserId: string
    ) => {
        if (currentUserId === targetUserId) {
            throw new AppError("You cannot follow yourself", 400);
        }

        const [currentUser, targetUser] = await Promise.all([
            this.userRepository.findById(currentUserId),
            this.userRepository.findById(targetUserId)
        ]);

        if (!currentUser || !targetUser) {
            throw new AppError("User not found", 404);
        }

        await this.userRepository.addFollow(
            currentUserId,
            targetUserId
        );

        return {
            message: "User followed successfully"
        };
    };

    // 5. Unfollow user
    unfollowUser = async (
        currentUserId: string,
        targetUserId: string
    ) => {
        if (currentUserId === targetUserId) {
            throw new AppError("You cannot unfollow yourself", 400);
        }

        const [currentUser, targetUser] = await Promise.all([
            this.userRepository.findById(currentUserId),
            this.userRepository.findById(targetUserId)
        ]);

        if (!currentUser || !targetUser) {
            throw new AppError("User not found", 404);
        }

        await this.userRepository.removeFollow(
            currentUserId,
            targetUserId
        );

        return {
            message: "User unfollowed successfully"
        };
    };

    // ==========================================
    // USER SEARCH
    // ==========================================

    // 6. Search users
    searchUsers = async (
        search: string,
        currentUserId: string
    ) => {
        if (!search) {
            throw new AppError("Search query is required", 400);
        }

        return this.userRepository.searchUsers(
            search,
            currentUserId
        );
    };

    // 7. Get suggested users
    getSuggestions = async (currentUserId: string) => {
        const currentUser = await this.userRepository.findById(
            currentUserId
        );

        if (!currentUser) {
            throw new AppError("User not found", 404);
        }

        const followingIds = (currentUser.following ?? []).map(
            (id) => id.toString()
        );

        return this.userRepository.getSuggestions(
            currentUserId,
            followingIds
        );
    };

    // ==========================================
    // PROFILE PICTURE
    // ==========================================

    // 8. Upload profile picture through backend
    uploadProfilePicture = async (
        file: Express.Multer.File,
        userId: string
    ): Promise<string> => {
        const user = await this.userRepository.findById(userId);

        if (!user) {
            throw new AppError("User not found", 404);
        }

        return this.cloudProvider.uploadFile(
            file,
            `users/${userId}`
        );
    };

    // 9. Generate Presigned URL for direct S3 upload
    generatePresignedUrl = async (
        file: UploadFileMetadata,
        userId: string
    ): Promise<PresignedUpload> => {
        const user = await this.userRepository.findById(userId);

        if (!user) {
            throw new AppError("User not found", 404);
        }

        return this.cloudProvider.generatePresignedUrl(
            file,
            `users/${userId}`
        );
    };

    // ==========================================
    // FCM TOKENS
    // ==========================================

    // 10. Register FCM token
    registerFCMToken = async (
        userId: string,
        token: string
    ) => {
        const user = await this.userRepository.findById(userId);

        if (!user) {
            throw new AppError("User not found", 404);
        }

        await this.userRepository.addFCMToken(userId, token);

        return {
            message: "FCM token registered successfully"
        };
    };

    // 11. Remove FCM token
    removeFCMToken = async (
        userId: string,
        token: string
    ) => {
        const user = await this.userRepository.findById(userId);

        if (!user) {
            throw new AppError("User not found", 404);
        }

        await this.userRepository.removeFCMToken(userId, token);

        return {
            message: "FCM token removed successfully"
        };
    };

    // ==========================================
    // BLOCK LIST
    // ==========================================

    // 12. Block user
    blockUser = async (
        currentUserId: string,
        targetUserId: string
    ) => {
        if (currentUserId === targetUserId) {
            throw new AppError("You cannot block yourself", 400);
        }

        const [currentUser, targetUser] = await Promise.all([
            this.userRepository.findById(currentUserId),
            this.userRepository.findById(targetUserId)
        ]);

        if (!currentUser || !targetUser) {
            throw new AppError("User not found", 404);
        }

        const existingBlock = await this.blockListRepository.getOne({
            userId: currentUserId,
            blockedUserId: targetUserId
        });

        if (existingBlock) {
            throw new AppError("User is already blocked", 409);
        }

        await this.blockListRepository.create({
            userId: currentUserId,
            blockedUserId: targetUserId
        });

        // Remove friendship in both directions.
        await Promise.all([
            this.friendListRepository.delete({
                userId: currentUserId,
                friendId: targetUserId
            }),
            this.friendListRepository.delete({
                userId: targetUserId,
                friendId: currentUserId
            })
        ]);

        // Remove pending requests in both directions.
        await Promise.all([
            this.friendRequestRepository.delete({
                senderId: currentUserId,
                receiverId: targetUserId
            }),
            this.friendRequestRepository.delete({
                senderId: targetUserId,
                receiverId: currentUserId
            })
        ]);

        // Remove only this friend from both Redis Sets.
        await Promise.all([
            this.removeFriendFromCache(currentUserId, targetUserId),
            this.removeFriendFromCache(targetUserId, currentUserId)
        ]);

        return {
            message: "User blocked successfully"
        };
    };

    // 13. Unblock user
    unblockUser = async (
        currentUserId: string,
        targetUserId: string
    ) => {
        const result = await this.blockListRepository.delete({
            userId: currentUserId,
            blockedUserId: targetUserId
        });

        if (!result.deletedCount) {
            throw new AppError("Blocked user not found", 404);
        }

        return {
            message: "User unblocked successfully"
        };
    };

    // 14. Get blocked users
    getBlockedUsers = async (userId: string) => {
        const user = await this.userRepository.findById(userId);

        if (!user) {
            throw new AppError("User not found", 404);
        }

        return this.blockListRepository.getMany({
            userId
        });
    };



    // 15. Send friend request
    sendFriendRequest = async (
        senderId: string,
        receiverId: string
    ) => {
        if (senderId === receiverId) {
            throw new AppError(
                "You cannot send a friend request to yourself",
                400
            );
        }

        const [sender, receiver] = await Promise.all([
            this.userRepository.findById(senderId),
            this.userRepository.findById(receiverId)
        ]);

        if (!sender || !receiver) {
            throw new AppError("User not found", 404);
        }

        // Check blocks in both directions.
        const [senderBlockedReceiver, receiverBlockedSender] =
            await Promise.all([
                this.blockListRepository.getOne({
                    userId: senderId,
                    blockedUserId: receiverId
                }),
                this.blockListRepository.getOne({
                    userId: receiverId,
                    blockedUserId: senderId
                })
            ]);

        if (senderBlockedReceiver || receiverBlockedSender) {
            throw new AppError(
                "Cannot send friend request to this user",
                403
            );
        }

        // Check existing friendship in both directions.
        const [senderFriendship, receiverFriendship] =
            await Promise.all([
                this.friendListRepository.getOne({
                    userId: senderId,
                    friendId: receiverId
                }),
                this.friendListRepository.getOne({
                    userId: receiverId,
                    friendId: senderId
                })
            ]);

        if (senderFriendship || receiverFriendship) {
            throw new AppError("You are already friends", 409);
        }

        // Check duplicate requests in both directions.
        const [existingOutgoing, existingIncoming] = await Promise.all([
            this.friendRequestRepository.getOne({
                senderId,
                receiverId
            }),
            this.friendRequestRepository.getOne({
                senderId: receiverId,
                receiverId: senderId
            })
        ]);

        if (existingOutgoing) {
            throw new AppError("Friend request already sent", 409);
        }

        if (existingIncoming) {
            throw new AppError(
                "This user has already sent you a friend request",
                409
            );
        }

        await this.friendRequestRepository.create({
            senderId,
            receiverId
        });

        return {
            message: "Friend request sent successfully"
        };
    };

    // 16. Cancel sent friend request
    cancelFriendRequest = async (
        senderId: string,
        receiverId: string
    ) => {
        const result = await this.friendRequestRepository.delete({
            senderId,
            receiverId
        });

        if (!result.deletedCount) {
            throw new AppError("Friend request not found", 404);
        }

        return {
            message: "Friend request cancelled successfully"
        };
    };

    // 17. Accept friend request
    acceptFriendRequest = async (
        receiverId: string,
        senderId: string
    ) => {
        const request = await this.friendRequestRepository.getOne({
            senderId,
            receiverId
        });

        if (!request) {
            throw new AppError("Friend request not found", 404);
        }

        // Check whether either user blocked the other.
        const [firstBlock, secondBlock] = await Promise.all([
            this.blockListRepository.getOne({
                userId: receiverId,
                blockedUserId: senderId
            }),
            this.blockListRepository.getOne({
                userId: senderId,
                blockedUserId: receiverId
            })
        ]);

        if (firstBlock || secondBlock) {
            throw new AppError(
                "Cannot accept request because one user has blocked the other",
                403
            );
        }

        const existingFriendship = await this.friendListRepository.getOne({
            userId: receiverId,
            friendId: senderId
        });

        if (existingFriendship) {
            await this.friendRequestRepository.delete({
                senderId,
                receiverId
            });

            throw new AppError("You are already friends", 409);
        }

        // Create friendship in both directions.
        await this.friendListRepository.create({
            userId: receiverId,
            friendId: senderId
        });

        await this.friendListRepository.create({
            userId: senderId,
            friendId: receiverId
        });

        // Delete accepted request.
        await this.friendRequestRepository.delete({
            senderId,
            receiverId
        });

        // Add only the new friend to both existing Redis Sets.
        await Promise.all([
            this.addFriendToCache(receiverId, senderId),
            this.addFriendToCache(senderId, receiverId)
        ]);

        return {
            message: "Friend request accepted successfully"
        };
    };

    // 18. Reject friend request
    rejectFriendRequest = async (
        receiverId: string,
        senderId: string
    ) => {
        const result = await this.friendRequestRepository.delete({
            senderId,
            receiverId
        });

        if (!result.deletedCount) {
            throw new AppError("Friend request not found", 404);
        }

        return {
            message: "Friend request rejected successfully"
        };
    };

    // 19. Get received friend requests
    getReceivedFriendRequests = async (userId: string) => {
        const user = await this.userRepository.findById(userId);

        if (!user) {
            throw new AppError("User not found", 404);
        }

        return this.friendRequestRepository.getMany({
            receiverId: userId
        });
    };

    // 20. Get sent friend requests
    getSentFriendRequests = async (userId: string) => {
        const user = await this.userRepository.findById(userId);

        if (!user) {
            throw new AppError("User not found", 404);
        }

        return this.friendRequestRepository.getMany({
            senderId: userId
        });
    };


    // 21. Get friends with Redis Set caching
    getFriends = async (userId: string) => {
        const user = await this.userRepository.findById(userId);

        if (!user) {
            throw new AppError("User not found", 404);
        }

        const cacheKey = this.getFriendsCacheKey(userId);

        try {
            const cachedFriendIds =
                await this.cacheProvider.sMembers(cacheKey);

            if (cachedFriendIds.includes(EMPTY_FRIENDS_CACHE)) {
                return [];
            }

            if (cachedFriendIds.length > 0) {

                return await this.friendListRepository.getMany({
                    userId,
                    friendId: {
                        $in: cachedFriendIds
                    }
                } as any);
            }
        } catch (error) {
            console.error("Redis read error:", error);

            try {
                await this.cacheProvider.del(cacheKey);
            } catch (cleanupError) {
                console.error(
                    "Redis cache cleanup error:",
                    cleanupError
                );
            }
        }

        // Cache miss: MongoDB is the source of truth.
        const friends = await this.friendListRepository.getMany({
            userId
        });

        // Store only friend IDs in Redis Set.
        try {
            if (friends.length === 0) {
                await this.cacheProvider.sAdd(
                    cacheKey,
                    EMPTY_FRIENDS_CACHE,
                    FRIENDS_CACHE_TTL
                );
            } else {
                await Promise.all(
                    friends.map((friend) =>
                        this.cacheProvider.sAdd(
                            cacheKey,
                            friend.friendId.toString(),
                            FRIENDS_CACHE_TTL
                        )
                    )
                );
            }
        } catch (error) {
            console.error("Redis write error:", error);
        }

        return friends;
    };

    // 22. Remove friend
    removeFriend = async (
        currentUserId: string,
        friendId: string
    ) => {
        if (currentUserId === friendId) {
            throw new AppError("Invalid friend ID", 400);
        }

        const friendship = await this.friendListRepository.getOne({
            userId: currentUserId,
            friendId
        });

        if (!friendship) {
            throw new AppError("Friend not found", 404);
        }

        // Remove friendship in both directions.
        await Promise.all([
            this.friendListRepository.delete({
                userId: currentUserId,
                friendId
            }),
            this.friendListRepository.delete({
                userId: friendId,
                friendId: currentUserId
            })
        ]);

        // Remove only this friend from both Redis Sets.
        await Promise.all([
            this.removeFriendFromCache(currentUserId, friendId),
            this.removeFriendFromCache(friendId, currentUserId)
        ]);

        return {
            message: "Friend removed successfully"
        };
    };
}
