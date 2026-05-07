"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/lib/i18n/use-translations";
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Download,
  ListMusic,
  MessageSquare,
  Play,
  RefreshCw,
  Rss,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";

const featureIcons = {
  rss: Rss,
  player: SlidersHorizontal,
  sync: RefreshCw,
  offline: Download,
};

const workflowIcons = [Rss, Play, Bookmark];

const trustIcons = [ShieldCheck, ListMusic, MessageSquare];

export function LandingContent() {
  const t = useTranslations();
  const featureItems = [
    { key: "rss" as const, ...t.landing.features.rss },
    { key: "player" as const, ...t.landing.features.player },
    { key: "sync" as const, ...t.landing.features.sync },
    { key: "offline" as const, ...t.landing.features.offline },
  ];

  return (
    <div className="flex flex-col overflow-hidden">
      <section className="relative min-h-[620px] bg-zinc-950 text-white">
        <Image
          src="/brand/landing-hero.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-80"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(9,9,17,0.94)_0%,rgba(20,14,34,0.86)_42%,rgba(20,14,34,0.34)_72%,rgba(20,14,34,0.12)_100%)]" />
        <div className="from-background absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t to-transparent" />

        <div className="relative container mx-auto flex min-h-[620px] items-center px-4 py-16">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-sm text-white/80 backdrop-blur">
              <Rss className="h-4 w-4 text-cyan-200" aria-hidden="true" />
              {t.landing.hero.badge}
            </div>
            <h1 className="max-w-2xl text-4xl leading-tight font-bold tracking-normal sm:text-5xl md:text-6xl">
              {t.landing.hero.title}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-white/75 sm:text-lg">
              {t.landing.hero.subtitle}
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/register">
                  {t.common.getStarted}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="w-full border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white sm:w-auto"
              >
                <Link href="/login">{t.common.login}</Link>
              </Button>
            </div>
            <div className="mt-8 grid max-w-2xl gap-3 text-sm text-white/70 sm:grid-cols-3">
              {t.landing.hero.metrics.map((metric) => (
                <div key={metric} className="flex items-center gap-2">
                  <CheckCircle2
                    className="h-4 w-4 text-cyan-200"
                    aria-hidden="true"
                  />
                  <span>{metric}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-background py-16 sm:py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-primary text-sm font-semibold tracking-[0.14em] uppercase">
              {t.landing.workflow.eyebrow}
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-normal sm:text-4xl">
              {t.landing.workflow.title}
            </h2>
            <p className="text-muted-foreground mt-4">
              {t.landing.workflow.description}
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {t.landing.workflow.steps.map((step, index) => {
              const Icon = workflowIcons[index] ?? Play;

              return (
                <div
                  key={step.title}
                  className="bg-card rounded-lg border p-6 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 text-primary flex h-11 w-11 items-center justify-center rounded-lg">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="text-muted-foreground text-sm font-semibold">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                  <p className="text-muted-foreground mt-2 text-sm leading-6">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-muted/45 py-16 sm:py-20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-primary text-sm font-semibold tracking-[0.14em] uppercase">
                {t.landing.features.eyebrow}
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-normal sm:text-4xl">
                {t.landing.features.title}
              </h2>
            </div>
            <p className="text-muted-foreground max-w-md text-sm leading-6">
              {t.landing.features.description}
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featureItems.map((feature) => {
              const Icon = featureIcons[feature.key];

              return (
                <div
                  key={feature.key}
                  className="bg-card rounded-lg border p-5"
                >
                  <div className="bg-primary/10 text-primary mb-5 flex h-11 w-11 items-center justify-center rounded-lg">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold">{feature.title}</h3>
                  <p className="text-muted-foreground mt-2 text-sm leading-6">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-background py-16 sm:py-20">
        <div className="container mx-auto px-4">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="text-primary text-sm font-semibold tracking-[0.14em] uppercase">
                {t.landing.trust.eyebrow}
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-normal sm:text-4xl">
                {t.landing.trust.title}
              </h2>
              <p className="text-muted-foreground mt-4 leading-7">
                {t.landing.trust.description}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {t.landing.trust.items.map((item, index) => {
                const Icon = trustIcons[index] ?? ShieldCheck;

                return (
                  <div
                    key={item.title}
                    className="bg-card rounded-lg border p-5"
                  >
                    <Icon className="text-primary h-6 w-6" aria-hidden="true" />
                    <h3 className="mt-4 font-semibold">{item.title}</h3>
                    <p className="text-muted-foreground mt-2 text-sm leading-6">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-zinc-950 py-16 text-white sm:py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-normal sm:text-4xl">
              {t.landing.cta.title}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl leading-7 text-white/70">
              {t.landing.cta.description}
            </p>
            <div className="mt-8 flex justify-center">
              <Button asChild size="lg">
                <Link href="/register">
                  {t.common.getStarted}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
          <div className="mt-12 grid gap-3 border-t border-white/10 pt-8 text-sm text-white/60 sm:grid-cols-3">
            {t.landing.cta.notes.map((note) => (
              <div
                key={note}
                className="flex items-center justify-center gap-2"
              >
                <CheckCircle2
                  className="h-4 w-4 text-cyan-200"
                  aria-hidden="true"
                />
                <span>{note}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
