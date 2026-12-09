import { container } from "tsyringe";
import { UserService } from "../service/user.service";

const userService = container.resolve(UserService);

export const userResolver = {
    getProfile: async (_: any, __: any, context: any) => {
        return await userService.getProfile(context.user.id);
    }
};