import type { User } from "./api/users";

export class Storage {
    public static get User(): User | undefined {
        if (localStorage.user) {
            return JSON.parse(localStorage.user);
        } else {
            return undefined;
        }
    }

    public static set User(user: User) {
        localStorage.user = JSON.stringify(user);
    }
};
