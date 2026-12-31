import { listbox } from "@omerdlw/ui-sdk";
import { expect, test, vi } from "vitest";

import { Option, Rows, useComponent } from "../../src/system";
import { get, render } from "../support/render";

function Row(props: { disabled: boolean; onClick: () => void }) {
  const parts = useComponent(listbox, { variants: {} });
  return (
    <div role="listbox">
      <Option {...props} active label="One" parts={parts} selected />
    </div>
  );
}

test("it says what it is, and a closed one cannot be pressed", () => {
  const onClick = vi.fn();
  const draw = render(<Row disabled={false} onClick={onClick} />);
  const option = get("listbox-option");
  expect(option.getAttribute("aria-selected")).toBe("true");
  expect(option.dataset.active).toBe("");
  option.click();
  expect(onClick).toHaveBeenCalledTimes(1);
  draw(<Row disabled onClick={onClick} />);
  option.click();
  expect(option.getAttribute("aria-disabled")).toBe("true");
  expect(onClick).toHaveBeenCalledTimes(1);
});

test("rows are counted through their groups, and an empty group is left out", () => {
  function List({ hidden }: { hidden: string }) {
    const parts = useComponent(listbox, { variants: {} });
    return (
      <Rows
        items={[
          { label: "One", value: "a" },
          { label: "Group", items: [{ label: "Two", value: "b" }] },
          { label: "Three", value: "c" },
        ]}
        parts={parts}
      >
        {({ value }, index) =>
          value === hidden ? null : <i>{`${value}${index}`}</i>
        }
      </Rows>
    );
  }
  const seen = () =>
    [...document.querySelectorAll("i")].map(({ textContent }) => textContent);
  const draw = render(<List hidden="" />);
  expect(seen()).toEqual(["a0", "b1", "c2"]);
  expect(get("listbox-heading").textContent).toBe("Group");
  draw(<List hidden="b" />);
  expect(seen()).toEqual(["a0", "c2"]);
  expect(document.querySelector('[role="group"]')).toBeNull();
});
