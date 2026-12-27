import NubiterClient from "./NubiterClient";

export const metadata = {
  title: "Nubiter · Repo Shelf Admin",
  robots: { index: false, follow: false },
};

export default function NubiterPage() {
  return <NubiterClient />;
}
