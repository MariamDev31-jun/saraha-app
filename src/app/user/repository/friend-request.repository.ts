import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { IFriendRequest } from "../interface/request.interface";
import { FriendRequest } from "../model/request.model";

export class FriendRequestRepository extends AbstractRepository<IFriendRequest> {
    constructor() {
        super(FriendRequest);
    }
}