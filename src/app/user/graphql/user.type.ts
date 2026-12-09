import {
    GraphQLBoolean,
    GraphQLID,

    GraphQLObjectType,
    GraphQLString
} from "graphql";

export const GQLUserType = new GraphQLObjectType({
    name: "User",

    fields: {
        id: {
            type: GraphQLID
        },
        userName: {
            type: GraphQLString
        },
        email: {
            type: GraphQLString
        },

        isVerified: {
            type: GraphQLBoolean
        }
    }
});