import { ArrowRight, Headphones, Radio } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { VideoCard } from "@/components/editorial/VideoCard";

import { PODCAST_CHANNEL_URL, podcastEpisodes } from "./episodes";

const publicationDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "long",
  timeZone: "America/Sao_Paulo",
});

export function PodcastsPage() {
  return (
    <>
      <Container as="section" className="py-8 sm:py-12">
        <p className="overline flex items-center gap-2 text-primary">
          <Headphones className="size-4" aria-hidden="true" />
          Ciência para ouvir e ver
        </p>
        <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
          <div className="max-w-3xl">
            <h1 className="font-serif text-4xl leading-tight text-foreground sm:text-5xl">
              Sul Global — Podcasts
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Conversas sobre ciência, tecnologia e políticas públicas. Episódios para acompanhar
              com calma, com caminhos para aprofundar a leitura nos artigos do Sul Global.
            </p>
            <a
              href="#episodios"
              className="mt-5 inline-flex items-center gap-2 font-medium text-primary underline-offset-4 hover:underline"
            >
              Explorar os episódios <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          </div>
          <aside className="rounded-xl border border-border bg-card p-5">
            <Radio className="size-5 text-primary" aria-hidden="true" />
            <h2 className="mt-3 font-serif text-xl">Acompanhe o canal institucional</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Os episódios abrem no YouTube. Aqui, você encontra o contexto e os artigos para
              continuar a conversa.
            </p>
            <a
              href={PODCAST_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4"
            >
              @sulges2050 <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          </aside>
        </div>
      </Container>
      <section id="episodios" aria-labelledby="episodios-titulo" className="border-t border-border">
        <Container className="py-8 sm:py-10">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="episodios-titulo" className="font-serif text-2xl sm:text-3xl">
              Episódios
            </h2>
            <p className="text-sm text-muted-foreground">Áudio em português</p>
          </div>
          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            {podcastEpisodes.map((episode) => (
              <article key={episode.videoUrl} className="min-w-0">
                <p className="overline text-primary">{episode.subject}</p>
                <h3 className="mt-2 font-serif text-2xl leading-snug">{episode.title}</h3>
                <p className="mt-2 text-xs text-muted-foreground">
                  Publicado em{" "}
                  <time
                    dateTime={episode.publishedAt}
                    title="Data de publicação no YouTube (horário de Brasília)"
                  >
                    {publicationDate.format(new Date(episode.publishedAt))}
                  </time>
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {episode.summary}
                </p>
                <VideoCard
                  url={episode.videoUrl}
                  title={episode.title}
                  thumbnail={episode.thumbnail}
                  thumbnailImage={episode.thumbnailImage}
                  thumbnailSizes="(min-width: 1280px) 592px, (min-width: 1024px) calc((100vw - 96px) / 2), (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)"
                  source="Sul Global – Energia e Sustentabilidade · @sulges2050"
                />
                {episode.articlePath ? (
                  <div className="border-t border-border pt-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Para aprofundar
                    </p>
                    <a
                      href={episode.articlePath}
                      className="mt-2 inline-flex min-h-11 items-center gap-2 font-medium text-primary underline-offset-4 hover:underline"
                    >
                      <span>{episode.articleTitle}</span>
                      <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
