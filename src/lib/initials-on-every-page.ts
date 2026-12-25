// "Initials on every page" in the field editor: which initials fields are
// missing, and where each goes. They are ordinary initials fields once
// placed, so saving, templates, signing and the finished PDF need nothing
// of their own. Positions and sizes are shares of the page, from its top
// left, as everywhere else.

import type { FieldType } from "./types/domain.ts";

type Rect = { height: number; width: number; x: number; y: number };

type PageSize = { heightPt: number; pageNumber: number; widthPt: number };

type PlacedField = Rect & {
  id: string;
  page: number;
  signerId: string;
  type: FieldType;
};

export type PlannedInitials = Rect & { page: number; signerId: string };

/**
 * The most initials fields a document may have for the editor to add more on
 * its own. Every save sends the whole list, and each field is drawn on the
 * finished PDF.
 */
export const MAX_AUTOMATIC_INITIALS = 1000;

// Sizes in points on a page 612 points across its shorter side (Letter; A4
// is 595). Other pages scale them by their own shorter side, so initials
// look the same on a plan or on a scan saved at an odd size.
const REFERENCE_SHORT_SIDE = 612;
const MARGIN = 18;
const GAP = 6;
// The largest box that lets everyone fit on one row along the foot of the
// page is used. With more people than that, the smallest goes on more rows.
const BOX_SIZES = [
  { height: 30, width: 72 },
  { height: 24, width: 54 },
  { height: 20, width: 42 },
] as const;

export type InitialsCoverage = {
  /**
   * "all" when every signer has initials on every page, "some" when that is
   * true of one signer but not of the others (one added since, say), and
   * otherwise "none": initials here and there are the sender's own choice,
   * and so is a signer's initials on a document of a single page.
   */
  kind: "all" | "none" | "some";
  /** How many fields are missing for every signer to have them. */
  missing: number;
  /** Who they are missing for. */
  missingSignerIds: string[];
};

export function readInitialsCoverage({
  fields,
  pageCount,
  signerIds,
}: {
  fields: readonly Pick<PlacedField, "page" | "signerId" | "type">[];
  pageCount: number;
  signerIds: readonly string[];
}): InitialsCoverage {
  const pagesBySigner = new Map(
    signerIds.map((signerId) => [signerId, new Set<number>()] as const),
  );

  for (const field of fields) {
    if (field.type === "initials") {
      pagesBySigner.get(field.signerId)?.add(field.page);
    }
  }

  const missingSignerIds = signerIds.filter(
    (signerId) => pagesBySigner.get(signerId)!.size < pageCount,
  );
  const missing = missingSignerIds.reduce(
    (total, signerId) => total + pageCount - pagesBySigner.get(signerId)!.size,
    0,
  );

  return {
    kind:
      missing === 0
        ? "all"
        : pageCount > 1 && missingSignerIds.length < signerIds.length
          ? "some"
          : "none",
    missing,
    missingSignerIds,
  };
}

function overlaps(a: Rect, b: Rect) {
  // Fields read back from the database are rounded, so ones that only touch
  // do not count.
  const slack = 0.0005;

  return (
    a.x + slack < b.x + b.width &&
    b.x + slack < a.x + a.width &&
    a.y + slack < b.y + b.height &&
    b.y + slack < a.y + a.height
  );
}

/**
 * Every place for initials on a page, best first: along the foot of the
 * page from its right edge, then the row above, up to the top.
 */
function listSlots(page: PageSize, signerCount: number): Rect[] {
  const scale = Math.min(page.widthPt, page.heightPt) / REFERENCE_SHORT_SIDE;
  const margin = MARGIN * scale;
  const gap = GAP * scale;
  const columnsFor = (width: number) =>
    Math.max(
      1,
      Math.floor((page.widthPt - 2 * margin + gap) / (width * scale + gap)),
    );
  const box =
    BOX_SIZES.find((size) => columnsFor(size.width) >= signerCount) ??
    BOX_SIZES[BOX_SIZES.length - 1]!;
  const width = box.width * scale;
  const height = box.height * scale;
  const columns = columnsFor(box.width);
  const rows = Math.max(
    1,
    Math.floor((page.heightPt - 2 * margin + gap) / (height + gap)),
  );

  return Array.from({ length: rows * columns }, (_, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);

    return {
      height: height / page.heightPt,
      width: width / page.widthPt,
      x:
        (page.widthPt - margin - width - column * (width + gap)) / page.widthPt,
      y:
        (page.heightPt - margin - height - row * (height + gap)) /
        page.heightPt,
    };
  });
}

/**
 * The initials fields to add so that every signer initials every page. A
 * signer who already has initials on a page gets no second one there. Each
 * signer keeps the same place from page to page, unless a field is already
 * in it: then the first free place is used.
 */
