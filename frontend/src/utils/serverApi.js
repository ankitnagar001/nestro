import { cookies } from "next/headers";
import client from "./helper";



export const getProfile = async () => {
    try {
        const cookie = await cookies();
        const token = cookie.get("jwt")?.value || null;
        if (!token) {
            return { success: false, data: null };
        }

        const res = await client.get("/user/get-me",
            {
                headers: {
                    Authorization: token
                }
            }
        );

        if (res.data?.success) {
            return {
                success: res.data.success,
                data: res.data.user
            }
        }

        return {
            success: false,
            data: null
        }

    } catch (error) {

        return {
            success: false,
            data: null
        }

    }
}