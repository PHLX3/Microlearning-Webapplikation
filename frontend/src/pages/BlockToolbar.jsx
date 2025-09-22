import React from "react";

export default function BlockToolbar({ addBlock }) {
  const actions = [
    { id: "heading", label: "Überschrift", color: "bg-slate-700", icon: "🔠" },
    { id: "text", label: "Text", color: "bg-blue-600", icon: "✍️" },
    { id: "info", label: "Info", color: "bg-amber-500", icon: "💡" },
    { id: "image", label: "Bild", color: "bg-pink-500", icon: "🖼️" },
    { id: "video", label: "Video", color: "bg-violet-500", icon: "🎬" },
    { id: "code", label: "Code", color: "bg-zinc-800", icon: "💻" },
    { id: "quiz", label: "Quiz", color: "bg-emerald-600", icon: "🧪" },
    { id: "multipleChoice", label: "Multiple Choice", color: "bg-purple-600", icon: "🧩" },
    { id: "fillInTheBlank", label: "Lückentext", color: "bg-amber-600", icon: "⛳" },
  ];

  const Button = ({ a, small = false }) => (
    <button
      onClick={() => addBlock(a.id)}
      className={`inline-flex items-center gap-2 ${a.color} text-white rounded-lg
                  ${small ? "px-3 py-1.5 text-xs" : "px-3.5 py-2 text-sm"}
                  shadow-sm hover:brightness-110 active:translate-y-[1px]`}
      title={`+ ${a.label}`}
    >
      <span>{a.icon}</span>
      <span className="hidden sm:inline">+ {a.label}</span>
      <span className="sm:hidden">+ {a.label.split(" ")[0]}</span>
    </button>
  );

  return (
    <>
      {/* Sticky Top-Bar (Desktop & Tablet) */}
      <div className="sticky top-0 z-30 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60 ring-1 ring-black/5">
        <div className="px-4 py-3 flex flex-wrap justify-center gap-2">
          {/* Gruppe: Inhalt */}
          {actions.slice(0, 6).map(a => <Button key={a.id} a={a} />)}

          {/* Divider */}
          <div className="hidden md:block w-px bg-gray-300" />

          {/* Gruppe: Fragen */}
          {actions.slice(6).map(a => <Button key={a.id} a={a} />)}
        </div>
      </div>

      {/* Bottom Dock (nur Mobile) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur ring-1 ring-black/10">
        <div className="px-3 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {actions.map(a => <Button key={a.id} a={a} small />)}
        </div>
      </div>
    </>
  );
}