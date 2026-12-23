// Where a dB value sits on the Quiet / Good / Loud bar, 0 to 100. Each third matches its verdict (Good is -30 to -6 dB).
export const zone = (d: number) => (d < -30 ? Math.max(0, (d + 70) / 40) : d <= -6 ? 1 + (d + 30) / 24 : 2 + Math.min(1, (d + 6) / 6)) * (100 / 3);
