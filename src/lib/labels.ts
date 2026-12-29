import type { CollectionEntry } from 'astro:content'

type Source = CollectionEntry<'sources'>['data']

const tradeNames: Record<Source['trades'][number], string> = {
  'construction-trades': 'Construction trades', contractor: 'Contractors', electrical: 'Electricians', 'fire-protection': 'Fire protection contractors',
  gas: 'Gas contractors', general: 'General contractors', handyman: 'Handyman contractors', 'home-improvement': 'Home improvement contractors',
  hvac: 'Heating and cooling contractors', landscaping: 'Landscapers', 'light-commercial': 'Light commercial contractors', 'low-voltage': 'Low-voltage technicians',
  mold: 'Mold contractors', plumbing: 'Plumbers', 'public-work': 'Public work contractors', 'registered-installer': 'Registered installers', roofing: 'Roofers',
  'state-occupations': 'Other state-licensed work', unknown: 'Contractors',
}

export const formatNames: Record<Source['format'], string> = {
  api: 'Open data', csv: 'Data download', dashboard: 'Online lookup', document: 'Document', pdf: 'PDF list', portal: 'Online lookup', 'web-page': 'Web page',
}
export const tradeList = ({ trades }: Pick<Source, 'trades'>) => trades.map(trade => tradeNames[trade]).join(', ')
