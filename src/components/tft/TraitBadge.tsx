import { getTraitIcon } from "@/utils/tftAssets";

type Props = {
  name: string;
  count: number;
};

export function TraitBadge({ name, count }: Props) {
  return (
    <div className="flex items-center gap-2 bg-gray-800 px-2 py-1 rounded">
      <img src={getTraitIcon(name)} className="w-5 h-5" />
      <span className="text-sm">
        {name.replace(/^TFT\d+_/, "")} ({count})
      </span>
    </div>
  );
}
