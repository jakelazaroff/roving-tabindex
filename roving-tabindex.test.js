import { beforeEach, describe, expect, test } from "vitest";

import RovingTabindex from "./roving-tabindex.js";

/** @param {RovingTabindex} rt */
function checkTabIndices(rt) {
  for (const el of rt.elements) expect(el.tabIndex).toBe(el === document.activeElement ? 0 : -1);
}

describe.sequential(".rove", () => {
  /** @type {RovingTabindex} */
  let rt,
    /** @type {HTMLElement} */
    one,
    /** @type {HTMLElement} */
    two,
    /** @type {HTMLElement} */
    three;
  beforeEach(() => {
    document.body.innerHTML = `
    <roving-tabindex selector="button">
      <button id="one">one</button>
      <button id="two">two</button>
      <button id="three">three</button>
    </roving-tabindex>
  `;

    rt = /** @type {RovingTabindex} */ (document.querySelector("roving-tabindex"));
    one = /** @type {HTMLElement} */ (document.querySelector("#one"));
    two = /** @type {HTMLElement} */ (document.querySelector("#two"));
    three = /** @type {HTMLElement} */ (document.querySelector("#three"));
  });

  test("moves by column", () => {
    one.focus();
    rt.rove({ cols: 1 });
    expect(document.activeElement).toBe(two);

    rt.rove({ cols: -1 });
    expect(document.activeElement).toBe(one);
  });

  test("moves by row", () => {
    rt.setAttribute("direction", "vertical");

    one.focus();
    rt.rove({ rows: 1 });
    expect(document.activeElement).toBe(two);

    rt.rove({ rows: -1 });
    expect(document.activeElement).toBe(one);
  });

  test("skips disabled elements", () => {
    two.setAttribute("disabled", "");
    one.focus();

    rt.rove({ cols: 1 });
    expect(document.activeElement).toBe(three);

    rt.rove({ cols: -1 });
    expect(document.activeElement).toBe(one);

    rt.setAttribute("direction", "vertical");
    rt.rove({ rows: 1 });
    expect(document.activeElement).toBe(three);

    rt.rove({ rows: -1 });
    expect(document.activeElement).toBe(one);
  });

  test("wraps past disabled elements when looping", () => {
    rt.setAttribute("loop", "");
    one.setAttribute("disabled", "");
    three.focus();

    rt.rove({ cols: 1 });
    expect(document.activeElement).toBe(two);

    rt.rove({ cols: -1 });
    expect(document.activeElement).toBe(three);
  });
});

