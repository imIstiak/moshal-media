/** Round steps for the axis of a chart, from 0 to the first one that is not below the highest value. */
export const axisSteps = (highest: number) => {
  const rough = Math.max(highest / 4, 1);
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((times) => times * power).find((step) => step >= rough)!;
  return Array.from({ length: Math.ceil(Math.max(highest, 1) / step) + 1 }, (_, i) => i * step);
};

export const fileSize = (bytes: number) => {
  const [unit, name] = bytes >= 1e9 ? [1e9, "GB"] : bytes >= 1e6 ? [1e6, "MB"] : [1e3, "KB"];
  return `${(bytes / Number(unit)).toLocaleString("en", { maximumFractionDigits: bytes >= 1e6 ? 1 : 0 })} ${name}`;
};
