import { useState, useMemo } from 'react';
import { Eye, RotateCcw, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { GRADE_META, getDefaultStandards } from '../utils/standardsUtils';

const DEFAULT_WIZARD_STATE = {
  treatedOverOneYear: 'yes', // 'no' | 'yes'
  hasDisabilityCert: false,
  bestCorrectedVision: 'ge06', // 'ge06' | 'lt06_gt01' | 'le01'
  maxDiopter: 'le11', // 'le11' | 'gt11_le12' | 'gt12'
  diopterDiff: 'le4', // 'le4' | 'gt4_le5' | 'gt5'
  bothFieldWithin20: false,
  betterEyeMdOver12: false,
  otherFieldDefect: false,
};

export default function RetinaWizardSection({ standardsData }) {
  const [form, setForm] = useState(DEFAULT_WIZARD_STATE);

  const refItems = useMemo(() => {
    const allItems = standardsData?.items?.length
      ? standardsData.items
      : getDefaultStandards().items;
    const fallbackItems = getDefaultStandards().items;
    const findItem = (num) =>
      allItems.find((i) => i.itemNumber === num || i.id === num) ||
      fallbackItems.find((i) => i.itemNumber === num || i.id === num);

    return [findItem('163'), findItem('148'), findItem('173')].filter(Boolean);
  }, [standardsData]);

  const assessment = useMemo(() => {
    if (form.treatedOverOneYear === 'no') {
      return {
        finalGrade: 'pending',
        summary:
          '視網膜剝離治療尚未滿 1 年，依項次 163（以及項次 148、173 相關規定）判定為「體位未定」，須俟觀察期滿 1 年後補行複檢再判定體位。',
        hits: [
          {
            ref: '項次 163 視網膜疾病',
            grade: 'pending',
            reason: '視網膜疾病治療未滿 1 年者，列體位未定，期滿複檢再判定。',
          },
        ],
      };
    }

    const hits = [];

    if (form.hasDisabilityCert) {
      hits.push({
        ref: '項次 148 視力',
        grade: 'exempt',
        reason: '持有身心障礙證明者，符合免役體位標準。',
      });
    }

    if (form.bestCorrectedVision === 'le01') {
      hits.push({
        ref: '項次 148 視力',
        grade: 'exempt',
        reason: '任一眼最佳矯正視力 0.1 以下（含辨指數、手動、光感或無光感），符合免役體位標準。',
      });
    } else if (form.bestCorrectedVision === 'lt06_gt01') {
      hits.push({
        ref: '項次 148 視力',
        grade: 'altA',
        reason: '一或兩眼最佳矯正視力未達 0.6（但逾 0.1），符合替代役體位 A 級標準。',
      });
    }

    if (form.maxDiopter === 'gt12') {
      hits.push({
        ref: '項次 148 視力',
        grade: 'altB',
        reason: '兩眼散瞳後較高驗光度數逾 12 屈光度（逾 A 級標準、未達免役），符合替代役體位 B 級標準。',
      });
    } else if (form.maxDiopter === 'gt11_le12') {
      hits.push({
        ref: '項次 148 視力',
        grade: 'altA',
        reason: '散瞳後一眼以上逾 11～12 屈光度以下，符合替代役體位 A 級標準。',
      });
    }

    if (form.diopterDiff === 'gt5') {
      hits.push({
        ref: '項次 148 視力',
        grade: 'altB',
        reason: '兩眼散瞳後度數相差逾 5 屈光度（逾 A 級標準、未達免役），符合替代役體位 B 級標準。',
      });
    } else if (form.diopterDiff === 'gt4_le5') {
      hits.push({
        ref: '項次 148 視力',
        grade: 'altA',
        reason: '兩眼散瞳後度數相差逾 4～5 屈光度以下，符合替代役體位 A 級標準。',
      });
    }

    if (form.bothFieldWithin20) {
      hits.push({
        ref: '項次 173 視野缺損／項次 148 視力',
        grade: 'exempt',
        reason: '兩眼視野各為 20 度以內，符合免役體位標準。',
      });
    }

    if (form.betterEyeMdOver12) {
      hits.push({
        ref: '項次 173 視野缺損／項次 148 視力',
        grade: 'exempt',
        reason: '優眼自動視野計中心 30 度程式檢查，平均缺損（MD）逾 12 dB，符合免役體位標準。',
      });
    }

    if (form.otherFieldDefect) {
      hits.push({
        ref: '項次 173 視野缺損',
        grade: 'altB',
        reason: '有視野缺損但未達免役體位標準者，符合替代役體位 B 級標準。',
      });
    }

    if (hits.length === 0) {
      return {
        finalGrade: 'regular',
        summary:
          '治療已滿 1 年，且目前視力、散瞳後驗光度數、視差與視野檢查皆未達替代役或免役減等門檻，依項次 163 轉依項次 148／173 推估為「常備役體位」。',
        hits: [
          {
            ref: '項次 163 → 項次 148／173',
            grade: 'regular',
            reason: '視網膜疾病治療滿 1 年後，視力與視野符合常備役體位標準者，判常備役體位。',
          },
        ],
      };
    }

    // Determine highest priority grade: exempt > altB > altA > regular
    let finalGrade = 'regular';
    for (const hit of hits) {
      if (GRADE_META[hit.grade].priority > GRADE_META[finalGrade].priority) {
        finalGrade = hit.grade;
      }
    }

    const sortedHits = [...hits].sort(
      (a, b) => GRADE_META[b.grade].priority - GRADE_META[a.grade].priority
    );

    return {
      finalGrade,
      summary: `治療已滿 1 年，依已勾選之眼科檢查條件（命中 ${sortedHits.length} 項減等條件），依「免役 > 替代役 B > 替代役 A > 常備役」優先順序推估為「${GRADE_META[finalGrade].label}」。`,
      hits: sortedHits,
    };
  }, [form]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <section className="section" id="retina" aria-labelledby="retina-heading">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-eyebrow">OPHTHALMOLOGY &amp; RETINA HELPER</p>
            <h2 className="section-title" id="retina-heading">
              視網膜剝離與眼科判定小幫手
            </h2>
            <p className="section-desc">
              針對常見的視網膜剝離與眼底手術疑問，整合項次 163、項次 148 與項次 173 進行逐步自我快篩。
            </p>
          </div>
          <button
            type="button"
            id="retina-reset-btn"
            className="btn btn-ghost btn-sm"
            onClick={() => setForm(DEFAULT_WIZARD_STATE)}
          >
            <RotateCcw size={14} aria-hidden="true" />
            重設評估選項
          </button>
        </div>

        {/* Core Conclusion Callout */}
        <div className="retina-conclusion" role="note" aria-label="視網膜剝離核心判定結論">
          <Eye size={22} style={{ color: 'var(--brand-primary)', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
          <div>
            <h3 className="retina-conclusion-title">
              核心結論：單純「視網膜剝離」或「曾動手術」本身非免役或獨立替代役條款
            </h3>
            <p className="retina-conclusion-text">
              依《體位區分標準》<strong>項次 163「視網膜疾病」</strong>，除兩眼視網膜色素沉著變性（夜盲症，不含視網膜剝離）屬替代役 B 級外，視網膜剝離須<strong>治療滿 1 年</strong>後，改依<strong>項次 148「視力」</strong>與<strong>項次 173「視野缺損」</strong>之實際檢查數值判定體位。
            </p>
          </div>
        </div>

        {/* Step-by-Step Interactive Wizard */}
        <div className="retina-grid">
          <div className="card wizard-card">
            {/* Step 1 */}
            <div className="wizard-step">
              <div className="step-heading">
                <span className="step-num tabular">1</span>
                <h3 className="step-title">視網膜剝離治療是否已滿 1 年？</h3>
              </div>

              <div className="radio-pair" role="radiogroup" aria-label="視網膜剝離治療是否已滿 1 年">
                <button
                  type="button"
                  id="retina-step1-no"
                  role="radio"
                  aria-checked={form.treatedOverOneYear === 'no'}
                  className={`choice-btn ${form.treatedOverOneYear === 'no' ? 'selected' : ''}`}
                  onClick={() => updateField('treatedOverOneYear', 'no')}
                >
                  <span className="choice-btn-title">未滿 1 年</span>
                  <span className="choice-btn-sub">尚未達 1 年觀察期（列體位未定）</span>
                </button>
                <button
                  type="button"
                  id="retina-step1-yes"
                  role="radio"
                  aria-checked={form.treatedOverOneYear === 'yes'}
                  className={`choice-btn ${form.treatedOverOneYear === 'yes' ? 'selected' : ''}`}
                  onClick={() => updateField('treatedOverOneYear', 'yes')}
                >
                  <span className="choice-btn-title">已滿 1 年</span>
                  <span className="choice-btn-sub">進入下一步，依視力與視野數值判定</span>
                </button>
              </div>
            </div>

            {/* Step 2 */}
            {form.treatedOverOneYear === 'yes' ? (
              <div className="wizard-step">
                <div className="step-heading">
                  <span className="step-num tabular">2</span>
                  <h3 className="step-title">請依眼科檢查報告勾選或選擇數值（項次 148／173）</h3>
                </div>

                <div className="wizard-fields">
                  <label
                    className={`check-option ${form.hasDisabilityCert ? 'checked' : ''}`}
                    htmlFor="retina-disability-check"
                  >
                    <input
                      id="retina-disability-check"
                      type="checkbox"
                      checked={form.hasDisabilityCert}
                      onChange={(e) => updateField('hasDisabilityCert', e.target.checked)}
                    />
                    <span className="check-option-text">
                      持有<strong>身心障礙證明</strong>（項次 148）
                    </span>
                  </label>

                  <div>
                    <span className="wizard-field-label">
                      任一眼「最佳矯正視力」（項次 148）
                    </span>
                    <div className="segment-options" role="radiogroup" aria-label="任一眼最佳矯正視力">
                      {[
                        { val: 'ge06', label: '0.6 以上' },
                        { val: 'lt06_gt01', label: '未達 0.6 但逾 0.1' },
                        { val: 'le01', label: '0.1 以下（含辨指數、手動、光感或無光感）' },
                      ].map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          id={`retina-vision-${opt.val}`}
                          role="radio"
                          aria-checked={form.bestCorrectedVision === opt.val}
                          className={`seg-opt tabular ${
                            form.bestCorrectedVision === opt.val ? 'selected' : ''
                          }`}
                          onClick={() => updateField('bestCorrectedVision', opt.val)}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="wizard-field-label">
                      兩眼「散瞳後較高驗光度數」（項次 148）
                    </span>
                    <div
                      className="segment-options"
                      role="radiogroup"
                      aria-label="兩眼散瞳後較高驗光度數"
                    >
                      {[
                        { val: 'le11', label: '11 屈光度以下（約 1100 度以下）' },
                        { val: 'gt11_le12', label: '逾 11～12 屈光度以下' },
                        { val: 'gt12', label: '逾 12 屈光度（逾 1200 度）' },
                      ].map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          id={`retina-diopter-${opt.val}`}
                          role="radio"
                          aria-checked={form.maxDiopter === opt.val}
                          className={`seg-opt tabular ${
                            form.maxDiopter === opt.val ? 'selected' : ''
                          }`}
                          onClick={() => updateField('maxDiopter', opt.val)}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="wizard-field-label">
                      兩眼「散瞳後度數差」（項次 148）
                    </span>
                    <div className="segment-options" role="radiogroup" aria-label="兩眼散瞳後度數差">
                      {[
                        { val: 'le4', label: '4 屈光度以下' },
                        { val: 'gt4_le5', label: '逾 4～5 屈光度以下' },
                        { val: 'gt5', label: '逾 5 屈光度' },
                      ].map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          id={`retina-diff-${opt.val}`}
                          role="radio"
                          aria-checked={form.diopterDiff === opt.val}
                          className={`seg-opt tabular ${
                            form.diopterDiff === opt.val ? 'selected' : ''
                          }`}
                          onClick={() => updateField('diopterDiff', opt.val)}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <span className="wizard-field-label" style={{ marginBottom: '2px' }}>
                      視野檢查項目（項次 173／148，可複選）
                    </span>

                    <label
                      className={`check-option ${form.bothFieldWithin20 ? 'checked' : ''}`}
                      htmlFor="retina-field-20"
                    >
                      <input
                        id="retina-field-20"
                        type="checkbox"
                        checked={form.bothFieldWithin20}
                        onChange={(e) => updateField('bothFieldWithin20', e.target.checked)}
                      />
                      <span className="check-option-text tabular">
                        兩眼視野各為 <strong>20 度以內</strong>（項次 173／148）
                      </span>
                    </label>

                    <label
                      className={`check-option ${form.betterEyeMdOver12 ? 'checked' : ''}`}
                      htmlFor="retina-field-md"
                    >
                      <input
                        id="retina-field-md"
                        type="checkbox"
                        checked={form.betterEyeMdOver12}
                        onChange={(e) => updateField('betterEyeMdOver12', e.target.checked)}
                      />
                      <span className="check-option-text tabular">
                        優眼自動視野計中心 30 度程式檢查，平均缺損（MD）<strong>逾 12 dB</strong>（項次 173／148）
                      </span>
                    </label>

                    <label
                      className={`check-option ${form.otherFieldDefect ? 'checked' : ''}`}
                      htmlFor="retina-field-other"
                    >
                      <input
                        id="retina-field-other"
                        type="checkbox"
                        checked={form.otherFieldDefect}
                        onChange={(e) => updateField('otherFieldDefect', e.target.checked)}
                      />
                      <span className="check-option-text">
                        有<strong>其他未達免役標準之視野缺損</strong>（項次 173）
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            ) : (
              <div className="wizard-step">
                <div
                  style={{
                    padding: '14px 16px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--grade-pending-bg)',
                    border: '1px solid var(--grade-pending-border)',
                    fontSize: '0.88rem',
                    color: 'var(--grade-pending-text)',
                  }}
                >
                  因治療未滿 1 年，目前將先列為<strong>體位未定</strong>（期滿 1 年後補行複檢）。您可切換為「已滿 1 年」預先試算期滿後可能對應的視力與視野體位。
                </div>
              </div>
            )}
          </div>

          {/* Live Wizard Result Sidebar */}
          <aside className="card wizard-result-card" aria-live="polite">
            <div className="step-heading" style={{ marginBottom: '14px' }}>
              <CheckCircle2 size={20} style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
              <h3 className="step-title">即時推估結果</h3>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <span
                id="retina-result-badge"
                className={`grade-badge grade-badge-lg grade-${assessment.finalGrade}`}
              >
                <span className="grade-dot" aria-hidden="true" />
                {GRADE_META[assessment.finalGrade].label}
              </span>
            </div>

            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
              {assessment.summary}
            </p>

            <ul className="hit-list" aria-label="命中條款清單">
              {assessment.hits.map((hit, idx) => (
                <li key={`${hit.ref}-${idx}`} className="hit-item">
                  <div className="hit-item-head">
                    <span className="hit-item-ref tabular">{hit.ref}</span>
                    <span className={`grade-badge grade-${hit.grade}`}>
                      <span className="grade-dot" aria-hidden="true" />
                      {GRADE_META[hit.grade].shortLabel}
                    </span>
                  </div>
                  <p>{hit.reason}</p>
                </li>
              ))}
            </ul>

            <div className="priority-hint">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  marginBottom: '4px',
                }}
              >
                <Info size={14} aria-hidden="true" />
                判定優先順序與驗光換算說明
              </div>
              <p>
                若多項條件同時符合不同等級，實務上依{' '}
                <strong>免役 &gt; 替代役 B &gt; 替代役 A &gt; 常備役</strong>{' '}
                判定。1 屈光度約等同 100 度近視／遠視，且須採<strong>散瞳後驗光</strong>計算；最終結果以指定複檢醫院檢查為準。
              </p>
            </div>
          </aside>
        </div>

        {/* Complete Comparison Cards for Items 163 / 148 / 173 */}
        <div className="ref-cards-grid" aria-label="項次 163、148、173 完整條文對照">
          {refItems.map((item) => (
            <article key={item.id} className="card ref-card">
              <div className="ref-card-head">
                <h3 className="ref-card-title">{item.name}</h3>
                <span className="std-mobile-no tabular">項次 {item.itemNumber}</span>
              </div>
              <div className="ref-card-list tabular standards-cell-text">
                <p>
                  <strong>常備役：</strong>
                  {item.standards?.regular}
                </p>
                <p>
                  <strong>替代役 A 級：</strong>
                  {item.standards?.altA}
                </p>
                <p>
                  <strong>替代役 B 級：</strong>
                  {item.standards?.altB}
                </p>
                <p>
                  <strong>免役：</strong>
                  {item.standards?.exempt}
                </p>
                <p>
                  <strong>體位未定：</strong>
                  {item.standards?.pending}
                </p>
                {item.notes && (
                  <p style={{ color: 'var(--text-muted)', paddingTop: '4px', borderTop: '1px solid var(--border-subtle)' }}>
                    <strong>備考：</strong>
                    {item.notes}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>

        {/* Active Duty Medical Discharge Notice */}
        <div className="active-duty-notice" role="note" aria-label="服役期間傷病停役提醒">
          <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
          <div>
            <strong>服役期間傷病停役提醒：</strong>
            依 115 年 10 月 28 日修正發布之《常備兵現役病傷停役檢定標準》與《替代役役男傷病停役檢定標準》，服役期間發生視網膜剝離同樣依治療後視力或視野缺損是否符合停役標準判定。
          </div>
        </div>
      </div>
    </section>
  );
}
