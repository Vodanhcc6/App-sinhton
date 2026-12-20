import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  CURATED_ENTRY_PART_STATE_TAGS,
  EMERGENCY_NUMBER,
  normalizeTier2ServerUrl,
  SURVIVAL_KNOWLEDGE_GUIDES,
  type CatalogEntry,
  type MaterialState,
  type PartType,
} from '@app-sinhton/core';
import { useAppStore } from '../state/app-store';
import { checkTier2Health } from '../features/scanner/hybrid-vision-service';
import {
  PART_LABELS_VI,
  STATE_LABELS_VI,
  TOUCH_TARGET_MIN,
  getPalette,
  normalizeViSearch,
} from '../theme/outdoor-theme';
import { SafetyBadge } from '../components/SafetyBadge';

type SubTab = 'dict' | 'guides' | 'settings';

export function EncyclopediaScreen() {
  const {
    themeMode,
    approvedEntries,
    tagLabelsById,
    tier2ServerUrl,
    tier2AutoVerifyOnFreeze,
    tier2LiveAssist,
    addFoundMaterial,
    setThemeMode,
    setTier2ServerUrl,
    setTier2AutoVerifyOnFreeze,
    setTier2LiveAssist,
  } = useAppStore();
  const palette = getPalette(themeMode);

  const [subTab, setSubTab] = useState<SubTab>('dict');
  const [query, setQuery] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<CatalogEntry | null>(null);
  const [selectedPart, setSelectedPart] = useState<PartType>('leaf');
  const [selectedState, setSelectedState] = useState<MaterialState>('fresh');
  const [urlDraft, setUrlDraft] = useState(tier2ServerUrl);
  const [checkingServer, setCheckingServer] = useState(false);
  const [serverCheckVi, setServerCheckVi] = useState<{ ok: boolean; text: string } | null>(null);

  const saveAndTestTier2 = async () => {
    const normalized = normalizeTier2ServerUrl(urlDraft);
    if (!normalized) {
      setTier2ServerUrl('');
      setServerCheckVi(null);
      Alert.alert('Đã tắt Tier 2', 'App chỉ dùng mô hình trên máy (offline).');
      return;
    }
    // Save the canonical form (e.g. "192.168.1.5:8765/health" → "http://192.168.1.5:8765").
    setUrlDraft(normalized.baseUrl);
    setTier2ServerUrl(normalized.baseUrl);
    if (!tier2AutoVerifyOnFreeze) setTier2AutoVerifyOnFreeze(true);
    setCheckingServer(true);
    setServerCheckVi(null);
    const h = await checkTier2Health(normalized.baseUrl, 5_000);
    setCheckingServer(false);
    if (h.kind === 'edge') {
      setServerCheckVi({ ok: true, text: `Đã lưu Edge Function: ${normalized.baseUrl}` });
      return;
    }
    setServerCheckVi(
      h.ok
        ? {
            ok: true,
            text: `✅ Đã kết nối ${normalized.baseUrl} (${h.latencyMs ?? '?'}ms, ${h.loadedEntries ?? '?'} mục + ${h.loadedGearItems ?? '?'} đồ dùng). Sang tab Quét Live sẽ thấy dòng "🖥️ Máy chủ".`,
          }
        : { ok: false, text: `❌ ${h.messageVi}\nĐịa chỉ đã lưu: ${normalized.baseUrl}` },
    );
  };

  const filteredEntries = useMemo(() => {
    const q = normalizeViSearch(query);
    if (!q) return approvedEntries;
    return approvedEntries.filter((e) => {
      const hay = normalizeViSearch(
        [e.commonNameVi, e.scientificName ?? '', ...e.aliasesVi, e.descriptionVi].join(' '),
      );
      return hay.includes(q);
    });
  }, [approvedEntries, query]);

  const handleOpenEntry = (entry: CatalogEntry) => {
    const mappings = CURATED_ENTRY_PART_STATE_TAGS.filter((t) => t.entryId === entry.id);
    setSelectedPart(mappings[0]?.part ?? (entry.entryType === 'natural_material' ? 'whole_material' : 'leaf'));
    setSelectedState(mappings[0]?.state === 'dry' ? 'dry' : 'fresh');
    setSelectedEntry(entry);
  };

  const handleAddManual = () => {
    if (!selectedEntry) return;
    const res = addFoundMaterial({
      entryId: selectedEntry.id,
      part: selectedPart,
      state: selectedState,
      source: 'manual',
      confidence: null,
      confirmedChecklist: selectedEntry.safetyLabel === 'safe_whitelist',
    });
    if (!res.ok) {
      Alert.alert('Bị chặn an toàn', res.errorVi ?? 'Không thể thêm mục này.');
      return;
    }
    Alert.alert('Đã thêm vào túi đồ', `${selectedEntry.commonNameVi} (${PART_LABELS_VI[selectedPart]} • ${STATE_LABELS_VI[selectedState]}).`);
    setSelectedEntry(null);
  };

  return (
    <View style={[styles.container, { backgroundColor: palette.bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: palette.text }]}>Từ điển & Cẩm nang</Text>

        {/* Subtabs */}
        <View style={styles.subTabRow}>
          {(
            [
              ['dict', `Từ điển (${approvedEntries.length})`],
              ['guides', `Sinh tồn (${SURVIVAL_KNOWLEDGE_GUIDES.length})`],
              ['settings', 'Cài đặt'],
            ] as Array<[SubTab, string]>
          ).map(([key, label]) => {
            const active = subTab === key;
            return (
              <Pressable
                key={key}
                onPress={() => setSubTab(key)}
                style={[
                  styles.subTabBtn,
                  {
                    backgroundColor: active ? palette.accent : palette.surface,
                    borderColor: active ? palette.accent : palette.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: active ? palette.accentText : palette.text,
                    fontWeight: '700',
                    fontSize: 13,
                  }}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {subTab === 'dict' ? (
          <View style={{ gap: 10 }}>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Tìm tên Việt, không dấu, tên khoa học..."
              placeholderTextColor={palette.textMuted}
              style={[
                styles.searchInput,
                { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text },
              ]}
            />
            {filteredEntries.map((entry) => (
              <Pressable
                key={entry.id}
                onPress={() => handleOpenEntry(entry)}
                style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}
              >
                <View style={styles.cardHeader}>
                  <Text style={{ color: palette.text, fontSize: 17, fontWeight: '800', flex: 1 }}>
                    {entry.commonNameVi}
                  </Text>
                  <SafetyBadge
                    safetyLabel={entry.safetyLabel}
                    isProtected={entry.isProtected}
                    palette={palette}
                    compact
                  />
                </View>
                {entry.scientificName ? (
                  <Text style={{ color: palette.textMuted, fontSize: 13, fontStyle: 'italic' }}>
                    {entry.scientificName}
                  </Text>
                ) : null}
                <Text style={{ color: palette.textMuted, fontSize: 14, marginTop: 3 }} numberOfLines={2}>
                  {entry.descriptionVi}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        {subTab === 'guides' ? (
          <View style={{ gap: 10 }}>
            <View style={[styles.card, { backgroundColor: palette.dangerBg, borderColor: palette.dangerBorder }]}>
              <Text style={{ color: palette.dangerText, fontSize: 17, fontWeight: '800' }}>
                🆘 Khẩn cấp tại Việt Nam: Gọi {EMERGENCY_NUMBER}
              </Text>
              <Text style={{ color: palette.dangerText, fontSize: 14, marginTop: 4 }}>
                Đồ án học thuật — không thay thế huấn luyện sơ cứu hoặc lực lượng cứu hộ chuyên nghiệp.
              </Text>
            </View>
            {SURVIVAL_KNOWLEDGE_GUIDES.map((guide) => (
              <View
                key={guide.id}
                style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}
              >
                <Text style={{ color: palette.accent, fontSize: 17, fontWeight: '800' }}>
                  {guide.titleVi}
                </Text>
                <Text style={{ color: palette.text, fontSize: 14, marginTop: 4, lineHeight: 20 }}>
                  {guide.summaryVi}
                </Text>
                {guide.keyPrinciplesVi.map((p, i) => (
                  <Text key={i} style={{ color: palette.textMuted, fontSize: 14, marginTop: 4 }}>
                    • {p}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        ) : null}

        {subTab === 'settings' ? (
          <View style={{ gap: 12 }}>
            <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Text style={{ color: palette.text, fontSize: 17, fontWeight: '800' }}>
                Giao diện thực địa
              </Text>
              <View style={styles.settingRow}>
                <Text style={{ color: palette.text, fontSize: 15, flex: 1 }}>
                  Chế độ Nắng gắt (High-Contrast Daylight)
                </Text>
                <Switch
                  value={themeMode === 'daylight'}
                  onValueChange={(v) => setThemeMode(v ? 'daylight' : 'dark')}
                />
              </View>
            </View>

            <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Text style={{ color: palette.text, fontSize: 17, fontWeight: '800' }}>
                Hybrid Tier 2 (Đối chiếu sâu khi Freeze)
              </Text>
              <Text style={{ color: palette.textMuted, fontSize: 13, marginTop: 4, lineHeight: 19 }}>
                Tier 1 chạy 100% offline trên máy bằng BioCLIP ONNX int8 (tự lọc bỏ vật lạ ngoài từ điển). Tuỳ chọn: trên máy tính cùng Wi-Fi bấm đúp `start-lan-server.bat` (hoặc `npm run vision:lan-server`), rồi nhập địa chỉ 👉 mà cửa sổ máy chủ in ra (chỉ cần IP, app tự thêm http:// và :8765). Khi kết nối, app gửi kèm khung hình cho máy chủ lúc quét live và khi bấm Khóa mẫu.
              </Text>
              <TextInput
                value={urlDraft}
                onChangeText={setUrlDraft}
                placeholder="IP máy tính, vd 192.168.x.x (xem cửa sổ máy chủ)"
                placeholderTextColor={palette.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                style={[
                  styles.searchInput,
                  {
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                    color: palette.text,
                    marginTop: 8,
                  },
                ]}
              />
              <View style={styles.settingRow}>
                <Text style={{ color: palette.text, fontSize: 14, flex: 1 }}>
                  Gửi khung hình cho máy chủ khi quét Live (~1 ảnh / 1,5 giây)
                </Text>
                <Switch value={tier2LiveAssist} onValueChange={setTier2LiveAssist} />
              </View>
              <View style={styles.settingRow}>
                <Text style={{ color: palette.text, fontSize: 14, flex: 1 }}>
                  Tự đối chiếu Tier 2 khi bấm Khóa mẫu (Freeze)
                </Text>
                <Switch
                  value={tier2AutoVerifyOnFreeze}
                  onValueChange={setTier2AutoVerifyOnFreeze}
                />
              </View>
              <Pressable
                onPress={saveAndTestTier2}
                disabled={checkingServer}
                style={[styles.saveBtn, { backgroundColor: palette.accent }]}
              >
                {checkingServer ? (
                  <ActivityIndicator color={palette.accentText} />
                ) : (
                  <Text style={{ color: palette.accentText, fontWeight: '800', fontSize: 15 }}>
                    Lưu & kiểm tra kết nối
                  </Text>
                )}
              </Pressable>
              {serverCheckVi ? (
                <Text
                  style={{
                    color: serverCheckVi.ok ? palette.text : '#F87171',
                    fontSize: 14,
                    marginTop: 8,
                    lineHeight: 20,
                    fontWeight: '600',
                  }}
                >
                  {serverCheckVi.text}
                </Text>
              ) : null}
            </View>

            <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Text style={{ color: palette.text, fontSize: 16, fontWeight: '800' }}>
                Giới thiệu & Giấy phép
              </Text>
              <Text style={{ color: palette.textMuted, fontSize: 14, marginTop: 4, lineHeight: 20 }}>
                App-sinhton v0.1.4 (Quét rộng đa vật thể + 79 mục từ điển + máy chủ LAN live) — Đồ án môn học. Mô hình on-device: `imageomics/bioclip` (ONNX int8, MIT license) + bộ lọc vật lạ OOD 55 mẫu + đề xuất vùng trọng tâm đa vật thể. Mọi công thức và cảnh báo an toàn lấy từ cơ sở dữ liệu `peer_reviewed` (≥ 2 nguồn uy tín), không do LLM sinh trực tiếp.
              </Text>
            </View>
          </View>
        ) : null}
        <View style={{ height: 28 }} />
      </ScrollView>

      {/* Entry Detail Modal */}
      <Modal
        visible={selectedEntry !== null}
        animationType="slide"
        onRequestClose={() => setSelectedEntry(null)}
      >
        {selectedEntry ? (
          <View style={[styles.modalRoot, { backgroundColor: palette.bg }]}>
            <ScrollView contentContainerStyle={styles.modalContent}>
              <SafetyBadge
                safetyLabel={selectedEntry.safetyLabel}
                isProtected={selectedEntry.isProtected}
                palette={palette}
              />
              <Text style={[styles.modalTitle, { color: palette.text }]}>
                {selectedEntry.commonNameVi}
              </Text>
              {selectedEntry.scientificName ? (
                <Text style={{ color: palette.textMuted, fontSize: 15, fontStyle: 'italic' }}>
                  {selectedEntry.scientificName}
                </Text>
              ) : null}
              <Text style={{ color: palette.text, fontSize: 15, lineHeight: 22 }}>
                {selectedEntry.descriptionVi}
              </Text>

              {selectedEntry.isProtected ? (
                <View style={[styles.infoBox, { backgroundColor: palette.protectedBg, borderColor: palette.protectedBorder }]}>
                  <Text style={{ color: palette.protectedText, fontWeight: '800', fontSize: 15 }}>
                    {selectedEntry.protectedNoteVi ?? 'Loài bảo tồn — Không thu hái.'}
                  </Text>
                </View>
              ) : null}

              {selectedEntry.identificationTraits.tasteAndAromaVi ? (
                <View style={[styles.infoBox, { backgroundColor: palette.safeBg, borderColor: palette.safeBorder }]}>
                  <Text style={{ color: palette.safeText, fontWeight: '800', fontSize: 15 }}>
                    Vị & Mùi tinh dầu
                  </Text>
                  <Text style={{ color: palette.safeText, fontSize: 14, marginTop: 4 }}>
                    {selectedEntry.identificationTraits.tasteAndAromaVi}
                  </Text>
                  {selectedEntry.identificationTraits.culinaryPrepNoteVi ? (
                    <Text style={{ color: palette.safeText, fontSize: 14, marginTop: 4 }}>
                      Sơ chế: {selectedEntry.identificationTraits.culinaryPrepNoteVi}
                    </Text>
                  ) : null}
                </View>
              ) : null}

              {selectedEntry.lookalikeWarnings.length > 0 ? (
                <View style={[styles.infoBox, { backgroundColor: palette.cautionBg, borderColor: palette.cautionBorder }]}>
                  <Text style={{ color: palette.cautionText, fontWeight: '800', fontSize: 15 }}>
                    ⚠ So sánh loài dễ nhầm
                  </Text>
                  {selectedEntry.lookalikeWarnings.map((w, i) => (
                    <View key={i} style={{ marginTop: 6 }}>
                      <Text style={{ color: palette.cautionText, fontWeight: '700', fontSize: 14 }}>
                        • {w.nameVi} {w.scientificName ? `(${w.scientificName})` : ''}
                      </Text>
                      <Text style={{ color: palette.cautionText, fontSize: 13 }}>
                        Phân biệt: {w.keyDifferencesVi}
                      </Text>
                      <Text style={{ color: palette.cautionText, fontSize: 13 }}>
                        Rủi ro: {w.toxicitySummaryVi}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}

              {/* Tags */}
              {!selectedEntry.isProtected &&
              selectedEntry.entryType !== 'fungi' &&
              selectedEntry.safetyLabel !== 'toxic' ? (
                <View style={[styles.infoBox, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                  <Text style={{ color: palette.text, fontWeight: '800', fontSize: 15 }}>
                    Thêm thủ công vào túi nguyên liệu
                  </Text>
                  <View style={styles.chipRow}>
                    {(['leaf', 'stem', 'bark', 'wood_culm', 'resin_sap', 'fiber_husk', 'rhizome_root', 'whole_material'] as PartType[]).map((part) => (
                      <Pressable
                        key={part}
                        onPress={() => setSelectedPart(part)}
                        style={[
                          styles.smallChip,
                          {
                            backgroundColor: selectedPart === part ? palette.accent : palette.surfaceAlt,
                            borderColor: selectedPart === part ? palette.accent : palette.border,
                          },
                        ]}
                      >
                        <Text style={{ color: selectedPart === part ? palette.accentText : palette.text, fontSize: 12, fontWeight: '700' }}>
                          {PART_LABELS_VI[part]}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                  <View style={styles.chipRow}>
                    {(['fresh', 'dry', 'raw'] as MaterialState[]).map((st) => (
                      <Pressable
                        key={st}
                        onPress={() => setSelectedState(st)}
                        style={[
                          styles.smallChip,
                          {
                            backgroundColor: selectedState === st ? palette.accent : palette.surfaceAlt,
                            borderColor: selectedState === st ? palette.accent : palette.border,
                          },
                        ]}
                      >
                        <Text style={{ color: selectedState === st ? palette.accentText : palette.text, fontSize: 12, fontWeight: '700' }}>
                          {STATE_LABELS_VI[st]}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                  <Pressable onPress={handleAddManual} style={[styles.saveBtn, { backgroundColor: palette.accent, marginTop: 8 }]}>
                    <Text style={{ color: palette.accentText, fontWeight: '800', fontSize: 15 }}>
                      + Ghi vào túi nguyên liệu
                    </Text>
                  </Pressable>
                  <Text style={{ color: palette.textMuted, fontSize: 12, marginTop: 6 }}>
                    Tags: {CURATED_ENTRY_PART_STATE_TAGS.filter((t) => t.entryId === selectedEntry.id)
                      .map((t) => tagLabelsById.get(t.tagId) ?? t.tagId)
                      .join(', ') || 'Không có tag trực tiếp'}
                  </Text>
                </View>
              ) : null}

              <Text style={{ color: palette.textMuted, fontSize: 12, marginTop: 8 }}>
                Kiểm duyệt: {selectedEntry.reviewLevel} • Giấy phép: {selectedEntry.licenseTag} • Nguồn ({selectedEntry.sources.length}):{' '}
                {selectedEntry.sources.map((s) => s.title).join('; ')}
              </Text>
            </ScrollView>

            <View style={[styles.modalFooter, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Pressable onPress={() => setSelectedEntry(null)} style={[styles.saveBtn, { backgroundColor: palette.accent }]}>
                <Text style={{ color: palette.accentText, fontWeight: '800', fontSize: 16 }}>
                  Đóng hồ sơ
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 10 },
  title: { fontSize: 24, fontWeight: '800' },
  subTabRow: { flexDirection: 'row', gap: 8 },
  subTabBtn: {
    flex: 1,
    minHeight: TOUCH_TARGET_MIN,
    borderRadius: 12,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchInput: {
    minHeight: TOUCH_TARGET_MIN,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    fontSize: 15,
  },
  card: { padding: 14, borderRadius: 12, borderWidth: 1.5 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  saveBtn: {
    minHeight: TOUCH_TARGET_MIN,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  modalRoot: { flex: 1 },
  modalContent: { padding: 18, gap: 10, paddingBottom: 32 },
  modalTitle: { fontSize: 24, fontWeight: '800' },
  infoBox: { padding: 14, borderRadius: 12, borderWidth: 1.5, gap: 4 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  smallChip: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, borderWidth: 1 },
  modalFooter: { padding: 14, borderTopWidth: 1 },
});
