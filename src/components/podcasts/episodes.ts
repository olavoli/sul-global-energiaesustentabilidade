import type { EditorialImage } from "@/types/content";

/** Curated episodes from the institutional channel; direct links, no embedded player. */
export const PODCAST_CHANNEL_URL = "https://www.youtube.com/@sulges2050";

type ArticleAssociation =
  | { articlePath: string; articleTitle: string }
  | { articlePath?: never; articleTitle?: never };

export type PodcastEpisode = {
  title: string;
  subject: string;
  summary: string;
  videoUrl: string;
  publishedAt: string;
  thumbnail: string;
  thumbnailImage?: EditorialImage;
} & ArticleAssociation;

// Dates verified against YouTube publishDate and datePublished, including the source offset.
const episodes: PodcastEpisode[] = [
  {
    title: "Quem paga o remédio gratuito no Brasil?",
    subject: "Saúde e políticas públicas",
    summary:
      "Uma conversa sobre o financiamento coletivo dos medicamentos, o SUS e o Programa Farmácia Popular. Do acesso no balcão às escolhas que sustentam a saúde pública.",
    videoUrl: "https://www.youtube.com/watch?v=aU_8Qua7Aw4",
    thumbnail:
      "/images/articles/remedio-de-graca-a-conta-existe-e-voce-ja-comecou-a-paga-la-no-pao-de-cada-dia/art-043-video-capa-1200.webp",
    articlePath:
      "/artigo/remedio-de-graca-a-conta-existe-e-voce-ja-comecou-a-paga-la-no-pao-de-cada-dia",
    articleTitle: '"Remédio de graça"? A conta existe',
    publishedAt: "2026-12-28T07:51:17-08:00",
  },
  {
    title: "Podcast Baruch — Reciclagem de baterias de lítio",
    subject: "Materiais e circularidade",
    summary:
      "A segunda vida dos materiais depende de tecnologia, trabalho e escolhas coletivas. Uma escuta sobre os caminhos e os limites da reciclagem de baterias.",
    videoUrl: "https://www.youtube.com/watch?v=IXh8ncgX73M",
    thumbnail: "/images/articles/a-segunda-vida-dos-metais/art-042-video-capa-1200.webp",
    articlePath: "/artigo/a-segunda-vida-dos-metais",
    articleTitle:
      "Baterias de lítio: a transição energética está preparada para reciclar o que produz?",
    publishedAt: "2026-12-21T12:33:06-08:00",
  },
  {
    title: "Franz Kafka e os perigos do progresso: ciência, poder e algoritmos",
    subject: "Literatura, tecnologia e sociedade",
    summary:
      "Uma leitura de Franz Kafka sobre industrialização, burocracia e dignidade humana. O episódio aproxima literatura, ciência e o poder dos algoritmos para discutir os limites éticos do progresso tecnológico.",
    videoUrl: "https://www.youtube.com/watch?v=kO-TpbqkJVM",
    publishedAt: "2026-12-17T17:24:12-08:00",
    thumbnail: "/images/podcasts/kafka-1200.webp",
    thumbnailImage: {
      src: "/images/podcasts/kafka-1200.webp",
      alt: "",
      decorative: true,
      width: 1200,
      height: 675,
      sources: [
        {
          src: "/images/podcasts/kafka-480.webp",
          width: 480,
        },
        {
          src: "/images/podcasts/kafka-720.webp",
          width: 720,
        },
        {
          src: "/images/podcasts/kafka-1200.webp",
          width: 1200,
        },
      ],
    },
  },
  {
    title: "Agrivoltaica: É possível colher alimentos e eletricidade na mesma terra?",
    subject: "Energia solar e agricultura",
    summary:
      "Painéis solares e cultivos podem compartilhar a mesma área. O episódio explora sombra, microclima, uso da água e viabilidade econômica, com resultados que dependem da cultura e do projeto. As correções editoriais constam na descrição do vídeo.",
    videoUrl: "https://www.youtube.com/watch?v=sZTdz-64ihU",
    publishedAt: "2026-12-11T21:40:14-08:00",
    thumbnail: "/images/podcasts/agrivoltaica-1200.webp",
    thumbnailImage: {
      src: "/images/podcasts/agrivoltaica-1200.webp",
      alt: "",
      decorative: true,
      width: 1200,
      height: 647,
      sources: [
        {
          src: "/images/podcasts/agrivoltaica-480.webp",
          width: 480,
        },
        {
          src: "/images/podcasts/agrivoltaica-720.webp",
          width: 720,
        },
        {
          src: "/images/podcasts/agrivoltaica-1200.webp",
          width: 1200,
        },
      ],
    },
    articlePath: "/artigo/agrivoltaica-e-possivel-colher-alimentos-e-eletricidade-na-mesma-terra",
    articleTitle: "Agrivoltaica: É possível colher alimentos e eletricidade na mesma terra?",
  },
];

export const podcastEpisodes: readonly PodcastEpisode[] = [...episodes].sort(
  (left, right) => Date.parse(right.publishedAt) - Date.parse(left.publishedAt),
);
