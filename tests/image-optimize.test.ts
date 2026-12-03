import { afterEach, beforeEach, expect, test } from "bun:test";
import { optimizeImage, isImageOptimizationCandidate } from "../src/lib/imageOptimize";

const originalDocument = globalThis.document;
const originalBitmap = globalThis.createImageBitmap;
let width = 3200;
let height = 2400;
let encoded: Blob | null;
let dimensions: number[];
let encoding: unknown[];
let closed: boolean;

beforeEach(() => {
  width = 3200;
  height = 2400;
  encoded = new Blob([new Uint8Array(100)], { type: "image/webp" });
  dimensions = [];
  encoding = [];
  closed = false;
  globalThis.createImageBitmap = (async () => ({ width, height, close: () => { closed = true; } })) as typeof createImageBitmap;
  globalThis.document = {
    createElement: () => {
      const canvas = {
        width: 0, height: 0,
        getContext: () => ({ drawImage: () => { dimensions = [canvas.width, canvas.height]; } }),
        toBlob: (callback: BlobCallback, type: string, quality: number) => { encoding = [type, quality]; callback(encoded); },
      };
      return canvas;
    },
  } as unknown as Document;
});

afterEach(() => {
  globalThis.document = originalDocument;
  globalThis.createImageBitmap = originalBitmap;
});

const input = () => new File([new Uint8Array(1000)], "product.png", { type: "image/png" });

test("limits the longest side to 1600 and preserves proportions", async () => {
  await optimizeImage(input());
  expect(dimensions).toEqual([1600, 1200]);
  expect(closed).toBe(true);
});

test("never upscales a smaller photo", async () => {
  width = 400; height = 600;
  await optimizeImage(input());
  expect(dimensions).toEqual([400, 600]);
});

test("encodes WebP at quality 0.82 and returns the WebP filename and type", async () => {
  const result = await optimizeImage(input());
  expect(encoding).toEqual(["image/webp", 0.82]);
  expect([result.name, result.type, result.size]).toEqual(["product.webp", "image/webp", 100]);
});

test("unsupported WebP encoding returns the identical original file", async () => {
  encoded = new Blob(["fallback"], { type: "image/png" });
  const file = input();
  expect(await optimizeImage(file)).toBe(file);
});

test("equal or larger output returns the identical original file", async () => {
  const file = input();
  for (const size of [1000, 1001]) {
    encoded = new Blob([new Uint8Array(size)], { type: "image/webp" });
    expect(await optimizeImage(file)).toBe(file);
  }
});

test("null encoding returns the identical original file", async () => {
  encoded = null;
  const file = input();
  expect(await optimizeImage(file)).toBe(file);
});

test("candidate rules include non-WebP files and WebP strictly over 300 KB", () => {
  expect(isImageOptimizationCandidate("item/photo.png", "image/png", 100)).toBe(true);
  expect(isImageOptimizationCandidate("item/photo.webp", "image/webp", 300_001)).toBe(true);
  expect(isImageOptimizationCandidate("item/photo.webp", "image/webp", 300_000)).toBe(false);
  expect(isImageOptimizationCandidate(null, "image/png", 1_000_000)).toBe(false);
});