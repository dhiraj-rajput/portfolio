import { useEffect, useRef, useState } from 'react';
import styles from './PackedTagList.module.css';

interface TagRow {
  items: string[];
  fill: boolean;
}

interface PackedLayout {
  key: string;
  rows: TagRow[];
}

function packTagRows(
  tags: string[],
  widths: number[],
  containerWidth: number,
  gap: number,
): TagRow[] {
  if (tags.length === 0 || containerWidth <= 0) {
    return [{ items: tags, fill: false }];
  }

  // 1. If every tag fits on a single row, keep original order without stretching.
  const totalWidth =
    widths.reduce((sum, w) => sum + w, 0) + gap * Math.max(0, tags.length - 1);
  if (totalWidth <= containerWidth) {
    return [{ items: tags, fill: false }];
  }

  // 2. Sort widest-first (stable by original index) to pack into the fewest rows.
  const sorted = tags
    .map((label, idx) => ({
      label,
      width: widths[idx] ?? 0,
      idx,
    }))
    .sort((a, b) => b.width - a.width || a.idx - b.idx);

  // 3. First-Fit Decreasing determines the minimum possible row count.
  const ffdRows: { width: number }[] = [];
  for (const item of sorted) {
    let placed = false;
    for (const row of ffdRows) {
      const nextWidth = row.width + gap + item.width;
      if (nextWidth <= containerWidth) {
        row.width = nextWidth;
        placed = true;
        break;
      }
    }
    if (!placed) {
      ffdRows.push({ width: item.width });
    }
  }
  const minRowCount = ffdRows.length;

  // 4. LPT balanced packing across those `minRowCount` rows to avoid ragged rows and orphans.
  const balanced: { items: typeof sorted; width: number }[] = Array.from(
    { length: minRowCount },
    () => ({ items: [], width: 0 }),
  );

  for (const item of sorted) {
    let bestIdx = -1;
    let bestWidth = Infinity;

    for (let r = 0; r < balanced.length; r++) {
      const row = balanced[r];
      const nextWidth = row.items.length === 0 ? item.width : row.width + gap + item.width;
      if (nextWidth <= containerWidth && row.width < bestWidth) {
        bestWidth = row.width;
        bestIdx = r;
      }
    }

    if (bestIdx === -1) {
      balanced.push({ items: [item], width: item.width });
      continue;
    }

    const target = balanced[bestIdx];
    target.width =
      target.items.length === 0 ? item.width : target.width + gap + item.width;
    target.items.push(item);
  }

  return balanced
    .filter((r) => r.items.length > 0)
    .map((r) => {
      const ordered = [...r.items]
        .sort((a, b) => a.idx - b.idx)
        .map((x) => x.label);
      const fillRatio = r.width / containerWidth;
      return {
        items: ordered,
        fill: ordered.length >= 2 && fillRatio >= 0.52,
      };
    });
}

function serializeRows(rows: TagRow[]): string {
  return rows.map((r) => `${r.fill ? '1' : '0'}:${r.items.join('|')}`).join('\n');
}

interface PackedTagListProps {
  tags: string[];
  className?: string;
  tagClassName: string;
}

/**
 * Responsive space-aware keyword/tag list.
 *
 * - Keeps all tags on one compact line whenever they fit.
 * - When wrapping is required, packs tags into the minimum number of balanced rows
 *   for the current container width so rows fill space evenly without ragged holes
 *   or lonely orphan pills across all aspect ratios.
 */
export function PackedTagList({ tags, className, tagClassName }: PackedTagListProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRowRef = useRef<HTMLDivElement>(null);
  const tagsKey = tags.join('\u0000');

  const [layout, setLayout] = useState<PackedLayout>(() => ({
    key: tagsKey,
    rows: [{ items: tags, fill: false }],
  }));

  useEffect(() => {
    const container = containerRef.current;
    const measureRow = measureRowRef.current;
    if (!container || !measureRow) return;

    let rafId: number | null = null;
    let active = true;

    const recompute = () => {
      if (!active) return;
      const containerWidth = container.clientWidth;
      if (containerWidth <= 0) return;

      const computed = getComputedStyle(container);
      const gap = parseFloat(computed.columnGap || computed.rowGap || computed.gap || '6') || 6;
      const children = Array.from(measureRow.children) as HTMLElement[];
      if (children.length !== tags.length) return;

      const widths = children.map((el) => Math.ceil(el.getBoundingClientRect().width));
      const nextRows = packTagRows(tags, widths, containerWidth, gap);
      const nextSig = serializeRows(nextRows);

      setLayout((prev) => {
        if (prev.key === tagsKey && serializeRows(prev.rows) === nextSig) {
          return prev;
        }
        return { key: tagsKey, rows: nextRows };
      });
    };

    const scheduleRecompute = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(recompute);
    };

    scheduleRecompute();

    const ro = new ResizeObserver(scheduleRecompute);
    ro.observe(container);

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(scheduleRecompute);
    }

    return () => {
      active = false;
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [tags, tagsKey]);

  const rowsToRender =
    layout.key === tagsKey ? layout.rows : [{ items: tags, fill: false }];

  return (
    <div
      ref={containerRef}
      className={`${styles.root} ${className ?? ''}`}
    >
      {/* Hidden intrinsic-width mirror for accurate breakpoint/font measurements */}
      <div className={styles.measureClip} aria-hidden="true">
        <div ref={measureRowRef} className={styles.measureTrack}>
          {tags.map((tag) => (
            <span key={tag} className={`${tagClassName} ${styles.measureTag}`}>
              {tag}
            </span>
          ))}
        </div>
      </div>

      {rowsToRender.map((row, rowIdx) => (
        <div
          key={`${rowIdx}-${row.items.join('|')}`}
          className={`${styles.row} ${row.fill ? styles.rowFill : ''}`}
        >
          {row.items.map((tag) => (
            <span
              key={tag}
              className={`${tagClassName} ${styles.tagBase} ${row.fill ? styles.tagFill : ''}`}
            >
              {tag}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
