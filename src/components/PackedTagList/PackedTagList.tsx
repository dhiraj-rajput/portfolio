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

interface TagItem {
  label: string;
  width: number;
  idx: number;
}

/**
 * Picks the subset of `remaining` tags that fits inside `containerWidth` with:
 * 1. Maximum number of words on the row (e.g. 3+1 beats 2+2),
 * 2. Maximum total width used among ties (tightest natural fit before lengthening),
 * 3. Earliest original indices as deterministic tie-breaker.
 */
function pickBestMaxFitRow(
  remaining: TagItem[],
  containerWidth: number,
  gap: number,
): TagItem[] {
  const n = remaining.length;
  if (n === 0) return [];

  // Exact subset search for typical tag lists (N <= 14 -> <= 16,384 subsets, < 0.2ms)
  if (n <= 14) {
    let bestMask = 0;
    let bestCount = 0;
    let bestWidth = 0;

    const totalMasks = 1 << n;
    for (let mask = 1; mask < totalMasks; mask++) {
      let count = 0;
      let width = 0;
      for (let i = 0; i < n; i++) {
        if ((mask & (1 << i)) !== 0) {
          width += remaining[i].width;
          count++;
        }
      }
      const rowWidth = width + gap * (count - 1);
      if (rowWidth > containerWidth) continue;

      if (
        count > bestCount ||
        (count === bestCount && rowWidth > bestWidth)
      ) {
        bestCount = count;
        bestWidth = rowWidth;
        bestMask = mask;
      }
    }

    if (bestMask !== 0) {
      const picked: TagItem[] = [];
      for (let i = 0; i < n; i++) {
        if ((bestMask & (1 << i)) !== 0) picked.push(remaining[i]);
      }
      return picked;
    }

    // Fallback: a single tag wider than container gets its own row
    return [remaining[0]];
  }

  // Greedy shortest-first fallback for unusually long lists (N > 14)
  const byShortest = [...remaining].sort((a, b) => a.width - b.width || a.idx - b.idx);
  const picked: TagItem[] = [];
  let rowWidth = 0;
  for (const item of byShortest) {
    const next = picked.length === 0 ? item.width : rowWidth + gap + item.width;
    if (next <= containerWidth || picked.length === 0) {
      picked.push(item);
      rowWidth = next;
    }
  }
  return picked.sort((a, b) => a.idx - b.idx);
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

  // 1. If every tag fits on a single row, keep original order without awkward stretching.
  const totalWidth =
    widths.reduce((sum, w) => sum + w, 0) + gap * Math.max(0, tags.length - 1);
  if (totalWidth <= containerWidth) {
    return [{ items: tags, fill: false }];
  }

  // 2. Pack row-by-row maximizing the number of words on each line (e.g. 3+1 over 2+2),
  //    then choosing the tightest natural fit among equal-count options.
  let remaining: TagItem[] = tags.map((label, idx) => ({
    label,
    width: widths[idx] ?? 0,
    idx,
  }));

  const rows: TagRow[] = [];
  while (remaining.length > 0) {
    const picked = pickBestMaxFitRow(remaining, containerWidth, gap);
    const pickedSet = new Set(picked.map((p) => p.idx));
    remaining = remaining.filter((item) => !pickedSet.has(item.idx));

    const ordered = [...picked].sort((a, b) => a.idx - b.idx).map((x) => x.label);
    // Lengthen multi-item rows cleanly to fill 100% width; also lengthen a single final pill
    // on compact cards (<= 480px) so every row aligns flush edge-to-edge without ragged gaps.
    const shouldFill = ordered.length >= 2 || containerWidth <= 480;
    rows.push({ items: ordered, fill: shouldFill });
  }

  return rows;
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
 * - When wrapping is required, maximizes how many words fit per line first
 *   (e.g., 3+1 over 2+2), choosing the fullest combination, then cleanly
 *   lengthens the pills in each row to align flush across the container.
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
