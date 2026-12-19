/** Shape of `config/seo.config.json` and its translations (`seo.config.<lang>.json`). */
export interface ISeoConfig {
  /** Address of the site's default-language page; other languages live below it (`/it/`). */
  url: string;
  type: string;
  card: string;
  title: string;
  image: string;
  domain: string;
  description: string;
}
