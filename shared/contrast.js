// Relative luminance of opaque sRGB colors emitted by generators and getComputedStyle.
function luminance(color) {
  const values = /^#[\da-f]{6}$/i.test(color)
    ? color
        .slice(1)
        .match(/../g)
        .map((pair) => parseInt(pair, 16))
    : /^rgb\(\d+, \d+, \d+\)$/.test(color) && color.match(/\d+/g).map(Number)
  if (!values || values.some((value) => value > 255))
    throw new Error('Expected an opaque sRGB color: ' + color)
  const [r, g, b] = values
    .map((v) => v / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(a, b) {
  const x = luminance(a)
  const y = luminance(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}
