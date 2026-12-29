import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ALL_CURATED_RECIPES, type Recipe } from '@app-sinhton/core';
import {
  Banner,
  Body,
  Button,
  Caption,
  EmptyState,
  SafetyChecklist,
  Screen,
  SectionTitle,
  contentStyle,
  usePalette,
} from '../../components/ui';
import { useNavigation } from '../../navigation/navigation';
import { RADIUS, SPACE, TYPE } from '../../theme/outdoor-theme';
import { cookPage, remainingSeconds, startCook, updateCook } from './cook-flow';
import { RecipeWarnings } from './RecipeWarnings';

function formatClock(totalSeconds: number): string {
  return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, '0')}`;
}

interface Timer {
  stepNumber: number;
  endMs: number;
}

function TimerRow({ timer, onStop }: { timer: Timer; onStop: () => void }) {
  const palette = usePalette();
  const [seconds, setSeconds] = useState(() => remainingSeconds(timer.endMs, Date.now()));

  useEffect(() => {
    const handle = setInterval(() => {
      const left = remainingSeconds(timer.endMs, Date.now());
      setSeconds(left);
      if (left === 0) {
        clearInterval(handle);
        AccessibilityInfo.announceForAccessibility(`Hết giờ! Bước ${timer.stepNumber}.`);
      }
    }, 250);
    return () => clearInterval(handle);
  }, [timer]);

  return (
    <View style={styles.row}>
      <Text style={[TYPE.section, styles.grow, { color: palette.text }]}>
        Bước {timer.stepNumber} · {seconds === 0 ? 'Hết giờ!' : formatClock(seconds)}
      </Text>
      <Button label="Tắt hẹn giờ" tone="secondary" onPress={onStop} />
    </View>
  );
}

export function RecipeCookScreen({ recipeId }: { recipeId: string }) {
  const recipe = ALL_CURATED_RECIPES.find(
    (r) => r.id === recipeId && r.status === 'approved' && !r.isQuarantined,
  );
  if (!recipe) {
    return (
      <Screen title="Hướng dẫn" back>
        <EmptyState title="Không tìm thấy công thức" body="Quay lại danh sách và chọn lại." />
      </Screen>
    );
  }
  return <CookSession key={recipe.id} recipe={recipe} />;
}

function CookSession({ recipe }: { recipe: Recipe }) {
  const palette = usePalette();
  const { pop } = useNavigation();
  const [state, setState] = useState(() => startCook(recipe));
  const [timer, setTimer] = useState<Timer | null>(null);
  const page = cookPage(recipe, state);
  const next = () => setState((prev) => updateCook(recipe, prev, 'next'));
  const restart = () => {
    setTimer(null);
    setState((prev) => updateCook(recipe, prev, 'restart'));
  };

  let content: React.ReactNode;
  let actions: React.ReactNode;
  if (page.kind === 'before') {
    const count = recipe.safetyChecklistVi.length;
    content = (
      <>
        <View style={styles.heading}>
          <SectionTitle>Trước khi làm</SectionTitle>
          <Body>{recipe.titleVi}</Body>
        </View>
        <RecipeWarnings recipe={recipe} />
        {page.gated && (
          <SafetyChecklist
            title={`Xác nhận đủ ${count} mục để mở hướng dẫn`}
            items={recipe.safetyChecklistVi}
            checks={state.checks}
            onToggle={(toggle) => {
              setTimer(null);
              setState((prev) => updateCook(recipe, prev, { toggle }));
            }}
          />
        )}
      </>
    );
    actions = (
      <Button
        large
        disabled={page.locked}
        label={page.locked ? `Tích đủ ${count} mục để mở hướng dẫn` : 'Bắt đầu bước 1'}
        onPress={next}
      />
    );
  } else if (page.kind === 'step') {
    const { step } = page;
    const { timerSeconds } = step;
    const total = recipe.stepsVi.length;
    content = (
      <>
        <Text
          accessibilityRole="progressbar"
          accessibilityLabel="Tiến độ"
          accessibilityValue={{
            min: 0, now: state.page, max: total, text: `Bước ${state.page} trên ${total}`,
          }}
          style={[TYPE.section, { color: palette.accent }]}
        >
          Bước {state.page}/{total}
        </Text>
        <View style={styles.progress} aria-hidden importantForAccessibility="no-hide-descendants">
          {recipe.stepsVi.map((item, i) => (
            <View
              key={item.stepNumber}
              style={[styles.segment, { backgroundColor: i < state.page ? palette.accent : palette.border }]}
            />
          ))}
        </View>
        <Text accessibilityRole="header" style={[TYPE.screen, { color: palette.text }]}>
          {step.titleVi}
        </Text>
        <Text style={[TYPE.field, { color: palette.text }]}>{step.instructionVi}</Text>
        {step.safetyNoteVi ? <Banner tone="caution" lines={[`▲ ${step.safetyNoteVi}`]} /> : null}
        {timerSeconds ? (
          <Button
            label={`Hẹn giờ ${formatClock(timerSeconds)}`}
            tone="secondary"
            onPress={() => setTimer({
              stepNumber: step.stepNumber,
              endMs: Date.now() + timerSeconds * 1000,
            })}
          />
        ) : null}
        <RecipeWarnings recipe={recipe} />
        <Caption>{recipe.titleVi}</Caption>
      </>
    );
    actions = (
      <View style={styles.row}>
        <Button
          large
          grow
          tone="secondary"
          label="Bước trước"
          onPress={() => setState((prev) => updateCook(recipe, prev, 'previous'))}
        />
        <Button large grow label={page.last ? 'Hoàn thành' : 'Xong, bước tiếp'} onPress={next} />
      </View>
    );
  } else {
    content = (
      <>
        <SectionTitle>Bạn đã hoàn thành tất cả các bước.</SectionTitle>
        <Body>{recipe.titleVi}</Body>
      </>
    );
    actions = (
      <>
        <Button large label="Về công thức" onPress={pop} />
        <Button large tone="secondary" label="Xem lại từ đầu" onPress={restart} />
      </>
    );
  }

  return (
    <Screen
      title="Hướng dẫn"
      back
      footer={
        <>
          {timer && <TimerRow key={timer.endMs} timer={timer} onStop={() => setTimer(null)} />}
          {actions}
        </>
      }
    >
      <ScrollView key={state.page} contentContainerStyle={contentStyle}>
        {content}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: SPACE.xs },
  row: { flexDirection: 'row', gap: SPACE.sm, alignItems: 'center' },
  grow: { flex: 1 },
  progress: { flexDirection: 'row', gap: SPACE.xs, marginTop: -SPACE.sm },
  segment: { flex: 1, height: SPACE.sm, borderRadius: RADIUS.pill },
});
