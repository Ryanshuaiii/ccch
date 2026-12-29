import { useState, useMemo } from 'react';
import {
  Search,
  X,
  Upload,
  Download,
  RotateCcw,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import {
  CANONICAL_CATEGORIES,
  CONDITION_CHIPS,
  hasActiveStandard,
} from '../utils/standardsUtils';

const EMPTY_ITEMS = [];

export default function StandardsTableSection({
  standardsData,
  isCustomData,
  importMessage,
  onClearImportMessage,
  onTriggerImport,
  onExportJson,
  onResetDefault,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('全部');
  const [activeCondition, setActiveCondition] = useState('all');

  const items = standardsData?.items || EMPTY_ITEMS;
  const totalOfficial = standardsData?.meta?.totalOfficialItems || 193;

  // Preserve canonical categories first, then include any additional categories from imported JSON
  const categories = useMemo(() => {
    const extra = [];
    const known = new Set(CANONICAL_CATEGORIES);
    for (const item of items) {
      if (item.category && !known.has(item.category)) {
        known.add(item.category);
        extra.push(item.category);
      }
    }
    return [...CANONICAL_CATEGORIES, ...extra];
  }, [items]);

  const categoryCounts = useMemo(() => {
    const counts = { 全部: items.length };
    for (const item of items) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      if (activeCategory !== '全部' && item.category !== activeCategory) {
        return false;
      }

      if (activeCondition !== 'all') {
        if (item.status === 'pending_official_detail') return false;
        const fieldText = item.standards?.[activeCondition];
        if (!hasActiveStandard(fieldText)) return false;
      }

      if (q) {
        const haystack = [
          item.itemNumber,
          item.name,
          item.category,
          ...(item.keywords || []),
          item.standards?.regular,
          item.standards?.altA,
          item.standards?.altB,
          item.standards?.exempt,
          item.standards?.pending,
          item.notes,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [items, activeCategory, activeCondition, searchQuery]);

  const confirmedCount = useMemo(
    () => items.filter((i) => i.status === 'confirmed').length,
    [items]
  );

  const renderCellText = (text) => {
    const active = hasActiveStandard(text);
    return <span className={active ? '' : 'cell-inactive'}>{text || '—'}</span>;
  };

  return (
    <section className="section" id="standards" aria-labelledby="standards-heading">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-eyebrow">COMPLETE STANDARDS INDEX</p>
            <h2 className="section-title" id="standards-heading">
              體位區分標準總表
            </h2>
            <p className="section-desc tabular">
              已確認收錄 {confirmedCount} / {totalOfficial} 項次（總計載入 {items.length} 筆）。支援搜尋項次、疾病名稱、度數或身心障礙等關鍵字，亦可直接匯入官方完整 193 項 JSON 檔。
            </p>
          </div>
        </div>

        <div className="card standards-toolbar">
          {/* Search + JSON Management Actions */}
          <div className="search-manage-row">
            <div className="search-box">
              <Search size={17} className="search-icon" aria-hidden="true" />
              <input
                id="standards-search-input"
                type="search"
                className="search-input"
                placeholder="搜尋項次、疾病或關鍵字（如：扁平足、163、氣喘、度數、身心障礙、憂鬱）"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="搜尋體位區分標準"
              />
              {searchQuery && (
                <button
                  type="button"
                  id="standards-search-clear"
                  className="search-clear-btn"
                  onClick={() => setSearchQuery('')}
                  aria-label="清除搜尋文字"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="data-actions">
              <button
                type="button"
                id="export-json-btn"
                className="btn btn-secondary btn-sm"
                onClick={onExportJson}
              >
                <Download size={14} aria-hidden="true" />
                匯出 JSON 範本
              </button>
              <button
                type="button"
                id="import-json-btn"
                className="btn btn-primary btn-sm"
                onClick={onTriggerImport}
              >
                <Upload size={14} aria-hidden="true" />
                匯入完整官方 JSON
              </button>
              {isCustomData && (
                <button
                  type="button"
                  id="reset-default-json-btn"
                  className="btn btn-ghost btn-sm"
                  onClick={onResetDefault}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  還原預設資料
                </button>
              )}
            </div>
          </div>

          {importMessage && (
            <div
              className={`import-feedback ${importMessage.type}`}
              role="status"
              aria-live="polite"
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                {importMessage.type === 'success' ? (
                  <CheckCircle2 size={16} aria-hidden="true" />
                ) : (
                  <XCircle size={16} aria-hidden="true" />
                )}
                {importMessage.text}
              </span>
              <button
                type="button"
                className="search-clear-btn"
                style={{ position: 'static', transform: 'none' }}
                onClick={onClearImportMessage}
                aria-label="關閉訊息"
              >
                <X size={15} />
              </button>
            </div>
          )}

          {/* Category Filter Tabs */}
          <div className="category-tabs" role="tablist" aria-label="疾病分類篩選">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                className={`cat-tab ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                <span>{cat}</span>
                <span className="cat-count tabular">({categoryCounts[cat] || 0})</span>
              </button>
            ))}
          </div>

          {/* Condition Filter Chips */}
          <div className="chip-row">
            <div className="chip-group" role="group" aria-label="體位條件篩選">
              {CONDITION_CHIPS.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  id={`condition-chip-${chip.id}`}
                  className={`filter-chip ${activeCondition === chip.id ? 'active' : ''}`}
                  aria-pressed={activeCondition === chip.id}
                  onClick={() => setActiveCondition(chip.id)}
                >
                  {chip.label}
                </button>
              ))}
            </div>
            <span className="result-meta-count tabular" id="standards-filter-count">
              顯示 {filteredItems.length} / {items.length} 筆
            </span>
          </div>
        </div>

        {/* Desktop Multi-Column Table */}
        <div className="desktop-table-wrap">
          {filteredItems.length === 0 ? (
            <div className="empty-state">
              <p>找不到符合目前搜尋或篩選條件的項次。</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ marginTop: '12px' }}
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('全部');
                  setActiveCondition('all');
                }}
              >
                重設篩選條件
              </button>
            </div>
          ) : (
            <table className="standards-table">
              <thead>
                <tr>
                  <th>項次</th>
                  <th>項目名稱</th>
                  <th>
                    <span className="grade-badge grade-regular">
                      <span className="grade-dot" aria-hidden="true" />
                      常備役體位
                    </span>
                  </th>
                  <th>
                    <span className="grade-badge grade-altA">
                      <span className="grade-dot" aria-hidden="true" />
                      替代役 A 級
                    </span>
                  </th>
                  <th>
                    <span className="grade-badge grade-altB">
                      <span className="grade-dot" aria-hidden="true" />
                      替代役 B 級
                    </span>
                  </th>
                  <th>
                    <span className="grade-badge grade-exempt">
                      <span className="grade-dot" aria-hidden="true" />
                      免役體位
                    </span>
                  </th>
                  <th>
                    <span className="grade-badge grade-pending">
                      <span className="grade-dot" aria-hidden="true" />
                      體位未定與備註
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => {
                  const isPendingOfficial = item.status === 'pending_official_detail';
                  return (
                    <tr
                      key={item.id}
                      className={isPendingOfficial ? 'row-pending-official' : ''}
                    >
                      <td className="col-item-no tabular">{item.itemNumber}</td>
                      <td className="col-name">
                        <div className="item-title-text">{item.name}</div>
                        <span className="item-cat-tag">{item.category}</span>
                        {item.verifyNotice && (
                          <div>
                            <span className="verify-pill">
                              <AlertTriangle size={12} aria-hidden="true" />
                              請依官方系統再核實
                            </span>
                          </div>
                        )}
                        {isPendingOfficial && (
                          <div>
                            <span className="pending-official-badge">
                              <Clock size={12} aria-hidden="true" />
                              待官方原文補齊
                            </span>
                          </div>
                        )}
                      </td>

                      {isPendingOfficial ? (
                        <td colSpan={5}>
                          <div className="pending-official-box">
                            <strong>尚未內建官方條文數值：</strong>
                            {item.notes ||
                              '實務依功能分級、神經電生理、長期追蹤病歷與重大傷病證明審核，請依官方系統補齊或匯入完整 JSON。'}
                          </div>
                        </td>
                      ) : (
                        <>
                          <td className="tabular">{renderCellText(item.standards?.regular)}</td>
                          <td className="tabular">{renderCellText(item.standards?.altA)}</td>
                          <td className="tabular">{renderCellText(item.standards?.altB)}</td>
                          <td className="tabular">{renderCellText(item.standards?.exempt)}</td>
                          <td>
                            <div className="tabular">
                              {renderCellText(item.standards?.pending)}
                            </div>
                            {item.notes && <p className="cell-note">{item.notes}</p>}
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Mobile Stacked Cards */}
        <div className="mobile-cards-list" aria-label="行動版體位標準卡片列表">
          {filteredItems.length === 0 ? (
            <div className="card empty-state">
              <p>找不到符合目前搜尋或篩選條件的項次。</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ marginTop: '12px' }}
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('全部');
                  setActiveCondition('all');
                }}
              >
                重設篩選條件
              </button>
            </div>
          ) : (
            filteredItems.map((item) => {
              const isPendingOfficial = item.status === 'pending_official_detail';
              return (
                <article key={item.id} className="std-mobile-card">
                  <div className="std-mobile-head">
                    <div>
                      <div className="item-title-text">{item.name}</div>
                      <span className="item-cat-tag">{item.category}</span>
                      {item.verifyNotice && (
                        <div>
                          <span className="verify-pill">
                            <AlertTriangle size={12} aria-hidden="true" />
                            {item.verifyNotice}
                          </span>
                        </div>
                      )}
                    </div>
                    <span className="std-mobile-no tabular">項次 {item.itemNumber}</span>
                  </div>

                  {isPendingOfficial ? (
                    <div className="pending-official-box">
                      <span className="pending-official-badge" style={{ marginTop: 0, marginBottom: '6px' }}>
                        <Clock size={12} aria-hidden="true" />
                        待官方原文補齊
                      </span>
                      <p>
                        {item.notes ||
                          '實務依功能分級、神經電生理、長期追蹤病歷與重大傷病證明審核，請依官方系統補齊或匯入完整 JSON。'}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="std-mobile-rows tabular">
                        <div className="std-mobile-row">
                          <div>
                            <span className="grade-badge grade-regular">
                              <span className="grade-dot" aria-hidden="true" />
                              常備役體位
                            </span>
                          </div>
                          <p className="std-mobile-row-text">
                            {renderCellText(item.standards?.regular)}
                          </p>
                        </div>

                        <div className="std-mobile-row">
                          <div>
                            <span className="grade-badge grade-altA">
                              <span className="grade-dot" aria-hidden="true" />
                              替代役 A 級
                            </span>
                          </div>
                          <p className="std-mobile-row-text">
                            {renderCellText(item.standards?.altA)}
                          </p>
                        </div>

                        <div className="std-mobile-row">
                          <div>
                            <span className="grade-badge grade-altB">
                              <span className="grade-dot" aria-hidden="true" />
                              替代役 B 級
                            </span>
                          </div>
                          <p className="std-mobile-row-text">
                            {renderCellText(item.standards?.altB)}
                          </p>
                        </div>

                        <div className="std-mobile-row">
                          <div>
                            <span className="grade-badge grade-exempt">
                              <span className="grade-dot" aria-hidden="true" />
                              免役體位
                            </span>
                          </div>
                          <p className="std-mobile-row-text">
                            {renderCellText(item.standards?.exempt)}
                          </p>
                        </div>

                        <div className="std-mobile-row">
                          <div>
                            <span className="grade-badge grade-pending">
                              <span className="grade-dot" aria-hidden="true" />
                              體位未定
                            </span>
                          </div>
                          <p className="std-mobile-row-text">
                            {renderCellText(item.standards?.pending)}
                          </p>
                        </div>
                      </div>

                      {item.notes && (
                        <div className="std-mobile-note">
                          <strong>備註：</strong>
                          {item.notes}
                        </div>
                      )}
                    </>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
