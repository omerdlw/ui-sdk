import { Button, toast } from "@omerdlw/ui-sdk";

const upload = () =>
  new Promise<string>((resolve) => {
    setTimeout(() => resolve("report.pdf"), 2000);
  });

export default function Upload() {
  return (
    <Button
      onClick={() =>
        void toast.promise(upload(), {
          loading: "Uploading",
          success: (name) => `${name} is ready`,
          danger: "The upload failed",
        })
      }
    >
      Upload
    </Button>
  );
}
