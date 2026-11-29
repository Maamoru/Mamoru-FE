export interface PageSeoMetadata {
  title: string;
  description: string;
}

export const DEFAULT_SEO: PageSeoMetadata = {
  title: "Mamoru — Ubah Waktu Bermain Jadi Tumbuh Kembang yang Terarah",
  description:
    "Mamoru adalah sistem permainan interaktif fisik dan digital berbasis IoT untuk stimulasi motorik dan kognitif anak usia 3–6 tahun yang terpantau bagi orang tua.",
};

export function applyPageSeo(metadata: Partial<PageSeoMetadata>) {
  const title = metadata.title ?? DEFAULT_SEO.title;
  const description = metadata.description ?? DEFAULT_SEO.description;

  document.title = title;

  const descriptionTag = document.querySelector<HTMLMetaElement>(
    'meta[name="description"]',
  );
  if (descriptionTag) {
    descriptionTag.content = description;
  }

  const ogTitleTag = document.querySelector<HTMLMetaElement>(
    'meta[property="og:title"]',
  );
  if (ogTitleTag) {
    ogTitleTag.content = title;
  }

  const ogDescriptionTag = document.querySelector<HTMLMetaElement>(
    'meta[property="og:description"]',
  );
  if (ogDescriptionTag) {
    ogDescriptionTag.content = description;
  }
}