export function planInitialsOnEveryPage({
  fields,
  pages,
  signerIds,
}: {
  fields: readonly PlacedField[];
  pages: readonly PageSize[];
  signerIds: readonly string[];
}): PlannedInitials[] {
  const fieldsByPage = new Map<number, PlacedField[]>();

  for (const field of fields) {
    const onPage = fieldsByPage.get(field.page);

    if (onPage) {
      onPage.push(field);
    } else {
      fieldsByPage.set(field.page, [field]);
    }
  }

  return pages.flatMap((page) => {
    const onPage = fieldsByPage.get(page.pageNumber) ?? [];
    const initialed = new Set(
      onPage
        .filter((field) => field.type === "initials")
        .map((field) => field.signerId),
    );

    if (signerIds.every((signerId) => initialed.has(signerId))) {
      return [];
    }

    const slots = listSlots(page, signerIds.length);
    const taken: Rect[] = [...onPage];
    const planned: PlannedInitials[] = [];
    const isFree = (slot: Rect) => !taken.some((rect) => overlaps(slot, rect));

    signerIds.forEach((signerId, index) => {
      if (initialed.has(signerId)) {
        return;
      }

      const own = slots[index % slots.length]!;
      // A page with no free place at all still gets its initials: the sender
      // can move them, but would not notice one left out.
      const slot = isFree(own) ? own : (slots.find(isFree) ?? own);

      taken.push(slot);
      planned.push({ ...slot, page: page.pageNumber, signerId });
    });

    return planned;
  });
}

/**
 * Where this place falls on a page of another size: as large and as far from
 * the nearest edges, next to the page's shorter side.
 */
function fitToPage(rect: Rect, from: PageSize, to: PageSize): Rect {
  if (from.widthPt === to.widthPt && from.heightPt === to.heightPt) {
    return {
      height: rect.height,
      width: rect.width,
      x: rect.x,
      y: rect.y,
    };
  }

  const scale =
    Math.min(to.widthPt, to.heightPt) / Math.min(from.widthPt, from.heightPt);
  const along = (
    start: number,
    size: number,
    fromLength: number,
    toLength: number,
  ) => {
    const ratio = (scale * fromLength) / toLength;
    const nextSize = Math.min(1, size * ratio);
    const isNearEnd = start + size / 2 > 0.5;
    const nextStart = isNearEnd
      ? 1 - (1 - start - size) * ratio - nextSize
      : start * ratio;

    return {
      size: nextSize,
      start: Math.min(1 - nextSize, Math.max(0, nextStart)),
    };
  };
  const horizontal = along(rect.x, rect.width, from.widthPt, to.widthPt);
  const vertical = along(rect.y, rect.height, from.heightPt, to.heightPt);

  return {
    height: vertical.size,
    width: horizontal.size,
    x: horizontal.start,
    y: vertical.start,
  };
}

/**
 * Puts one signer's initials in the same place on every page as the given
 * field: `moved` holds the new place of initials they already have, by field
 * id, and `added` the ones to add on pages without any. Of several on one
 * page only the nearest moves, since the others were put where they are for
 * a reason. A page where another field is already there keeps its own.
 */
export function planInitialsLikeThis({
  fieldId,
  fields,
  pages,
}: {
  fieldId: string;
  fields: readonly PlacedField[];
  pages: readonly PageSize[];
}): { added: PlannedInitials[]; moved: Map<string, Rect>; skipped: number[] } {
  const added: PlannedInitials[] = [];
  const moved = new Map<string, Rect>();
  const skipped: number[] = [];
  const source = fields.find((field) => field.id === fieldId);
  const sourcePage = pages.find((page) => page.pageNumber === source?.page);

  if (!source || !sourcePage || source.type !== "initials") {
    return { added, moved, skipped };
  }

  for (const page of pages) {
    if (page.pageNumber === source.page) {
      continue;
    }

    const rect = fitToPage(source, sourcePage, page);
    const onPage = fields.filter((field) => field.page === page.pageNumber);
    const distance = (field: Rect) =>
      Math.hypot(
        (field.x + field.width / 2 - rect.x - rect.width / 2) * page.widthPt,
        (field.y + field.height / 2 - rect.y - rect.height / 2) * page.heightPt,
      );
    const current = onPage
      .filter(
        (field) =>
          field.type === "initials" && field.signerId === source.signerId,
      )
      .sort((left, right) => distance(left) - distance(right))[0];

    if (
      onPage.some((field) => field.id !== current?.id && overlaps(rect, field))
    ) {
      skipped.push(page.pageNumber);
    } else if (current) {
      moved.set(current.id, rect);
    } else {
      added.push({
        ...rect,
        page: page.pageNumber,
        signerId: source.signerId,
      });
    }
  }

  return { added, moved, skipped };
}
