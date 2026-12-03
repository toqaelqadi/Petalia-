export const AREAS = [
  { group: 'Sohag', items: [['Sohag City', 40], ['New Sohag', 50], ['Akhmim', 60], ['Sakulta', 60]] },
  { group: 'North Sohag', items: [['Tahta', 60], ['El Maragha', 70], ['Tima', 70], ['Juhayna', 70]] },
  { group: 'South Sohag', items: [['Dar El Salam', 60], ['Girga', 80], ['El Balyana', 90], ['El Usayrat', 90]] },
]
export const ALL_AREAS = AREAS.flatMap((g) => g.items)