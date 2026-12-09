
import { injectable, inject } from "tsyringe";
import { Types } from "mongoose";

import { CommentRepository } from "../repository/comment.repository";
import { PostRepository } from "../../post/repository/post.repository";

import { NotificationManagementService } from "../../notification/service/notification-management.service";
import { NotificationRepository } from "../../notification/repository/notification.repository";

import { NotificationType } from "../../notification/interface/notification.interface";

import { TOKENS } from "../../../lib/di/tokens";
import { AppError } from "../../../lib/error/error";

@injectable()
export class CommentService {
    constructor(
        @inject(TOKENS.CommentRepository)
        private readonly commentRepository: CommentRepository,

        @inject(TOKENS.PostRepository)
        private readonly postRepository: PostRepository,

        @inject(TOKENS.NotificationManagementService)
        private readonly notificationService: NotificationManagementService,

        @inject(TOKENS.NotificationRepository)
        private readonly notificationRepository: NotificationRepository
    ) {}

    // Create comment or reply
    async createComment(
        userId: string,
        postId: string,
        content: string,
        parentId?: string
    ) {
        if (
            !Types.ObjectId.isValid(userId) ||
            !Types.ObjectId.isValid(postId)
        ) {
            throw new AppError("Invalid user or post ID", 400);
        }

        if (
            typeof content !== "string" ||
            !content.trim() ||
            content.trim().length > 500
        ) {
            throw new AppError(
                "Content must be between 1 and 500 characters",
                400
            );
        }

        const post = await this.postRepository.findById(postId);

        if (!post) {
            throw new AppError("Post not found", 404);
        }

        if (!post.allowsComments) {
            throw new AppError("Comments are disabled for this post", 403);
        }

        // Default notification recipient is the post owner
        let recipientId = post.userId.toString();

        // Validate parent comment when creating a reply
        if (parentId !== undefined) {
            if (!Types.ObjectId.isValid(parentId)) {
                throw new AppError("Invalid parent comment ID", 400);
            }

            const parentComment =
                await this.commentRepository.findCommentByIdAndPost(
                    parentId,
                    postId
                );

            if (!parentComment) {
                throw new AppError("Parent comment not found", 404);
            }

            // Replies can only be created under top-level comments
            if (parentComment.parentId) {
                throw new AppError(
                    "You can only reply to a top-level comment",
                    400
                );
            }

            // For replies, notify the original comment owner
            recipientId = parentComment.userId.toString();
        }

        // Create comment or reply
        const comment = await this.commentRepository.create({
            userId: new Types.ObjectId(userId),
            postId: new Types.ObjectId(postId),
            content: content.trim(),
            ...(parentId
                ? { parentId: new Types.ObjectId(parentId) }
                : {})
        });

        // Update post comments count
        await this.postRepository.update(
            { _id: postId },
            { $inc: { commentsCount: 1 } }
        );

        // Create notification only when sender and recipient differ
        if (recipientId !== userId) {
            await this.notificationService.createNotification({
                recipient_id: recipientId,
                sender_id: userId,
                type: NotificationType.COMMENT,
                target_id: comment._id.toString()
            });
        }

        return comment;
    }

    // Get top-level comments for a post
    async getPostComments(postId: string) {
        if (!Types.ObjectId.isValid(postId)) {
            throw new AppError("Invalid post ID", 400);
        }

        const post = await this.postRepository.findById(postId);

        if (!post) {
            throw new AppError("Post not found", 404);
        }

        return this.commentRepository.findPostComments(postId);
    }

    // Get replies for a comment
    async getCommentReplies(commentId: string) {
        if (!Types.ObjectId.isValid(commentId)) {
            throw new AppError("Invalid comment ID", 400);
        }

        const comment = await this.commentRepository.findById(commentId);

        if (!comment) {
            throw new AppError("Comment not found", 404);
        }

        return this.commentRepository.findReplies(commentId);
    }

    // Get single comment
    async getCommentById(commentId: string) {
        if (!Types.ObjectId.isValid(commentId)) {
            throw new AppError("Invalid comment ID", 400);
        }

        const comment = await this.commentRepository.findById(commentId);

        if (!comment) {
            throw new AppError("Comment not found", 404);
        }

        return comment;
    }

    // Update comment
    async updateComment(
        userId: string,
        commentId: string,
        content: string
    ) {
        if (
            !Types.ObjectId.isValid(userId) ||
            !Types.ObjectId.isValid(commentId)
        ) {
            throw new AppError("Invalid user or comment ID", 400);
        }

        if (
            typeof content !== "string" ||
            !content.trim() ||
            content.trim().length > 500
        ) {
            throw new AppError(
                "Content must be between 1 and 500 characters",
                400
            );
        }

        const comment = await this.commentRepository.findById(commentId);

        if (!comment) {
            throw new AppError("Comment not found", 404);
        }

        if (comment.userId.toString() !== userId) {
            throw new AppError(
                "You are not allowed to update this comment",
                403
            );
        }

        return this.commentRepository.update(
            { _id: commentId, userId },
            { $set: { content: content.trim() } },
            { new: true }
        );
    }

    // Delete comment and its replies
    async deleteComment(userId: string, commentId: string) {
        if (
            !Types.ObjectId.isValid(userId) ||
            !Types.ObjectId.isValid(commentId)
        ) {
            throw new AppError("Invalid user or comment ID", 400);
        }

        const comment = await this.commentRepository.findById(commentId);

        if (!comment) {
            throw new AppError("Comment not found", 404);
        }

        const post = await this.postRepository.findById(
            comment.postId.toString()
        );

        if (!post) {
            throw new AppError("Post not found", 404);
        }

        const isCommentOwner = comment.userId.toString() === userId;
        const isPostOwner = post.userId.toString() === userId;

        if (!isCommentOwner && !isPostOwner) {
            throw new AppError(
                "You are not allowed to delete this comment",
                403
            );
        }

        // Get replies before deleting the comment
        const replies = await this.commentRepository.findReplies(commentId);

        // Collect IDs of the comment and its replies
        const deletedCommentIds = [
            comment._id.toString(),
            ...replies.map((reply) => reply._id.toString())
        ];

        // Delete comment and its replies
        const deletedCount =
            await this.commentRepository.deleteCommentWithReplies(
                commentId
            );

        // Delete notifications related to deleted comments and replies
        if (deletedCount > 0) {
            await this.notificationRepository.deleteByTargetIds(
                deletedCommentIds
            );

            // Update post comments count
            await this.postRepository.update(
                { _id: comment.postId },
                { $inc: { commentsCount: -deletedCount } }
            );
        }

        return {
            acknowledged: true,
            deletedCount
        };
    }
}
