export const themes = [
  { id: "plana", name: "普拉娜", english: "Plana" },
  { id: "arona", name: "阿罗娜", english: "Arona" },
] as const;

export type ThemeId = (typeof themes)[number]["id"];
export const defaultTheme: ThemeId = "plana";

export function isTheme(value: unknown): value is ThemeId {
  return themes.some(({ id }) => id === value);
}
