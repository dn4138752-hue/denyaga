import { useState, useEffect, useRef } from "react";
import {
  Clapperboard,
  ChevronDown,
  Image as ImageIcon,
  Video,
  Volume2,
  Megaphone,
  FolderOpen,
  Brain,
  RotateCcw,
  Loader2,
  ExternalLink,
  AlertTriangle,
} from "lucide-react";

const STORAGE_KEY = "ai-ads-tracker-v2";
const MONO = "'Courier New', Courier, monospace";

// item = { text, example?, source? {name, url}, warn? }
const SCENES = [
  {
    id: "s1",
    number: "01",
    title: "Экспозиция",
    subtitle: "Как вообще устроены нейросети",
    icon: Brain,
    tools: ["Общая теория", "Промпт-инжиниринг"],
    items: [
      {
        text: "Разберись, чем text-to-image отличается от text-to-video простыми словами",
        example: "Text-to-image — одна картинка по описанию (Midjourney). Text-to-video — движущийся ролик 5–60 сек по тому же принципу (Kling, Veo).",
        source: { name: "Toolcenter — обзор AI-видео 2026", url: "https://www.toolcenter.ai/en/articles/ai-video-generation-tools-2026" },
      },
      {
        text: "Освой структуру рабочего промпта: субъект → действие → стиль → свет → камера",
        example: '"low-angle handheld shot of a barista pulling an espresso shot, morning light, shallow depth of field"',
        source: { name: "Lensgo — сравнение Veo/Sora/Kling", url: "https://lensgo.ai/blog/veo-3-vs-sora-2-vs-kling-2-best-ai-video-model-2026" },
      },
      {
        text: "Изучи официальный гайд по промптам хотя бы одной нейросети целиком",
        example: "Runway публикует собственный Prompting Guide прямо в приложении и в Runway Academy",
        source: { name: "Runway Academy", url: "https://academy.runwayml.com" },
      },
      {
        text: "Прочитай про лицензию бесплатных тарифов — не весь ИИ-контент можно использовать в коммерческой рекламе",
        example: "У ElevenLabs бесплатный тариф требует атрибуции и запрещает коммерческое использование без апгрейда",
        source: { name: "GPT Prompts — Is ElevenLabs Free?", url: "https://gptprompts.ai/elevenlabs-free" },
      },
      {
        text: "Заведи документ/Notion с рабочими промптами — раздели на «картинки» и «видео»",
      },
      {
        text: "Прочитай свежее сравнение AI-видео моделей и выпиши, какая для чего лучше",
        example: "Veo 3.1 — кино и звук; Kling 3.0 — цена и объём; Runway Gen-4.5 — монтажный контроль над кадром",
        source: { name: "MoodNode — Kling vs Veo vs Sora vs Luma", url: "https://moodnode.ai/blog/kling-vs-veo-vs-sora-vs-luma-2026" },
      },
    ],
  },
  {
    id: "s2",
    number: "02",
    title: "Кадр",
    subtitle: "Генерация изображений для рекламы",
    icon: ImageIcon,
    tools: ["Midjourney", "Nano Banana Pro (Gemini)", "Stable Diffusion / Firefly"],
    items: [
      {
        text: "Освой интерфейс Midjourney: команда /imagine в Discord и параметры --ar, --s, --v",
        example: "cinematic portrait of a jazz musician, 50mm lens, Kodak Portra 400, --ar 3:4 --v 8.1",
        source: { name: "Apiframe — The Complete Midjourney Prompt Guide", url: "https://apiframe.ai/guides/the-complete-midjourney-prompt-guide" },
      },
      {
        text: "Нет платной подписки на Midjourney — попробуй бесплатную Nano Banana Pro в Gemini",
        example: "gemini.google.com → Tools → Create image → модель Thinking / Nano Banana Pro",
        source: { name: "Google DeepMind — Gemini 3 Pro Image", url: "https://deepmind.google/models/gemini-image/pro/" },
      },
      {
        text: "Сделай серию из 6–8 UGC-стиль визуалов для одного продукта",
        example: '"young woman sitting on unmade bed, holding product toward camera, iPhone selfie angle, warm fairy lights, --ar 9:16"',
        source: { name: "Medium — Prompts & Styles for MidJourney 2026", url: "https://james-palm.medium.com/complete-list-of-prompts-styles-for-midjourney-ai-images-2026-edition-f8218a6f59ba" },
      },
      {
        text: "Освой консистентность персонажа/бренда между кадрами",
        example: 'Midjourney: --sref / --oref. Nano Banana Pro: "Use Image A for face, Image B for pose, Image C for background"',
        source: { name: "Google — 7 tips for Nano Banana Pro", url: "https://blog.google/products-and-platforms/products/gemini/prompting-tips-nano-banana-pro/" },
      },
      {
        text: "Попробуй image-to-image: доработай свой референс, а не генерируй с нуля",
      },
      {
        text: "Собери мудборд «работает / не работает» — минимум 10 примеров на каждую категорию",
      },
    ],
  },
  {
    id: "s3",
    number: "03",
    title: "Движение",
    subtitle: "Генерация видео из текста и картинки",
    icon: Video,
    tools: ["Kling", "Veo", "Runway"],
    items: [
      {
        text: "Проверь, какие видеомодели актуальны прямо сейчас — рынок меняется каждый квартал",
        example: "OpenAI закрыл потребительское приложение Sora 26 апреля 2026, API отключат 24 сентября 2026 — не стоит строить воркфлоу вокруг него",
        source: { name: "Tech Insider — Best AI Video Generator 2026", url: "https://tech-insider.org/best-ai-video-generator-2026/" },
        warn: true,
      },
      {
        text: "Сгенерируй первый ролик image-to-video: оживи свою картинку из «Кадра» в Kling или Veo",
        source: { name: "Lensgo — Veo vs Sora vs Kling", url: "https://lensgo.ai/blog/veo-3-vs-sora-2-vs-kling-2-best-ai-video-model-2026" },
      },
      {
        text: "Освой управление камерой словами: наезд, панорама, облёт объекта",
        example: '"low-angle handheld shot, slow camera pan right, shallow depth of field"',
      },
      {
        text: "Попробуй Motion Brush — рисуешь зону кадра и задаёшь ей направление движения",
        example: "Motion Brush 3.0 в Runway: закрашиваешь объект и выставляешь вектор скорости/направления",
        source: { name: "AI Tools Dev Pro — Runway AI Guide 2026", url: "https://aitoolsdevpro.com/ai-tools/runway-guide/" },
      },
      {
        text: "Сравни 2 модели на одном брифе и выбери «рабочую лошадку» под свой бюджет",
        example: "Kling 3.0 ≈ $0.50/клип — для объёма. Veo 3.1 — дороже, зато кино-качество и звук в одном проходе",
        source: { name: "Lushbinary — AI Video Generation 2026", url: "https://lushbinary.com/blog/ai-video-generation-sora-veo-kling-seedance-comparison/" },
      },
    ],
  },
  {
    id: "s4",
    number: "04",
    title: "Звук и монтаж",
    subtitle: "Из набора клипов — в готовый ролик",
    icon: Volume2,
    tools: ["ElevenLabs", "CapCut"],
    items: [
      {
        text: "Сделай первую озвучку в ElevenLabs на бесплатном тарифе",
        example: "Free — 10 000 кредитов/мес ≈ 10 минут аудио. Атрибуция обязательна, коммерческое использование — только на платных тарифах",
        source: { name: "GPT Prompts — Is ElevenLabs Free?", url: "https://gptprompts.ai/elevenlabs-free" },
      },
      {
        text: "Собери ролик из клипов в CapCut — бесплатно, работает и на телефоне, и на компьютере",
        source: { name: "CapCut", url: "https://www.capcut.com" },
      },
      {
        text: "Добавь автоматические субтитры: Text → Automatic Captions",
        example: 'Выдели ключевые слова цветом ("ПРОМО", "БЕСПЛАТНО") — это ведёт взгляд зрителя',
        source: { name: "CapCut — Add Subtitles to Video", url: "https://www.capcut.com/resource/add-subtitles-to-video" },
      },
      {
        text: "Убери «эканья» и паузы функцией Remove Silence перед финальным экспортом",
        source: { name: "CapCut — Add Subtitles to Video", url: "https://www.capcut.com/resource/add-subtitles-to-video" },
      },
      {
        text: "Экспортируй ролик в вертикальном (9:16) и горизонтальном (16:9) форматах",
      },
    ],
  },
  {
    id: "s5",
    number: "05",
    title: "Реклама",
    subtitle: "Форматы, крючки и стратегия",
    icon: Megaphone,
    tools: ["TikTok", "Reels", "Shorts"],
    items: [
      {
        text: "Выучи тайминги хука: на TikTok — 1.5–3 сек, на Reels — 1 сек, на Shorts — 3–5 сек",
        example: "Reels: хук к 1.0 сек, обещание пользы к 3.0 сек. TikTok чуть терпимее к визуальной завязке",
        source: { name: "UGC Copilot — 15 Viral Hooks 2026", url: "https://ugccopilot.ai/blog/viral-hooks-that-convert/" },
      },
      {
        text: "Разбери 10 чужих рекламных роликов по формуле хук → агитация боли → решение → CTA",
        example: "3–6 вариантов хука на один и тот же ролик — это стандартная практика тестирования в 2026",
        source: { name: "Alici.AI — UGC Ad Hook Strategy", url: "https://alici.ai/blog/ugc-hook-strategy-types-testing-2026" },
      },
      {
        text: "Попробуй формулу «негативного хука» — она стабильно даёт больше досмотров, чем позитивная подача",
        example: '"Хватит использовать [популярную вещь] для этого — вот почему это не работает..."',
        source: { name: "UGC Copilot — 15 Viral Hooks 2026", url: "https://ugccopilot.ai/blog/viral-hooks-that-convert/" },
      },
      {
        text: "Сделай версии одного ролика под разные площадки: 9:16, 1:1, 16:9",
      },
      {
        text: "Составь чек-лист метрик перед публикацией: hook rate (цель 35%+ за 3 сек), hold rate (15%+ за 15 сек)",
        source: { name: "Koro — UGC Hooks guide", url: "https://getkoro.app/blog/koro-ugc-hooks" },
      },
    ],
  },
  {
    id: "s6",
    number: "06",
    title: "Портфолио",
    subtitle: "Практика вместо теории",
    icon: FolderOpen,
    tools: ["Твои проекты"],
    items: [
      { text: "Выбери 3 разные ниши (продукт/услуга/приложение) для тренировки" },
      { text: "Сделай по одному законченному ролику на каждую нишу — от промпта до экспорта" },
      { text: "Собери всё в портфолио: папка, сайт-визитка или отдельный аккаунт в соцсети" },
      { text: "Опубликуй хотя бы один ролик и посмотри на реальные метрики (hook rate, hold rate, CTR)" },
      { text: "Разбери, что сработало, а что нет, и переделай самый слабый ролик" },
      { text: "Определи 2–3 инструмента, которые останутся в твоём постоянном наборе" },
    ],
  },
];

