import type { WikiArticle } from './types';
import { BUK_WIKI_PART_1 } from './bukWikiPart1';
import { BUK_WIKI_PART_2 } from './bukWikiPart2';

export const BUK_WIKI_ARTICLES: WikiArticle[] = [
  ...BUK_WIKI_PART_1,
  ...BUK_WIKI_PART_2,
];
