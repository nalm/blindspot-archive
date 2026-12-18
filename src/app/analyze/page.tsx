import VisualXrayStage from "@/components/VisualXrayStage";

// The same analysis screen is also the homepage.
export const metadata = { alternates: { canonical: "/" } };

export default function AnalyzePage() {
  return <VisualXrayStage />;
}
