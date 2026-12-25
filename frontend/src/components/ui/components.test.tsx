import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Button } from "./Button";
import { CheckboxGroup } from "./CheckboxGroup";
import { Chip } from "./Chip";
import { pageItems } from "./pageItems";
import { Pagination } from "./Pagination";
import { TextInput } from "./TextInput";

const render = renderToStaticMarkup;

describe("Button", () => {
  it("does not submit a form unless asked to", () => {
    expect(render(<Button>Go</Button>)).toContain('type="button"');
    expect(render(<Button type="submit">Go</Button>)).toContain('type="submit"');
  });
});

describe("TextInput", () => {
  it("connects the label and the error to the input", () => {
    const html = render(<TextInput id="email" label="Email" error="Required" />);

    expect(html).toContain('for="email"');
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('aria-describedby="email-error"');
    expect(html).toContain('id="email-error"');
  });

  it("is not marked invalid without an error", () => {
    expect(render(<TextInput label="Email" />)).not.toContain("aria-invalid");
  });
});

describe("CheckboxGroup", () => {
  it("checks only the selected options", () => {
    const options = [{ value: "a", label: "A" }, { value: "b", label: "B" }];
    const html = render(<CheckboxGroup legend="L" name="n" options={options} defaultSelected={["b"]} />);

    expect(html.match(/checked=""/g)).toHaveLength(1);
  });
});

describe("Chip", () => {
  it("marks the selected chip for screen readers", () => {
    expect(render(<Chip href="/" selected>Math</Chip>)).toContain('aria-current="true"');
    expect(render(<Chip href="/">Math</Chip>)).not.toContain("aria-current");
  });
});

describe("pageItems", () => {
  it.each([
    [1, 1, [1]],
    [1, 3, [1, 2, 3]],
    [1, 9, [1, 2, "gap", 9]],
    [4, 9, [1, 2, 3, 4, 5, "gap", 9]],
    [5, 9, [1, "gap", 4, 5, 6, "gap", 9]],
    [9, 9, [1, "gap", 8, 9]],
  ])("page %i of %i", (current, total, expected) => {
    expect(pageItems(current, total)).toEqual(expected);
  });
});

describe("Pagination", () => {
  const labels = { navigation: "Pages", previous: "Previous", next: "Next" };

  it("marks the current page and has no previous link on page one", () => {
    const html = render(<Pagination current={1} total={3} hrefFor={(p) => `?page=${p}`} labels={labels} />);

    expect(html).toContain('aria-current="page"');
    expect(html).not.toContain('aria-label="Previous"');
    expect(html).toContain('aria-label="Next"');
  });

  it("renders nothing for a single page", () => {
    expect(render(<Pagination current={1} total={1} hrefFor={String} labels={labels} />)).toBe("");
  });
});
