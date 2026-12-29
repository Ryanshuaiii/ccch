import { Info, Upload, ExternalLink } from 'lucide-react';

export default function HeroSection({
  meta,
  confirmedCount,
  pendingCount,
  isCustomData,
  onTriggerImport,
}) {
  const totalOfficial = meta?.totalOfficialItems || 193;
  const totalLoaded = confirmedCount + pendingCount;
  const progressPct = Math.min(100, Math.round((confirmedCount / totalOfficial) * 100));

  return (
    <section className="hero-section" id="top">
      <div className="container">
        <div className="hero-top">
          <p className="hero-kicker">
            適用對象：民國 94 年次（2005 年）以後出生役男｜現行版標準
          </p>
          <h1 className="hero-title">94 年次後兵役體位標準查詢工具</h1>
          <p className="hero-subtitle">
            適用民國 94 年次（2005 年）以後出生役男，依據國防部與內政部{' '}
            <strong>{meta?.announcedDate || '115 年（2026 年）10 月 28 日'}</strong>
            會銜修正發布之《體位區分標準》（
            <strong>{meta?.effectiveDate || '115 年（2026 年）10 月 30 日'}</strong>
            生效）。提供身高與 BMI 法定進捨試算、可擴充 193 項總表搜尋、視網膜剝離眼科快篩與體檢備件清單。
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
                ) : (
                  <>
                    目前內建 <strong>{confirmedCount} 筆核心條目</strong>
                    （另附 <strong>{pendingCount} 項索引待補齊</strong>）／官方全表共{' '}
                    <strong>{totalOfficial} 個項次</strong>。
                  </>
                )}
              </p>
              <div className="hero-progress-row">
                <div className="coverage-bar-track" aria-hidden="true">
                  <div
                    className="coverage-bar-fill"
                    style={{ width: `${Math.max(progressPct, 4)}%` }}
                  />
                </div>
                <span className="coverage-stat tabular">
                  已收錄 {confirmedCount} / {totalOfficial} 項次（{progressPct}%）
                </span>
              </div>
            </div>
          </div>

          <div className="hero-alert-actions">
            <button
              type="button"
              id="hero-import-json-btn"
              className="btn btn-primary btn-sm"
              onClick={onTriggerImport}
            >
              <Upload size={15} aria-hidden="true" />
              匯入官方 JSON
            </button>
            <a
              href={meta?.officialUrl || 'https://dca.moi.gov.tw/PhysicalStatus/'}
              target="_blank"
              rel="noopener noreferrer"
              id="hero-official-link"
              className="btn btn-secondary btn-sm"
            >
              前往內政部系統
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
