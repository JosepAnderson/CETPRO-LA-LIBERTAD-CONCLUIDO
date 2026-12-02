import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { Career, OFFICIAL_CAREERS } from '../carreras/carreras';
import { GALLERY_ITEMS } from '../galeria/galeria';
import { INSTITUTIONAL_LOGO } from '../../components/header/header';
import { MatriculaService } from '../iniciarsesion/dashboard-secretariado/dashboard-secretariado';

interface HeroSlide {
  id: string;
  kicker: string;
  description: string;
  image: string;
  alt: string;
}

interface VideoFacadeItem {
  id: string;
  youtubeId: string;
  tag: string;
  title: string;
  description: string;
  thumbnail: string;
  fallbackThumbnail: string;
  youtubeUrl: string;
}

@Component({
  selector: 'app-inicio',
  imports: [CommonModule],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InicioComponent implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly matriculaService = inject(MatriculaService);

  readonly logo = INSTITUTIONAL_LOGO;
  readonly activeCareer = signal<Career | null>(null);

  // Carrusel de 5 diapositivas
  readonly currentSlideIndex = signal<number>(0);
  readonly isCarouselPaused = signal<boolean>(false);
  private autoPlayTimer: ReturnType<typeof setInterval> | null = null;
  private touchStartX = 0;

  readonly heroSlides: HeroSlide[] = [
    {
      id: 'slide-1',
      kicker: 'Institución Pública · Huamanga',
      description: 'Formación técnica y productiva de calidad en nuestra sede institucional de Ayacucho.',
      image: '/imagenes/galeria/foto-2.jpg',
      alt: 'Sede institucional y plana docente de CETPRO La Libertad Ayacucho',
    },
    {
      id: 'slide-2',
      kicker: 'Gastronomía y Pastelería',
      description: 'Cocina industrial, panadería artesanal y pastelería fina con insumos reales.',
      image: '/imagenes/festival/festival-9.jpg',
      alt: 'Día del Logro Cocina y Servicios Gastronómicos CETPRO La Libertad',
    },
    {
      id: 'slide-3',
      kicker: 'Tecnología e Informática',
      description: 'Laboratorio de plataformas TI, redes de datos y soporte técnico especializado.',
      image: '/imagenes/galeria/slider2-informatica.webp',
      alt: 'Estudiantes de Plataformas de Servicios de TI CETPRO La Libertad',
    },
    {
      id: 'slide-4',
      kicker: 'Confección Textil e Industria',
      description: 'Patronaje digital, acabados finos y confección de prendas de vestir.',
      image: '/imagenes/carreras/confeccion-textil.jpg',
      alt: 'Taller de Corte y Ensamblaje Textil CETPRO La Libertad',
    },
    {
      id: 'slide-5',
      kicker: 'Estilismo, Barbería y Electrónica',
      description: 'Certificación modular oficial del MINEDU orientada al empleo y emprendimiento.',
      image: '/imagenes/carreras/sistemas-electronicos.jpg',
      alt: 'Taller de Electrónica y Sistemas Eléctricos CETPRO La Libertad',
    },
  ];

  readonly activeSlide = computed(() => this.heroSlides[this.currentSlideIndex()] || this.heroSlides[0]);

  // Galería Audiovisual (modo facade YouTube)
  readonly playingVideoId = signal<string | null>(null);
  readonly videos: VideoFacadeItem[] = [
    {
      id: 'vid-1',
      youtubeId: 'oz24fgvgiNk',
      tag: 'Sede Institucional',
      title: 'Recorrido por nuestra sede y talleres',
      description:
        'Conoce las instalaciones de Jr. Alto Perú 285 en Huamanga y el equipamiento disponible para cada especialidad.',
      thumbnail: 'https://i.ytimg.com/vi/oz24fgvgiNk/hqdefault.jpg',
      fallbackThumbnail: GALLERY_ITEMS[0].image,
      youtubeUrl: 'https://www.youtube.com/watch?v=oz24fgvgiNk',
    },
    {
      id: 'vid-2',
      youtubeId: '8t3-IgQpUUY',
      tag: 'Metodología Práctica',
      title: 'Formación práctica en especialidades técnicas',
      description:
        'Aprende haciendo desde la primera semana con docentes especialistas y proyectos orientados al mercado laboral.',
      thumbnail: 'https://i.ytimg.com/vi/8t3-IgQpUUY/hqdefault.jpg',
      fallbackThumbnail: GALLERY_ITEMS[4].image,
      youtubeUrl: 'https://www.youtube.com/watch?v=8t3-IgQpUUY',
    },
    {
      id: 'vid-3',
      youtubeId: '2Lf_D8EGj0U',
      tag: 'Comunidad CETPRO',
      title: 'Día del Logro y exhibición de proyectos',
      description:
        'Muestra anual donde nuestros estudiantes presentan prototipos, degustaciones gastronómicas y diseños propios.',
      thumbnail: 'https://i.ytimg.com/vi/2Lf_D8EGj0U/hqdefault.jpg',
      fallbackThumbnail: GALLERY_ITEMS[7].image,
      youtubeUrl: 'https://www.youtube.com/watch?v=2Lf_D8EGj0U',
    },
  ];

  private readonly sanitizedVideoUrls = new Map<string, SafeResourceUrl>();

  get careers(): Career[] {
    return OFFICIAL_CAREERS;
  }

  ngOnInit(): void {
    this.startAutoPlay();
  }

  ngOnDestroy(): void {
    this.stopAutoPlay();
  }

  private startAutoPlay(): void {
    if (typeof window === 'undefined') return;
    this.stopAutoPlay();
    this.autoPlayTimer = setInterval(() => {
      if (!this.isCarouselPaused()) {
        this.nextSlide();
      }
    }, 5000);
  }

  private stopAutoPlay(): void {
    if (this.autoPlayTimer) {
      clearInterval(this.autoPlayTimer);
      this.autoPlayTimer = null;
    }
  }

  pauseCarousel(paused: boolean): void {
    this.isCarouselPaused.set(paused);
  }

  nextSlide(): void {
    this.currentSlideIndex.update((i) => (i + 1) % this.heroSlides.length);
  }

  prevSlide(): void {
    this.currentSlideIndex.update((i) => (i - 1 + this.heroSlides.length) % this.heroSlides.length);
  }

  goToSlide(index: number): void {
    if (index >= 0 && index < this.heroSlides.length) {
      this.currentSlideIndex.set(index);
    }
  }

  onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.changedTouches?.[0]?.clientX ?? 0;
  }

  onTouchEnd(event: TouchEvent): void {
    const touchEndX = event.changedTouches?.[0]?.clientX ?? 0;
    const deltaX = touchEndX - this.touchStartX;
    if (Math.abs(deltaX) > 45) {
      if (deltaX < 0) {
        this.nextSlide();
      } else {
        this.prevSlide();
      }
    }
  }

  activateVideo(videoId: string): void {
    this.playingVideoId.set(videoId);
  }

  onVideoThumbError(event: Event, fallbackUrl: string): void {
    const img = event.target as HTMLImageElement | null;
    if (img && img.src !== fallbackUrl) {
      img.src = fallbackUrl;
    }
  }

  getSafeYoutubeEmbedUrl(youtubeId: string): SafeResourceUrl {
    const cached = this.sanitizedVideoUrls.get(youtubeId);
    if (cached) return cached;
    const safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?autoplay=1&rel=0`
    );
    this.sanitizedVideoUrls.set(youtubeId, safeUrl);
    return safeUrl;
  }

  navigateTo(path: string, careerParam?: string): void {
    if (careerParam) {
      this.matriculaService.selectedCareerParam.set(careerParam);
    } else {
      this.matriculaService.selectedCareerParam.set(undefined);
    }
    this.router.navigate([path]);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  openCareerDetail(career: Career): void {
    this.activeCareer.set(career);
  }

  closeCareerModal(): void {
    this.activeCareer.set(null);
  }

  openSpecialtyPage(career: Career): void {
    this.activeCareer.set(null);
    this.router.navigate(['/carreras/especialidades', career.routeSlug]);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  handleEnrollCareer(careerName: string): void {
    this.activeCareer.set(null);
    this.matriculaService.selectedCareerParam.set(careerName);
    this.router.navigate(['/matricula']);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
