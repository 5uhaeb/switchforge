import { defineStrings } from '@/lib/strings';

export const s = defineStrings('site/directory', {
  heading: 'Find your next tool',
  query: 'Filter tools',
  placeholder: 'Try PDF, JSON or image resize',
  category: 'Category',
  allCategories: 'All categories',
  kind: 'Tool type',
  allKinds: 'All tools and shortcuts',
  primary: 'Full tools',
  preset: 'Shortcuts',
  clear: 'Reset filters',
  loading: 'Loading the tool catalog…',
  failed: 'Could not load the catalog. Reset the filters to browse all tools.',
  matches: (count: number) => (count === 1 ? '1 matching tool' : `${count} matching tools`),
  empty: 'No matching tools. Try another search or reset the filters.',
  showMore: 'Show more results',
});
