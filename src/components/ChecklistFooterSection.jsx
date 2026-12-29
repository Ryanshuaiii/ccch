import { useState, useEffect } from 'react';
import {
  FileBadge2,
  CalendarClock,
  Database,
  ClipboardCheck,
  RotateCcw,
  ExternalLink,
} from 'lucide-react';
import { CHECKLIST_ITEMS, STORAGE_KEYS } from '../utils/standardsUtils';

const REMINDER_CARDS = [
  {
    icon: FileBadge2,
    title: '「身心障礙證明」與「重大傷病證明」為重要門檻',
    desc: '多數骨科（脊椎側彎、椎間盤突出、四肢骨折、膝關節損傷）、內科（氣喘、氣胸、糖尿病、類風濕與自體免疫）與精神科項次均以此區隔替代役與免役體位。',
  },
  {
    icon: CalendarClock,
    title: '觀察期統一為 1 年',
    desc: '多數需長期追蹤的項目（如高血壓、糖尿病、氣喘、視網膜疾病、精神心理、睡眠疾病、椎間盤突出等），治療未滿 1 年列體位未定，建議提前保留完整就醫病歷。',
  },
  {
    icon: Database,
    title: '完整收錄官方 193 個項次與細項分類',
    desc: '本頁已完整收錄 115 年 10 月 28 日修正發布全表 193 個項次，並細分為 12 大系統 × 46 項子分類；未來若法規更新，亦可隨時透過「匯入官方 JSON」本機更新。',
  },
];

function loadCheckedMap() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CHECKLIST);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export default function ChecklistFooterSection({ meta }) {
  const [checkedMap, setCheckedMap] = useState(loadCheckedMap);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CHECKLIST, JSON.stringify(checkedMap));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [checkedMap]);

  const completedCount = CHECKLIST_ITEMS.filter((item) => Boolean(checkedMap[item.id])).length;
  const totalCount = CHECKLIST_ITEMS.length;
  const progressPct = Math.round((completedCount / totalCount) * 100);

  const toggleItem = (id) => {
    setCheckedMap((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const resetChecklist = () => {
    setCheckedMap({});
  };

  const officialUrl = meta?.officialUrl || 'https://dca.moi.gov.tw/PhysicalStatus/';
  const taipeiUrl = meta?.taipeiUrl || 'https://servap3.docms.gov.taipei/bingo/bingo/Search01';

  return (
    <>
      <section className="section" id="checklist" aria-labelledby="checklist-heading">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="section-eyebrow">KEY REMINDERS &amp; PREPARATION</p>
              <h2 className="section-title" id="checklist-heading">
                核心提醒與就醫備件清單
              </h2>
              <p className="section-desc">
                體檢與複檢判定高度仰賴專科診斷與連續追蹤紀錄，建議依下列清單提前備齊文件（勾選狀態自動儲存於瀏覽器本機）。
              </p>
            </div>
          </div>

          {/* 3 Key Reminder Cards */}
          <div className="reminders-grid">
            {REMINDER_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <article key={card.title} className="card reminder-card">
                  <span className="reminder-icon" aria-hidden="true">
                    <Icon size={19} />
                  </span>
                  <h3 className="reminder-title">{card.title}</h3>
                  <p className="reminder-desc">{card.desc}</p>
                </article>
              );
            })}
          </div>

          {/* Interactive Document Checklist */}
          <div className="card checklist-card" aria-labelledby="doc-checklist-title">
            <div className="checklist-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ClipboardCheck size={20} style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
                <div>
                  <h3 id="doc-checklist-title" className="transfer-title">
                    體檢／複檢文件檢查清單
                  </h3>
                  <p className="tabular" style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    已完成 {completedCount} / {totalCount} 項（{progressPct}%）
                  </p>
                </div>
              </div>

              {completedCount > 0 && (
                <button
                  type="button"
                  id="checklist-reset-btn"
                  className="btn btn-ghost btn-sm"
                  onClick={resetChecklist}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  一鍵重設
                </button>
              )}
            </div>

            <div
              className="checklist-progress-bar"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="備件完成進度"
            >
              <div
                className="checklist-progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="checklist-items">
              {CHECKLIST_ITEMS.map((item) => {
                const isDone = Boolean(checkedMap[item.id]);
                return (
                  <label
                    key={item.id}
                    htmlFor={`chk-${item.id}`}
                    className={`checklist-item ${isDone ? 'done' : ''}`}
                  >
                    <input
                      id={`chk-${item.id}`}
                      type="checkbox"
                      checked={isDone}
                      onChange={() => toggleItem(item.id)}
                    />
                    <div>
                      <div className="checklist-item-title">{item.label}</div>
                      <p className="checklist-item-hint">{item.hint}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <footer className="site-footer" id="site-footer">
        <div className="container footer-inner">
          <div className="footer-top">
            <div>
              <h2 className="footer-title">官方完整法規與索引查詢系統</h2>
              <p className="footer-sub">
                內政部役政司「體位區分標準索引查詢系統」暨臺北市政府兵役局「兵GO! 役男體位區分 AI 役點通」
              </p>
            </div>
            <div className="footer-links-group">
              <a
                href={officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                id="footer-official-link"
                className="btn footer-official-btn"
              >
                內政部役政司系統
                <ExternalLink size={15} aria-hidden="true" />
              </a>
              <a
                href={taipeiUrl}
                target="_blank"
                rel="noopener noreferrer"
                id="footer-taipei-link"
                className="btn footer-outline-btn"
              >
                臺北市兵役局 兵GO!
                <ExternalLink size={15} aria-hidden="true" />
              </a>
            </div>
          </div>

          <p className="footer-disclaimer">
            <strong>免責聲明：</strong>
            本網站僅收錄民國 94 年次（2005 年）以後出生役男適用之現行版《體位區分標準》（115 年 10 月 28 日修正發布、10 月 30 日生效，全表共 193 項次），僅供初步查詢與快篩理解；實際體位判定、附表二關節角度測量與複檢認定，應以內政部役政司最新公告、戶籍地公所兵役單位及指定複檢醫院檢查結果為準。
          </p>
        </div>
      </footer>
    </>
  );
}
