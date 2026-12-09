export function isFilled(value: string) {
  return value.trim().length > 0 && value.trim().toUpperCase() !== "TODO";
}
