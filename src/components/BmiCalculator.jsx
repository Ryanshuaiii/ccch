import { useState, useMemo } from 'react';
import { Calculator, RotateCcw, AlertCircle } from 'lucide-react';
import { evaluateHeightAndBmi, GRADE_META } from '../utils/standardsUtils';

const BMI_SEGMENTS = [
  { key: 'exempt-low', grade: 'exempt', min: 11, max: 14, startPct: 0, widthPct: 10 },
  { key: 'altB-low', grade: 'altB', min: 14, max: 15, startPct: 10, widthPct: 9 },
  { key: 'altA-low', grade: 'altA', min: 15, max: 16.5, startPct: 19, widthPct: 11 },
  { key: 'regular', grade: 'regular', min: 16.5, max: 32, startPct: 30, widthPct: 34 },
  { key: 'altA-high', grade: 'altA', min: 32, max: 37.5, startPct: 64, widthPct: 13 },
  { key: 'altB-high', grade: 'altB', min: 37.5, max: 45, startPct: 77, widthPct: 13 },
  { key: 'exempt-high', grade: 'exempt', min: 45, max: 50, startPct: 90, widthPct: 10 },
];

const BMI_TICKS = [
  { label: '14', leftPct: 10 },
  { label: '15', leftPct: 19 },
  { label: '16.5', leftPct: 30 },
  { label: '32', leftPct: 64 },
  { label: '37.5', leftPct: 77 },
  { label: '45', leftPct: 90 },
];

const QUICK_PRESETS = [
  { label: '一般常備（172.8 / 65.49）', height: '172.8', weight: '65.49' },
  { label: '替代役 A（170.5 / 98.29）', height: '170.5', weight: '98.29' },
  { label: '身高替代 A（147.9 / 45.0）', height: '147.9', weight: '45.0' },
  { label: '免役過輕（175.0 / 42.5）', height: '175.0', weight: '42.5' },
];

function getBmiPointerPercent(bmi) {
  if (bmi === null || !Number.isFinite(bmi)) return null;
  if (bmi <= 11) return 2;
  if (bmi >= 50) return 98;

  for (const seg of BMI_SEGMENTS) {
    if (bmi >= seg.min && bmi <= seg.max) {
      const ratio = (bmi - seg.min) / (seg.max - seg.min);
      return seg.startPct + ratio * seg.widthPct;
    }
  }
  return 50;
}

