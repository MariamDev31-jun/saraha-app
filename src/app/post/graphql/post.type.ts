
import {
    GraphQLObjectType,
    GraphQLID,
    GraphQLString,
    GraphQLInt,
    GraphQLBoolean
} from "graphql";

// Post data type
export const GQLPostType = new GraphQLObjectType({
    name: "Post",

    fields: {
        _id: {
            type: GraphQLID
        },

        content: {
            type: GraphQLString
        },

        userId: {
            type: GraphQLID
        },

        commentsCount: {
            type: GraphQLInt
        },

        reactionsCount: {
            type: GraphQLInt
        },

        allowsComments: {
            type: GraphQLBoolean
        }
    }
});

// Common Post Response Type
export const PostResponseType = new GraphQLObjectType({
    name: "PostResponse",

    fields: {
        success: {
            type: GraphQLBoolean
        },

        message: {
            type: GraphQLString
        },

        post: {
            type: GQLPostType
        }
    }
});
