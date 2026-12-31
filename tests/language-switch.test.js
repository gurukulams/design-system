import { describe, it, expect } from "vitest";
import {
  collectAnchors,
  findCounterpart,
} from "../src/js/components/LanguageSwitch.js";

const page = (body) =>
  new DOMParser().parseFromString(
    `<div id="article-container"><article>${body}</article></div>`,
    "text/html"
  );

const english = collectAnchors(
  page(`
    <h3 id="15-functions">1.5 Functions</h3>
    <h3 id="exercise-14">Exercise 1.4</h3>
    <h3 id="19-composition">1.9 Composition</h3>
    <h3 id="exercise-15">Exercise 1.5</h3>
    <h3 id="points-to-remember">Points to Remember</h3>
  `)
);

const tamil = collectAnchors(
  page(`
    <h2 id="15-சார்புகள்">1.5 சார்புகள்</h2>
    <p>1.9 is mentioned in ordinary text.</p>
    <h2 id="19-சேர்ப்பு">1.9 சேர்ப்பு</h2>
    <p><strong>பயிற்சி 1.5</strong></p>
    <h3 id="நினைவில்">நினைவில் கொள்ள</h3>
  `)
);

const counterpart = (id) =>
  findCounterpart(english, tamil, english.findIndex((a) => a.id === id))?.id;

describe("language switch", () => {
  it("gives bold titles an ID and ignores other paragraphs", () => {
    expect(tamil.map((a) => a.id)).toEqual([
      "15-சார்புகள்",
      "19-சேர்ப்பு",
      "பயிற்சி-15",
      "நினைவில்",
    ]);
  });

  it("uses order to tell a section from an exercise with the same number", () => {
    expect(counterpart("15-functions")).toBe("15-சார்புகள்");
    expect(counterpart("exercise-15")).toBe("பயிற்சி-15");
  });

  it("places an unpaired anchor near its neighbours", () => {
    expect(counterpart("exercise-14")).toBe("15-சார்புகள்");
    expect(counterpart("points-to-remember")).toBe("நினைவில்");
  });
});
