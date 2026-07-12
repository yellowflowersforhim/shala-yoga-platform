import { Suspense } from 'react';
import { headers } from 'next/headers';
import { renderSections, SectionConfig } from '@/components/sections/page-sections';
import { getTenantFromRequest } from '@/lib/api-helpers';
import { prisma } from '@/lib/prisma';

/**
 * Home page — renders typed page sections.
 *
 * Sections are loaded from the tenant's published PageRevision.
 * Falls back to neutral Shala defaults when no tenant content exists.
 * No Joan/Ahora/Barcelona/orange content anywhere.
 */

const DEFAULT_SECTIONS: SectionConfig[] = [
  {
    type: 'hero',
    order: 1,
    visible: true,
    content: {
      headline: 'Encuentra tu práctica de Hatha Yoga',
      subheadline: 'Instructores certificados. Programas intensivos. Clases semanales. Encuentra el profesor adecuado para ti.',
      ctaText: 'Explorar programas',
      ctaUrl: '/programas',
    },
  },
  {
    type: 'benefits',
    order: 2,
    visible: true,
    content: {
      headline: '¿Por qué Hatha Yoga?',
      items: [
        {
          icon: '🧘',
          title: 'Práctica auténtica',
          description: 'Aprende Hatha Yoga clásico tal como se enseña en sus fuentes tradicionales, con precisión y profundidad.',
        },
        {
          icon: '⚡',
          title: 'Energía y vitalidad',
          description: 'Activa tu sistema energético, fortalece tu cuerpo y encuentra un equilibrio duradero.',
        },
        {
          icon: '🌿',
          title: 'Bienestar integral',
          description: 'Reduce el estrés, mejora tu concentración y duerme mejor con prácticas adaptadas a tu ritmo.',
        },
      ],
    },
  },
  {
    type: 'cta',
    order: 3,
    visible: true,
    content: {
      headline: '¿Listo para empezar?',
      subheadline: 'Explora nuestros programas y encuentra el que mejor se adapta a ti.',
      ctaText: 'Ver programas',
      ctaUrl: '/programas',
    },
  },
];

export default function HomePage() {
  return (
    <Suspense fallback={<HomeLoading />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  let sections = DEFAULT_SECTIONS;
  try {
    const tenant = await getTenantFromRequest(await headers());
    if (tenant) {
      const page = await prisma.page.findFirst({
        where: { tenantId: tenant.tenantId, routeKey: 'home', isPublished: true },
        include: { revisions: { where: { status: 'published' }, take: 1, orderBy: { publishedAt: 'desc' } } },
      });
      if (page?.revisions[0]?.sections) {
        sections = page.revisions[0].sections as unknown as SectionConfig[];
      }
    }
  } catch { /* DB not available, use defaults */ }
  return <div>{renderSections(sections)}</div>;
}

function HomeLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[hsl(var(--brand-primary))]" />
    </div>
  );
}
