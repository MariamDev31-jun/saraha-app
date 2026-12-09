
import { Types } from "mongoose";

import { AbstractRepository } from "../../../lib/db/abstract.repository";

import { Comment } from "../model/comment.model";
import type { IComment } from "../model/comment.model";

export class CommentRepository extends AbstractRepository<IComment> {
    constructor() {
        super(Comment);
    }

    async findById(commentId: string) {
        return this.getOne({ _id: commentId });
    }

    // Get top-level comments for a post
    async findPostComments(postId: string) {
        return this.model
            .find({
                postId,
                parentId: null
            })
            .sort({ _id: -1 });
    }

    // Get replies for a comment
    async findReplies(commentId: string) {
        return this.model
            .find({
                parentId: new Types.ObjectId(commentId)
            })
            .sort({ _id: 1 });
    }

    async findCommentByIdAndPost(
        commentId: string,
        postId: string
    ) {
        return this.getOne({
            _id: commentId,
            postId
        });
    }

    // Delete a comment and its replies
    async deleteCommentWithReplies(commentId: string) {
        const commentObjectId = new Types.ObjectId(commentId);

        const result = await this.model.deleteMany({
            $or: [
                { _id: commentObjectId },
                { parentId: commentObjectId }
            ]
        });

        return result.deletedCount;
    }
}
