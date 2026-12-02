import { ChangeDetectionStrategy, Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

export interface GalleryItem {
  id: string;
  category: 'gastronomia' | 'informatica' | 'textil' | 'estilismo' | 'electronica';
  categoryLabel: string;
  title: string;
  subtitle: string;
  desc: string;
  icon: string;
  image: string;
}

// Para usar fotos reales de los talleres en la Galería, guarda tus fotos en:
// public/imagenes/galeria/ (ejemplo: taller-cocina.jpg, laboratorio-redes.jpg, etc.)
// y cambia la propiedad "image" de cada taller por: '/imagenes/galeria/nombre-de-tu-foto.jpg'
export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-1',
    category: 'gastronomia',
    categoryLabel: 'Gastronomía',
    title: 'Taller de Cocina Industrial y Buffet',
    subtitle: 'Día del Logro · Cocina y Servicios Gastronómicos',
    desc: 'Espacio implementado para la preparación de gastronomía regional ayacuchana, comida criolla y técnicas culinarias profesionales en Huamanga.',
    icon: 'restaurant',
    image: '/imagenes/festival/festival-9.jpg',
  },
  {
    id: 'gal-2',
    category: 'informatica',
    categoryLabel: 'Informática',
    title: 'Laboratorio de Tecnologías y Redes',
    subtitle: 'Plataformas TI, programación y soporte',
    desc: 'Centro de cómputo y exhibición tecnológica dedicado al desarrollo de sistemas, redes, conectividad y ofimática aplicada a la gestión institucional.',
    icon: 'terminal',
    image: '/imagenes/galeria/slider2-informatica.webp',
  },
  {
    id: 'gal-3',
    category: 'textil',
    categoryLabel: 'Confección',
    title: 'Aula de Patronaje y Confección Textil',
    subtitle: 'Maquinaria industrial y prendas de vestir',
    desc: 'Taller donde nuestros estudiantes confeccionan abrigos, vestidos, uniformes institucionales y prendas con acabados de exportación.',
    icon: 'styler',
    image: '/imagenes/carreras/confeccion-textil.jpg',
  },
  {
    id: 'gal-4',
    category: 'estilismo',
    categoryLabel: 'Estilismo',
    title: 'Salón de Peluquería Integral y Barbería',
    subtitle: 'Peinados de gala, trenzas y maquillaje artístico',
    desc: 'Prácticas reales con modelos supervisadas en peinados para eventos, colorimetría, barbería profesional y diseño integral de la imagen.',
    icon: 'content_cut',
    image: '/imagenes/galeria/slider4-estilismo.webp',
  },
  {
    id: 'gal-5',
    category: 'electronica',
    categoryLabel: 'Electrónica',
    title: 'Taller de Electrónica y Automatización',
    subtitle: 'Circuitos, domótica y prototipos Arduino',
    desc: 'Bancos de prueba para circuitos eléctricos en paralelo, tableros de domótica residencial y módulos automatizados con microcontroladores.',
    icon: 'memory',
    image: '/imagenes/carreras/sistemas-electronicos.jpg',
  },
  {
    id: 'gal-6',
    category: 'gastronomia',
    categoryLabel: 'Pastelería Fina',
    title: 'Panadería y Pastelería Fina',
    subtitle: 'Panes artesanales, muffins y repostería regional',
    desc: 'Elaboración práctica de pan de yema, cachitos, piononos, muffins de kiwicha y repostería tradicional ayacuchana.',
    icon: 'cake',
    image: '/imagenes/carreras/pasteleria-fina.jpg',
  },
  {
    id: 'gal-7',
    category: 'informatica',
    categoryLabel: 'Soporte Técnico',
    title: 'Mantenimiento y Plataformas TI',
    subtitle: 'Hardware, bases de datos e innovación',
    desc: 'Exhibición del Día del Logro con proyectos de arquitectura de computadoras, bases de datos e inteligencia artificial aplicada.',
    icon: 'build',
    image: '/imagenes/carreras/plataformas-ti.jpg',
  },
  {
    id: 'gal-8',
    category: 'electronica',
    categoryLabel: 'Innovación',
    title: 'Ganadores FONDEP S/ 100,000 · Día del Logro',
    subtitle: 'Proyecto Nacional de Innovación Educativa 2025',
    desc: 'CETPRO La Libertad obtuvo el premio nacional FONDEP CETPRO Innovador 2025 con proyectos productivos integrales para la comunidad de Huamanga.',
    icon: 'military_tech',
    image: '/imagenes/galeria/winners-2025.jpg',
  },
  {
    id: 'gal-9',
    category: 'textil',
    categoryLabel: 'Confección Textil',
    title: 'Fabricación de Prendas de Vestir y Feria',
    subtitle: 'Turno Tarde · Patronaje y Exhibición Productiva',
    desc: 'Presentación de prendas elaboradas y gastronomía regional por nuestros estudiantes de Fabricación de Prendas de Vestir en la feria institucional.',
    icon: 'palette',
    image: '/imagenes/festival/festival-5.jpg',
  },
];

@Component({
  selector: 'app-galeria',
  imports: [CommonModule],
  templateUrl: './galeria.html',
  styleUrl: './galeria.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown)': 'handleKeyDown($event)',
  },
})
export class GaleriaComponent {
  private readonly router = inject(Router);

  readonly allItems = GALLERY_ITEMS;
  readonly selectedTab = signal<string>('all');
  readonly activeLightboxIndex = signal<number | null>(null);

  readonly filteredItems = computed(() => {
    const tab = this.selectedTab();
    if (tab === 'all') return this.allItems;
    return this.allItems.filter((item) => item.category === tab);
  });

  readonly activePhoto = computed(() => {
    const idx = this.activeLightboxIndex();
    const list = this.filteredItems();
    if (idx === null || idx < 0 || idx >= list.length) return null;
    return list[idx];
  });

  selectTab(tab: string): void {
    this.selectedTab.set(tab);
    this.activeLightboxIndex.set(null);
  }

  openLightbox(item: GalleryItem): void {
    const idx = this.filteredItems().findIndex((g) => g.id === item.id);
    if (idx !== -1) {
      this.activeLightboxIndex.set(idx);
    }
  }

  closeLightbox(): void {
    this.activeLightboxIndex.set(null);
  }

  nextPhoto(): void {
    const idx = this.activeLightboxIndex();
    const len = this.filteredItems().length;
    if (idx !== null && len > 0) {
      this.activeLightboxIndex.set((idx + 1) % len);
    }
  }

  prevPhoto(): void {
    const idx = this.activeLightboxIndex();
    const len = this.filteredItems().length;
    if (idx !== null && len > 0) {
      this.activeLightboxIndex.set(idx === 0 ? len - 1 : idx - 1);
    }
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  handleKeyDown(event: KeyboardEvent): void {
    if (this.activeLightboxIndex() === null) return;
    if (event.key === 'Escape') this.closeLightbox();
    if (event.key === 'ArrowRight') this.nextPhoto();
    if (event.key === 'ArrowLeft') this.prevPhoto();
  }
}
