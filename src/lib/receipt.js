// Receipt scanning with OCR (Tesseract.js runs inside the browser,
// so the photo is never uploaded or saved).
import { estimateDays, addDays } from './expiry.js'

// Short names used on Irish supermarket receipts -> product name
const ALIASES = {
  milk: ['milk', 'mlk', 'lche'], eggs: ['egg'], chicken: ['chicken', 'chkn', 'chick'],
  beef: ['beef'], mince: ['mince'], pork: ['pork'], ham: ['ham'], bacon: ['bacon', 'rashers'],
  salmon: ['salmon'], fish: ['fish', 'cod'], cheese: ['cheese', 'chedd', 'chs'],
  butter: ['butter', 'bttr'], yogurt: ['yog', 'yoghurt', 'yogurt'], cream: ['cream'],
  bread: ['bread', 'loaf'], tomato: ['tomato', 'tomat'], lettuce: ['lettuce'],
  spinach: ['spinach'], onion: ['onion'], potato: ['potato', 'pots', 'spuds'],
  carrot: ['carrot'], mushroom: ['mushroom', 'mush'], pepper: ['pepper'],
  broccoli: ['broccoli'], garlic: ['garlic'], apple: ['apple'], banana: ['banana'],
  lemon: ['lemon'], rice: ['rice'], pasta: ['pasta', 'spaghetti', 'penne'],
}

export function parseReceipt(text) {
  const found = new Set()
  text.toLowerCase().split('\n').forEach((line) => {
    for (const [product, words] of Object.entries(ALIASES)) {
      if (words.some((w) => line.includes(w))) found.add(product)
    }
  })
  return [...found].map((name) => ({ name, expiry: addDays(estimateDays(name)) }))
}

export async function readReceipt(file, onProgress) {
  const { createWorker } = await import('tesseract.js')
  const worker = await createWorker('eng', 1, {
    logger: (m) => m.status === 'recognizing text' && onProgress?.(Math.round(m.progress * 100)),
  })
  const { data } = await worker.recognize(file)
  await worker.terminate()
  return parseReceipt(data.text)
}