export default function BmiCalculator() {
  const [heightInput, setHeightInput] = useState('172.8');
  const [weightInput, setWeightInput] = useState('65.49');

  const result = useMemo(
    () => evaluateHeightAndBmi(heightInput, weightInput),
    [heightInput, weightInput]
  );

  const pointerPct = useMemo(() => getBmiPointerPercent(result.bmi), [result.bmi]);

  const handleReset = () => {
    setHeightInput('');
    setWeightInput('');
  };

  return (
    <section className="section" id="bmi" aria-labelledby="bmi-heading">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-eyebrow">HEIGHT &amp; BMI SCREENER</p>
            <h2 className="section-title" id="bmi-heading">
              身高與 BMI 體位快篩器
            </h2>
            <p className="section-desc">
              嚴格遵循附表一法定進捨規則：身高小數尾數不計（無條件捨去至整數），體重計至小數點第一位（其餘捨去），再計算 BMI。
            </p>
          </div>
        </div>

        <div className="bmi-layout">
          {/* Input Panel */}
          <div className="card bmi-panel">
            <div className="input-grid">
              <div className="field-group">
                <label htmlFor="bmi-height-input" className="field-label">
                  實際量測身高
                </label>
                <div className="input-wrap">
                  <input
                    id="bmi-height-input"
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="100"
                    max="250"
                    placeholder="例如 172.8"
                    value={heightInput}
                    onChange={(e) => setHeightInput(e.target.value)}
                    className="text-input tabular"
                  />
                  <span className="input-unit">cm</span>
                </div>
                <span className="field-hint">小數不計（如 160.9 → 160）</span>
              </div>

              <div className="field-group">
                <label htmlFor="bmi-weight-input" className="field-label">
                  實際量測體重
                </label>
                <div className="input-wrap">
                  <input
                    id="bmi-weight-input"
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="20"
                    max="250"
                    placeholder="例如 65.49"
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    className="text-input tabular"
                  />
                  <span className="input-unit">kg</span>
                </div>
                <span className="field-hint">計至小數第一位，餘捨去（65.49 → 65.4）</span>
              </div>
            </div>

            <div className="counted-strip" aria-label="法定進捨後計入數值">
              <div className="counted-cell">
                <span className="counted-label">計入身高</span>
                <span className="counted-val tabular" id="bmi-counted-height">
                  {result.countedHeight !== null ? `${result.countedHeight} cm` : '—'}
                </span>
              </div>
              <div className="counted-cell">
                <span className="counted-label">計入體重</span>
                <span className="counted-val tabular" id="bmi-counted-weight">
                  {result.countedWeight !== null ? `${result.countedWeight.toFixed(1)} kg` : '—'}
                </span>
              </div>
              <div className="counted-cell">
                <span className="counted-label">計算 BMI</span>
                <span className="counted-val tabular" id="bmi-computed-value">
                  {result.bmi !== null ? result.bmi.toFixed(2) : '—'}
                </span>
              </div>
            </div>

            <div className="preset-row">
              <span className="preset-label">快速測試範例：</span>
              {QUICK_PRESETS.map((preset, idx) => (
                <button
                  key={preset.label}
                  type="button"
                  id={`bmi-preset-${idx}`}
                  className="preset-btn tabular"
                  onClick={() => {
                    setHeightInput(preset.height);
                    setWeightInput(preset.weight);
                  }}
                >
                  {preset.label}
                </button>
              ))}
              {(heightInput || weightInput) && (
                <button
                  type="button"
                  id="bmi-reset-btn"
                  className="preset-btn"
                  onClick={handleReset}
                  title="清空輸入"
                >
                  <RotateCcw size={12} style={{ verticalAlign: '-1px', marginRight: '4px' }} />
                  清空
                </button>
              )}
            </div>
          </div>

          {/* Result & Scale Panel */}
          <div className="card bmi-panel">
            <div className="bmi-result-banner" aria-live="polite">
              <div className="bmi-result-top">
                <span className="bmi-result-label">
                  <Calculator
                    size={16}
                    style={{ verticalAlign: '-3px', marginRight: '6px' }}
                    aria-hidden="true"
                  />
                  身高與 BMI 綜合快篩結果
                </span>
                {result.combinedGrade ? (
                  <span
                    id="bmi-combined-badge"
                    className={`grade-badge grade-badge-lg grade-${result.combinedGrade}`}
                  >
                    <span className="grade-dot" aria-hidden="true" />
                    {GRADE_META[result.combinedGrade].label}
                  </span>
                ) : (
                  <span className="grade-badge grade-pending">請輸入有效身高（100–250 cm）與體重</span>
                )}
              </div>
              <p className="bmi-result-desc">
                {result.combinedNote ||
                  '請於左側輸入身高與體重，系統將即時套用法定進捨規則並顯示對應體位。'}
              </p>
            </div>

            <div className="split-results">
              <div className="split-box">
                <div className="split-box-head">
                  <span className="split-box-title">身高單項判定</span>
                  {result.heightGrade ? (
                    <span
                      id="bmi-height-badge"
                      className={`grade-badge grade-${result.heightGrade}`}
                    >
                      <span className="grade-dot" aria-hidden="true" />
                      {GRADE_META[result.heightGrade].shortLabel}
                    </span>
                  ) : (
                    <span className="cell-inactive">—</span>
                  )}
                </div>
                <p className="split-box-text">
                  {result.heightReason || '144 cm 以下免役；145～149 cm 替代役 A 級；150 cm 以上常備役。'}
                </p>
              </div>

              <div className="split-box">
                <div className="split-box-head">
                  <span className="split-box-title">BMI 單項判定</span>
                  {result.bmiGrade ? (
                    <span
                      id="bmi-grade-badge"
                      className={`grade-badge grade-${result.bmiGrade}`}
                    >
                      <span className="grade-dot" aria-hidden="true" />
                      {GRADE_META[result.bmiGrade].shortLabel}
                    </span>
                  ) : (
                    <span className="cell-inactive">—</span>
                  )}
                </div>
                <p className="split-box-text">
                  {result.bmiReason || '16.5～32 常備役；15～16.5 或 32～37.5 替代 A；14～15 或 37.5～45 替代 B；<14 或 >45 免役。'}
                </p>
              </div>
            </div>

            {/* Visual Segmented BMI Scale */}
            <div className="bmi-scale-box" aria-label="BMI 體位區間尺標">
              <div className="bmi-scale-title">
                <span>BMI 體位門檻尺標</span>
                <span className="tabular">
                  {result.bmi !== null ? `目前落點：${result.bmi.toFixed(2)}` : '待計算'}
                </span>
              </div>

              <div className="bmi-scale-wrapper">
                {pointerPct !== null && (
                  <div
                    className="bmi-pointer"
                    style={{ left: `${pointerPct}%` }}
                    aria-hidden="true"
                  >
                    <span className="bmi-pointer-tag tabular">{result.bmi.toFixed(1)}</span>
                    <span className="bmi-pointer-stem" />
                  </div>
                )}

                <div className="bmi-scale-bar">
                  {BMI_SEGMENTS.map((seg) => (
                    <div
                      key={seg.key}
                      className={`bmi-seg bmi-seg-${seg.grade}`}
                      style={{ width: `${seg.widthPct}%` }}
                      title={`${GRADE_META[seg.grade].shortLabel}`}
                    />
                  ))}
                </div>

                <div className="bmi-ticks tabular">
                  {BMI_TICKS.map((tick) => (
                    <span
                      key={tick.label}
                      className="bmi-tick"
                      style={{ left: `${tick.leftPct}%` }}
                    >
                      {tick.label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bmi-legend tabular">
                <span className="bmi-legend-item">
                  <span
                    className="bmi-legend-swatch"
                    style={{ background: 'var(--grade-exempt-accent)' }}
                  />
                  免役（&lt;14 / &gt;45）
                </span>
                <span className="bmi-legend-item">
                  <span
                    className="bmi-legend-swatch"
                    style={{ background: 'var(--grade-altB-accent)' }}
                  />
                  替代役 B（14–15 / 37.5–45）
                </span>
                <span className="bmi-legend-item">
                  <span
                    className="bmi-legend-swatch"
                    style={{ background: 'var(--grade-altA-accent)' }}
                  />
                  替代役 A（15–16.5 / 32–37.5）
                </span>
                <span className="bmi-legend-item">
                  <span
                    className="bmi-legend-swatch"
                    style={{ background: 'var(--grade-regular-accent)' }}
                  />
                  常備役（16.5–32）
                </span>
              </div>
            </div>

            <p
              style={{
                marginTop: '14px',
                fontSize: '0.78rem',
                color: 'var(--text-muted)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '6px',
              }}
            >
              <AlertCircle size={14} style={{ flexShrink: 0, marginTop: '3px' }} aria-hidden="true" />
              <span>
                試算結果僅供初步快篩參考，最終體位須以體檢現場實際量測、複檢結果及內政部役政司官方試算器為準。
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
