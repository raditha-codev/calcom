import { Icon } from "../icon";
import { Tooltip } from "../tooltip/Tooltip";

export function InfoBadge({ content }: { content: string }) {
  return (
    <>
      <Tooltip side="top" content={content}>
        <button
          type="button"
          aria-label={content}
          className="inline-flex items-center border-0 bg-transparent p-0">
          <Icon name="info" className="text-subtle relative left-1 right-1 top-px mt-px h-4 w-4" />
        </button>
      </Tooltip>
    </>
  );
}