const TOTAL_ITEMS = SCENES.reduce((sum, s) => sum + s.items.length, 0);

export default function Tracker() {
  const [checked, setChecked] = useState({});
  const [notes, setNotes] = useState({});
  const [openScene, setOpenScene] = useState("s1");
  const [loading, setLoading] = useState(true);
  const [saveError, setSaveError] = useState(false);
  const saveTimer = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const result = await window.storage.get(STORAGE_KEY, false);
        if (result && result.value) {
          const parsed = JSON.parse(result.value);
          setChecked(parsed.checked || {});
          setNotes(parsed.notes || {});
        }
      } catch (e) {
        // no saved state yet
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persist = (nextChecked, nextNotes) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      try {
        const res = await window.storage.set(
          STORAGE_KEY,
          JSON.stringify({ checked: nextChecked, notes: nextNotes }),
          false
        );
        setSaveError(!res);
      } catch (e) {
        setSaveError(true);
      }
    }, 300);
  };

  const toggleItem = (sceneId, idx) => {
    const key = `${sceneId}:${idx}`;
    const next = { ...checked, [key]: !checked[key] };
    setChecked(next);
    persist(next, notes);
  };

  const updateNote = (sceneId, value) => {
    const next = { ...notes, [sceneId]: value };
    setNotes(next);
    persist(checked, next);
  };

  const sceneProgress = (scene) => {
    const done = scene.items.filter((_, i) => checked[`${scene.id}:${i}`]).length;
    return { done, total: scene.items.length };
  };

  const totalDone = Object.values(checked).filter(Boolean).length;
  const totalPct = Math.round((totalDone / TOTAL_ITEMS) * 100);

  const resetAll = async () => {
    if (!window.confirm("Стереть весь прогресс и заметки? Это нельзя отменить.")) return;
    setChecked({});
    setNotes({});
    try {
      await window.storage.set(STORAGE_KEY, JSON.stringify({ checked: {}, notes: {} }), false);
    } catch (e) {
      setSaveError(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="animate-spin text-black" size={26} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-black" style={{ fontFamily: MONO }}>
      <style>{`
        @keyframes stampIn {
          0% { transform: rotate(-9deg) scale(1.9); opacity: 0; }
          60% { transform: rotate(-9deg) scale(0.92); opacity: 1; }
          100% { transform: rotate(-9deg) scale(1); opacity: 1; }
        }
        .stamp { animation: stampIn 260ms ease-out; }
        .paper-fill {
          background-image: repeating-linear-gradient(
            90deg, #000 0px, #000 2px, transparent 2px, transparent 6px
          );
        }
      `}</style>

      {/* Header */}
      <header className="border-b-2 border-black sticky top-0 z-10 bg-white">
        <div className="max-w-3xl mx-auto px-5 py-5">
          <div className="flex items-center gap-3">
            <Clapperboard size={26} strokeWidth={1.75} />
            <div>
              <h1 className="text-xl font-bold tracking-wide uppercase">
                Съёмочный журнал
              </h1>
              <p className="text-xs text-neutral-600 mt-0.5">
                Курс: реклама на нейросетях — от новичка до готового ролика
              </p>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex justify-between text-xs mb-1.5 font-bold uppercase tracking-wide">
              <span>Готовность к съёмке</span>
              <span>{totalDone}/{TOTAL_ITEMS} пунктов</span>
            </div>
            <div className="relative h-5 border-2 border-black bg-white overflow-hidden">
              <div className="h-full paper-fill transition-all duration-500" style={{ width: `${totalPct}%` }} />
            </div>
            <div className="flex justify-end mt-1.5">
              <div
                key={totalPct === 100 ? "done" : "pct"}
                className={`stamp inline-block border-2 border-double px-2 py-0.5 text-xs font-bold uppercase tracking-widest ${
                  totalPct === 100 ? "border-red-700 text-red-700" : "border-black text-black"
                }`}
                style={{ transform: "rotate(-4deg)" }}
              >
                {totalPct === 100 ? "Смена закрыта — 100%" : `${totalPct}% отснято`}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Scenes */}
      <main className="max-w-3xl mx-auto px-5 py-6 space-y-4">
        {SCENES.map((scene) => {
          const Icon = scene.icon;
          const { done, total } = sceneProgress(scene);
          const isOpen = openScene === scene.id;
          const isComplete = done === total;

          return (
            <div key={scene.id} className={`border-2 ${isComplete ? "border-red-700" : "border-black"} bg-white`}>
              <button
                onClick={() => setOpenScene(isOpen ? null : scene.id)}
                className="w-full flex items-center gap-4 px-4 py-3.5 text-left hover:bg-neutral-100 transition-colors"
              >
                <span className="text-2xl font-bold leading-none shrink-0 tabular-nums">{scene.number}</span>
                <Icon size={18} strokeWidth={1.75} className="shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <h2 className="text-base font-bold uppercase">{scene.title}</h2>
                    <span className="text-xs text-neutral-600 truncate">{scene.subtitle}</span>
                  </div>
                  <div className="flex gap-1.5 mt-1.5 flex-wrap">
                    {scene.tools.map((t) => (
                      <span key={t} className="text-[10px] px-1.5 py-0.5 border border-black text-black">{t}</span>
                    ))}
                  </div>
                </div>

                {isComplete ? (
                  <div
                    className="stamp shrink-0 border-2 border-double border-red-700 text-red-700 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest"
                    style={{ transform: "rotate(-6deg)" }}
                  >
                    Принято
                  </div>
                ) : (
                  <span className="text-xs shrink-0 font-bold tabular-nums">{done}/{total}</span>
                )}

                <ChevronDown size={16} className={`shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>

              {isOpen && (
                <div className="px-4 pb-4 pt-1 border-t-2 border-black">
                  <ul className="space-y-4 mt-3">
                    {scene.items.map((item, idx) => {
                      const isDone = !!checked[`${scene.id}:${idx}`];
                      return (
                        <li key={idx} className="flex items-start gap-3">
                          <button
                            onClick={() => toggleItem(scene.id, idx)}
                            className="shrink-0 mt-0.5 w-4 h-4 border-2 border-black flex items-center justify-center"
                            aria-label={isDone ? "Снять отметку" : "Отметить выполненным"}
                          >
                            {isDone && <span className="w-2 h-2 bg-black" />}
                          </button>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start gap-2">
                              <span className={`text-sm leading-snug flex-1 ${isDone ? "text-neutral-400 line-through" : "text-black"}`}>
                                {item.text}
                              </span>
                              {isDone && (
                                <span
                                  className="stamp shrink-0 border border-double border-red-700 text-red-700 px-1 py-0 text-[9px] font-bold uppercase tracking-widest hidden sm:inline-block"
                                  style={{ transform: "rotate(-5deg)" }}
                                >
                                  Take OK
                                </span>
                              )}
                            </div>

                            {item.example && !isDone && (
                              <p className="text-xs text-neutral-600 mt-1 italic leading-snug">
                                Пример: {item.example}
                              </p>
                            )}

                            {item.warn && !isDone && (
                              <p className="text-xs text-red-700 mt-1 flex items-start gap-1">
                                <AlertTriangle size={12} className="shrink-0 mt-0.5" /> Проверяй актуальность — рынок AI-видео меняется каждые несколько месяцев
                              </p>
                            )}

                            {item.source && !isDone && (
                              <a
                                href={item.source.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs mt-1 inline-flex items-center gap-1 underline decoration-dotted hover:text-red-700"
                              >
                                <ExternalLink size={11} /> {item.source.name}
                              </a>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="mt-4">
                    <label className="text-[11px] uppercase tracking-wide font-bold block mb-1">Заметки к сцене</label>
                    <textarea
                      value={notes[scene.id] || ""}
                      onChange={(e) => updateNote(scene.id, e.target.value)}
                      placeholder="Промпты, ссылки, что получилось / не получилось…"
                      rows={2}
                      className="w-full bg-white border-2 border-black px-3 py-2 text-sm text-black placeholder-neutral-400 focus:outline-none focus:border-red-700 resize-y"
                      style={{ fontFamily: MONO }}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </main>

      <footer className="max-w-3xl mx-auto px-5 pb-10 pt-2 flex items-center justify-between border-t-2 border-black">
        <span className="text-[11px] text-neutral-500 pt-3">
          {saveError ? "Не удалось сохранить — проверь соединение" : "Прогресс сохраняется автоматически"}
        </span>
        <button onClick={resetAll} className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide pt-3 hover:text-red-700 transition-colors">
          <RotateCcw size={13} /> Сбросить всё
        </button>
      </footer>
    </div>
  );
}
