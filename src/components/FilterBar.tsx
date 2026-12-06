import Icon from "./Icon";

interface Props {
  search: string;
  activeTags: Set<string>;
  visible: number;
  total: number;
  onClear: () => void;
}

// What's filtered, how many match, and one way out.
export default function FilterBar({ search, activeTags, visible, total, onClear }: Props) {
  const parts: string[] = [];
  if (search.trim()) parts.push(`“${search.trim()}”`);
  activeTags.forEach((t) => parts.push(t));
  if (!parts.length) return null;

  return (
    <div id="filterbar" className={"filterbar" + (visible ? "" : " none")} role="status">
      <span>
        {visible
          ? <><b>{visible}</b> of {total} match {parts.join(" + ")}</>
          : <>Nothing matches {parts.join(" + ")}</>}
      </span>
      <button className="clear" onClick={onClear}>
        <Icon name="close" size={13} /><span>Clear</span>
      </button>
    </div>
  );
}
