import { fecthcategory } from "@/utils/api";
import CategoriesClient from "./CategoriesClient";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const category = await fecthcategory();
  return <CategoriesClient categories={category?.data || []} />;
}
