import { useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import type { WorldItem } from '../types/quests';
import { WorldEmblemSvg } from './WorldEmblemSvg';

interface WorldPreviewModalProps {
  world: WorldItem | null;
  onClose: () => void;
  onStartWorldOne: () => void;
}

export function WorldPreviewModal({
  world,
  onClose,
  onStartWorldOne,
}: WorldPreviewModalProps) {
  useEffect(() => {
    if (!world) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [world, onClose]);

  if (!world) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060B16]/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="world-preview-title"
    >
      <div className="bg-[#131E36] border border-white/15 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl text-slate-100">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="flex items-center gap-4">
            <WorldEmblemSvg worldId={world.id} className="w-14 h-14 shrink-0" />
            <div>
              <p className="text-xs font-medium text-amber-300">
                Île 0{world.id} · {world.gradeRange}
              </p>
              <h3
                id="world-preview-title"
                className="font-display text-2xl font-bold text-white mt-0.5"
              >
                {world.title}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Fermer l'aperçu de ${world.title}`}
            className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="text-slate-300 text-sm leading-relaxed mb-6">
          {world.description}
        </p>

        <div className="border-t border-white/10 pt-5 mb-6">
          <h4 className="text-sm font-semibold text-white mb-3">
            Ce qui t’attend sur cette île
          </h4>
          <ul className="space-y-2.5">
            {world.skillsPreview.map((skill) => (
              <li key={skill} className="flex items-start gap-2.5 text-sm text-slate-200">
                <CheckCircle2
                  className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{skill}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-200 bg-white/10 hover:bg-white/15 rounded-xl transition-colors whitespace-nowrap"
          >
            Fermer
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onStartWorldOne();
            }}
            className="px-5 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-4 border-amber-600 active:border-b-0 active:translate-y-[3px] rounded-xl transition-all whitespace-nowrap"
          >
            Explorer L’Observatoire du Web
          </button>
        </div>
      </div>
    </div>
  );
}