describe.sequential("keyboard navigation", () => {
  /**
   * @typedef {object} Suite
   * @property {string} dir
   * @property {string} html
   * @property {[start: string, key: string, end: string, loop: boolean, msg: string][]} tests
   */

  /** @param {string} key */
  function keydown(key) {
    let [modifier = "", press = ""] = key.split("+");
    if (!press) press = modifier;

    const event = new KeyboardEvent("keydown", {
      bubbles: true,
      key: press,
      ctrlKey: modifier.toLowerCase() === "ctrl",
    });

    document.activeElement?.dispatchEvent(event);
  }

  /** @type {Suite[]} */
  const suites = [
    {
      dir: "[direction=both]",
      html: `
        <roving-tabindex selector="button">
          <button id="one">one</button>
          <button id="two">two</button>
          <button id="three">three</button>
        </roving-tabindex>
      `,
      tests: [
        ["#one", "ArrowRight", "#two", false, "moves focus forward on right"],
        ["#one", "ArrowDown", "#two", false, "moves focus forward on down"],
        ["#three", "ArrowLeft", "#two", false, "moves focus back on left"],
        ["#three", "ArrowUp", "#two", false, "moves focus back on up"],
        ["#three", "ArrowRight", "#three", false, "doesn't loop on right"],
        ["#three", "ArrowDown", "#three", false, "doesn't loop on down"],
        ["#one", "ArrowLeft", "#one", false, "doesn't loop on left"],
        ["#one", "ArrowUp", "#one", false, "doesn't loop on up"],
        ["#one", "End", "#three", false, "moves focus to end on end"],
        ["#three", "Home", "#one", false, "moves focus to start on home"],
        ["#three", "ArrowRight", "#one", true, "loops back to beginning on right"],
        ["#three", "ArrowDown", "#one", true, "loops back to beginning on down"],
        ["#one", "ArrowLeft", "#three", true, "loops back to end on left"],
        ["#one", "ArrowUp", "#three", true, "loops back to end on up"],
        ["#three", "End", "#three", true, "doesn't loop on end"],
        ["#one", "Home", "#one", true, "doesn't loop on home"],
      ],
    },
    {
      dir: "[direction=horizontal]",
      html: `
        <roving-tabindex selector="button" direction="horizontal">
          <button id="one">one</button>
          <button id="two">two</button>
          <button id="three">three</button>
        </roving-tabindex>
      `,
      tests: [
        ["#one", "ArrowRight", "#two", false, "moves focus forward on right"],
        ["#one", "ArrowDown", "#one", false, "doesn't move focus on down"],
        ["#three", "ArrowLeft", "#two", false, "moves focus back on left"],
        ["#three", "ArrowUp", "#three", false, "doesn't move focus on up"],
        ["#three", "ArrowRight", "#three", false, "doesn't loop on right"],
        ["#three", "ArrowDown", "#three", false, "doesn't loop on down"],
        ["#one", "ArrowLeft", "#one", false, "doesn't loop on left"],
        ["#one", "ArrowUp", "#one", false, "doesn't loop on up"],
        ["#one", "End", "#three", false, "moves focus to end on end"],
        ["#three", "Home", "#one", false, "moves focus to start on home"],
        ["#three", "ArrowRight", "#one", true, "loops back to beginning on right"],
        ["#three", "ArrowDown", "#three", true, "doesn't loop on down"],
        ["#one", "ArrowLeft", "#three", true, "loops back to end on left"],
        ["#one", "ArrowUp", "#one", true, "doesn't loop on up"],
        ["#three", "End", "#three", true, "doesn't loop on end"],
        ["#one", "Home", "#one", true, "doesn't loop on home"],
      ],
    },
    {
      dir: "[direction=vertical]",
      html: `
        <roving-tabindex selector="button" direction="vertical">
          <button id="one">one</button>
          <button id="two">two</button>
          <button id="three">three</button>
        </roving-tabindex>
      `,
      tests: [
        ["#one", "ArrowRight", "#one", false, "doesn't move focus on right"],
        ["#one", "ArrowDown", "#two", false, "moves focus forward on down"],
        ["#three", "ArrowLeft", "#three", false, "doesn't move focus on left"],
        ["#three", "ArrowUp", "#two", false, "moves focus back on up"],
        ["#three", "ArrowRight", "#three", false, "doesn't loop on right"],
        ["#three", "ArrowDown", "#three", false, "doesn't loop on down"],
        ["#one", "ArrowLeft", "#one", false, "doesn't loop on left"],
        ["#one", "ArrowUp", "#one", false, "doesn't loop on up"],
        ["#one", "End", "#three", false, "moves focus to end on end"],
        ["#three", "Home", "#one", false, "moves focus to start on home"],
        ["#three", "ArrowRight", "#three", true, "doesn't loop on right"],
        ["#three", "ArrowDown", "#one", true, "loops back to beginning on down"],
        ["#one", "ArrowLeft", "#one", true, "doesn't loop on left"],
        ["#one", "ArrowUp", "#three", true, "loops back to end on up"],
        ["#three", "End", "#three", true, "doesn't loop on end"],
        ["#one", "Home", "#one", true, "doesn't loop on home"],
      ],
    },
    {
      dir: "[direction=grid]",
      html: `
        <roving-tabindex selector="button" columns="3" direction="grid">
          <button id="a1">a1</button>
          <button id="a2">a2</button>
          <button id="a3">a3</button>
          <button id="b1">b1</button>
          <button id="b2">b2</button>
          <button id="b3">b3</button>
          <button id="c1">c1</button>
          <button id="c2">c2</button>
          <button id="c3">c3</button>
        </roving-tabindex>
      `,
      tests: [
        ["#b2", "ArrowRight", "#b3", false, "moves focus right on right"],
        ["#b2", "ArrowDown", "#c2", false, "moves focus down on down"],
        ["#b2", "ArrowLeft", "#b1", false, "moves focus left on left"],
        ["#b2", "ArrowUp", "#a2", false, "moves focus up on up"],
        ["#b1", "End", "#b3", false, "moves focus to end of row on end"],
        ["#b3", "Home", "#b1", false, "moves focus to start of row on home"],
        ["#a1", "Ctrl+End", "#c3", false, "moves focus to last cell on ctrl+end"],
        ["#c3", "Ctrl+Home", "#a1", false, "moves focus to first cell on ctrl+home"],
        ["#c1", "ArrowDown", "#c1", false, "doesn't move past last row on down"],
        ["#a3", "ArrowUp", "#a3", false, "doesn't move past first row on up"],
        ["#b3", "ArrowRight", "#b1", true, "loops back to first column on right"],
        ["#c3", "ArrowDown", "#a3", true, "loops back to first row on down"],
        ["#b1", "ArrowLeft", "#b3", true, "loops back to last column on left"],
        ["#a3", "ArrowUp", "#c3", true, "loops back to last row on up"],
        ["#b1", "End", "#b3", true, "doesn't loop on end"],
        ["#b3", "Home", "#b1", true, "doesn't loop on home"],
      ],
    },
  ];

  for (const suite of suites) {
    describe(suite.dir, () => {
      /** @type {RovingTabindex} */
      let rt;
      beforeEach(() => {
        document.body.innerHTML = suite.html;
        rt = /** @type {RovingTabindex} */ (document.querySelector("roving-tabindex"));
      });

      for (const [start, key, end, loop, message] of suite.tests) {
        test(`loop=${loop} ${message}`, () => {
          if (loop) rt.setAttribute("loop", "");
          /** @type {HTMLElement | null} */ (document.querySelector(start))?.focus();
          keydown(key);
          expect(document.activeElement).toBe(document.querySelector(end));
          checkTabIndices(rt);
        });
      }
    });
  }

  describe("disabled elements", () => {
    const list = (/** @type {string} */ attrs) => `
      <roving-tabindex selector="button" ${attrs}>
        <button id="one">one</button>
        <button id="two">two</button>
        <button id="three">three</button>
        <button id="four">four</button>
      </roving-tabindex>
    `;

    const grid = `
      <roving-tabindex selector="button" columns="3" direction="grid">
        <button id="a1">a1</button>
        <button id="a2">a2</button>
        <button id="a3">a3</button>
        <button id="b1">b1</button>
        <button id="b2">b2</button>
        <button id="b3">b3</button>
        <button id="c1">c1</button>
        <button id="c2">c2</button>
        <button id="c3">c3</button>
      </roving-tabindex>
    `;

    /** @type {[html: string, disabled: string[], start: string, key: string, end: string, loop: boolean, msg: string][]} */
    const tests = [
      [list(""), ["#two"], "#one", "ArrowRight", "#three", false, "skips forward"],
      [list(""), ["#two"], "#three", "ArrowLeft", "#one", false, "skips backward"],
      [list(""), ["#four"], "#three", "ArrowRight", "#three", false, "stays put when only disabled elements remain"],
      [list(""), ["#one"], "#four", "ArrowRight", "#two", true, "wraps forward past a disabled first element"],
      [list(""), ["#one"], "#two", "ArrowLeft", "#four", true, "wraps backward when the first element is disabled"],
      [list(""), ["#four"], "#one", "ArrowLeft", "#three", true, "wraps backward past a disabled last element"],
      [list(""), ["#four"], "#three", "ArrowRight", "#one", true, "wraps forward when the last element is disabled"],
      [list(`direction="vertical"`), ["#one"], "#four", "ArrowDown", "#two", true, "wraps down past a disabled first element"],
      [list(`direction="vertical"`), ["#one"], "#two", "ArrowUp", "#four", true, "wraps up when the first element is disabled"],
      [grid, ["#b1"], "#a1", "ArrowDown", "#c1", false, "skips down a grid column"],
      [grid, ["#c1"], "#b1", "ArrowDown", "#b1", false, "stays put at the bottom of a grid column"],
      [grid, ["#a1"], "#c1", "ArrowDown", "#b1", true, "wraps down a grid column past a disabled first row"],
      [grid, ["#a2"], "#b2", "ArrowUp", "#c2", true, "wraps up a grid column when the first row is disabled"],
    ];

    for (const [html, disabled, start, key, end, loop, message] of tests) {
      test(`loop=${loop} ${message}`, () => {
        document.body.innerHTML = html;
        const rt = /** @type {RovingTabindex} */ (document.querySelector("roving-tabindex"));
        if (loop) rt.setAttribute("loop", "");
        for (const sel of disabled) document.querySelector(sel)?.setAttribute("disabled", "");

        /** @type {HTMLElement | null} */ (document.querySelector(start))?.focus();
        keydown(key);
        expect(document.activeElement).toBe(document.querySelector(end));
        checkTabIndices(rt);
      });
    }
  });
});

describe.sequential("dom mutations", () => {
  /** @type {RovingTabindex} */
  let rt,
    /** @type {HTMLElement} */
    one,
    /** @type {HTMLElement} */
    two,
    /** @type {HTMLElement} */
    three;
  beforeEach(() => {
    document.body.innerHTML = `
    <roving-tabindex selector="button">
      <button id="one">one</button>
      <button id="two">two</button>
    </roving-tabindex>
  `;

    rt = /** @type {RovingTabindex} */ (document.querySelector("roving-tabindex"));
    one = /** @type {HTMLElement} */ (document.querySelector("#one"));
    two = /** @type {HTMLElement} */ (document.querySelector("#two"));

    three = document.createElement("button");
    three.id = "three";
    three.innerText = "three";
  });

  test("handles added elements", () => {
    two.focus();
    rt.append(three);

    document.activeElement?.dispatchEvent(
      new KeyboardEvent("keydown", { bubbles: true, key: "ArrowRight" }),
    );

    expect(document.activeElement).toBe(two);
    checkTabIndices(rt);
  });

  test.skip("retains tabindex when elements are removed", () => {
    two.focus();
    rt.removeChild(two);

    expect(document.activeElement).toBe(one);
    // checkTabIndices(rt);
  });
});
