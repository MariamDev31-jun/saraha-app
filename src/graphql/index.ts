
import {
    GraphQLObjectType,
    GraphQLSchema,
    GraphQLString,
    GraphQLID,
    GraphQLNonNull,
    GraphQLBoolean,
    GraphQLList
} from "graphql";

import { createHandler } from "graphql-http/lib/use/express";

import { userResolver } from "../app/user/graphql/user.resolver";
import { GQLUserType } from "../app/user/graphql/user.type";

import { postResolver } from "../app/post/graphql/post.resolver";
import {
    GQLPostType,
    PostResponseType
} from "../app/post/graphql/post.type";

import { messageResolver } from "../app/message/graphql/message.resolver";
import { GQLMessageType } from "../app/message/graphql/message.type";

// Root Query
const query = new GraphQLObjectType({
    name: "RootQuery",

    fields: {

        // Get Profile
        getProfile: {
            type: GQLUserType,
            resolve: userResolver.getProfile
        },

        // Get Conversation
        getConversation: {
            type: new GraphQLNonNull(
                new GraphQLList(
                    new GraphQLNonNull(GQLMessageType)
                )
            ),

            args: {
                receiverId: {
                    type: new GraphQLNonNull(GraphQLID)
                }
            },

            resolve: messageResolver.getConversation
        }
    }
});

// Root Mutation
const mutation = new GraphQLObjectType({
    name: "RootMutation",

    fields: {

        // Create Post
        createPost: {
            type: new GraphQLNonNull(PostResponseType),

            args: {
                content: {
                    type: new GraphQLNonNull(GraphQLString)
                },

                allowsComments: {
                    type: new GraphQLNonNull(GraphQLBoolean)
                }
            },

            resolve: postResolver.createPost
        },

        // Update Post
        updatePost: {
            type: new GraphQLNonNull(PostResponseType),

            args: {
                postId: {
                    type: new GraphQLNonNull(GraphQLID)
                },

                content: {
                    type: new GraphQLNonNull(GraphQLString)
                }
            },

            resolve: postResolver.updatePost
        },

        // Delete Post
        deletePost: {
            type: new GraphQLNonNull(PostResponseType),

            args: {
                postId: {
                    type: new GraphQLNonNull(GraphQLID)
                }
            },

            resolve: postResolver.deletePost
        }
    }
});

const schema = new GraphQLSchema({
    query,
    mutation
});

export const GQLHandler = createHandler({
    schema,

    context: (req) => ({
        user: req.raw.user
    })
});
