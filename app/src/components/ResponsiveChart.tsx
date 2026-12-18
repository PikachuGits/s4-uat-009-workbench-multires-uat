import { useEffect, useRef, useState } from "react";
import { trendSeries } from "../mock";

/** 图表容器自适应：监听容器尺寸变化，按容器实际宽度重绘 SVG，不设固定像素宽。 */
export default function ResponsiveChart() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setWidth(Math.floor(el.getBoundingClientRect().width));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const height = 220;
  const padding = { top: 16, right: 16, bottom: 28, left: 36 };
  const plotW = Math.max(width - padding.left - padding.right, 0);
  const plotH = height - padding.top - padding.bottom;
  const maxValue = 100;
  const points = trendSeries.map((item, index) => {
    const x = padding.left + (trendSeries.length === 1 ? 0 : (index * plotW) / (trendSeries.length - 1));
    const y = padding.top + plotH - (item.value / maxValue) * plotH;
    return { ...item, x, y };
  });
  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const areaPath = points.length
    ? `${linePath} L${points[points.length - 1].x.toFixed(1)},${(padding.top + plotH).toFixed(1)} L${points[0].x.toFixed(1)},${(padding.top + plotH).toFixed(1)} Z`
    : "";

  return (
    <div ref={wrapRef} className="chart-wrap" data-testid="responsive-chart">
      {width > 0 && (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label="会员活跃趋势图">
          <defs>
            <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0052d9" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#0052d9" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {[0, 25, 50, 75, 100].map((tick) => {
            const y = padding.top + plotH - (tick / maxValue) * plotH;
            return (
              <g key={tick}>
                <line x1={padding.left} y1={y} x2={width - padding.right} y2={y} stroke="#e7e7e7" strokeWidth="1" />
                <text x={padding.left - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#888">
                  {tick}
                </text>
              </g>
            );
          })}
          <path d={areaPath} fill="url(#areaFill)" />
          <path d={linePath} fill="none" stroke="#0052d9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          {points.map((p) => (
            <g key={p.label}>
              <circle cx={p.x} cy={p.y} r="4" fill="#fff" stroke="#0052d9" strokeWidth="2" />
              <text x={p.x} y={height - 8} textAnchor="middle" fontSize="11" fill="#666">
                {p.label}
              </text>
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}