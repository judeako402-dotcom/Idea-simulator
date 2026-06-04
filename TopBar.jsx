export default function TopBar({ generation, activeIdeas, apexFitness }) {
  return (
    <div className="pixel-panel flex items-center justify-between px-4 py-2 text-[8px]"
         style={{ minHeight: '36px', borderBottom: '4px solid #544332' }}>
      <div className="flex gap-4">
        <span className="text-[8px]">
          GEN: <span className="text-[#b03a3a] font-bold">{generation}</span>
        </span>
        <span className="text-[8px]">
          ACTIVE: <span className="text-[#3a7a3a] font-bold">{activeIdeas}</span>
        </span>
        <span className="text-[8px]">
          APEX: <span className="text-[#c9a84c] font-bold">{apexFitness}</span>
        </span>
      </div>
      <div className="text-[6px] text-[#7a5f4a]">IDEA EVOLUTION CANVAS v1.0</div>
    </div>
  );
}
