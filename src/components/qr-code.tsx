import { create } from 'qrcode/lib/core/qrcode';
import { View } from 'react-native';

/** A QR code drawn with plain views, so it works on web and phones without extra native modules. */
export function QrCode({ value, size = 220 }: { value: string; size?: number }) {
  const { modules } = create(value, { errorCorrectionLevel: 'M' });
  const quiet = 2;
  const count = modules.size + quiet * 2;
  const cell = size / count;
  const rows = [];
  for (let r = 0; r < modules.size; r++) {
    // Merge runs of dark cells in a row into one view each.
    const runs: { start: number; len: number }[] = [];
    for (let c = 0; c < modules.size; c++) {
      if (!modules.get(r, c)) continue;
      const last = runs[runs.length - 1];
      if (last && last.start + last.len === c) last.len++;
      else runs.push({ start: c, len: 1 });
    }
    for (const run of runs) {
      rows.push(
        <View
          key={`${r}-${run.start}`}
          style={{
            position: 'absolute',
            top: (r + quiet) * cell,
            left: (run.start + quiet) * cell,
            width: run.len * cell + 0.5,
            height: cell + 0.5,
            backgroundColor: '#13302D',
          }}
        />,
      );
    }
  }
  return (
    <View accessibilityRole="image" accessibilityLabel="UPI QR code" style={{ width: size, height: size, backgroundColor: '#fff', borderRadius: 12 }}>
      {rows}
    </View>
  );
}
