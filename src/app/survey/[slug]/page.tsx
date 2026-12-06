import type { Metadata } from "next";
import { getServiceSupabase } from "@/lib/supabase";
import SurveyClient from "./SurveyClient";

// Per-survey link-preview graphics (1200x630, served from /public/survey).
const SURVEY_PREVIEW_IMAGES: Record<string, { url: string; alt: string }> = {
  "ai-black-church": {
    url: "https://keithlodom.ai/survey/ai-black-church-og.png",
    alt: "The State of AI in the Black Church. Take the Survey. keithlodom.ai/survey/ai-black-church",
  },
};

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = getServiceSupabase();
  const { data: survey } = await supabase
    .from("surveys")
    .select("title, description")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  const title = survey?.title ?? "Survey";
  const description =
    survey?.description ??
    "Take this survey on keithlodom.ai";

  const preview = SURVEY_PREVIEW_IMAGES[slug];

  return {
    title: `${title} | Keith L. Odom`,
    description,
    openGraph: {
      title,
      description,
      url: `https://keithlodom.ai/survey/${slug}`,
      siteName: "KLO | Keith L. Odom",
      type: "website",
      ...(preview && {
        images: [{ url: preview.url, width: 1200, height: 630, alt: preview.alt }],
      }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(preview && { images: [preview.url] }),
    },
  };
}

export default async function SurveyPage({ params }: Props) {
  const { slug } = await params;
  return <SurveyClient slug={slug} />;
}
