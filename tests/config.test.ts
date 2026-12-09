import { describe, expect, it } from "vitest";
import { DEFAULT_CONFIG, effectsOffered, limitProblem, exportDownload, exportFormats, instrumentChoices, keyboardOn, recordModes, resolveConfig, uploadAccept } from "../src/core/config";
import { INSTRUMENTS } from "../src/core/instruments";
import { DEFAULT_LABELS, createT } from "../src/core/labels";
import { addAsset, addAssetClip, addTrack, duplicateClip, emptyTimeline } from "../src/core/timeline";

describe("configuration", () => {
  it("turns everything on by default and takes only what differs", () => {
    const c = resolveConfig();
    expect(Object.entries(c.features).filter(([, v]) => v === false).map(([k]) => k)).toEqual(["library"]); // the library needs the host's adapter, so it is off until asked for
    const off = resolveConfig({ features: { midi: false, tempo: false }, limits: { maxTracks: 3 }, zoom: 80, layout: "stacked" });
    expect([off.features.midi, off.features.tempo, off.features.split]).toEqual([false, false, true]);
    expect([off.limits.maxTracks, off.limits.maxClips, off.zoom, off.layout]).toEqual([3, DEFAULT_CONFIG.limits.maxClips, 80, "stacked"]);
    expect(resolveConfig({ features: { nonsense: true } as never }).features).toEqual(c.features);
    expect(resolveConfig({ autosave: false }).autosave).toBe(false);
    expect(resolveConfig({ audio: { recordingLatencyMs: 40 } }).audio).toMatchObject({ recordingLatencyMs: 40, exportSampleRate: 44100 });
  });

  it("offers the recording sources that are on", () => {
    expect(recordModes(resolveConfig())).toEqual(["microphone", "midi"]);
    expect(recordModes(resolveConfig({ features: { record: { midi: false } } }))).toEqual(["microphone"]);
    expect(recordModes(resolveConfig({ features: { record: { microphone: false } } }))).toEqual(["midi"]);
    expect(recordModes(resolveConfig({ features: { record: false } }))).toEqual([]);
    expect(recordModes(resolveConfig({ features: { midi: false } }))).toEqual(["microphone"]);
  });

  it("offers the keyboard only with MIDI, and unless switched off", () => {
    expect(keyboardOn(resolveConfig())).toBe(true);
    expect(keyboardOn(resolveConfig({ features: { midi: false } }))).toBe(false);
    expect(keyboardOn(resolveConfig({ features: { record: { keyboard: false } } }))).toBe(false);
  });

  it("chooses upload types", () => {
    expect(uploadAccept(resolveConfig())).toContain(".mid");
    expect(uploadAccept(resolveConfig({ features: { midi: false } }))).toBe("audio/*");
    expect(uploadAccept(resolveConfig({ features: { upload: { accept: "audio/wav" } } }))).toBe("audio/wav");
  });

  it("lists effects and instruments", () => {
    expect(effectsOffered(resolveConfig())).toHaveLength(5);
    expect(effectsOffered(resolveConfig({ features: { effects: ["echo", "nope" as never] } }))).toEqual(["echo"]);
    expect(effectsOffered(resolveConfig({ features: { effects: false } }))).toEqual([]);
    expect(instrumentChoices(resolveConfig()).map(([id]) => id)).toEqual(Object.keys(INSTRUMENTS));
    const mine = { harp: { ...INSTRUMENTS.bell!, label: "Harp" } };
    expect(instrumentChoices(resolveConfig({ instruments: mine }))).toEqual([["harp", "Harp"]]);
    expect(instrumentChoices(resolveConfig({ instruments: { ...INSTRUMENTS, ...mine } })).length).toBe(Object.keys(INSTRUMENTS).length + 1);
  });

  it("chooses the finished files", () => {
    expect(exportFormats(resolveConfig())).toEqual(["wav", "midi"]);
    expect(exportFormats(resolveConfig({ features: { export: { midi: false } } }))).toEqual(["wav"]);
    expect(exportFormats(resolveConfig({ features: { midi: false } }))).toEqual(["wav"]);
    expect(exportFormats(resolveConfig({ features: { export: false } }))).toEqual([]);
    expect(exportDownload(resolveConfig())).toBe(true);
    expect(exportDownload(resolveConfig({ features: { export: { download: false } } }))).toBe(false);
  });
});

describe("labels", () => {
  it("fills in placeholders and takes overrides", () => {
    const t = createT({ play: "Listen" });
    expect(t("play")).toBe("Listen");
    expect(t("pause")).toBe(DEFAULT_LABELS.pause);
    expect(t("uploading", { name: "a.wav" })).toBe("Uploading a.wav…");
    expect(t("clipDescription", { name: "A", kind: "audio", track: "T", start: "0 seconds", length: "1 second" })).toContain("A, audio clip on T");
  });

  it("refuses an edit that breaks a limit, but never one that makes things smaller", () => {
    const base = addAsset(emptyTimeline(), { id: "a", kind: "audio", ref: "r", name: "A", duration_ms: 1000 });
    const one = addAssetClip(base, "a", 0)!.timeline;
    const two = duplicateClip(one, one.tracks[0]!.clips[0]!.id)!.timeline;
    const limits = { ...DEFAULT_CONFIG.limits, maxClips: 1, maxTracks: 2, maxDurationMs: 1500 };
    expect(limitProblem(one, two, limits)).toBe("clips");
    expect(limitProblem(emptyTimeline(), addTrack(emptyTimeline(), "audio"), limits)).toBe("tracks");
    expect(limitProblem(emptyTimeline(), one, { ...limits, maxClips: 5 })).toBeNull();
    expect(limitProblem(one, two, { ...limits, maxClips: 5 })).toBe("duration"); // the copy ends at 2 s
    // already over a limit (it was lowered after saving): taking things away, or changing nothing, is allowed
    expect(limitProblem(two, one, limits)).toBeNull();
    expect(limitProblem(two, two, limits)).toBeNull();
  });
});
