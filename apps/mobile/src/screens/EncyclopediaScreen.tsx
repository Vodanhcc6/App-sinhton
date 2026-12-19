import React, { useMemo, useState } from 'react';
import {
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
  SURVIVAL_KNOWLEDGE_GUIDES,
  type CatalogEntry,
  type MaterialState,
  type PartType,
} from '@app-sinhton/core';
import { useAppStore } from '../state/app-store';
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
    addFoundMaterial,
    setThemeMode,
    setTier2ServerUrl,
    setTier2AutoVerifyOnFreeze,
  } = useAppStore();
  const palette = getPalette(themeMode);

  const [subTab, setSubTab] = useState<SubTab>('dict');
  const [query, setQuery] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<CatalogEntry | null>(null);
  const [selectedPart, setSelectedPart] = useState<PartType>('leaf');
  const [selectedState, setSelectedState] = useState<MaterialState>('fresh');
  const [urlDraft, setUrlDraft] = useState(tier2ServerUrl);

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
                Tier 1 chạy 100% offline trên máy bằng BioCLIP ONNX int8 (tự lọc bỏ vật lạ ngoài từ điển). Tuỳ chọn: trên máy tính cùng Wi-Fi chạy `npm run vision:lan-server` rồi nhập `http://IP-máy-tính:8765` (hoặc URL proxy Supabase `.../functions/v1/scan-identify`) để đối chiếu sâu bằng 2 model (BioCLIP + OpenCLIP) khi bấm Khóa mẫu.
              </Text>
              <TextInput
                value={urlDraft}
                onChangeText={setUrlDraft}
                placeholder="http://192.168.1.10:8765 hoặc https://.../scan-identify"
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
                  Tự đối chiếu Tier 2 khi bấm Khóa mẫu (Freeze)
                </Text>
                <Switch
                  value={tier2AutoVerifyOnFreeze}
                  onValueChange={setTier2AutoVerifyOnFreeze}
                />
              </View>
              <Pressable
                onPress={() => {
                  setTier2ServerUrl(urlDraft);
                  Alert.alert('Đã lưu', urlDraft ? `Tier 2 URL: ${urlDraft}` : 'Đã tắt Tier 2 server.');
                }}
                style={[styles.saveBtn, { backgroundColor: palette.accent }]}
              >
                <Text style={{ color: palette.accentText, fontWeight: '800', fontSize: 15 }}>
                  Lưu cấu hình Hybrid
                </Text>
              </Pressable>
            </View>

            <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Text style={{ color: palette.text, fontSize: 16, fontWeight: '800' }}>
                Giới thiệu & Giấy phép
              </Text>
              <Text style={{ color: palette.textMuted, fontSize: 14, marginTop: 4, lineHeight: 20 }}>
                App-sinhton v0.1.2 (Hybrid Real-Time APK) — Đồ án môn học. Mô hình on-device: `imageomics/bioclip` (ONNX int8, MIT license) + bộ lọc vật lạ OOD 55 mẫu. Mọi công thức và cảnh báo an toàn lấy từ cơ sở dữ liệu `peer_reviewed` (≥ 2 nguồn uy tín), không do LLM sinh trực tiếp.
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
