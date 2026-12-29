export function gearWarning(description = ''): string | undefined {
  const start = description.indexOf('TUYỆT ĐỐI');
  return start === -1 ? undefined : description.slice(start).trimEnd();
}
