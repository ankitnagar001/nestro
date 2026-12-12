import { fecthcategory, fectroomApi } from '@/utils/api'
import React from 'react'
import MobileFilter from './MobileFilter'
import SidebarContent from './SidebarContent'

export default async function Sidebar() {
    const [res, data] = await Promise.all([
        fecthcategory(),
        fectroomApi()
    ]);

    const activeCategories = (res?.data || []).filter((c) => c.status !== false);
    const activeRooms = (data?.data || []).filter((r) => r.status !== false);

    return (
        <MobileFilter>
            <SidebarContent
                category={activeCategories}
                rooms={activeRooms}
            />
        </MobileFilter>
    );
}