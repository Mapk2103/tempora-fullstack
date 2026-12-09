const categoryNames = {
  'reloj-oro': 'Gold Watch',
  'reloj-acero': 'Steel Watch',
  'reloj-clasico': 'Classic Watch',
  'reloj-deportivo': 'Sport Watch'
};

const featureNames = {
  'Oro 18K': '18K Gold',
  'Resistente al agua': 'Water Resistant',
  'Movimiento suizo': 'Swiss Movement',
  'Garantía 5 años': '5-Year Warranty',
  'Acero inoxidable': 'Stainless Steel',
  'Esfera de mármol': 'Marble-Texture Dial',
  Cronógrafo: 'Chronograph',
  'Resistente a rayones': 'Scratch Resistant',
  'Oro 24K': '24K Gold',
  'Diseño minimalista': 'Minimalist Design',
  'Mecanismo automático': 'Automatic Movement',
  'Edición limitada': 'Limited Edition'
};

export const getProductCategory = (category) => (
  categoryNames[category]
  || category?.replaceAll('-', ' ')
  || 'Watch'
);

export const getProductDescription = (product) => (
  product.description || ''
);

export const getProductFeature = (feature) => (
  featureNames[feature] || feature
);
