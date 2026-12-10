import TempulliVideo from "../../components/TempulliVideo";

export const metadata = {
  title: "Video – lajme në video",
  description: "Shiko videot më të fundit nga Tempulli: lajme, histori dhe ngjarje nga Kosova, Lugina e Preshevës dhe diaspora.",
  alternates: { canonical: "/video" },
};

export default function VideoPage() {
  return <TempulliVideo />;
}