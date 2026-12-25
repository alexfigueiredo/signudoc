import assert from "node:assert/strict";
import test from "node:test";

import {
  planInitialsLikeThis,
  planInitialsOnEveryPage,
  readInitialsCoverage,
} from "./initials-on-every-page.ts";

const letter = (pageNumber: number) => ({
  heightPt: 792,
  pageNumber,
  widthPt: 612,
});

type Rect = { height: number; width: number; x: number; y: number };

function overlaps(a: Rect, b: Rect) {
  return (
    a.x < b.x + b.width &&
    b.x < a.x + a.width &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height
  );
}

function field(
  id: string,
  page: number,
  signerId: string,
  type: "initials" | "signature" = "initials",
  rect: Rect = { height: 0.04, width: 0.1, x: 0.4, y: 0.4 },
) {
  return { ...rect, id, page, signerId, type };
}

function assertInsideAndApart(rects: readonly Rect[]) {
  rects.forEach((rect, index) => {
    assert.ok(rect.x >= 0 && rect.y >= 0, JSON.stringify(rect));
    assert.ok(rect.x + rect.width <= 1.000001, JSON.stringify(rect));
    assert.ok(rect.y + rect.height <= 1.000001, JSON.stringify(rect));

    for (const other of rects.slice(index + 1)) {
      assert.equal(overlaps(rect, other), false);
    }
  });
}

test("every signer gets initials on every page, in the same place on each", () => {
  const planned = planInitialsOnEveryPage({
    fields: [],
    pages: [letter(1), letter(2), letter(3)],
    signerIds: ["ana", "bia"],
  });

  assert.equal(planned.length, 6);

  for (const signerId of ["ana", "bia"]) {
    const own = planned.filter((entry) => entry.signerId === signerId);

    assert.deepEqual(
      own.map((entry) => entry.page),
      [1, 2, 3],
    );
    assert.equal(new Set(own.map((entry) => `${entry.x}/${entry.y}`)).size, 1);
    // At the foot of the page, on its right.
    assert.ok(own[0]!.y > 0.9 && own[0]!.x > 0.6);
  }

  assertInsideAndApart(planned.filter((entry) => entry.page === 1));
});

test("the most signers an envelope takes fit on a page without overlapping", () => {
  const signerIds = Array.from({ length: 100 }, (_, index) => `s${index}`);

  for (const page of [
    letter(1),
    { heightPt: 612, pageNumber: 1, widthPt: 792 },
    { heightPt: 3370, pageNumber: 1, widthPt: 2384 },
    { heightPt: 144, pageNumber: 1, widthPt: 252 },
  ]) {
    const planned = planInitialsOnEveryPage({
      fields: [],
      pages: [page],
      signerIds,
    });

    assert.equal(planned.length, 100);
    assertInsideAndApart(planned);
  }
});

test("initials already on a page are kept, and other fields are not covered", () => {
  const [first] = planInitialsOnEveryPage({
    fields: [],
    pages: [letter(1)],
    signerIds: ["ana"],
  });
  const signature = field("sig", 1, "bia", "signature", {
    height: first!.height,
    width: first!.width,
    x: first!.x,
    y: first!.y,
  });
  const fields = [signature, field("own", 2, "ana")];
  const planned = planInitialsOnEveryPage({
    fields,
    pages: [letter(1), letter(2)],
    signerIds: ["ana", "bia"],
  });

  assert.deepEqual(
    planned.map((entry) => [entry.page, entry.signerId]),
    [
      [1, "ana"],
      [1, "bia"],
      [2, "bia"],
    ],
  );
  assertInsideAndApart([
    signature,
    ...planned.filter((entry) => entry.page === 1),
  ]);
});

test("a page with no free place still gets its initials", () => {
  const planned = planInitialsOnEveryPage({
    fields: [
      field("cover", 1, "ana", "signature", {
        height: 1,
        width: 1,
        x: 0,
        y: 0,
      }),
    ],
    pages: [letter(1)],
    signerIds: ["ana"],
  });

  assert.equal(planned.length, 1);
});

test("adding again after a signer joins only adds theirs", () => {
  const pages = [letter(1), letter(2)];
  const before = planInitialsOnEveryPage({
    fields: [],
    pages,
    signerIds: ["ana"],
  }).map((entry, index) => ({
    ...entry,
    id: `f${index}`,
    type: "initials" as const,
  }));
  const coverage = readInitialsCoverage({
    fields: before,
    pageCount: 2,
    signerIds: ["ana", "bia"],
  });

  assert.deepEqual(coverage, {
    kind: "some",
    missing: 2,
    missingSignerIds: ["bia"],
  });

  const added = planInitialsOnEveryPage({
    fields: before,
    pages,
    signerIds: ["ana", "bia"],
  });

  assert.deepEqual(
    added.map((entry) => entry.signerId),
    ["bia", "bia"],
  );
  assertInsideAndApart([before[0]!, added[0]!]);
});

test("initials here and there are not taken for the option", () => {
  assert.equal(
    readInitialsCoverage({
      fields: [field("a", 1, "ana"), field("b", 1, "bia")],
      pageCount: 3,
      signerIds: ["ana", "bia"],
    }).kind,
    "none",
  );
  assert.equal(
    readInitialsCoverage({
      fields: [field("a", 1, "ana")],
      pageCount: 1,
      signerIds: ["ana", "bia"],
    }).kind,
    "none",
  );
  // Two on one page do not make up for a page without any.
  assert.equal(
    readInitialsCoverage({
      fields: [field("a", 1, "ana"), field("b", 1, "ana")],
      pageCount: 2,
      signerIds: ["ana"],
    }).kind,
    "none",
  );
});

test("repeating a place moves the initials there and adds the missing ones", () => {
  const source = field("source", 1, "ana", "initials", {
    height: 0.04,
    width: 0.1,
    x: 0.85,
    y: 0.5,
  });
  const { added, moved, skipped } = planInitialsLikeThis({
    fieldId: "source",
    fields: [
      source,
      // Beside a clause, and at the foot of the page: the nearer one moves.
      field("far", 2, "ana", "initials", { ...source, x: 0.1, y: 0.1 }),
      field("near", 2, "ana", "initials", { ...source, y: 0.9 }),
      // Someone else's signature is in the way on page 4.
      field("sig", 4, "bia", "signature", source),
    ],
    pages: [letter(1), letter(2), letter(3), letter(4)],
  });

  assert.deepEqual([...moved.keys()], ["near"]);
  assert.equal(moved.get("near")!.y, 0.5);
  assert.deepEqual(
    added.map((entry) => entry.page),
    [3],
  );
  assert.deepEqual(skipped, [4]);
});

test("a repeated place keeps its size and edge distance on a landscape page", () => {
  const source = field("source", 1, "ana", "initials", {
    height: 30 / 792,
    width: 72 / 612,
    x: (612 - 18 - 72) / 612,
    y: (792 - 18 - 30) / 792,
  });
  const { added } = planInitialsLikeThis({
    fieldId: "source",
    fields: [source],
    pages: [letter(1), { heightPt: 612, pageNumber: 2, widthPt: 792 }],
  });
  const [landscape] = added;

  assert.ok(landscape);
  assert.ok(Math.abs(landscape.width * 792 - 72) < 0.001);
  assert.ok(Math.abs(landscape.height * 612 - 30) < 0.001);
  assert.ok(Math.abs((1 - landscape.x - landscape.width) * 792 - 18) < 0.001);
  assert.ok(Math.abs((1 - landscape.y - landscape.height) * 612 - 18) < 0.001);
});
