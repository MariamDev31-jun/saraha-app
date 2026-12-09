
import { container } from "tsyringe";

import { TOKENS } from "./tokens";

// User
import { UserService } from "../../app/user/service/user.service";
import { UserController } from "../../app/user/controller/user.controller";
import { UserRepository } from "../../app/user/repository/user.repository";

// User - Block List, Friend List, Friend Request
import { BlockListRepository } from "../../app/user/repository/block-list.repository";
import { FriendListRepository } from "../../app/user/repository/friend-list.repository";
import { FriendRequestRepository } from "../../app/user/repository/friend-request.repository";

// Post
import { PostRepository } from "../../app/post/repository/post.repository";
import { PostService } from "../../app/post/service/post.service";
import { PostController } from "../../app/post/controller/post.controller";

// Comment
import { CommentRepository } from "../../app/comment/repository/comment.repository";
import { CommentService } from "../../app/comment/service/comment.service";
import { CommentController } from "../../app/comment/controller/comment.controller";

// Auth
import { AuthService } from "../../app/auth/service/auth.service";
import { AuthController } from "../../app/auth/controller/auth.controller";

// Notification
import { NotificationController } from "../../app/notification/controller/notification.controller";
import { NotificationRepository } from "../../app/notification/repository/notification.repository";
import { NotificationManagementService } from "../../app/notification/service/notification-management.service";

// Message
import { MessageRepository } from "../../app/message/repository/message.repository";
import { MessageService } from "../../app/message/service/message.service";

// Providers
import { s3CloudProvider } from "../cloud/init";
import { cacheProvider } from "../cache/init";

import {
    mailjetProvider,
    nodemailerProvider,
    firebaseProvider,
    notificationService,
} from "../notification/init";

// Services
container.registerSingleton(TOKENS.UserService, UserService);
container.registerSingleton(TOKENS.PostService, PostService);
container.registerSingleton(TOKENS.CommentService, CommentService);
container.registerSingleton(TOKENS.AuthService, AuthService);

container.registerSingleton(
    TOKENS.NotificationManagementService,
    NotificationManagementService
);

container.registerSingleton(
    TOKENS.MessageService,
    MessageService
);

// Controllers
container.registerSingleton(TOKENS.UserController, UserController);
container.registerSingleton(TOKENS.PostController, PostController);
container.registerSingleton(TOKENS.CommentController, CommentController);
container.registerSingleton(TOKENS.AuthController, AuthController);

container.registerSingleton(
    TOKENS.NotificationController,
    NotificationController
);

// Repositories
container.registerSingleton(TOKENS.UserRepository, UserRepository);
container.registerSingleton(TOKENS.PostRepository, PostRepository);
container.registerSingleton(TOKENS.CommentRepository, CommentRepository);

container.registerSingleton(
    TOKENS.NotificationRepository,
    NotificationRepository
);

container.registerSingleton(
    TOKENS.BlockListRepository,
    BlockListRepository
);

container.registerSingleton(
    TOKENS.FriendListRepository,
    FriendListRepository
);

container.registerSingleton(
    TOKENS.FriendRequestRepository,
    FriendRequestRepository
);

container.registerSingleton(
    TOKENS.MessageRepository,
    MessageRepository
);

// External providers
container.registerInstance(TOKENS.CloudProvider, s3CloudProvider);
container.registerInstance(TOKENS.CacheProvider, cacheProvider);

// Notification providers
container.registerInstance(TOKENS.MailjetProvider, mailjetProvider);
container.registerInstance(TOKENS.NodemailerProvider, nodemailerProvider);
container.registerInstance(TOKENS.FirebaseProvider, firebaseProvider);

// Existing Notification service (Firebase / Email)
container.registerInstance(
    TOKENS.NotificationService,
    notificationService
);

export { container };
