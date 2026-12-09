
export const TOKENS = {
    // Services
    UserService: Symbol("UserService"),
    PostService: Symbol("PostService"),
    CommentService: Symbol("CommentService"),
    AuthService: Symbol("AuthService"),
    NotificationService: Symbol("NotificationService"),
    NotificationManagementService: Symbol("NotificationManagementService"),
    MessageService: Symbol("MessageService"),

    // Controllers
    UserController: Symbol("UserController"),
    PostController: Symbol("PostController"),
    CommentController: Symbol("CommentController"),
    AuthController: Symbol("AuthController"),
    NotificationController: Symbol("NotificationController"),

    // Repositories
    UserRepository: Symbol("UserRepository"),
    PostRepository: Symbol("PostRepository"),
    CommentRepository: Symbol("CommentRepository"),
    NotificationRepository: Symbol("NotificationRepository"),
    BlockListRepository: Symbol("BlockListRepository"),
    FriendListRepository: Symbol("FriendListRepository"),
    FriendRequestRepository: Symbol("FriendRequestRepository"),
    MessageRepository: Symbol("MessageRepository"),

    // Providers
    CloudProvider: Symbol("CloudProvider"),
    CacheProvider: Symbol("CacheProvider"),
    NodemailerProvider: Symbol("NodemailerProvider"),
    MailjetProvider: Symbol("MailjetProvider"),
    FirebaseProvider: Symbol("FirebaseProvider"),
};
