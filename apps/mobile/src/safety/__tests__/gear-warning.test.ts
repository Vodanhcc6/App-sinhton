import assert from 'node:assert/strict';
import test from 'node:test';
import { GEAR_ITEMS_SEED } from '@app-sinhton/core';
import { gearWarning } from '../gear-warning';

test('the gear list keeps the complete warning from the filter cloth description', () => {
  const cloth = GEAR_ITEMS_SEED.find((item) => item.id === 'vai_loc_tho');
  assert.ok(cloth);
  assert.equal(gearWarning(cloth.descriptionVi), 'TUYỆT ĐỐI không thay thế bước đun sôi khử khuẩn.');
});

test('warning extraction preserves punctuation and continuation lines, including at offset zero', () => {
  const warning = 'TUYỆT ĐỐI không bỏ qua!\nDòng tiếp theo.';
  assert.equal(gearWarning(warning), warning);
  assert.equal(gearWarning(`Mô tả. ${warning}  `), warning);
  assert.equal(gearWarning('Mô tả thông thường.'), undefined);
  assert.equal(gearWarning(''), undefined);
  assert.equal(gearWarning(undefined), undefined);
});
