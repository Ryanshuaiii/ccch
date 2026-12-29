import { useState, useMemo } from 'react';
import {
  Search,
  X,
  Upload,
  Download,
  RotateCcw,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  XCircle,
  Layers,
  Grid,
  FileText,
  ArrowRight,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import {
  CONDITION_CHIPS,
  CODE_LABELS,
  OFFICIAL_BODY_PARTS_ORDER,
  buildCategoryTree,
  hasActiveStandard,
} from '../utils/standardsUtils';

const EMPTY_ITEMS = [];
const SEARCH_PAGE_SIZE = 24;

const GRADE_TIERS = [
  { key: 'regular', label: '常備役體位' },
  { key: 'altA', label: '替代役體位 A 級' },
  { key: 'altB', label: '替代役體位 B 級' },
  { key: 'exempt', label: '免役體位' },
  { key: 'pending', label: '體位未定' },
];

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
  const [advancedOpen, setAdvancedOpen] = useState(false);

  // Advanced filter states (hidden in collapsible drawer by default)
  const [browseMode, setBrowseMode] = useState('fine'); // 'fine' | 'official'
  const [activeCondition, setActiveCondition] = useState('all');
  const [activeCode, setActiveCode] = useState('all');

  // Progressive cascading selection states (all start null so only Level 1 is shown initially)
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);
  const [selectedBodyPart, setSelectedBodyPart] = useState(null);
  const [selectedItemId, setSelectedItemId] = useState(null);

  // Search pagination
  const [searchLimit, setSearchLimit] = useState(SEARCH_PAGE_SIZE);

  const items = standardsData?.items || EMPTY_ITEMS;
  const taxonomy = standardsData?.taxonomy;
  const totalOfficial = standardsData?.meta?.totalOfficialItems || 193;

  // Apply advanced condition / code filters first so counts across all levels stay accurate
  const baseFilteredItems = useMemo(() => {
    return items.filter((item) => {
      if (activeCode !== 'all' && item.code !== activeCode) return false;
      if (activeCondition !== 'all') {
        if (item.status === 'pending_official_detail') return false;
        if (!hasActiveStandard(item.standards?.[activeCondition])) return false;
      }
      return true;
    });
  }, [items, activeCode, activeCondition]);

  const categoryTree = useMemo(
    () => buildCategoryTree(baseFilteredItems, taxonomy),
    [baseFilteredItems, taxonomy]
  );

  const bodyPartList = useMemo(() => {
    const counts = new Map();
    for (const item of baseFilteredItems) {
      const bp = item.bodyPart || item.category;
      counts.set(bp, (counts.get(bp) || 0) + 1);
    }
    const ordered = [];
    for (const bp of OFFICIAL_BODY_PARTS_ORDER) {
      if (counts.has(bp)) {
        ordered.push({ name: bp, count: counts.get(bp) });
        counts.delete(bp);
      }
    }
    for (const [name, count] of counts.entries()) {
      ordered.push({ name, count });
    }
    return ordered;
  }, [baseFilteredItems]);

  const availableCodes = useMemo(() => {
    const set = new Set();
    for (const item of items) {
      if (item.code) set.add(item.code);
    }
    const order = ['P', 'E', 'H', 'S', 'L', 'U', 'UL'];
    return [...order.filter((c) => set.has(c)), ...[...set].filter((c) => !order.includes(c))];
  }, [items]);

  const confirmedCount = useMemo(
    () => items.filter((i) => i.status === 'confirmed').length,
    [items]
  );

  // Determine whether we are in search-results mode
  const trimmedQuery = searchQuery.trim().toLowerCase();
  const isSearchMode = trimmedQuery.length > 0;

  const searchResults = useMemo(() => {
    if (!isSearchMode) return EMPTY_ITEMS;
    return baseFilteredItems.filter((item) => {
      const haystack = [
        item.itemNumber,
        item.name,
        item.category,
        item.subCategory,
        item.bodyPart,
        item.code,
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
      return haystack.includes(trimmedQuery);
    });
  }, [isSearchMode, baseFilteredItems, trimmedQuery]);

  // Derived active category node & Level 3 item list for cascading browse
  const activeCategoryNode = useMemo(
    () => categoryTree.find((c) => c.category === selectedCategory) || null,
    [categoryTree, selectedCategory]
  );

  const cascadeItems = useMemo(() => {
    if (browseMode === 'fine') {
      if (!selectedCategory || !selectedSubCategory) return EMPTY_ITEMS;
      return baseFilteredItems.filter((item) => {
        if (item.category !== selectedCategory) return false;
        if (selectedSubCategory !== '__ALL_SUB__' && item.subCategory !== selectedSubCategory) {
          return false;
        }
        return true;
      });
    }
    // Official 18 body parts mode (2-level: bodyPart -> items)
    if (!selectedBodyPart) return EMPTY_ITEMS;
    return baseFilteredItems.filter(
      (item) => (item.bodyPart || item.category) === selectedBodyPart
    );
  }, [browseMode, selectedCategory, selectedSubCategory, selectedBodyPart, baseFilteredItems]);

  // Active detail item
  const currentListForDetail = isSearchMode ? searchResults : cascadeItems;
  const selectedItem = useMemo(() => {
    if (selectedItemId) {
      const found = currentListForDetail.find((i) => i.id === selectedItemId);
      if (found) return found;
    }
    // If search narrows down to exactly 1 result, display it automatically
    if (isSearchMode && searchResults.length === 1) {
      return searchResults[0];
    }
    return null;
  }, [selectedItemId, currentListForDetail, isSearchMode, searchResults]);

  const selectedIndex = useMemo(() => {
    if (!selectedItem) return -1;
    return currentListForDetail.findIndex((i) => i.id === selectedItem.id);
  }, [selectedItem, currentListForDetail]);

  // Count active advanced filters for badge indicator
  const activeFilterCount =
    (activeCondition !== 'all' ? 1 : 0) +
    (activeCode !== 'all' ? 1 : 0) +
    (browseMode !== 'fine' ? 1 : 0);

  // Mobile step calculation (1: Level1, 2: Level2, 3: Level3 items, 4: Item detail)
  const mobileStep = useMemo(() => {
    if (selectedItem) return 4;
    if (browseMode === 'fine') {
      if (selectedCategory && selectedSubCategory) return 3;
      if (selectedCategory) return 2;
      return 1;
    }
    if (selectedBodyPart) return 3;
    return 1;
  }, [selectedItem, browseMode, selectedCategory, selectedSubCategory, selectedBodyPart]);

  // Handlers
  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat);
    setSelectedSubCategory(null);
    setSelectedItemId(null);
  };

  const handleSelectSubCategory = (sub) => {
    setSelectedSubCategory(sub);
    setSelectedItemId(null);
  };

  const handleSelectBodyPart = (bp) => {
    setSelectedBodyPart(bp);
    setSelectedItemId(null);
  };

  const handleSelectItem = (item) => {
    setSelectedItemId(item.id);
  };

  const handleSwitchMode = (mode) => {
    setBrowseMode(mode);
    setSelectedCategory(null);
    setSelectedSubCategory(null);
    setSelectedBodyPart(null);
    setSelectedItemId(null);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveCondition('all');
    setActiveCode('all');
    setSelectedCategory(null);
    setSelectedSubCategory(null);
    setSelectedBodyPart(null);
    setSelectedItemId(null);
    setSearchLimit(SEARCH_PAGE_SIZE);
  };

  const handleMobileBack = () => {
    if (mobileStep === 4) {
      setSelectedItemId(null);
    } else if (mobileStep === 3) {
      if (browseMode === 'fine') {
        setSelectedSubCategory(null);
      } else {
        setSelectedBodyPart(null);
      }
    } else if (mobileStep === 2) {
      setSelectedCategory(null);
    }
  };

  const renderClauseText = (text) => {
    const active = hasActiveStandard(text);
    return (
      <div className={`standards-cell-text ${active ? '' : 'cell-inactive'}`}>
        {text || '無體位規範'}
      </div>
    );
  };

  const renderDetailCard = (item, showSiblingNav = true) => {
    if (!item) return null;
    const isPendingOfficial = item.status === 'pending_official_detail';
    const prevItem = selectedIndex > 0 ? currentListForDetail[selectedIndex - 1] : null;
    const nextItem =
      selectedIndex >= 0 && selectedIndex < currentListForDetail.length - 1
        ? currentListForDetail[selectedIndex + 1]
        : null;

    return (
      <article className="card clause-detail-panel" id="clause-detail-panel" aria-live="polite">
        <div className="clause-detail-header">
          <div>
            <div className="detail-modal-meta tabular">
              <span className="std-mobile-no">項次 {item.itemNumber}</span>
              {item.code && (
                <span className="code-badge">
                  {CODE_LABELS[item.code] || `代號 ${item.code}`}
                </span>
              )}
              <span className="item-cat-tag">
                官方部位：{item.bodyPart || item.category}
              </span>
            </div>
            <h3 className="clause-detail-title">{item.name}</h3>
            {item.subCategory && (
              <p className="detail-modal-sub">
                分類路徑：{item.category} › {item.subCategory}
              </p>
            )}
          </div>

          <div className="clause-detail-actions">
            {showSiblingNav && currentListForDetail.length > 1 && (
              <div className="sibling-nav">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  disabled={!prevItem}
                  onClick={() => prevItem && setSelectedItemId(prevItem.id)}
                  aria-label="上一項次"
                >
                  <ChevronLeft size={15} aria-hidden="true" />
                  上一項
                </button>
                <span className="sibling-counter tabular">
                  {selectedIndex + 1} / {currentListForDetail.length}
                </span>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  disabled={!nextItem}
                  onClick={() => nextItem && setSelectedItemId(nextItem.id)}
                  aria-label="下一項次"
                >
                  下一項
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              </div>
            )}
            <button
              type="button"
              id="clause-detail-close"
              className="btn btn-ghost btn-sm"
              onClick={() => setSelectedItemId(null)}
              aria-label="關閉條文詳情"
            >
              <X size={15} aria-hidden="true" />
              收合
            </button>
          </div>
        </div>

        {item.verifyNotice && (
          <div style={{ marginBottom: '12px' }}>
            <span className="verify-pill">
              <AlertTriangle size={13} aria-hidden="true" />
              {item.verifyNotice}
            </span>
          </div>
        )}

        {isPendingOfficial ? (
          <div className="pending-official-box">
            <span className="pending-official-badge" style={{ marginTop: 0, marginBottom: '6px' }}>
              <Clock size={12} aria-hidden="true" />
              待官方原文補齊
            </span>
            <p>{item.notes}</p>
          </div>
        ) : (
          <>
            <div className="clause-tiers-grid tabular">
              {GRADE_TIERS.map((tier) => {
                const val = item.standards?.[tier.key];
                const isActive = hasActiveStandard(val);
                return (
                  <div
                    key={tier.key}
                    className={`clause-tier-card ${isActive ? '' : 'is-empty'}`}
                  >
                    <div className="clause-tier-head">
                      <span className={`grade-badge grade-${tier.key}`}>
                        <span className="grade-dot" aria-hidden="true" />
                        {tier.label}
                      </span>
                    </div>
                    <div className="clause-tier-body">{renderClauseText(val)}</div>
                  </div>
                );
              })}
            </div>

            {item.notes && (
              <div className="detail-notes-box" style={{ marginTop: '14px' }}>
                <strong style={{ display: 'block', marginBottom: '6px', color: 'var(--text-primary)' }}>
                  法規備考
                </strong>
                <div className="standards-cell-text">{item.notes}</div>
              </div>
            )}
          </>
        )}
      </article>
    );
  };

  return (
    <section className="section" id="standards" aria-labelledby="standards-heading">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-eyebrow">COMPLETE 193 STANDARDS EXPLORER</p>
            <h2 className="section-title" id="standards-heading">
              體位區分標準總表
            </h2>
            <p className="section-desc tabular">
              完整收錄 {confirmedCount} / {totalOfficial} 項次。請從下方依序點選「身體系統 → 細項分類 → 項目」查看條文，或直接輸入關鍵字搜尋。
            </p>
          </div>
        </div>

        {/* Clean Minimal Top Bar: Search + Collapsible Advanced Filter/JSON Button */}
        <div className="card standards-topbar">
          <div className="search-manage-row">
            <div className="search-box" style={{ maxWidth: 'none' }}>
              <Search size={17} className="search-icon" aria-hidden="true" />
              <input
                id="standards-search-input"
                type="search"
                className="search-input"
                placeholder="直接搜尋項次、疾病或別名（例如：扁平足、163、前十字韌帶、氣喘、睡眠呼吸中止）"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchLimit(SEARCH_PAGE_SIZE);
                  setSelectedItemId(null);
                }}
                aria-label="搜尋體位區分標準"
              />
              {searchQuery && (
                <button
                  type="button"
                  id="standards-search-clear"
                  className="search-clear-btn"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedItemId(null);
                  }}
                  aria-label="清除搜尋文字"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <button
              type="button"
              id="toggle-advanced-panel-btn"
              className={`btn btn-secondary btn-sm ${advancedOpen || activeFilterCount > 0 ? 'btn-active-filter' : ''}`}
              onClick={() => setAdvancedOpen((prev) => !prev)}
              aria-expanded={advancedOpen}
            >
              <SlidersHorizontal size={15} aria-hidden="true" />
              進階篩選與 JSON
              {activeFilterCount > 0 && (
                <span className="filter-count-dot tabular">{activeFilterCount}</span>
              )}
            </button>
          </div>

          {/* Collapsible Advanced Filters & JSON Drawer */}
          {advancedOpen && (
            <div className="advanced-drawer" id="advanced-filter-drawer">
              <div className="advanced-row">
                <span className="advanced-label">分類方式</span>
                <div className="view-mode-switch" role="group" aria-label="分類檢視模式">
                  <button
                    type="button"
                    id="mode-fine-taxonomy"
                    className={`mode-btn ${browseMode === 'fine' ? 'active' : ''}`}
                    onClick={() => handleSwitchMode('fine')}
                  >
                    <Layers size={14} aria-hidden="true" />
                    專科細項分類（12 大類 × 細項）
                  </button>
                  <button
                    type="button"
                    id="mode-official-bodyparts"
                    className={`mode-btn ${browseMode === 'official' ? 'active' : ''}`}
                    onClick={() => handleSwitchMode('official')}
                  >
                    <Grid size={14} aria-hidden="true" />
                    官方部位分類（{bodyPartList.length} 部位）
                  </button>
                </div>
              </div>

              <div className="advanced-row">
                <span className="advanced-label">體位條件</span>
                <div className="chip-group" role="group" aria-label="體位條件篩選">
                  {CONDITION_CHIPS.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      id={`condition-chip-${chip.id}`}
                      className={`filter-chip ${activeCondition === chip.id ? 'active' : ''}`}
                      aria-pressed={activeCondition === chip.id}
                      onClick={() => {
                        setActiveCondition(chip.id);
                        setSelectedCategory(null);
                        setSelectedSubCategory(null);
                        setSelectedBodyPart(null);
                        setSelectedItemId(null);
                      }}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="advanced-row">
                <span className="advanced-label">體檢代號</span>
                <div className="chip-group">
                  <select
                    id="standards-code-select"
                    className="code-select"
                    value={activeCode}
                    onChange={(e) => {
                      setActiveCode(e.target.value);
                      setSelectedCategory(null);
                      setSelectedSubCategory(null);
                      setSelectedBodyPart(null);
                      setSelectedItemId(null);
                    }}
                    aria-label="依體檢代號篩選"
                  >
                    <option value="all">全部體檢代號</option>
                    {availableCodes.map((code) => (
                      <option key={code} value={code}>
                        {CODE_LABELS[code] || `代號 ${code}`}
                      </option>
                    ))}
                  </select>

                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      id="standards-clear-filters-btn"
                      className="note-toggle-btn"
                      onClick={handleResetFilters}
                    >
                      重設全部條件
                    </button>
                  )}
                </div>
              </div>

              <div className="advanced-row advanced-row-json">
                <span className="advanced-label">資料管理</span>
                <div className="data-actions">
                  <button
                    type="button"
                    id="export-json-btn"
                    className="btn btn-secondary btn-sm"
                    onClick={onExportJson}
                  >
                    <Download size={14} aria-hidden="true" />
                    匯出完整 JSON
                  </button>
                  <button
                    type="button"
                    id="import-json-btn"
                    className="btn btn-primary btn-sm"
                    onClick={onTriggerImport}
                  >
                    <Upload size={14} aria-hidden="true" />
                    匯入官方 JSON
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
            </div>
          )}

          {/* Active filter summary pills when drawer is collapsed */}
          {!advancedOpen && (activeCondition !== 'all' || activeCode !== 'all') && (
            <div className="active-filter-strip">
              <span className="active-filter-label">已套用篩選：</span>
              {activeCondition !== 'all' && (
                <span className="active-filter-pill">
                  {CONDITION_CHIPS.find((c) => c.id === activeCondition)?.label}
                </span>
              )}
              {activeCode !== 'all' && (
                <span className="active-filter-pill">
                  {CODE_LABELS[activeCode] || `代號 ${activeCode}`}
                </span>
              )}
              <span className="result-meta-count tabular">
                （符合 {baseFilteredItems.length} 筆）
              </span>
              <button
                type="button"
                className="note-toggle-btn"
                onClick={handleResetFilters}
              >
                清除
              </button>
            </div>
          )}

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
        </div>

        {/* ==================== MODE A: SEARCH RESULTS ==================== */}
        {isSearchMode ? (
          <div className="search-results-section" aria-label="搜尋結果">
            <div className="search-results-bar">
              <span className="result-meta-count tabular" id="standards-filter-count">
                搜尋「{searchQuery.trim()}」找到 <strong>{searchResults.length}</strong> 筆符合項次
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedItemId(null);
                }}
              >
                返回階層分類瀏覽
              </button>
            </div>

            {searchResults.length === 0 ? (
              <div className="card empty-state">
                <p>找不到符合「{searchQuery.trim()}」的項次，請嘗試其他疾病名稱或項次編號。</p>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ marginTop: '12px' }}
                  onClick={handleResetFilters}
                >
                  清除搜尋與篩選
                </button>
              </div>
            ) : (
              <>
                <div className="card search-list-card">
                  {searchResults.slice(0, searchLimit).map((item) => {
                    const isSelected = selectedItem?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`search-list-row ${isSelected ? 'selected' : ''}`}
                        onClick={() => handleSelectItem(item)}
                      >
                        <div className="search-list-left">
                          <span className="cascade-item-num tabular">#{item.itemNumber}</span>
                          <div>
                            <div className="cascade-item-name">{item.name}</div>
                            <div className="cascade-item-path">
                              {item.category}
                              {item.subCategory ? ` › ${item.subCategory}` : ''}
                              {item.code ? ` · ${item.code}` : ''}
                            </div>
                          </div>
                        </div>
                        <span className="search-row-action">
                          {isSelected ? '檢視中' : '查看條文'}
                          <ChevronRight size={16} aria-hidden="true" />
                        </span>
                      </button>
                    );
                  })}
                </div>

                {searchLimit < searchResults.length && (
                  <div className="load-more-bar">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setSearchLimit((prev) => prev + SEARCH_PAGE_SIZE)}
                    >
                      顯示更多結果（尚餘 {searchResults.length - searchLimit} 筆）
                    </button>
                  </div>
                )}

                {selectedItem && renderDetailCard(selectedItem, true)}
              </>
            )}
          </div>
        ) : (
          /* ==================== MODE B: PROGRESSIVE CASCADING EXPLORER ==================== */
          <>
            {/* Breadcrumb bar (always clean & helpful on both desktop and mobile) */}
            {(selectedCategory || selectedBodyPart || selectedItem) && (
              <nav className="cascade-breadcrumb" aria-label="目前分類路徑">
                <button
                  type="button"
                  className="crumb-btn"
                  onClick={() => {
                    setSelectedCategory(null);
                    setSelectedSubCategory(null);
                    setSelectedBodyPart(null);
                    setSelectedItemId(null);
                  }}
                >
                  {browseMode === 'fine' ? '全部系統' : '全部部位'}
                </button>

                {browseMode === 'fine' && selectedCategory && (
                  <>
                    <ChevronRight size={14} className="crumb-sep" aria-hidden="true" />
                    <button
                      type="button"
                      className={`crumb-btn ${!selectedSubCategory ? 'current' : ''}`}
                      onClick={() => {
                        setSelectedSubCategory(null);
                        setSelectedItemId(null);
                      }}
                    >
                      {selectedCategory}
                    </button>
                  </>
                )}

                {browseMode === 'fine' && selectedSubCategory && (
                  <>
                    <ChevronRight size={14} className="crumb-sep" aria-hidden="true" />
                    <button
                      type="button"
                      className={`crumb-btn ${!selectedItem ? 'current' : ''}`}
                      onClick={() => setSelectedItemId(null)}
                    >
                      {selectedSubCategory === '__ALL_SUB__' ? '全部細項' : selectedSubCategory}
                    </button>
                  </>
                )}

                {browseMode === 'official' && selectedBodyPart && (
                  <>
                    <ChevronRight size={14} className="crumb-sep" aria-hidden="true" />
                    <button
                      type="button"
                      className={`crumb-btn ${!selectedItem ? 'current' : ''}`}
                      onClick={() => setSelectedItemId(null)}
                    >
                      {selectedBodyPart}
                    </button>
                  </>
                )}

                {selectedItem && (
                  <>
                    <ChevronRight size={14} className="crumb-sep" aria-hidden="true" />
                    <span className="crumb-current tabular">
                      #{selectedItem.itemNumber} {selectedItem.name}
                    </span>
                  </>
                )}
              </nav>
            )}

            {/* Mobile Back Button (shown only on mobile when step > 1) */}
            {mobileStep > 1 && (
              <div className="mobile-drill-nav">
                <button
                  type="button"
                  id="mobile-drill-back-btn"
                  className="btn btn-secondary btn-sm"
                  onClick={handleMobileBack}
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                  返回上一層
                </button>
                <span className="mobile-step-indicator tabular">
                  步驟 {mobileStep} / {browseMode === 'fine' ? 4 : 3}
                </span>
              </div>
            )}

            {/* Cascading Columns Container */}
            <div
              className={`cascade-board ${browseMode === 'official' ? 'two-level' : 'three-level'} mobile-step-${mobileStep}`}
              id="cascade-explorer-board"
            >
              {/* COLUMN 1: Level 1 (12 Major Systems OR 18 Official Body Parts) */}
              <div className="card cascade-col cascade-col-1" aria-label="第一層分類列表">
                <div className="cascade-col-head">
                  <span className="cascade-step-badge tabular">1</span>
                  <h3 className="cascade-col-title">
                    {browseMode === 'fine' ? '選擇身體系統大類' : '選擇官方部位'}
                  </h3>
                  <span className="cascade-col-count tabular">
                    {browseMode === 'fine' ? `${categoryTree.length} 類` : `${bodyPartList.length} 部位`}
                  </span>
                </div>

                <div className="cascade-list" role="listbox" aria-label="第一層分類">
                  {browseMode === 'fine' ? (
                    categoryTree.length === 0 ? (
                      <div className="cascade-empty-inline">目前篩選條件下無相符系統</div>
                    ) : (
                      categoryTree.map((group) => {
                        const isSelected = selectedCategory === group.category;
                        return (
                          <button
                            key={group.category}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            className={`cascade-option ${isSelected ? 'selected' : ''}`}
                            onClick={() => handleSelectCategory(group.category)}
                          >
                            <span className="cascade-option-label">{group.category}</span>
                            <span className="cascade-option-meta tabular">
                              {group.count}
                              <ChevronRight size={15} aria-hidden="true" />
                            </span>
                          </button>
                        );
                      })
                    )
                  ) : bodyPartList.length === 0 ? (
                    <div className="cascade-empty-inline">目前篩選條件下無相符部位</div>
                  ) : (
                    bodyPartList.map((bp) => {
                      const isSelected = selectedBodyPart === bp.name;
                      return (
                        <button
                          key={bp.name}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          className={`cascade-option ${isSelected ? 'selected' : ''}`}
                          onClick={() => handleSelectBodyPart(bp.name)}
                        >
                          <span className="cascade-option-label">{bp.name}</span>
                          <span className="cascade-option-meta tabular">
                            {bp.count}
                            <ChevronRight size={15} aria-hidden="true" />
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* COLUMN 2: Level 2 Subcategories (Only in 'fine' mode, appears after selecting Level 1!) */}
              {browseMode === 'fine' && (
                selectedCategory && activeCategoryNode ? (
                  <div className="card cascade-col cascade-col-2" aria-label="第二層細項子分類列表">
                    <div className="cascade-col-head">
                      <span className="cascade-step-badge tabular">2</span>
                      <h3 className="cascade-col-title">{activeCategoryNode.category}・細項</h3>
                      <span className="cascade-col-count tabular">
                        {activeCategoryNode.subCategories.length} 細項
                      </span>
                    </div>

                    <div className="cascade-list" role="listbox" aria-label="細項子分類">
                      {activeCategoryNode.subCategories.map((sub) => {
                        const isSelected = selectedSubCategory === sub.name;
                        return (
                          <button
                            key={sub.name}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            className={`cascade-option ${isSelected ? 'selected' : ''}`}
                            onClick={() => handleSelectSubCategory(sub.name)}
                          >
                            <span className="cascade-option-label">{sub.name}</span>
                            <span className="cascade-option-meta tabular">
                              {sub.count}
                              <ChevronRight size={15} aria-hidden="true" />
                            </span>
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        role="option"
                        aria-selected={selectedSubCategory === '__ALL_SUB__'}
                        className={`cascade-option cascade-option-all ${
                          selectedSubCategory === '__ALL_SUB__' ? 'selected' : ''
                        }`}
                        onClick={() => handleSelectSubCategory('__ALL_SUB__')}
                      >
                        <span className="cascade-option-label">查看本系統全部項目</span>
                        <span className="cascade-option-meta tabular">
                          {activeCategoryNode.count}
                          <ChevronRight size={15} aria-hidden="true" />
                        </span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="cascade-placeholder cascade-col-2" aria-hidden="true">
                    <div className="cascade-placeholder-inner">
                      <ArrowRight size={22} style={{ color: 'var(--text-muted)' }} />
                      <p className="cascade-placeholder-title">先點選左側系統大類</p>
                      <p className="cascade-placeholder-desc">
                        點選任一身體系統後，此處才會展開該系統的專科細項分類，接著再出現對應的條文項目。
                      </p>
                    </div>
                  </div>
                )
              )}

              {/* COLUMN 3: Level 3 Items (Appears ONLY after selecting Level 2 subcategory / official body part!) */}
              {(browseMode === 'fine' && selectedCategory && selectedSubCategory) ||
              (browseMode === 'official' && selectedBodyPart) ? (
                <div className="card cascade-col cascade-col-3" aria-label="第三層疾病與項次列表">
                  <div className="cascade-col-head">
                    <span className="cascade-step-badge tabular">
                      {browseMode === 'fine' ? '3' : '2'}
                    </span>
                    <h3 className="cascade-col-title">
                      {browseMode === 'fine'
                        ? selectedSubCategory === '__ALL_SUB__'
                          ? `${selectedCategory}・全部項目`
                          : selectedSubCategory
                        : `${selectedBodyPart}・項目列表`}
                    </h3>
                    <span className="cascade-col-count tabular">{cascadeItems.length} 項</span>
                  </div>

                  <div className="cascade-list" role="listbox" aria-label="疾病與項次列表">
                    {cascadeItems.map((item) => {
                      const isSelected = selectedItem?.id === item.id;
                      const hasExempt = hasActiveStandard(item.standards?.exempt);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          className={`cascade-option cascade-item-option ${isSelected ? 'selected' : ''}`}
                          onClick={() => handleSelectItem(item)}
                        >
                          <div className="cascade-item-main">
                            <span className="cascade-item-num tabular">#{item.itemNumber}</span>
                            <span className="cascade-option-label">{item.name}</span>
                          </div>
                          <span className="cascade-option-meta">
                            {hasExempt && <span className="mini-exempt-dot" title="含免役條款" />}
                            {item.code && <span className="mini-code-tag">{item.code}</span>}
                            <ChevronRight size={15} aria-hidden="true" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* Only show Column 3 prompt on desktop when Level 1 is already selected (or in official mode before selection) */
                ((browseMode === 'fine' && selectedCategory) || browseMode === 'official') && (
                  <div className="cascade-placeholder cascade-col-3" aria-hidden="true">
                    <div className="cascade-placeholder-inner">
                      <FileText size={22} style={{ color: 'var(--text-muted)' }} />
                      <p className="cascade-placeholder-title">
                        {browseMode === 'fine' ? '接著點選左側細項分類' : '先點選左側官方部位'}
                      </p>
                      <p className="cascade-placeholder-desc">
                        點選後將列出該分類下的所有項次，點任一項次即可閱讀完整五級體位標準與備考。
                      </p>
                    </div>
                  </div>
                )
              )}
            </div>

            {/* Selected Item Full 5-Tier Clause Panel */}
            {selectedItem && (
              <div className="cascade-detail-wrap">{renderDetailCard(selectedItem, true)}</div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
