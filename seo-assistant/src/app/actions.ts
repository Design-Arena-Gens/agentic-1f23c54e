"use server";

import {
  buildSeoRecommendation,
  fetchVideoMetadata,
  getChannelInsights,
} from "@/lib/youtube";

export interface SeoFormState {
  status: "idle" | "success" | "error";
  message?: string;
  inputUrl?: string;
  video?: {
    id: string;
    title: string;
    description: string;
    author: string;
    tags: string[];
  };
  recommendation?: {
    title: string;
    description: string;
    hashtags: string[];
    keywords: string[];
  };
  channelInsights?: Awaited<ReturnType<typeof getChannelInsights>>;
}

export const INITIAL_FORM_STATE: SeoFormState = {
  status: "idle",
};

export async function generateSeoAction(
  _prevState: SeoFormState,
  formData: FormData,
): Promise<SeoFormState> {
  const url = String(formData.get("videoUrl") ?? "").trim();

  if (!url) {
    return {
      status: "error",
      message: "Please provide a YouTube video URL.",
    };
  }

  try {
    const [metadata, insights] = await Promise.all([
      fetchVideoMetadata(url),
      getChannelInsights(),
    ]);

    const recommendation = buildSeoRecommendation(metadata, insights.combined);

    return {
      status: "success",
      inputUrl: url,
      video: {
        id: metadata.id,
        title: metadata.title,
        description: metadata.description,
        author: metadata.author,
        tags: metadata.tags,
      },
      recommendation: {
        title: recommendation.recommendedTitle,
        description: recommendation.recommendedDescription,
        hashtags: recommendation.recommendedHashtags,
        keywords: recommendation.supportingKeywords,
      },
      channelInsights: insights,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected error occurred.";
    const insights =
      _prevState.channelInsights ?? (await getChannelInsights().catch(() => undefined));

    return {
      status: "error",
      message,
      inputUrl: url,
      channelInsights: insights,
    };
  }
}
