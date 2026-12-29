import { useState, useMemo, useEffect } from 'react';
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
  Layers,
  Grid,
  ChevronDown,
  ChevronUp,
  FileText,
  Sparkles,
} from 'lucide-react';
import {
  CONDITION_CHIPS,
  CODE_LABELS,
  OFFICIAL_BODY_PARTS_ORDER,
  POPULAR_SEARCHES,
  buildCategoryTree,
  hasActiveStandard,
} from '../utils/standardsUtils';

const EMPTY_ITEMS = [];
const INITIAL_PAGE_SIZE = 25;
const LOAD_MORE_STEP = 30;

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
  const [browseMode, setBrowseMode] = useState('fine'); // 'fine' (12 systems x 46 subcats) | 'official' (18 body parts)
  const [activeCategory, setActiveCategory] = useState('全部');
  const [activeSubCategory, setActiveSubCategory] = useState('全部子類');
  const [activeBodyPart, setActiveBodyPart] = useState('全部部位');
  const [activeCondition, setActiveCondition] = useState('all');
  const [activeCode, setActiveCode] = useState('all');
  const [showAllSubMatrix, setShowAllSubMatrix] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(INITIAL_PAGE_SIZE);
  const [expandedNotesMap, setExpandedNotesMap] = useState({});
  const [selectedItem, setSelectedItem] = useState(null);

  const items = standardsData?.items || EMPTY_ITEMS;
  const taxonomy = standardsData?.taxonomy;
  const totalOfficial = standardsData?.meta?.totalOfficialItems || 193;

  // Build 2-level category tree (12 major categories x 46 subcategories)
  const categoryTree = useMemo(() => buildCategoryTree(items, taxonomy), [items, taxonomy]);

  const totalSubCategoryCount = useMemo(
    () => categoryTree.reduce((acc, c) => acc + c.subCategories.length, 0),
    [categoryTree]
  );

  // Active category node (to display its subcategories)
  const activeCategoryNode = useMemo(
    () => categoryTree.find((c) => c.category === activeCategory) || null,
    [categoryTree, activeCategory]
  );

  // Official body part list (matching Taipei 兵GO! 部位 grouping)
  const bodyPartStats = useMemo(() => {
    const counts = new Map();
    for (const item of items) {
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
  }, [items]);

  // Available exam codes
  const availableCodes = useMemo(() => {
    const set = new Set();
    for (const item of items) {
      if (item.code) set.add(item.code);
    }
    const order = ['P', 'E', 'H', 'S', 'L', 'U', 'UL'];
    return [...order.filter((c) => set.has(c)), ...[...set].filter((c) => !order.includes(c))];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      if (browseMode === 'fine') {
        if (activeCategory !== '全部' && item.category !== activeCategory) {
          return false;
        }
        if (activeSubCategory !== '全部子類' && item.subCategory !== activeSubCategory) {
          return false;
        }
      } else if (activeBodyPart !== '全部部位') {
        const bp = item.bodyPart || item.category;
        if (bp !== activeBodyPart) return false;
      }

      if (activeCode !== 'all' && item.code !== activeCode) {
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
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [
    items,
    browseMode,
    activeCategory,
    activeSubCategory,
    activeBodyPart,
    activeCondition,
    activeCode,
    searchQuery,
  ]);

  const confirmedCount = useMemo(
    () => items.filter((i) => i.status === 'confirmed').length,
    [items]
  );

  // Close detail modal on Escape
  useEffect(() => {
    if (!selectedItem) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedItem]);

  const isNarrowFiltered =
    searchQuery.trim() !== '' ||
    (browseMode === 'fine' && activeCategory !== '全部') ||
    (browseMode === 'official' && activeBodyPart !== '全部部位') ||
    activeCondition !== 'all' ||
    activeCode !== 'all';

  const displayedItems = isNarrowFiltered
    ? filteredItems
    : filteredItems.slice(0, visibleLimit);

  const hasMore = !isNarrowFiltered && visibleLimit < filteredItems.length;

  const handleSelectCategory = (cat) => {
    setActiveCategory(cat);
    setActiveSubCategory('全部子類');
    setShowAllSubMatrix(false);
    setVisibleLimit(INITIAL_PAGE_SIZE);
  };

  const handleJumpSubCategory = (cat, sub) => {
    setBrowseMode('fine');
    setActiveCategory(cat);
    setActiveSubCategory(sub);
    setShowAllSubMatrix(false);
    setVisibleLimit(INITIAL_PAGE_SIZE);
  };

  const handleResetAllFilters = () => {
    setSearchQuery('');
    setActiveCategory('全部');
    setActiveSubCategory('全部子類');
    setActiveBodyPart('全部部位');
    setActiveCondition('all');
    setActiveCode('all');
    setVisibleLimit(INITIAL_PAGE_SIZE);
  };

  const toggleNoteExpand = (id) => {
    setExpandedNotesMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderCellText = (text) => {
    const active = hasActiveStandard(text);
    return (
      <div className={`standards-cell-text ${active ? '' : 'cell-inactive'}`}>
        {text || '無體位規範'}
      </div>
    );
  };

  const renderNotesCell = (item) => {
    if (!item.notes) return null;
    const isLong = item.notes.length > 90;
    const isExpanded = Boolean(expandedNotesMap[item.id]);
    const shown = isLong && !isExpanded ? `${item.notes.slice(0, 88)}…` : item.notes;

    return (
      <div className="cell-note">
        <span className="standards-cell-text">{shown}</span>
        {isLong && (
          <button
            type="button"
            className="note-toggle-btn"
            onClick={() => toggleNoteExpand(item.id)}
          >
            {isExpanded ? '收合備考' : '展開完整備考'}
          </button>
        )}
      </div>
    );
  };

  return (
    <section className="section" id="standards" aria-labelledby="standards-heading">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-eyebrow">COMPLETE 193 STANDARDS DIRECTORY</p>
            <h2 className="section-title" id="standards-heading">
              體位區分標準總表（細項分類查詢）
            </h2>
            <p className="section-desc tabular">
              已收錄 {confirmedCount} / {totalOfficial} 項次，細分為 {categoryTree.length} 大生理系統、
              {totalSubCategoryCount} 個專科細項子分類（並可切換「官方 18 部位檢視」對應臺北市兵役局「兵GO!」分類）。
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
                placeholder="搜尋項次、疾病、別名或條文（如：扁平足、163、十字韌帶、二尖瓣、AHI、癲癇）"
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
                匯出 JSON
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

          {/* Popular Quick Searches */}
          <div className="quick-search-row" aria-label="熱門查詢關鍵字">
            <span className="quick-search-label">
              <Sparkles size={13} aria-hidden="true" />
              熱門快查：
            </span>
            {POPULAR_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                className={`quick-tag ${searchQuery === term ? 'active' : ''}`}
                onClick={() => {
                  if (searchQuery === term) {
                    setSearchQuery('');
                  } else {
                    setSearchQuery(term);
                    setActiveCategory('全部');
                    setActiveSubCategory('全部子類');
                    setActiveBodyPart('全部部位');
                  }
                }}
              >
                {term}
              </button>
            ))}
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

          {/* Browse Mode Switcher + Subcategory Directory Toggle */}
          <div className="browse-mode-bar">
            <div className="view-mode-switch" role="group" aria-label="分類檢視模式">
              <button
                type="button"
                id="mode-fine-taxonomy"
                className={`mode-btn ${browseMode === 'fine' ? 'active' : ''}`}
                onClick={() => setBrowseMode('fine')}
              >
                <Layers size={14} aria-hidden="true" />
                專科細項分類（{categoryTree.length} 大類 × {totalSubCategoryCount} 細類）
              </button>
              <button
                type="button"
                id="mode-official-bodyparts"
                className={`mode-btn ${browseMode === 'official' ? 'active' : ''}`}
                onClick={() => {
                  setBrowseMode('official');
                  setShowAllSubMatrix(false);
                }}
              >
                <Grid size={14} aria-hidden="true" />
                官方部位分類（{bodyPartStats.length} 部位）
              </button>
            </div>

            {browseMode === 'fine' && (
              <button
                type="button"
                id="toggle-subcat-matrix-btn"
                className="btn btn-ghost btn-sm"
                onClick={() => setShowAllSubMatrix((prev) => !prev)}
                aria-expanded={showAllSubMatrix}
              >
                {showAllSubMatrix ? (
                  <>
                    <ChevronUp size={14} aria-hidden="true" />
                    收合全部分類索引
                  </>
                ) : (
                  <>
                    <ChevronDown size={14} aria-hidden="true" />
                    展開全部 {totalSubCategoryCount} 項細分類目錄
                  </>
                )}
              </button>
            )}
          </div>

          {/* Expandable Full 2-Level Directory Matrix */}
          {browseMode === 'fine' && showAllSubMatrix && (
            <div className="subcat-matrix" aria-label="全部 12 大系統與細項分類目錄">
              {categoryTree.map((group) => (
                <div key={group.category} className="subcat-matrix-group">
                  <button
                    type="button"
                    className="subcat-matrix-heading"
                    onClick={() => handleSelectCategory(group.category)}
                  >
                    <span>{group.category}</span>
                    <span className="tabular">({group.count})</span>
                  </button>
                  <div className="subcat-matrix-pills">
                    {group.subCategories.map((sub) => (
                      <button
                        key={sub.name}
                        type="button"
                        className={`subcat-pill ${
                          activeCategory === group.category && activeSubCategory === sub.name
                            ? 'active'
                            : ''
                        }`}
                        onClick={() => handleJumpSubCategory(group.category, sub.name)}
                      >
                        <span>{sub.name}</span>
                        <span className="cat-count tabular">({sub.count})</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Level 1 Tabs: Fine Taxonomy (12 Major Systems) OR Official Body Parts (18) */}
          {browseMode === 'fine' ? (
            <>
              <div className="category-tabs" role="tablist" aria-label="第一層：生理系統大分類">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === '全部'}
                  className={`cat-tab ${activeCategory === '全部' ? 'active' : ''}`}
                  onClick={() => handleSelectCategory('全部')}
                >
                  <span>全部系統</span>
                  <span className="cat-count tabular">({items.length})</span>
                </button>
                {categoryTree.map((group) => (
                  <button
                    key={group.category}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === group.category}
                    className={`cat-tab ${activeCategory === group.category ? 'active' : ''}`}
                    onClick={() => handleSelectCategory(group.category)}
                  >
                    <span>{group.category}</span>
                    <span className="cat-count tabular">({group.count})</span>
                  </button>
                ))}
              </div>

              {/* Level 2 Subcategory Tray when a Major Category is chosen */}
              {activeCategoryNode && activeCategoryNode.subCategories.length > 0 && (
                <div className="subcat-tray" role="group" aria-label="第二層：專科細項子分類">
                  <span className="subcat-tray-label">
                    「{activeCategoryNode.category}」細項子分類：
                  </span>
                  <div className="subcat-pills-wrap">
                    <button
                      type="button"
                      className={`subcat-pill ${activeSubCategory === '全部子類' ? 'active' : ''}`}
                      onClick={() => setActiveSubCategory('全部子類')}
                    >
                      <span>全部細項</span>
                      <span className="cat-count tabular">({activeCategoryNode.count})</span>
                    </button>
                    {activeCategoryNode.subCategories.map((sub) => (
                      <button
                        key={sub.name}
                        type="button"
                        className={`subcat-pill ${activeSubCategory === sub.name ? 'active' : ''}`}
                        onClick={() => setActiveSubCategory(sub.name)}
                      >
                        <span>{sub.name}</span>
                        <span className="cat-count tabular">({sub.count})</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="category-tabs" role="tablist" aria-label="官方 18 部位分類">
              <button
                type="button"
                role="tab"
                aria-selected={activeBodyPart === '全部部位'}
                className={`cat-tab ${activeBodyPart === '全部部位' ? 'active' : ''}`}
                onClick={() => setActiveBodyPart('全部部位')}
              >
                <span>全部部位</span>
                <span className="cat-count tabular">({items.length})</span>
              </button>
              {bodyPartStats.map((bp) => (
                <button
                  key={bp.name}
                  type="button"
                  role="tab"
                  aria-selected={activeBodyPart === bp.name}
                  className={`cat-tab ${activeBodyPart === bp.name ? 'active' : ''}`}
                  onClick={() => setActiveBodyPart(bp.name)}
                >
                  <span>{bp.name}</span>
                  <span className="cat-count tabular">({bp.count})</span>
                </button>
              ))}
            </div>
          )}

          {/* Condition Filter Chips + Exam Code Filter */}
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

              {availableCodes.length > 0 && (
                <select
                  id="standards-code-select"
                  className="code-select"
                  value={activeCode}
                  onChange={(e) => setActiveCode(e.target.value)}
                  aria-label="依體檢代號篩選"
                >
                  <option value="all">全部體檢代號</option>
                  {availableCodes.map((code) => (
                    <option key={code} value={code}>
                      {CODE_LABELS[code] || `代號 ${code}`}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="result-meta-right">
              <span className="result-meta-count tabular" id="standards-filter-count">
                符合 {filteredItems.length} / {items.length} 筆
                {hasMore ? `（目前顯示前 ${displayedItems.length} 筆）` : ''}
              </span>
              {isNarrowFiltered && (
                <button
                  type="button"
                  id="standards-clear-filters-btn"
                  className="note-toggle-btn"
                  onClick={handleResetAllFilters}
                >
                  重設篩選
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Desktop Multi-Column Table */}
        <div className="desktop-table-wrap">
          {displayedItems.length === 0 ? (
            <div className="empty-state">
              <p>找不到符合目前搜尋或篩選條件的項次。</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ marginTop: '12px' }}
                onClick={handleResetAllFilters}
              >
                重設篩選條件
              </button>
            </div>
          ) : (
            <table className="standards-table">
              <thead>
                <tr>
                  <th>項次</th>
                  <th>項目與細分類</th>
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
                      體位未定與備考
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {displayedItems.map((item) => {
                  const isPendingOfficial = item.status === 'pending_official_detail';
                  return (
                    <tr
                      key={item.id}
                      className={isPendingOfficial ? 'row-pending-official' : ''}
                    >
                      <td className="col-item-no tabular">
                        <div>#{item.itemNumber}</div>
                        {item.code && (
                          <span className="code-badge" title={CODE_LABELS[item.code] || item.code}>
                            {item.code}
                          </span>
                        )}
                      </td>
                      <td className="col-name">
                        <div className="item-title-text">{item.name}</div>
                        <div className="item-tags-wrap">
                          {item.subCategory && (
                            <span className="item-subcat-tag">{item.subCategory}</span>
                          )}
                          <span className="item-cat-tag">
                            {item.bodyPart || item.category}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="detail-open-btn"
                          onClick={() => setSelectedItem(item)}
                        >
                          <FileText size={12} aria-hidden="true" />
                          完整條文卡
                        </button>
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
                            {renderNotesCell(item)}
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
          {displayedItems.length === 0 ? (
            <div className="card empty-state">
              <p>找不到符合目前搜尋或篩選條件的項次。</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ marginTop: '12px' }}
                onClick={handleResetAllFilters}
              >
                重設篩選條件
              </button>
            </div>
          ) : (
            displayedItems.map((item) => {
              const isPendingOfficial = item.status === 'pending_official_detail';
              return (
                <article key={item.id} className="std-mobile-card">
                  <div className="std-mobile-head">
                    <div>
                      <div className="item-title-text">{item.name}</div>
                      <div className="item-tags-wrap">
                        {item.subCategory && (
                          <span className="item-subcat-tag">{item.subCategory}</span>
                        )}
                        <span className="item-cat-tag">
                          {item.bodyPart || item.category}
                          {item.code ? ` · ${item.code}` : ''}
                        </span>
                      </div>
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
                      <span
                        className="pending-official-badge"
                        style={{ marginTop: 0, marginBottom: '6px' }}
                      >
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
                        {[
                          { key: 'regular', label: '常備役體位' },
                          { key: 'altA', label: '替代役 A 級' },
                          { key: 'altB', label: '替代役 B 級' },
                          { key: 'exempt', label: '免役體位' },
                          { key: 'pending', label: '體位未定' },
                        ].map((tier) => (
                          <div key={tier.key} className="std-mobile-row">
                            <div>
                              <span className={`grade-badge grade-${tier.key}`}>
                                <span className="grade-dot" aria-hidden="true" />
                                {tier.label}
                              </span>
                            </div>
                            <div className="std-mobile-row-text">
                              {renderCellText(item.standards?.[tier.key])}
                            </div>
                          </div>
                        ))}
                      </div>

                      {item.notes && (
                        <div className="std-mobile-note">
                          <strong>備考：</strong>
                          {renderNotesCell(item)}
                        </div>
                      )}

                      <div style={{ marginTop: '10px', textAlign: 'right' }}>
                        <button
                          type="button"
                          className="detail-open-btn"
                          onClick={() => setSelectedItem(item)}
                        >
                          <FileText size={12} aria-hidden="true" />
                          開啟完整條文卡
                        </button>
                      </div>
                    </>
                  )}
                </article>
              );
            })
          )}
        </div>

        {/* Load More Bar when browsing All 193 items */}
        {hasMore && (
          <div className="load-more-bar">
            <button
              type="button"
              id="standards-load-more-btn"
              className="btn btn-secondary"
              onClick={() => setVisibleLimit((prev) => prev + LOAD_MORE_STEP)}
            >
              載入更多（再顯示 {Math.min(LOAD_MORE_STEP, filteredItems.length - visibleLimit)} 筆）
            </button>
            <button
              type="button"
              id="standards-show-all-btn"
              className="btn btn-ghost"
              onClick={() => setVisibleLimit(filteredItems.length)}
            >
              一次展開全部 {filteredItems.length} 筆
            </button>
          </div>
        )}
      </div>

      {/* Full Clause Detail Modal */}
      {selectedItem && (
        <div
          className="detail-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedItem(null);
          }}
        >
          <div className="detail-modal">
            <div className="detail-modal-head">
              <div>
                <div className="detail-modal-meta tabular">
                  <span className="std-mobile-no">項次 {selectedItem.itemNumber}</span>
                  {selectedItem.code && (
                    <span className="code-badge">
                      {CODE_LABELS[selectedItem.code] || `代號 ${selectedItem.code}`}
                    </span>
                  )}
                  <span className="item-cat-tag">
                    官方部位：{selectedItem.bodyPart || selectedItem.category}
                  </span>
                </div>
                <h3 id="detail-modal-title" className="detail-modal-title">
                  {selectedItem.name}
                </h3>
                {selectedItem.subCategory && (
                  <p className="detail-modal-sub">
                    分類：{selectedItem.category} › {selectedItem.subCategory}
                  </p>
                )}
              </div>
              <button
                type="button"
                id="detail-modal-close"
                className="mobile-menu-btn"
                style={{ display: 'inline-flex' }}
                onClick={() => setSelectedItem(null)}
                aria-label="關閉條文視窗"
              >
                <X size={18} />
              </button>
            </div>

            <div className="detail-modal-body tabular">
              {[
                { key: 'regular', label: '常備役體位' },
                { key: 'altA', label: '替代役體位 A 級' },
                { key: 'altB', label: '替代役體位 B 級' },
                { key: 'exempt', label: '免役體位' },
                { key: 'pending', label: '體位未定' },
              ].map((tier) => (
                <div key={tier.key} className="detail-tier-box">
                  <div style={{ marginBottom: '6px' }}>
                    <span className={`grade-badge grade-${tier.key}`}>
                      <span className="grade-dot" aria-hidden="true" />
                      {tier.label}
                    </span>
                  </div>
                  {renderCellText(selectedItem.standards?.[tier.key])}
                </div>
              ))}

              {selectedItem.notes && (
                <div className="detail-notes-box">
                  <strong style={{ display: 'block', marginBottom: '6px', color: 'var(--text-primary)' }}>
                    法規備考
                  </strong>
                  <div className="standards-cell-text">{selectedItem.notes}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
