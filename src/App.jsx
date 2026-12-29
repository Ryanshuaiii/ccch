import { useState, useRef, useMemo } from 'react';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import OverviewSection from './components/OverviewSection';
import BmiCalculator from './components/BmiCalculator';
import StandardsTableSection from './components/StandardsTableSection';
import RetinaWizardSection from './components/RetinaWizardSection';
import ChecklistFooterSection from './components/ChecklistFooterSection';
import {
  STORAGE_KEYS,
  loadStoredStandards,
  getDefaultStandards,
  validateStandardsJson,
  buildCategoryTree,
} from './utils/standardsUtils';

export default function App() {
  const initial = useMemo(() => loadStoredStandards(), []);
  const [standardsData, setStandardsData] = useState(initial.data);
  const [isCustomData, setIsCustomData] = useState(initial.isCustom);
  const [importMessage, setImportMessage] = useState(null);
  const fileInputRef = useRef(null);

  const confirmedCount = useMemo(
    () => standardsData.items.filter((i) => i.status === 'confirmed').length,
    [standardsData]
  );

  const pendingCount = useMemo(
    () => standardsData.items.filter((i) => i.status === 'pending_official_detail').length,
    [standardsData]
  );

  const taxonomyStats = useMemo(() => {
    const tree = buildCategoryTree(standardsData.items, standardsData.taxonomy);
    return {
      categoryCount: tree.length,
      subCategoryCount: tree.reduce((acc, g) => acc + g.subCategories.length, 0),
    };
  }, [standardsData]);

  const handleTriggerImport = () => {
    const standardsEl = document.getElementById('standards');
    if (standardsEl) {
      standardsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const validation = validateStandardsJson(parsed);

      if (!validation.valid) {
        setImportMessage({
          type: 'error',
          text: `匯入失敗：${validation.error}`,
        });
        return;
      }

      localStorage.setItem(STORAGE_KEYS.STANDARDS, JSON.stringify(validation.data));
      setStandardsData(validation.data);
      setIsCustomData(true);

      const newConfirmed = validation.data.items.filter((i) => i.status === 'confirmed').length;
      const newPending = validation.data.items.filter(
        (i) => i.status === 'pending_official_detail'
      ).length;

      setImportMessage({
        type: 'success',
        text: `成功匯入「${file.name}」：共 ${validation.data.items.length} 筆（已確認 ${newConfirmed} 筆、待補齊 ${newPending} 筆），已儲存於瀏覽器本機。`,
      });
    } catch {
      setImportMessage({
        type: 'error',
        text: '匯入失敗：檔案不是有效的 JSON 格式，請確認語法後再試。',
      });
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(standardsData, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'standards-94plus-193.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleResetDefault = () => {
    localStorage.removeItem(STORAGE_KEYS.STANDARDS);
    setStandardsData(getDefaultStandards());
    setIsCustomData(false);
    setImportMessage({
      type: 'success',
      text: '已還原為系統預設之 94 年次後現行版完整 193 項官方資料。',
    });
  };

  return (
    <div className="app-shell">
      <input
        ref={fileInputRef}
        id="standards-json-file-input"
        type="file"
        accept=".json,application/json"
        style={{ display: 'none' }}
        onChange={handleFileChange}
        aria-label="選擇完整官方體位區分標準 JSON 檔案"
      />

      <Header />

      <main>
        <HeroSection
          meta={standardsData.meta}
          confirmedCount={confirmedCount}
          pendingCount={pendingCount}
          categoryCount={taxonomyStats.categoryCount}
          subCategoryCount={taxonomyStats.subCategoryCount}
          isCustomData={isCustomData}
          onTriggerImport={handleTriggerImport}
        />

        <OverviewSection />

        <BmiCalculator />

        <StandardsTableSection
          standardsData={standardsData}
          isCustomData={isCustomData}
          importMessage={importMessage}
          onClearImportMessage={() => setImportMessage(null)}
          onTriggerImport={handleTriggerImport}
          onExportJson={handleExportJson}
          onResetDefault={handleResetDefault}
        />

        <RetinaWizardSection standardsData={standardsData} />

        <ChecklistFooterSection meta={standardsData.meta} />
      </main>
    </div>
  );
}
