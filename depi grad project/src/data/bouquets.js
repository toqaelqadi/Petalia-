// [name, desc, price, kinds[], bg, paper, ribbon, id]
export const BOUQUETS = [
  ['Pop Garden', 'Roses, peonies & tulips', 1140,
    ['rose','peony','tulip','peony','rose','tulip','peony','rose','daisy','rose'], '#F3EAD9', '#FF8FB5', '#E11D48', 'pop-garden'],
  ['Burgundy Velvet', 'Deep roses & peonies', 1290,
    ['rose','rose','peony','rose','rose','peony','rose','peony','rose','rose'], '#E4EEE6', '#6E1030', '#D9B15C', 'burgundy-velvet'],
  ['Red Classic', 'A dozen red roses', 990,
    ['rose','rose','rose','rose','rose','rose','rose','rose','rose','rose'], '#E5ECF5', '#2A0E1A', '#D9B15C', 'red-classic'],
  ['Sunny Side', 'Sunflowers & daisies', 780,
    ['sunflower','daisy','sunflower','daisy','daisy','sunflower','daisy','sunflower','daisy','sunflower'], '#F8EDD2', '#D9A066', '#8B3A14', 'sunny-side'],
  ['Lilac Hour', 'Lavender, peonies & daisies', 920,
    ['peony','lavender','lavender','daisy','peony','lavender','daisy','peony','lavender','peony'], '#F1E8F3', '#A992F5', '#FFFFFF', 'lilac-hour'],
  ['Blush Romance', 'Soft peonies & roses', 1180,
    ['peony','peony','rose','peony','peony','rose','peony','peony','rose','peony'], '#F5E6DD', '#FFB3CC', '#FFFFFF', 'blush-romance'],
   ['Tulip Parade', 'Orange & gold tulips', 640, Array(10).fill('tulip'), '#F3EAD9', '#D9A066', '#2E8B5E', 'tulip-parade'],
  ['Fresh Start', 'Daisies & lavender', 560,
    ['daisy','lavender','daisy','lavender','daisy','daisy','lavender','daisy','lavender','daisy'], '#E4EEE6', '#8FDDB0', '#FFFFFF', 'fresh-start'],
  ['Golden Hour', 'Sunflowers, tulips & daisies', 860,
    ['sunflower','tulip','daisy','sunflower','tulip','daisy','sunflower','tulip','daisy','sunflower'], '#E5ECF5', '#C58B4E', '#E11D48', 'golden-hour'],
  ['Lavender Fields', 'Lavender & white daisies', 720,
    ['lavender','lavender','daisy','lavender','lavender','daisy','lavender','lavender','daisy','lavender'], '#F1E8F3', '#C9B8FF', '#5B3FD6', 'lavender-fields'],
  ['Garden Party', 'A little of everything', 1050,
    ['rose','peony','tulip','sunflower','lavender','daisy','rose','peony','tulip','daisy'], '#F8EDD2', '#8FDDB0', '#E11D48', 'garden-party'],
  ['White Bridal', 'Daisies, peonies & white roses', 1350,
    ['daisy','peony','daisy','peony','daisy','daisy','peony','daisy','peony','daisy'], '#EAE5DA', '#F4EFE8', '#D9B15C', 'white-bridal'],
  ['Bordeaux', 'All burgundy roses', 1190, Array(10).fill('rosebg'), '#DDEBE8', '#4A0E27', '#D9B15C', 'bordeaux'],
  ['Wine Dahlias', 'Burgundy dahlias & roses', 1240,
    ['dahlia','rosebg','dahlia','rosebg','rosebg','dahlia','rosebg','dahlia','ruscus','rosebg'], '#F5E6DD', '#6E1030', '#D9B15C', 'wine-dahlias'],
  ['Forest Wine', 'Burgundy roses & ruscus', 1150,
    ['rosebg','ruscus','rosebg','rosebg','ruscus','rosebg','rosebg','ruscus','rosebg','rosebg'], '#F3EAD9', '#2E8B5E', '#A31F47', 'forest-wine'],
  ['Eucalyptus Cloud', 'Lilies, hydrangea & eucalyptus', 980,
    ['lily','hydrangea','eucalyptus','lily','hydrangea','eucalyptus','lily','hydrangea','eucalyptus','lily'], '#E4EEE6', '#BDF0D2', '#FFFFFF', 'eucalyptus-cloud'],
  ['Orchard Bloom', 'Ranunculus, carnations & fern', 690,
    ['ranunculus','carnation','ranunculus','carnation','ranunculus','carnation','ranunculus','carnation','fern','ranunculus'], '#E5ECF5', '#D9A066', '#2E8B5E', 'orchard-bloom'],
  ['Baby’s Breath Dream', 'Roses & baby’s breath', 840,
    ['rose','gypso','rose','gypso','rose','gypso','rose','rose','gypso','rose'], '#F1E8F3', '#FFB3CC', '#FFFFFF', 'babys-breath'],
]

export const BEST_SELLERS = ['pop-garden', 'sunny-side', 'lilac-hour', 'blush-romance']
  .map((id) => BOUQUETS.find((b) => b[7] === id))
  


  