/**
 * Projets affichés dans la section « Projets ».
 * ⚠️ Ce sont des EXEMPLES : remplace-les par tes vrais projets (titre, texte, technos, liens).
 *
 * `visual` choisit l'illustration en niveaux de gris de la carte :
 *   web | mobile | dashboard | brand
 * Pour utiliser une vraie capture à la place, renseigne `image` (ex. '/projects/mon-projet.jpg',
 * fichier placé dans /public/projects/).
 */
export type Project = {
  title: string
  category: string
  year: string
  description: string
  stack: string[]
  href: string
  visual: 'web' | 'mobile' | 'dashboard' | 'brand'
  image?: string
}

export const projects: Project[] = [
  {
    title: 'Studio Nord',
    category: 'Site vitrine',
    year: '2025',
    description:
      'Site pour un studio d’architecture : grille éditoriale, transitions de pages fluides et galerie de projets filtrable.',
    stack: ['React', 'GSAP', 'Tailwind'],
    href: '#',
    visual: 'web',
  },
  {
    title: 'Pulse',
    category: 'Application mobile',
    year: '2025',
    description:
      'Application de suivi d’entraînement : séances, statistiques hebdomadaires et mode hors ligne.',
    stack: ['React Native', 'TypeScript'],
    href: '#',
    visual: 'mobile',
  },
  {
    title: 'Atlas',
    category: 'Tableau de bord',
    year: '2024',
    description:
      'Interface d’analyse de données en temps réel : graphiques interactifs, filtres et export.',
    stack: ['Next.js', 'D3.js', 'Node'],
    href: '#',
    visual: 'dashboard',
  },
  {
    title: 'Monochrome',
    category: 'Identité & 3D',
    year: '2024',
    description:
      'Identité visuelle et page de lancement avec une scène 3D interactive.',
    stack: ['Figma', 'Three.js'],
    href: '#',
    visual: 'brand',
  },
]
