import { Button } from "@omerdlw/ui-sdk";
import { useState } from "react";

import { Code } from "../docs/code";
import { useGlass } from "../liquid";
import { LOOKS } from "../looks";
import { Backdrop, BackdropPicker, Light, useBackdrop } from "./backdrop";
import { attributesOf, type Demo, initialOf, type Values } from "./controls";
import { Customize } from "./customize";
import { Movable } from "./movable";

export function Stage({
  bare = false,
  demo,
  name,
}: {
  bare?: boolean;
  demo: Demo;
  name: string;
}) {
  const [changed, setChanged] = useState<Values>({});
  const [round, setRound] = useState(0);
  const [glass] = useGlass();
  const backdrop = useBackdrop(glass ? "Moving" : "Plain");
  const values: Values = {
    ...initialOf(demo.controls),
    ...changed,
  };

  return (
    <>
      <Light picture={backdrop.picture} />
      <section aria-label="Preview">
        <div className="play">
          <div className="demo-frame">
            <div className="flex-1">
              <Backdrop {...backdrop}>
                <div
                  className="grid min-h-72 items-center justify-items-center overflow-hidden sm:min-h-105"
                  data-demo={name}
                  key={round}
                >
                  <Movable
                    frosted={bare && !glass && backdrop.picture !== null}
                  >
                    {demo.render(values)}
                  </Movable>
                </div>
              </Backdrop>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ui-border px-4 py-3">
              <BackdropPicker name={backdrop.name} />
              <p className="text-ui-sm text-ui-foreground-muted">
                Drag it around
              </p>
            </div>
          </div>
          <div className="panel">
            <Customize
              controls={demo.controls}
              onChange={(name, value) =>
                setChanged({ ...changed, [name]: value })
              }
              values={values}
            />
            <Button
              className="reset"
              intent="ghost"
              look={glass ? undefined : LOOKS.button}
              onClick={() => {
                setChanged({});
                setRound(round + 1);
              }}
              size="sm"
            >
              Reset
            </Button>
          </div>
        </div>
        <Code code={demo.code(attributesOf(demo.controls, values), values)} />
      </section>
    </>
  );
}
