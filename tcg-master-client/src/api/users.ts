import config from "../../config.json" with { type: "json" };
import { Storage } from "../storage";

export type User = {
    id: number;
    display_name: string;
    token?: string;
};

export async function authenticate(username?: string): Promise<boolean> {
    let payload;

    if (username) {
        payload = { username: username };
    } else if (Storage.User) {
        payload = { token: Storage.User.token };
    } else {
        return false;
    }

    const response = await fetch(`${config.server}/authenticate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    if (response.status === 200) {
        const token = Storage.User?.token;
        const user = await response.json();
        if (!user.token) {
            user.token = token;
        }
        Storage.User = user;
        return true;
    } else {
        return false;
    }
};

export async function getProfile(user_id: number): Promise<User | null> {
    const response = await fetch(`${config.server}/users/${user_id}`);
    if (response.status === 200) {
        const user = await response.json();
        return user;
    } else {
        return null;
    }
};
