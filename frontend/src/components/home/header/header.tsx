import Authentication from "./authentication/authentication";
import { AppHeader } from "@/components/shared/app-header";

export default function Header() {
  return <AppHeader contained right={<Authentication />} />;
}
