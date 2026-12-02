import { Component, OnInit, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { jsPDF } from 'jspdf';
import type { MatriculaRecord } from '../../iniciarsesion/dashboard-secretariado/matriculas/matriculas';
import { MatriculaService } from '../../iniciarsesion/dashboard-secretariado/dashboard-secretariado';
import { INSTITUTIONAL_LOGO } from '../../../components/header/header';
import {
  COSTO_MODULO,
  PAGO_PARCIAL_50,
  PLAZO_DIAS_MATRICULA,
} from '../../iniciarsesion/dashboard-directivo/costos-matricula/costos-matricula';
import {
  calcularPlazoCincoDias,
  obtenerInfoPlazoMatricula,
} from '../../iniciarsesion/dashboard-directivo/periodos-matricula/periodos-matricula';

export {
  INSTITUTIONAL_LOGO,
  COSTO_MODULO,
  PAGO_PARCIAL_50,
  PLAZO_DIAS_MATRICULA,
  calcularPlazoCincoDias,
  obtenerInfoPlazoMatricula,
};

export function generateFichaCompromisoPDF(record: MatriculaRecord, autoDownload = true): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const plazo = obtenerInfoPlazoMatricula(record);

  // Marco exterior e interior
  doc.setDrawColor(0, 67, 59);
  doc.setLineWidth(1.2);
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20);

  doc.setDrawColor(190, 201, 197);
  doc.setLineWidth(0.3);
  doc.rect(12, 12, pageWidth - 24, pageHeight - 24);

  // 1. Encabezado Oficial Ministerio y CETPRO (Y = 14 a 41)
  doc.setFillColor(0, 67, 59);
  doc.rect(14, 14, pageWidth - 28, 27, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(
    'MINISTERIO DE EDUCACIÓN • DIRECCIÓN REGIONAL DE EDUCACIÓN DE AYACUCHO',
    pageWidth / 2,
    20.5,
    { align: 'center' }
  );

  doc.setFontSize(13);
  doc.text('CETPRO "LA LIBERTAD" - AYACUCHO', pageWidth / 2, 28, { align: 'center' });

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(
    'FICHA Y ACTA DE COMPROMISO DEL ESTUDIANTE • EDUCACIÓN TÉCNICO-PRODUCTIVA',
    pageWidth / 2,
    35.5,
    { align: 'center' }
  );

  // 2. Título de la Ficha (Y = 44 a 59)
  doc.setFillColor(240, 253, 250);
  doc.setDrawColor(0, 122, 108);
  doc.setLineWidth(0.4);
  doc.roundedRect(16, 44, pageWidth - 32, 15, 2, 2, 'FD');

  doc.setTextColor(0, 67, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('ACTA DE COMPROMISO Y DECLARACIÓN JURADA DE MATRÍCULA', pageWidth / 2, 50.5, {
    align: 'center',
  });
  doc.setFontSize(7.5);
  doc.setTextColor(0, 94, 83);
  doc.text(
    `EXPEDIENTE: ${record.id}  •  PERIODO LECTIVO: ${record.periodo || '2026-I'}  •  PLAZO DE FORMALIZACIÓN: 5 DÍAS (${plazo.fechaLimiteDisplay})`,
    pageWidth / 2,
    55.5,
    { align: 'center' }
  );

  // 3. SECCIÓN 1: DATOS DEL ESTUDIANTE Y PROGRAMA DE ESTUDIOS
  let y = 62;
  doc.setFillColor(0, 67, 59);
  doc.rect(16, y, pageWidth - 32, 6.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('1. IDENTIFICACIÓN DEL ESTUDIANTE Y PROGRAMA DE ESTUDIOS', 20, y + 4.5);

  // Recuadro contenedor de datos estructurado (Y = 69.5 a 106.5)
  const boxY = y + 7.5;
  const boxH = 37;
  doc.setFillColor(248, 252, 251);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.rect(16, boxY, pageWidth - 32, boxH, 'FD');

  // Línea divisoria central entre columna 1 y columna 2
  const colMid = 112;
  doc.setDrawColor(226, 232, 240);
  doc.line(colMid, boxY + 2, colMid, boxY + boxH - 2);

  // FILA 1 (Y = boxY + 6.5)
  let rowY = boxY + 6.5;
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Estudiante:', 20, rowY);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  const nombreTxt = doc.splitTextToSize(record.nombre.toUpperCase(), 64);
  doc.text(nombreTxt[0] || '', 42, rowY);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('DNI / Doc.:', colMid + 4, rowY);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(`${record.tipoDocumento || 'DNI'}: ${record.dni}`, colMid + 25, rowY);

  // FILA 2 (Y = boxY + 15)
  rowY = boxY + 15;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Programa:', 20, rowY);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 67, 59);
  const carreraTxt = doc.splitTextToSize(record.carrera, 64);
  doc.text(carreraTxt[0] || '', 42, rowY);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Módulo:', colMid + 4, rowY);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 67, 59);
  doc.text(String(record.moduloNumero || 1), colMid + 25, rowY);

  // FILA 3 (Y = boxY + 23.5)
  rowY = boxY + 23.5;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Turno:', 20, rowY);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(`${record.turno}`, 42, rowY);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Celular:', colMid + 4, rowY);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(record.telefono || '-', colMid + 25, rowY);

  // FILA 4 (Y = boxY + 32)
  rowY = boxY + 32;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Domicilio:', 20, rowY);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  const domTxt = doc.splitTextToSize(`${record.domicilio || '-'}, ${record.distrito || 'Huamanga'}`, 64);
  doc.text(domTxt[0] || '', 42, rowY);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(180, 83, 9);
  doc.text('Fecha Límite:', colMid + 4, rowY);
  doc.setFont('helvetica', 'bold');
  doc.text(`${plazo.fechaLimiteDisplay}`, colMid + 25, rowY);

  // 4. SECCIÓN 2: COMPROMISOS INSTITUCIONALES DEL ESTUDIANTE
  y = boxY + boxH + 3.5;
  doc.setFillColor(0, 67, 59);
  doc.rect(16, y, pageWidth - 32, 6.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('2. COMPROMISOS DEL ESTUDIANTE - CETPRO "LA LIBERTAD"', 20, y + 4.5);

  y += 10.5;

  const compromisos = [
    {
      titulo: '• Compromiso Académico:',
      detalle: `Obligación de asistir puntualmente a clases en el Turno ${record.turno} (asistencia mínima del 70% al 80%), aprobar satisfactoriamente los módulos formativos y realizar las prácticas pre-profesionales (Experiencias Formativas en Situaciones Reales de Trabajo - EFSRT) para certificar en el CETPRO "La Libertad".`,
    },
    {
      titulo: '• Compromiso de Conducta:',
      detalle: `Respetar estrictamente el Reglamento Interno institucional, cuidar, conservar y dar buen uso a las máquinas, herramientas, equipos e instalaciones de los laboratorios y talleres productivos, manteniendo un comportamiento ético, digno y respetuoso hacia la comunidad educativa.`,
    },
    {
      titulo: '• Compromiso Administrativo y Económico:',
      detalle: `Formalizar la entrega de los requisitos documentarios físicos en Secretaría (DNI vigente y fotografías tamaño carné) y cumplir oportunamente con el pago del módulo en Caja Institucional dentro del plazo de 5 días (${plazo.fechaLimiteDisplay}).`,
    },
  ];

  const maxTextWidth = pageWidth - 42; // 168mm

  for (const c of compromisos) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(0, 67, 59);
    doc.text(c.titulo, 18, y);
    y += 3.8;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(30, 41, 59);
    const splitText = doc.splitTextToSize(c.detalle, maxTextWidth);
    doc.text(splitText, 21, y);
    y += splitText.length * 3.7 + 2.5;
  }

  // 5. SECCIÓN 3: ESTADO DE LIQUIDACIÓN ECONÓMICA EN CAJA
  const montoTotal = record.monto || 105.0;
  const montoPagado =
    record.montoPagado ??
    (record.estado === 'PAGADO'
      ? 105.0
      : record.estado === 'PAGO PARCIAL' || record.estado === 'PAGO PARCIAL (50%)'
        ? 52.5
        : 0);
  const saldoPendiente = Math.max(0, montoTotal - montoPagado);

  const liqY = y + 1;
  const liqH = 17.5;
  doc.setFillColor(248, 252, 251);
  doc.setDrawColor(190, 201, 197);
  doc.setLineWidth(0.3);
  doc.roundedRect(16, liqY, pageWidth - 32, liqH, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(0, 67, 59);
  doc.text('ESTADO DE MATRÍCULA Y LIQUIDACIÓN EN CAJA INSTITUCIONAL:', 20, liqY + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 41, 59);
  doc.text(
    `Costo Módulo ${record.moduloNumero || 1}: S/ ${montoTotal.toFixed(2)}    |    Abonado en Caja: S/ ${montoPagado.toFixed(2)}    |    Saldo Pendiente: S/ ${saldoPendiente.toFixed(2)}`,
    20,
    liqY + 10
  );

  doc.setFont('helvetica', 'bold');
  doc.text(
    `Condición: ${record.estadoMatricula || (plazo.estaVencida ? 'VENCIDA' : 'PENDIENTE DE CONVALIDACIÓN')}    •    Estado de Pago: ${
      montoPagado >= 105 ? 'CANCELADO (100%)' : montoPagado > 0 ? 'PAGO PARCIAL (50%)' : 'PENDIENTE DE PAGO'
    }`,
    20,
    liqY + 14.5
  );

  // 6. SECCIÓN INFERIOR: FIRMA, V°B° SECRETARÍA Y CAJÓN DE HUELLA DIGITAL BIEN ESCUADRADO
  const sigY = pageHeight - 38;

  // 1. Firma del Estudiante (Línea escuadrada izquierda: X=18 a X=74, ancho 56mm)
  doc.setDrawColor(30, 41, 59);
  doc.setLineWidth(0.4);
  doc.line(18, sigY, 74, sigY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 41, 59);
  doc.text('FIRMA DEL ESTUDIANTE', 46, sigY + 4, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  const stNameLines = doc.splitTextToSize(record.nombre.toUpperCase(), 54);
  doc.text(stNameLines[0] || '', 46, sigY + 8, { align: 'center' });
  doc.text(`DNI: ${record.dni}`, 46, sigY + 11.5, { align: 'center' });

  // 2. V°B° Secretaría / Dirección (Línea escuadrada central: X=82 a X=142, ancho 60mm)
  doc.line(82, sigY, 142, sigY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('V°B° SECRETARÍA / DIRECCIÓN', 112, sigY + 4, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text('CETPRO "La Libertad" - Ayacucho', 112, sigY + 8, { align: 'center' });
  doc.text('Sello y Firma Institucional', 112, sigY + 11.5, { align: 'center' });

  // 3. Recuadro de Huella Dactilar BIEN ESCUADRADO (Derecha: X=150 a X=188, ancho 38mm, alto 42mm)
  const huellaX = 150;
  const huellaY = sigY - 26;
  const huellaW = 38;
  const huellaH = 42;

  // Fondo blanco y marco exterior escuadrado
  doc.setFillColor(255, 255, 255);
  doc.rect(huellaX, huellaY, huellaW, huellaH, 'F');
  doc.setDrawColor(0, 67, 59);
  doc.setLineWidth(0.6);
  doc.rect(huellaX, huellaY, huellaW, huellaH, 'S');

  // Marco interior de precisión escuadrada
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.2);
  doc.rect(huellaX + 1.2, huellaY + 1.2, huellaW - 2.4, huellaH - 2.4, 'S');

  // Rótulo superior del cajón
  doc.setFillColor(241, 245, 249);
  doc.rect(huellaX + 1.2, huellaY + 1.2, huellaW - 2.4, 4.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6);
  doc.setTextColor(0, 67, 59);
  doc.text('HUELLA DIGITAL', huellaX + huellaW / 2, huellaY + 4.2, { align: 'center' });

  // Rótulo inferior del cajón
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Índice Derecho', huellaX + huellaW / 2, huellaY + huellaH - 2, { align: 'center' });

  // 7. Pie de Página legal (Y = pageHeight - 14)
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `CETPRO "La Libertad" • Jr. Los Libertadores 450, Huamanga, Ayacucho • Documento Oficial de Matrícula • ${new Date().toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' })}`,
    pageWidth / 2,
    pageHeight - 14,
    { align: 'center' }
  );

  if (autoDownload) {
    doc.save(`Ficha_Compromiso_${record.id}_${record.dni}.pdf`);
  }

  return doc;
}

export function getNextCodigoMatricula(
  matriculas: MatriculaRecord[],
  periodoCodigo?: string
): string {
  const yearMatch = (periodoCodigo || '').match(/(\d{4})/);
  const year = yearMatch ? yearMatch[1] : '2026';
  let maxSeq = 0;
  matriculas.forEach((m) => {
    const code = m.id || m.codigoMatricula || '';
    const matchYear = code.match(/MAT-\d{4}-(\d+)/i);
    if (matchYear) {
      const num = parseInt(matchYear[1], 10);
      if (!isNaN(num) && num > maxSeq) maxSeq = num;
    } else {
      const matchLegacy = code.match(/MAT-(\d+)/i);
      if (matchLegacy) {
        const num = parseInt(matchLegacy[1], 10);
        if (!isNaN(num) && num > maxSeq) maxSeq = num;
      }
    }
  });
  return `MAT-${year}-${String(maxSeq + 1).padStart(4, '0')}`;
}

export function generateMatriculaPDF(record: MatriculaRecord, autoDownload: boolean = true): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const plazoInfo = obtenerInfoPlazoMatricula(record);

  const montoTotal = record.monto || record.montoTotalModulo || COSTO_MODULO;
  const mitadModulo = Number((montoTotal / 2).toFixed(2));
  const montoPagado =
    record.estado === 'PAGADO'
      ? montoTotal
      : typeof record.montoPagado === 'number'
      ? record.montoPagado
      : record.estado === 'PAGO PARCIAL'
      ? mitadModulo
      : 0;
  const porcentajePagado =
    montoPagado >= montoTotal ? 100 : montoPagado >= mitadModulo ? 50 : 0;
  const saldoPendiente = Number(Math.max(0, montoTotal - montoPagado).toFixed(2));
  const isPaid = porcentajePagado === 100;
  const isPartial = porcentajePagado === 50;
  const lastHistPago =
    record.pagosHistorial && record.pagosHistorial.length > 0
      ? record.pagosHistorial[record.pagosHistorial.length - 1]
      : undefined;
  const modalidadCaja =
    record.metodoPago ||
    lastHistPago?.metodoPago ||
    (montoPagado > 0 ? 'Efectivo en Caja Institucional' : 'Pendiente de pago en Caja');

  doc.setDrawColor(0, 67, 59);
  doc.setLineWidth(1.2);
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20);
  doc.setLineWidth(0.3);
  doc.rect(12, 12, pageWidth - 24, pageHeight - 24);

  doc.setFillColor(0, 67, 59);
  doc.rect(12, 12, pageWidth - 24, 26, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('REPÚBLICA DEL PERÚ • MINISTERIO DE EDUCACIÓN', pageWidth / 2, 19, { align: 'center' });

  doc.setFontSize(15);
  doc.text('CETPRO "LA LIBERTAD" - AYACUCHO', pageWidth / 2, 27, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    'R.D. N° 0124-ED • Sede Central: Jr. Alto Perú 285, Huamanga, Ayacucho',
    pageWidth / 2,
    34,
    { align: 'center' }
  );

  doc.setTextColor(0, 67, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('CONSTANCIA OFICIAL DE MATRÍCULA ACADÉMICA', pageWidth / 2, 48, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(63, 73, 70);
  doc.text(
    `PERIODO LECTIVO ${record.periodo || '2026-I'} • EDUCACIÓN TÉCNICO PRODUCTIVA LICENCIADA`,
    pageWidth / 2,
    53,
    { align: 'center' }
  );

  doc.setFillColor(235, 253, 249);
  doc.setDrawColor(0, 67, 59);
  doc.setLineWidth(0.8);
  doc.roundedRect(20, 58, pageWidth - 40, 20, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(121, 89, 0);
  doc.text('CÓDIGO ÚNICO DE MATRÍCULA:', 26, 66);

  doc.setFontSize(16);
  doc.setTextColor(0, 67, 59);
  doc.text(record.id || record.codigoMatricula || 'MAT-2026-0000', 26, 74);

  if (isPaid) {
    doc.setFillColor(220, 252, 231);
    doc.setDrawColor(21, 128, 61);
    doc.roundedRect(pageWidth - 85, 62, 60, 12, 2, 2, 'FD');
    doc.setFontSize(9);
    doc.setTextColor(21, 128, 61);
    doc.text('ESTADO: PAGADO (100%)', pageWidth - 55, 69.5, { align: 'center' });
  } else if (isPartial) {
    doc.setFillColor(224, 242, 254);
    doc.setDrawColor(3, 105, 161);
    doc.roundedRect(pageWidth - 95, 62, 70, 12, 2, 2, 'FD');
    doc.setFontSize(8.5);
    doc.setTextColor(3, 105, 161);
    doc.text('ESTADO: PAGO PARCIAL (50%)', pageWidth - 60, 69.5, { align: 'center' });
  } else {
    doc.setFillColor(254, 249, 195);
    doc.setDrawColor(161, 98, 7);
    doc.roundedRect(pageWidth - 95, 62, 70, 12, 2, 2, 'FD');
    doc.setFontSize(8.5);
    doc.setTextColor(161, 98, 7);
    doc.text('ESTADO: PENDIENTE DE PAGO', pageWidth - 60, 69.5, { align: 'center' });
  }

  let yPos = 85;
  const rowHeight = 6.2;
  const leftCol = 22;
  const midCol = 105;

  doc.setFillColor(0, 67, 59);
  doc.rect(20, yPos, pageWidth - 40, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(255, 255, 255);
  doc.text('1. DATOS GENERALES DEL ESTUDIANTE', 24, yPos + 5);

  yPos += 11;
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);

  doc.setFont('helvetica', 'bold');
  doc.text('Apellidos y Nombres:', leftCol, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(
    record.nombre ||
      `${record.apellidoPaterno || ''} ${record.apellidoMaterno || ''} ${record.nombresCompletos || ''}`.trim(),
    leftCol + 35,
    yPos
  );

  yPos += rowHeight;
  doc.setFont('helvetica', 'bold');
  doc.text('DNI / Documento:', leftCol, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(record.dni, leftCol + 35, yPos);

  doc.setFont('helvetica', 'bold');
  doc.text('Teléfono / Celular:', midCol, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(record.telefono || 'No registrado', midCol + 32, yPos);

  yPos += rowHeight;
  doc.setFont('helvetica', 'bold');
  doc.text('Correo Electrónico:', leftCol, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(record.email || 'No registrado', leftCol + 35, yPos);

  doc.setFont('helvetica', 'bold');
  doc.text('Grado Instrucción:', midCol, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(record.gradoInstruccion || 'Secundaria Completa', midCol + 32, yPos);

  yPos += rowHeight;
  doc.setFont('helvetica', 'bold');
  doc.text('Dirección / Domicilio:', leftCol, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(record.domicilio || 'Jr. Huamanga s/n', leftCol + 35, yPos);

  doc.setFont('helvetica', 'bold');
  doc.text('Distrito / Provincia:', midCol, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `${record.distrito || 'Huamanga'} - ${record.provincia || 'Huamanga'}`,
    midCol + 32,
    yPos
  );

  yPos += 9;

  doc.setFillColor(0, 67, 59);
  doc.rect(20, yPos, pageWidth - 40, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(255, 255, 255);
  doc.text(
    `2. INFORMACIÓN DEL PROGRAMA, MÓDULO Y PLAZO (${plazoInfo.diasPlazo} DÍAS)`,
    24,
    yPos + 5
  );

  yPos += 11;
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);

  doc.setFont('helvetica', 'bold');
  doc.text('Programa de Estudio:', leftCol, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(record.carrera, leftCol + 35, yPos);

  yPos += rowHeight;
  doc.setFont('helvetica', 'bold');
  doc.text('Módulo Formativo:', leftCol, yPos);
  doc.setTextColor(0, 67, 59);
  doc.text(record.modulo || 'Módulo 1', leftCol + 35, yPos);

  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.text('Turno / Periodo:', midCol, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `${record.turno === 'Tarde' ? 'Tarde' : 'Mañana'} (${record.periodo || '2026-I'})`,
    midCol + 32,
    yPos
  );

  yPos += rowHeight;
  doc.setFont('helvetica', 'bold');
  doc.text('Fecha de Registro:', leftCol, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(plazoInfo.fechaHoraInicio, leftCol + 35, yPos);

  doc.setFont('helvetica', 'bold');
  doc.text(`Fecha Límite (${plazoInfo.diasPlazo} días):`, midCol, yPos);
  doc.setTextColor(180, 83, 9);
  doc.text(plazoInfo.fechaLimiteMatricula, midCol + 36, yPos);

  yPos += 9;

  doc.setFillColor(0, 67, 59);
  doc.rect(20, yPos, pageWidth - 40, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(255, 255, 255);
  doc.text('3. DETALLE ECONÓMICO DEL MÓDULO (TESORERÍA CETPRO)', 24, yPos + 5);

  yPos += 11;
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);

  doc.setFont('helvetica', 'bold');
  doc.text('Precio del Módulo:', leftCol, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(`S/ ${montoTotal.toFixed(2)}`, leftCol + 35, yPos);

  doc.setFont('helvetica', 'bold');
  doc.text('Monto Pagado:', midCol, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(`S/ ${montoPagado.toFixed(2)} (${porcentajePagado}%)`, midCol + 32, yPos);

  yPos += rowHeight;
  doc.setFont('helvetica', 'bold');
  doc.text('Saldo Pendiente:', leftCol, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(`S/ ${saldoPendiente.toFixed(2)}`, leftCol + 35, yPos);

  doc.setFont('helvetica', 'bold');
  doc.text('Estado del Pago:', midCol, yPos);
  doc.setTextColor(
    isPaid ? 21 : isPartial ? 3 : 161,
    isPaid ? 128 : isPartial ? 105 : 98,
    isPaid ? 61 : isPartial ? 161 : 7
  );
  doc.text(isPaid ? 'Pagado' : isPartial ? 'Pago parcial (50%)' : 'Pendiente', midCol + 32, yPos);

  yPos += rowHeight;
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.text('Modalidad de Caja:', leftCol, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(modalidadCaja, leftCol + 35, yPos);

  yPos += 9;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.roundedRect(20, yPos, pageWidth - 40, 22, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(0, 67, 59);
  doc.text('INFORMACIÓN IMPORTANTE PARA EL ESTUDIANTE:', 24, yPos + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(51, 65, 85);
  doc.text(
    `1. El estudiante dispone de un plazo máximo de ${plazoInfo.diasPlazo} días calendario para formalizar el pago en caja.`,
    24,
    yPos + 11
  );
  doc.text(
    `2. El costo total por módulo formativo es de S/ ${montoTotal.toFixed(2)} (Pago Parcial del 50%: S/ ${mitadModulo.toFixed(2)}).`,
    24,
    yPos + 15
  );
  doc.text(
    '3. Sede de atención presencial: Jr. Alto Perú 285, Huamanga, Ayacucho (Turnos Mañana y Tarde).',
    24,
    yPos + 19
  );

  yPos = pageHeight - 42;
  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.4);

  doc.line(30, yPos, 85, yPos);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Firma del Estudiante', 57.5, yPos + 4, { align: 'center' });
  doc.text(`DNI: ${record.dni}`, 57.5, yPos + 8, { align: 'center' });

  doc.line(pageWidth - 85, yPos, pageWidth - 30, yPos);
  doc.text('Secretaría Académica / Dirección', pageWidth - 57.5, yPos + 4, { align: 'center' });
  doc.text('CETPRO La Libertad - Ayacucho', pageWidth - 57.5, yPos + 8, { align: 'center' });

  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  const now = new Date().toLocaleString('es-PE');
  doc.text(
    `Documento generado oficialmente el ${now} • Sistema Académico CETPRO La Libertad`,
    pageWidth / 2,
    pageHeight - 14,
    { align: 'center' }
  );

  if (autoDownload) {
    doc.save(`Constancia_Matricula_${record.id || 'MAT'}_${record.dni}.pdf`);
  }

  return doc;
}

@Component({
  selector: 'app-codigo-matricula',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './codigo-matricula.html',
  styleUrl: './codigo-matricula.css',
})
export class CodigoMatriculaComponent implements OnInit {
  private readonly router = inject(Router);
  readonly matriculaService = inject(MatriculaService);

  readonly logo = INSTITUTIONAL_LOGO;

  get costoModulo(): number {
    return (
      this.submittedRecord()?.monto ||
      this.matriculaService.costoModuloActual() ||
      COSTO_MODULO
    );
  }

  get pagoParcial50(): number {
    return Number((this.costoModulo / 2).toFixed(2));
  }

  get plazoDias(): number {
    return this.matriculaService.plazoDiasActual() || PLAZO_DIAS_MATRICULA;
  }

  get periodoFechasLabel(): string {
    const per = this.matriculaService.periodoActivo();
    if (!per) return '';
    return `${per.fechaInicio} al ${per.fechaCierre}`;
  }

  readonly submittedRecord = computed(() => this.matriculaService.submittedMatriculaRecord());

  ngOnInit(): void {
    if (!this.submittedRecord()) {
      this.router.navigate(['/matricula']);
    }
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  handleDownloadPDF(): void {
    const rec = this.submittedRecord();
    if (rec) {
      generateMatriculaPDF(rec, true);
    }
  }

  nuevaMatricula(): void {
    this.matriculaService.resetDraftMatriculaForm();
    this.router.navigate(['/matricula']);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
