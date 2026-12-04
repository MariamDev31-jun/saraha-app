
export interface ICacheProvider {
    get(key: string): Promise<string | null>;

    set(
        key: string,
        value: string,
        ttl: number
    ): Promise<void>;

    del(key: string): Promise<void>;

    ttl(key: string): Promise<number>;

    sAdd(
        key: string,
        value: string,
        ttl: number
    ): Promise<number>;

    sRem(
        key: string,
        value: string
    ): Promise<number>;

    sMembers(key: string): Promise<string[]>;
}
