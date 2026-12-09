
import { container } from "tsyringe";
import { PostService } from "../service/post.service";
import { TOKENS } from "../../../lib/di/tokens";

const postService = container.resolve<PostService>(TOKENS.PostService);

export const postResolver = {

    // Create Post
    createPost: async (_: any, args: any, context: any) => {
        const post = await postService.createPost(
            context.user.id,
            args.content,
            args.allowsComments
        );

        return {
            success: true,
            message: "Post created successfully",
            post
        };
    },

    // Update Post
    updatePost: async (_: any, args: any, context: any) => {
        const post = await postService.updatePost(
            context.user.id,
            args.postId,
            args.content
        );

        return {
            success: true,
            message: "Post updated successfully",
            post
        };
    },

    // Delete Post
    deletePost: async (_: any, args: any, context: any) => {
        await postService.deletePost(
            context.user.id,
            args.postId
        );

        return {
            success: true,
            message: "Post deleted successfully",
            post: null
        };
    }
};
