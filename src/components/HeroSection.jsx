import { Info, Upload, ExternalLink, Layers } from 'lucide-react';

export default function HeroSection({
  meta,
  confirmedCount,
  pendingCount,
  categoryCount,
  subCategoryCount,
  isCustomData,
  onTriggerImport,
}) {
  const totalOfficial = meta?.totalOfficialItems || 193;
  const totalLoaded = confirmedCount + pendingCount;
  const progressPct = Math.min(100, Math.round((confirmedCount / totalOfficial) * 100));
  const isFullCoverage = confirmedCount >= totalOfficial && pendingCount === 0;

  return (
    <section className="hero-section" id="top">
      <div className="container">
        <div className="hero-top">
          <p className="hero-kicker">
            適用對象：民國 94 年次（2005 年）以後出生役男｜現行版全 193 項
          </p>
          <h1 className="hero-title">94 年次後兵役體位標準查詢工具</h1>
          <p className="hero-subtitle">
            適用民國 94 年次（2005 年）以後出生役男，依據國防部與內政部{' '}
            <strong>{meta?.announcedDate || '115 年（2026 年）10 月 28 日'}</strong>
            會銜修正發布之《體位區分標準》（
            <strong>{meta?.effectiveDate || '115 年（2026 年）10 月 30 日'}</strong>
            生效），並參考臺北市政府兵役局「兵GO!」官方版本整理全表{' '}
            <strong>{totalOfficial} 個項次</strong>與{' '}
            <strong>
              {categoryCount} 大系統 × {subCategoryCount} 個細項分類
            </strong>
            。
          </p>
        </div>

        <div className="hero-alert" role="region" aria-label="資料收錄範圍與狀態">
          <div className="hero-alert-body">
            <Info size={20} className="hero-alert-icon" aria-hidden="true" />
            <div>
              <p className="hero-alert-title">
                全站僅呈現 94 年次以後現行標準（不含其他年份舊規定）
              </p>
              <p className="hero-alert-text tabular">
                {isCustomData ? (
                  <>
                    目前使用<strong>本機匯入資料</strong>：已確認 {confirmedCount} 筆
                    {pendingCount > 0 ? `（另附 ${pendingCount} 項待補齊索引）` : ''}
                    ／官方全表共 {totalOfficial} 個項次（合計載入 {totalLoaded} 筆）。
                  </>
                ) : isFullCoverage ? (
                  <>
                    已完整內建現行版 <strong>{confirmedCount} / {totalOfficial} 個官方項次</strong>
                    （細分為 <strong>{categoryCount} 大生理系統</strong>、
                    <strong>{subCategoryCount} 個專科細項分類</strong>，附完整五級條文、體檢代號與備考）。
                  </>
                ) : (
                  <>
                    目前內建 <strong>{confirmedCount} 筆核心條目</strong>
                    {pendingCount > 0 ? `（另附 ${pendingCount} 項索引待補齊）` : ''}／官方全表共{' '}
                    <strong>{totalOfficial} 個項次</strong>。
                  </>
                )}
              </p>
              <div className="hero-progress-row">
                <div className="coverage-bar-track" aria-hidden="true">
                  <div
                    className={`coverage-bar-fill ${isFullCoverage ? 'complete' : ''}`}
                    style={{ width: `${Math.max(progressPct, 4)}%` }}
                  />
                </div>
                <span className={`coverage-stat tabular ${isFullCoverage ? 'complete' : ''}`}>
                  已收錄 {confirmedCount} / {totalOfficial} 項次（{progressPct}%）
                </span>
              </div>
            </div>
          </div>

          <div className="hero-alert-actions">
            <a href="#standards" id="hero-browse-standards-btn" className="btn btn-primary btn-sm">
              <Layers size={15} aria-hidden="true" />
              瀏覽細項分類
            </a>
            <button
              type="button"
              id="hero-import-json-btn"
              className="btn btn-secondary btn-sm"
              onClick={onTriggerImport}
            >
              <Upload size={15} aria-hidden="true" />
              匯入 JSON
            </button>
            <a
              href={meta?.officialUrl || 'https://dca.moi.gov.tw/PhysicalStatus/'}
              target="_blank"
              rel="noopener noreferrer"
              id="hero-official-link"
              className="btn btn-ghost btn-sm"
            >
              內政部系統
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
