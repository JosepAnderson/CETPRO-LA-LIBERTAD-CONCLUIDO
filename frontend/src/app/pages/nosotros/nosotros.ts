import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { INSTITUTIONAL_LOGO } from '../../components/header/header';

interface StaffMember {
  numero: string;
  cargo: string;
  nombre: string;
  especialidad: string;
  icono: string;
}

@Component({
  selector: 'app-nosotros',
  imports: [CommonModule],
  templateUrl: './nosotros.html',
  styleUrl: './nosotros.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NosotrosComponent {
  private readonly router = inject(Router);
  readonly logo = INSTITUTIONAL_LOGO;

  readonly secretariado: StaffMember[] = [
    {
      numero: '01',
      cargo: 'Secretaria Académica',
      nombre: 'Área de Secretariado',
      especialidad: 'Atención al estudiante, matrículas y certificados modulares',
      icono: 'support_agent',
    },
    {
      numero: '02',
      cargo: 'Secretario Administrativo',
      nombre: 'Área de Tesorería y Registro',
      especialidad: 'Control de actas, nóminas oficiales y caja institucional',
      icono: 'badge',
    },
  ];

  readonly docentes: StaffMember[] = [
    {
      numero: '01',
      cargo: 'Docente de Especialidad',
      nombre: 'Docente Técnico 01',
      especialidad: 'Mantenimiento de Sistemas Electrónicos',
      icono: 'memory',
    },
    {
      numero: '02',
      cargo: 'Docente de Especialidad',
      nombre: 'Docente Técnico 02',
      especialidad: 'Plataformas de Servicios de TI (Informática)',
      icono: 'computer',
    },
    {
      numero: '03',
      cargo: 'Docente de Especialidad',
      nombre: 'Docente Técnico 03',
      especialidad: 'Peluquería y Barbería',
      icono: 'content_cut',
    },
    {
      numero: '04',
      cargo: 'Docente de Especialidad',
      nombre: 'Docente Técnico 04',
      especialidad: 'Cuidados del Niño y del Adulto Mayor',
      icono: 'health_and_safety',
    },
    {
      numero: '05',
      cargo: 'Docente de Especialidad',
      nombre: 'Docente Técnico 05',
      especialidad: 'Cocina y Servicios Gastronómicos',
      icono: 'restaurant',
    },
    {
      numero: '06',
      cargo: 'Docente de Especialidad',
      nombre: 'Docente Técnico 06',
      especialidad: 'Corte y Ensamblaje (Confección Textil)',
      icono: 'styler',
    },
    {
      numero: '07',
      cargo: 'Docente de Especialidad',
      nombre: 'Docente Técnico 07',
      especialidad: 'Estilismo (Imagen Personal Avanzada)',
      icono: 'face_retouching_natural',
    },
    {
      numero: '08',
      cargo: 'Docente de Especialidad',
      nombre: 'Docente Técnico 08',
      especialidad: 'Panadería y Pastelería',
      icono: 'bakery_dining',
    },
    {
      numero: '09',
      cargo: 'Docente de Especialidad',
      nombre: 'Docente Técnico 09',
      especialidad: 'Pastelería Fina',
      icono: 'cake',
    },
    {
      numero: '10',
      cargo: 'Docente de Especialidad',
      nombre: 'Docente Técnico 10',
      especialidad: 'Auxiliar Administrativo y Gestión',
      icono: 'business_center',
    },
    {
      numero: '11',
      cargo: 'Docente de Especialidad',
      nombre: 'Docente Técnico 11',
      especialidad: 'Innovación Tecnológica y Emprendimiento',
      icono: 'lightbulb',
    },
    {
      numero: '12',
      cargo: 'Docente de Especialidad',
      nombre: 'Docente Técnico 12',
      especialidad: 'Formación Productiva y Prácticas Preprofesionales',
      icono: 'engineering',
    },
  ];

  navigateTo(path: string): void {
    this.router.navigate([path]);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
