import * as Location from 'expo-location';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  CURATED_ENTRY_PART_STATE_TAGS,
  CURATED_REGION_AVAILABILITY,
  blurCoordinatesToGrid,
} from '@app-sinhton/core';
import { useAppStore } from '../state/app-store';
import { TOUCH_TARGET_MIN, VIETNAM_REGIONS, getPalette } from '../theme/outdoor-theme';
import { SafetyBadge } from '../components/SafetyBadge';

function inferRegionFromLatLon(lat: number, lon: number): string {
  if (lat >= 20.5 && lon < 104.8) return 'tay_bac';
  if (lat >= 20.5 && lon >= 104.8) return 'dong_bac';
  if (lat >= 15.0 && lat < 20.5) return 'bac_trung_bo_truong_son';
  if (lat >= 11.4 && lat < 15.0 && lon >= 107.0) return 'tay_nguyen';
  if (lat >= 10.6 && lat < 11.6) return 'dong_nam_bo';
  return 'ngap_man_tram_nam_bo';
}

export function RegionMapScreen() {
  const {
    themeMode,
    regionCode,
    season,
    blurredGrid,
    entriesById,
    tagLabelsById,
    setRegionCode,
    setSeason,
    setBlurredGrid,
    openEntryInEncyclopedia,
  } = useAppStore();
  const palette = getPalette(themeMode);

  const [locating, setLocating] = useState(false);
  const [selectedTag, setSelectedTag] = useState<string>('all');

  const handleRequestLocation = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Chưa cấp quyền vị trí',
          'Bạn vẫn có thể tự chọn 1 trong 6 vùng sinh thái Việt Nam bên dưới.',
        );
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const grid = blurCoordinatesToGrid(pos.coords.latitude, pos.coords.longitude, 0.25);
      setBlurredGrid(grid);
      const inferred = inferRegionFromLatLon(grid.gridLat, grid.gridLon);
      setRegionCode(inferred);
    } catch {
      Alert.alert(
        'Không lấy được GPS',
        'Vui lòng bật định vị hoặc chọn thủ công vùng sinh thái.',
      );
    } finally {
      setLocating(false);
    }
  };

  const regionRows = useMemo(() => {
    const byEntry = new Map<string, { score: number; biome: string; season: string }>();
    for (const row of CURATED_REGION_AVAILABILITY) {
      if (row.regionCode !== regionCode) continue;
      if (row.season !== season && row.season !== 'all') continue;
      const entry = entriesById.get(row.entryId);
      if (
        !entry ||
        entry.status !== 'approved' ||
        entry.isQuarantined ||
        entry.isProtected ||
        entry.entryType === 'fungi' ||
        entry.safetyLabel === 'toxic'
      ) {
        continue;
      }
      const prev = byEntry.get(row.entryId);
      if (!prev || row.availabilityScore > prev.score) {
        byEntry.set(row.entryId, {
          score: row.availabilityScore,
          biome: row.biome,
          season: row.season,
        });
      }
    }

    const list = Array.from(byEntry.entries())
      .map(([entryId, info]) => {
        const tags = CURATED_ENTRY_PART_STATE_TAGS.filter((t) => t.entryId === entryId).map(
          (t) => t.tagId,
        );
        return {
          entryId,
          entry: entriesById.get(entryId)!,
          score: info.score,
          biome: info.biome,
          tags: Array.from(new Set(tags)),
        };
      })
      .filter((item) => selectedTag === 'all' || item.tags.includes(selectedTag))
      .sort((a, b) => b.score - a.score);

    return list;
  }, [regionCode, season, entriesById, selectedTag]);

  const filterTags = useMemo(
    () => [
      { id: 'all', label: 'Tất cả' },
      ...Array.from(tagLabelsById.entries()).map(([id, label]) => ({ id, label })),
    ],
    [tagLabelsById],
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.bg }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: palette.text }]}>Vùng sinh thái & Phân bố</Text>
      <Text style={[styles.subtitle, { color: palette.textMuted }]}>
        GPS chỉ đọc foreground khi bạn bấm và làm mờ ngay trên máy theo ô lưới 0.25° (~25–28 km).
      </Text>

      {/* Privacy GPS Action */}
      <Pressable
        onPress={handleRequestLocation}
        disabled={locating}
        style={[styles.gpsBtn, { backgroundColor: palette.accent }]}
      >
        {locating ? (
          <ActivityIndicator color={palette.accentText} />
        ) : (
          <Text style={{ color: palette.accentText, fontSize: 16, fontWeight: '800' }}>
            📍 Tự nhận vùng (Làm mờ 0.25°)
          </Text>
        )}
      </Pressable>

      {blurredGrid ? (
        <View style={[styles.infoCard, { backgroundColor: palette.craftBg, borderColor: palette.craftBorder }]}>
          <Text style={{ color: palette.craftText, fontWeight: '700', fontSize: 14 }}>
            Ô lưới bảo mật hiện tại: {blurredGrid.gridCellId} ({blurredGrid.gridLat}°,{' '}
            {blurredGrid.gridLon}°)
          </Text>
        </View>
      ) : null}

      {/* Season Toggle */}
      <View style={styles.seasonRow}>
        {(['dry', 'wet'] as const).map((s) => {
          const active = season === s;
          return (
            <Pressable
              key={s}
              onPress={() => setSeason(s)}
              style={[
                styles.seasonBtn,
                {
                  backgroundColor: active ? palette.cautionBg : palette.surface,
                  borderColor: active ? palette.cautionBorder : palette.border,
                },
              ]}
            >
              <Text
                style={{
                  color: active ? palette.cautionText : palette.text,
                  fontWeight: '800',
                  fontSize: 15,
                }}
              >
                {s === 'dry' ? '☀ Mùa khô' : '🌧 Mùa mưa'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* 6 Regions */}
      <Text style={[styles.sectionTitle, { color: palette.text }]}>6 vùng sinh thái Việt Nam</Text>
      <View style={styles.regionGrid}>
        {VIETNAM_REGIONS.map((region) => {
          const active = regionCode === region.code;
          return (
            <Pressable
              key={region.code}
              onPress={() => setRegionCode(region.code)}
              style={[
                styles.regionCard,
                {
                  backgroundColor: active ? palette.safeBg : palette.surface,
                  borderColor: active ? palette.safeBorder : palette.border,
                },
              ]}
            >
              <Text style={{ color: palette.text, fontWeight: '800', fontSize: 15 }}>
                {region.nameVi}
              </Text>
              <Text style={{ color: palette.textMuted, fontSize: 12, marginTop: 2 }}>
                {region.hintVi}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Tag filter */}
      <Text style={[styles.sectionTitle, { color: palette.text }]}>
        Lọc theo Material Tag ({regionRows.length} mục)
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {filterTags.map((tag) => {
          const active = selectedTag === tag.id;
          return (
            <Pressable
              key={tag.id}
              onPress={() => setSelectedTag(tag.id)}
              style={[
                styles.tagChip,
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
                {tag.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Conservation notice */}
      <View style={[styles.infoCard, { backgroundColor: palette.protectedBg, borderColor: palette.protectedBorder }]}>
        <Text style={{ color: palette.protectedText, fontSize: 13, fontWeight: '700' }}>
          Leave No Trace: Không thu hái trong Vườn Quốc gia / Khu Bảo tồn. Các loài Sách Đỏ, cây độc và nấm hoang dã đã được tự động loại khỏi danh sách gợi ý tìm kiếm.
        </Text>
      </View>

      {regionRows.map((item) => (
        <Pressable
          key={item.entryId}
          onPress={() => openEntryInEncyclopedia(item.entryId)}
          accessibilityRole="button"
          style={[styles.itemCard, { backgroundColor: palette.surface, borderColor: palette.border }]}
        >
          <View style={styles.itemHeader}>
            <Text style={{ color: palette.text, fontSize: 16, fontWeight: '800', flex: 1 }}>
              {item.entry.commonNameVi}
            </Text>
            <Text style={{ color: palette.safeText, fontWeight: '800', fontSize: 15 }}>
              {Math.round(item.score * 100)}%
            </Text>
          </View>
          <Text style={{ color: palette.textMuted, fontSize: 13 }}>
            Sinh cảnh: {item.biome} •{' '}
            {item.tags.map((t) => tagLabelsById.get(t) ?? t).join(', ') || 'Chế tạo đa dụng'}
          </Text>
          <View style={styles.itemFooter}>
            <SafetyBadge safetyLabel={item.entry.safetyLabel} palette={palette} compact />
            <Text style={{ color: palette.accent, fontWeight: '800', fontSize: 13 }}>
              Xem hồ sơ →
            </Text>
          </View>
        </Pressable>
      ))}
      <View style={{ height: 28 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 10 },
  title: { fontSize: 24, fontWeight: '800' },
  subtitle: { fontSize: 14, lineHeight: 20 },
  gpsBtn: {
    minHeight: TOUCH_TARGET_MIN + 4,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoCard: { padding: 12, borderRadius: 12, borderWidth: 1.5 },
  seasonRow: { flexDirection: 'row', gap: 10 },
  seasonBtn: {
    flex: 1,
    minHeight: TOUCH_TARGET_MIN,
    borderRadius: 12,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', marginTop: 8 },
  regionGrid: { gap: 8 },
  regionCard: { minHeight: TOUCH_TARGET_MIN, padding: 12, borderRadius: 12, borderWidth: 1.5 },
  tagChip: {
    minHeight: TOUCH_TARGET_MIN,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1.5,
    justifyContent: 'center',
  },
  itemCard: { minHeight: TOUCH_TARGET_MIN, padding: 12, borderRadius: 12, borderWidth: 1.2 },
  itemHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  itemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 8,
  },
});
