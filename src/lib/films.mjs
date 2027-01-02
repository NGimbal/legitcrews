// Only complete approved packages can be served. All sample businesses are fictional.
export const fallback = 'woodstock'
export const films = {
  woodstock: {
    version: 'v8', label: 'Woodstock, NY', crew: 'Excelsior Painters',
    market: 'Ulster County', place: 'ny/ulster', base: 'Yonkers, NY',
    intro: 'They paint houses out of Yonkers, New York',
    license: 'Home improvement contractor', authority: 'Westchester County Department of Consumer Protection',
    since: 'April 2010', phone: '(914) 555-0142', trade: 'Residential painting',
    work: 'They paint inside and out, refinish cabinets and stain decks',
    area: 'Yonkers, Tarrytown, White Plains, Scarsdale and New Rochelle',
    team: "Six painters who’ve been at it since 2009",
    alt: 'A pink Legit Crews sticker glides past cedar waxwings over Woodstock, skims a wet street and lands on the Excelsior Painters van.',
  },
  dc: {
    version: 'v8', label: 'Washington, DC', crew: 'Capitol Contractors',
    market: 'Washington, DC', place: 'dc', base: 'Washington, DC',
    intro: 'They renovate rowhouses in Washington, DC',
    license: 'Home improvement contractor', authority: 'DC Department of Licensing and Consumer Protection',
    since: 'May 2012', phone: '(202) 555-0136', trade: 'Residential remodeling',
    work: 'They remodel kitchens, restore front porches and rebuild stairs',
    area: 'Capitol Hill, Bloomingdale, Petworth and Brookland',
    team: 'Five carpenters and a project manager',
    alt: 'A pink Legit Crews sticker sails past a blossom kite over Capitol Hill, skims a wet street and lands on the Capitol Contractors van.',
  },
  buffalo: {
    version: 'v8', label: 'Buffalo, NY', crew: 'Nickel City Builders',
    market: 'Buffalo', place: 'ny/erie/buffalo', base: 'Buffalo, NY',
    intro: 'They restore two-family homes in Buffalo, New York',
    license: 'Home improvement contractor', authority: 'City of Buffalo',
    since: 'June 2011', phone: '(716) 555-0157', trade: 'Home improvement',
    work: 'They rebuild porches, repair siding and replace windows',
    area: 'South Buffalo, the Old First Ward, the West Side and North Buffalo',
    team: 'Four carpenters and two apprentices',
    alt: 'A pink Legit Crews sticker passes gulls above the Buffalo River grain elevators, skims a wet street and lands on the Nickel City Builders van.',
  },
  nyc: {
    version: 'v8', label: 'New York City', crew: 'Big Apple Builders',
    market: 'New York City', place: 'ny/new-york-city', base: 'Brooklyn, NY',
    intro: 'They renovate apartments and brownstones in New York City',
    license: 'Home improvement contractor', authority: 'NYC Department of Consumer and Worker Protection',
    since: 'September 2013', phone: '(718) 555-0184', trade: 'Residential remodeling',
    work: 'They renovate kitchens and baths, restore trim and build custom cabinets',
    area: 'Brooklyn Heights, Cobble Hill, Park Slope and Fort Greene',
    team: 'Six carpenters and two site supervisors',
    alt: 'A pink Legit Crews sticker flies past two peregrines over Brooklyn Heights, skims a wet street and lands on the Big Apple Builders van.',
  },
}

export const mediaPath = id => `/film/${id}/${films[id].version}`
export const homePath = id => id === fallback ? '/' : mediaPath(id) + '/home/'
