import { GRADE_META, TRANSFER_CHANNELS } from '../utils/standardsUtils';

const GRADE_ORDER = ['regular', 'altA', 'altB', 'exempt', 'pending'];

export default function OverviewSection() {
  return (
    <section className="section" id="overview" aria-labelledby="overview-heading">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-eyebrow">GRADE OVERVIEW</p>
            <h2 className="section-title" id="overview-heading">
              體位分級與役期總覽
            </h2>
            <p className="section-desc">
              現行《體位區分標準》將役男體檢判定區分為 5 種體位等級，全站統一採用以下語意配色標示。
            </p>
          </div>
        </div>

        <div className="overview-grid">
          {GRADE_ORDER.map((key) => {
            const grade = GRADE_META[key];
            return (
              <article key={grade.key} className="grade-card">
                <div>
                  <span className={`grade-badge grade-${grade.key}`}>
                    <span className="grade-dot" aria-hidden="true" />
                    {grade.label}
                  </span>
                </div>
                <p className="grade-card-duration tabular">{grade.duration}</p>
                <p className="grade-card-desc">{grade.summary}</p>
              </article>
            );
          })}
        </div>

        <div className="transfer-block" aria-labelledby="transfer-heading">
          <div className="transfer-header">
            <h3 className="transfer-title" id="transfer-heading">
              常備役體位轉服替代役法定管道
            </h3>
            <span className="transfer-note">
              94 年次以後無一般／專長資格替代役，僅保留下列兩類
            </span>
          </div>

          <div className="transfer-grid">
            {TRANSFER_CHANNELS.map((channel) => (
              <div key={channel.id} className="transfer-item">
                <div className="transfer-item-head">
                  <h4 className="transfer-item-title">{channel.title}</h4>
                  <span className="transfer-item-duration tabular">{channel.duration}</span>
                </div>
                <p className="transfer-item-desc">{channel.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
