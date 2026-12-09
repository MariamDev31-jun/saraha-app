
import {
    GraphQLObjectType,
    GraphQLID,
    GraphQLString
} from "graphql";

export const GQLMessageType = new GraphQLObjectType({
    name: "Message",

    fields: {
        _id: {
            type: GraphQLID,
            resolve: (message: any) => message._id.toString()
        },

        senderId: {
            type: GraphQLID,
            resolve: (message: any) => message.senderId.toString()
        },

        receiverId: {
            type: GraphQLID,
            resolve: (message: any) => message.receiverId.toString()
        },

        content: {
            type: GraphQLString
        },

        createdAt: {
            type: GraphQLString,
            resolve: (message: any) =>
                message.createdAt?.toISOString()
        },

        updatedAt: {
            type: GraphQLString,
            resolve: (message: any) =>
                message.updatedAt?.toISOString()
        }
    }
});
