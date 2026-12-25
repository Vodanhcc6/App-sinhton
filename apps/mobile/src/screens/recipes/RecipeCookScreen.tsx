import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ALL_CURATED_RECIPES, EMERGENCY_NUMBER } from '@app-sinhton/core';
import {
  Banner,
  Body,
  Button,
  Card,
  CheckRow,
  EmptyState,
  SafetyChecklist,
  Screen,
  contentStyle,
  usePalette,
} from '../../components/ui';
import { ACADEMIC_DATA_DISCLAIMER_VI } from '../../safety/checklists';
import { checklistComplete, recipeNeedsGate } from '../../safety/ui-gates';
import { SPACE, TYPE } from '../../theme/outdoor-theme';

function formatClock(totalSeconds: number): string {
  return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, '0')}`;
}

/**
 * Step-by-step view. The safety gate lives here, so no entry point can reach the steps of a
 * gated recipe without ticking every box again.
 */
export function RecipeCookScreen({ recipeId }: { recipeId: string }) {
  const palette = usePalette();
  const recipe = useMemo(() => ALL_CURATED_RECIPES.find((r) => r.id === recipeId), [recipeId]);

  const [checks, setChecks] = useState<boolean[]>(
    () => recipe?.safetyChecklistVi.map(() => false) ?? [],
  );
  const [unlocked, setUnlocked] = useState(() => recipe !== undefined && !recipeNeedsGate(recipe));
  const [doneSteps, setDoneSteps] = useState<ReadonlySet<number>>(new Set());
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  const ticking = secondsLeft !== null && secondsLeft > 0;
  useEffect(() => {
    if (!ticking) return;
    const handle = setInterval(
      () => setSecondsLeft((prev) => (prev !== null && prev > 1 ? prev - 1 : prev === null ? null : 0)),
      1000,
    );
    return () => clearInterval(handle);
  }, [ticking]);

  if (!recipe) {
    return (
      <Screen title="Hướng dẫn" back>
        <EmptyState title="Không tìm thấy công thức" body="Quay lại danh sách và chọn lại." />
      </Screen>
    );
  }

  const toggleCheck = (index: number) => {
    const next = checks.map((v, i) => (i === index ? !v : v));
    setChecks(next);
    if (checklistComplete(next, recipe.safetyChecklistVi.length)) setUnlocked(true);
  };

  const toggleStep = (stepNumber: number) => {
    setDoneSteps((prev) => {
      const next = new Set(prev);
      if (!next.delete(stepNumber)) next.add(stepNumber);
      return next;
    });
  };

  return (
    <Screen
      title={recipe.titleVi}
      subtitle={
        unlocked
          ? `Đã xong ${doneSteps.size}/${recipe.stepsVi.length} bước`
          : 'Xác minh an toàn trước khi làm'
      }
      back
      footer={
        secondsLeft !== null ? (
          <View style={styles.timer} accessibilityLiveRegion="polite">
            <Text style={[TYPE.warning, styles.timerText, { color: palette.text }]}>
              {secondsLeft === 0 ? 'Hết giờ!' : formatClock(secondsLeft)}
            </Text>
            <Button label="Tắt hẹn giờ" tone="secondary" onPress={() => setSecondsLeft(null)} />
          </View>
        ) : undefined
      }
    >
      <ScrollView contentContainerStyle={contentStyle}>
        {recipe.category === 'food_spice' ? (
          <Banner tone="caution" lines={[ACADEMIC_DATA_DISCLAIMER_VI]} />
        ) : null}
        {recipe.safetyWarningsVi.length > 0 ? (
          <Banner
            tone="danger"
            title={`▲ Cảnh báo an toàn (khẩn cấp: ${EMERGENCY_NUMBER})`}
            lines={recipe.safetyWarningsVi}
          />
        ) : null}

        {!unlocked ? (
          <SafetyChecklist
            title={`Xác nhận đủ ${recipe.safetyChecklistVi.length} mục để mở hướng dẫn`}
            items={recipe.safetyChecklistVi}
            checks={checks}
            onToggle={toggleCheck}
          />
        ) : (
          recipe.stepsVi.map((step) => (
            <Card key={step.stepNumber}>
              <CheckRow
                label={`Bước ${step.stepNumber}: ${step.titleVi}`}
                checked={doneSteps.has(step.stepNumber)}
                onToggle={() => toggleStep(step.stepNumber)}
              />
              <Text style={[TYPE.field, { color: palette.text }]}>{step.instructionVi}</Text>
              {step.safetyNoteVi ? (
                <Banner tone="caution" lines={[`▲ ${step.safetyNoteVi}`]} />
              ) : null}
              {step.timerSeconds ? (
                <Button
                  label={`Hẹn giờ ${formatClock(step.timerSeconds)}`}
                  tone="secondary"
                  onPress={() => setSecondsLeft(step.timerSeconds!)}
                />
              ) : null}
            </Card>
          ))
        )}
        {unlocked && doneSteps.size === recipe.stepsVi.length ? (
          <Body>Bạn đã hoàn thành tất cả các bước.</Body>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  timer: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },
  timerText: { flex: 1 },
});
