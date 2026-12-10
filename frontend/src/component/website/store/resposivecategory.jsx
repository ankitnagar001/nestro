import { fecthcategory, fectroomApi } from "@/utils/api";
import MobileFilter from "./MobileFilter";
import SidebarContent from "./SidebarContent";

export default async function Sidebar() {

    const [res, data] = await Promise.all([
        fecthcategory(),
        fectroomApi()
    ]);


    return (
        <MobileFilter>
            <SidebarContent
                category={res?.data || []}
                rooms={data?.data || []}
            />
        </MobileFilter>
    );
}