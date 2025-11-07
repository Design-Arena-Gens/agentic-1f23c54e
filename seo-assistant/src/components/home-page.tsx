"use client";

import { useActionState } from "react";
import { generateSeoAction, INITIAL_FORM_STATE, SeoFormState } from "@/app/actions";
import { ChannelInsight } from "@/lib/youtube";
import { TARGET_CHANNELS } from "@/lib/youtube";

interface HomePageProps {
  initialInsights: {
    channels: ChannelInsight[];
    combined: {
      titleTerms: { term: string; score: number }[];
      descriptionTerms: { term: string; score: number }[];
      hashtags: { term: string; score: number }[];
    };
  };
}

function InsightBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600 shadow-sm">
      {children}
    </span>
  );
}

function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-zinc-200 bg-white/70 p-6 backdrop-blur shadow-sm">
      <header className="mb-4">
        <h2 className="text-lg font-semibold text-zinc-900">{title}</h2>
        <p className="text-sm text-zinc-500">{description}</p>
      </header>
      {children}
    </section>
  );
}

function renderTerms(terms: { term: string; score: number }[]) {
  return (
    <div className="flex flex-wrap gap-2">
      {terms.map((item) => (
        <InsightBadge key={item.term}>{item.term}</InsightBadge>
      ))}
    </div>
  );
}

function ChannelCard({ insight }: { insight: ChannelInsight }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-zinc-800">
            {insight.displayName}
          </p>
          <p className="text-xs text-zinc-500">{insight.handle}</p>
        </div>
        <span className="text-xs text-zinc-400">
          {insight.sampleSize} recent videos
        </span>
      </div>
      {insight.error ? (
        <div className="rounded-xl border border-red-100 bg-red-50 p-3 text-xs text-red-600">
          {insight.error}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 text-xs text-zinc-600">
            <div className="rounded-xl bg-zinc-50 p-3">
              <p className="font-semibold text-zinc-700">Avg title length</p>
              <p>{Math.round(insight.avgTitleLength)} chars</p>
            </div>
            <div className="rounded-xl bg-zinc-50 p-3">
              <p className="font-semibold text-zinc-700">Avg description</p>
              <p>{Math.round(insight.avgDescriptionLength)} chars</p>
            </div>
          </div>
          <div className="space-y-3 text-xs text-zinc-600">
            <div>
              <p className="mb-1 font-semibold text-zinc-700 uppercase tracking-wide">
                Title power words
              </p>
              {renderTerms(insight.titleKeywords.slice(0, 8))}
            </div>
            <div>
              <p className="mb-1 font-semibold text-zinc-700 uppercase tracking-wide">
                Description keywords
              </p>
              {renderTerms(insight.descriptionKeywords.slice(0, 8))}
            </div>
            {insight.hashtags.length > 0 ? (
              <div>
                <p className="mb-1 font-semibold text-zinc-700 uppercase tracking-wide">
                  Common hashtags
                </p>
                {renderTerms(insight.hashtags.slice(0, 8))}
              </div>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}

export function HomePage({ initialInsights }: HomePageProps) {
  const [state, formAction, isPending] = useActionState<
    SeoFormState,
    FormData
  >(generateSeoAction, {
    ...INITIAL_FORM_STATE,
    channelInsights: initialInsights,
  });

  const insights = state.channelInsights ?? initialInsights;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-12 font-sans text-zinc-950">
      <header className="flex flex-col gap-3">
        <div className="inline-flex items-center gap-2 self-start rounded-full bg-zinc-900 px-3 py-1 text-xs font-medium text-white">
          YouTube SEO Companion
        </div>
        <h1 className="text-3xl font-semibold leading-tight">
          Reverse-engineer winning titles, descriptions, and hashtags from your
          favorite news channels.
        </h1>
        <p className="max-w-2xl text-sm text-zinc-600">
          Paste a YouTube video link to instantly generate SEO-ready copy that
          mirrors the style of{" "}
          {TARGET_CHANNELS.map((channel) => channel.displayName).join(" & ")}.
        </p>
      </header>

      <SectionCard
        title="Channel intelligence"
        description="Live analysis of the latest uploads to capture tone, structure, and keyword strategy."
      >
        <div className="grid gap-4 md:grid-cols-2">
          {insights.channels.map((channel) => (
            <ChannelCard key={channel.handle} insight={channel} />
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Generate SEO assets"
        description="Drop in the YouTube link you want to optimize. We extract its metadata, blend it with the channel playbook, and craft new copy."
      >
        <form action={formAction} className="flex flex-col gap-4">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-zinc-700">
              YouTube video URL
            </span>
            <input
              name="videoUrl"
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              defaultValue={state.inputUrl ?? ""}
              className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200"
              required
            />
          </label>

          {state.status === "error" ? (
            <p className="text-sm font-medium text-red-500">{state.message}</p>
          ) : null}

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-zinc-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-400"
          >
            {isPending ? "Analyzing…" : "Generate SEO suite"}
          </button>
        </form>
      </SectionCard>

      {state.status === "success" && state.recommendation ? (
        <SectionCard
          title="Optimization ready"
          description="Copy and paste the optimized assets straight into your YouTube upload."
        >
          <div className="flex flex-col gap-6">
            <div className="rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Recommended title
              </p>
              <p className="mt-2 text-base font-semibold text-zinc-900">
                {state.recommendation.title}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Recommended description
              </p>
              <pre className="mt-2 whitespace-pre-wrap break-words text-sm text-zinc-700">
                {state.recommendation.description}
              </pre>
            </div>

            <div className="rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Hashtags
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {state.recommendation.hashtags.map((tag) => (
                  <InsightBadge key={tag}>{tag}</InsightBadge>
                ))}
              </div>
            </div>

            {state.recommendation.keywords.length > 0 ? (
              <div className="rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Supporting keywords
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {state.recommendation.keywords.map((term) => (
                    <InsightBadge key={term}>{term}</InsightBadge>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="grid gap-4 text-xs text-zinc-600 md:grid-cols-2">
              <div className="rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Original title
                </p>
                <p className="mt-2 text-sm text-zinc-800">
                  {state.video?.title ?? "—"}
                </p>
              </div>
              <div className="rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Source channel
                </p>
                <p className="mt-2 text-sm text-zinc-800">
                  {state.video?.author ?? "Unknown"}
                </p>
              </div>
            </div>
          </div>
        </SectionCard>
      ) : null}
    </div>
  );
}
