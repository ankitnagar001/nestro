import { getProfile } from '@/utils/serverApi';
import { redirect } from 'next/navigation';
import React from 'react'
import ProfileClient from './ProfileClient';

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
    const res = await getProfile();
    if (!res?.success || !res?.data) {
        redirect("/login");
    }

    return <ProfileClient initialUser={res.data} />;
}