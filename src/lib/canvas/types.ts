export type ComponentZone = 'GREEN' | 'RED';

export interface CanvasComponentInstance {
  instanceId: string;
  componentId: string;
  zone: ComponentZone;
  properties: Record<string, unknown>;
  clvVariantId?: string;
  order: number;
}

export interface CanvasSection {
  sectionId: string;
  label: string;
  components: CanvasComponentInstance[];
}

export interface Canvas {
  sections: CanvasSection[];
  version: number;
  locale: string;
  lastModifiedAt?: string;
}

export type PageStatus = 'DRAFT' | 'STAGED' | 'PUBLISHED';

export interface Page {
  id: string;
  version: number;
  tenantId: string;
  workspaceId: string;
  slug: string;
  title: string;
  canvas: Canvas;
  status: PageStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PageDraft {
  slug: string;
  title: string;
  workspaceId: string;
  canvas?: Canvas;
}

export function createEmptyCanvas(locale = 'en'): Canvas {
  return { sections: [], version: 1, locale };
}

export function addComponent(
  canvas: Canvas,
  sectionId: string,
  instance: CanvasComponentInstance
): Canvas {
  return {
    ...canvas,
    sections: canvas.sections.map((s) =>
      s.sectionId === sectionId
        ? { ...s, components: [...s.components, instance] }
        : s
    ),
  };
}

export function removeComponent(canvas: Canvas, sectionId: string, instanceId: string): Canvas {
  return {
    ...canvas,
    sections: canvas.sections.map((s) =>
      s.sectionId === sectionId
        ? { ...s, components: s.components.filter((c) => c.instanceId !== instanceId) }
        : s
    ),
  };
}

export function reorderComponents(
  canvas: Canvas,
  sectionId: string,
  orderedInstanceIds: string[]
): Canvas {
  return {
    ...canvas,
    sections: canvas.sections.map((s) => {
      if (s.sectionId !== sectionId) return s;
      const indexed = Object.fromEntries(s.components.map((c) => [c.instanceId, c]));
      return {
        ...s,
        components: orderedInstanceIds
          .filter((id) => indexed[id])
          .map((id, order) => ({ ...indexed[id], order })),
      };
    }),
  };
}

export function updateComponentProperties(
  canvas: Canvas,
  sectionId: string,
  instanceId: string,
  properties: Record<string, unknown>
): Canvas {
  return {
    ...canvas,
    sections: canvas.sections.map((s) =>
      s.sectionId === sectionId
        ? {
            ...s,
            components: s.components.map((c) =>
              c.instanceId === instanceId ? { ...c, properties } : c
            ),
          }
        : s
    ),
  };
}
