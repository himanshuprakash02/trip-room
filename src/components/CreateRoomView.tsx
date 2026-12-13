import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { ArrowRight, Compass } from "lucide-react";
import { FireCard, SPRING_SNAPPY } from "./FireMotion";
import { ACTIVITIES, BUCKETLISTT_BASE, CITY_THEMES, REF_TAG } from "../data/tripRoomData";
import type { ActivityName, CityName, RoomData } from "../types";

interface CreateRoomViewProps {
  savedRooms: RoomData[];
  activeRoomId: string;
  onCreateRoom: (payload: {
    name: string;
    activity: ActivityName;
    city: CityName;
    size: number;
    core_min: number;
    hostName: string;
  }) => void;
  onSwitchRoom: (roomId: string) => void;
}

export function CreateRoomView({
  savedRooms,
  activeRoomId,
  onCreateRoom,
  onSwitchRoom,
}: CreateRoomViewProps) {
  const [formName, setFormName] = useState("Rishikesh Weekend Madness");
  const [formAct, setFormAct] = useState<ActivityName>("Rafting");
  const [formCity, setFormCity] = useState<CityName>("Rishikesh");
  const [formSize, setFormSize] = useState(8);
  const [formCore, setFormCore] = useState(5);
  const [formHost, setFormHost] = useState("Aarav");
  const [imgFailed, setImgFailed] = useState(false);
  const [previewHovered, setPreviewHovered] = useState(false);

  const selectedTheme = CITY_THEMES[formCity];
  const citySlug = formCity.toLowerCase().replace(/\s+/g, "-");
  const actSlug = formAct.toLowerCase().replace(/\s+/g, "-");
  const previewBucketlisttUrl = `${BUCKETLISTT_BASE}/${citySlug}/${actSlug}?ref=${REF_TAG}`;

  const handleCityChange = (nextCity: CityName) => {
    setFormCity(nextCity);
    setImgFailed(false);
    setFormAct(CITY_THEMES[nextCity].defaultActivity);
    if (
      formName === "Rishikesh Weekend Madness" ||
      Object.keys(CITY_THEMES).some((c) => formName.startsWith(`${c} Weekend`))
    ) {
      setFormName(`${nextCity} Weekend Madness`);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const safeCore = Math.min(Number(formCore), Number(formSize));
    onCreateRoom({
      name: formName.trim() || `${formCity} ${formAct} Squad`,
      activity: formAct,
      city: formCity,
      size: Math.max(2, Number(formSize)),
      core_min: Math.max(2, safeCore),
      hostName: formHost.trim() || "Host",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
          Create a Trip Room
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Set your destination, core minimum, and host name to spin up a fresh squad planning room.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <FireCard
          delay={0.04}
          className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="trip-name"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Trip Name
              </label>
              <input
                id="trip-name"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-red-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="trip-city"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Destination City
                </label>
                <select
                  id="trip-city"
                  value={formCity}
                  onChange={(e) => handleCityChange(e.target.value as CityName)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-red-500 focus:outline-none"
                >
                  {(Object.keys(CITY_THEMES) as CityName[]).map((city) => (
                    <option key={city} value={city}>
                      {city} ({CITY_THEMES[city].region})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="trip-activity"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Primary Activity
                </label>
                <select
                  id="trip-activity"
                  value={formAct}
                  onChange={(e) => setFormAct(e.target.value as ActivityName)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-red-500 focus:outline-none"
                >
                  {ACTIVITIES.map((act) => (
                    <option key={act} value={act}>
                      {act}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="trip-size"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Target Group Size
                </label>
                <input
                  id="trip-size"
                  type="number"
                  min={2}
                  max={30}
                  value={formSize}
                  onChange={(e) => setFormSize(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm font-mono-tabular text-slate-900 dark:text-slate-100 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="trip-core"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Core Minimum to Go
                </label>
                <input
                  id="trip-core"
                  type="number"
                  min={2}
                  max={Math.max(2, formSize)}
                  value={formCore}
                  onChange={(e) => setFormCore(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm font-mono-tabular text-slate-900 dark:text-slate-100 focus:border-red-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="trip-host"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Your Name (Host)
              </label>
              <input
                id="trip-host"
                value={formHost}
                onChange={(e) => setFormHost(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-red-500 focus:outline-none"
              />
            </div>

            <motion.button
              type="submit"
              whileHover={{ scale: 1.025, y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={SPRING_SNAPPY}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-red-700"
            >
              <span>Launch Trip Room</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </form>
        </FireCard>

        <div className="lg:col-span-5 space-y-6">
          <FireCard
            delay={0.08}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          >
            <div
              onMouseEnter={() => setPreviewHovered(true)}
              onMouseLeave={() => setPreviewHovered(false)}
            >
              <div className="relative aspect-[16/9] w-full bg-slate-900 overflow-hidden">
                {!imgFailed ? (
                  <motion.img
                    key={selectedTheme.imageUrl}
                    src={selectedTheme.imageUrl}
                    alt={`${formCity} destination preview`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    initial={{ opacity: 0.7, scale: 1.03 }}
                    animate={{ opacity: 1, scale: previewHovered ? 1.06 : 1 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className={`h-full w-full bg-gradient-to-br ${selectedTheme.fallbackGradient}`}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-xs font-medium text-slate-200">
                    {formCity} · {formAct} · Core {formCore}/{formSize}
                  </p>
                  <p className="font-display text-lg font-bold text-white truncate">
                    {formName || "Untitled Trip Room"}
                  </p>
                </div>
              </div>

              <div className="p-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                <p>{selectedTheme.tagline}</p>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
                  <p className="text-slate-500 dark:text-slate-400">
                    Check-in point:{" "}
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {selectedTheme.basecampPoint}
                    </span>
                  </p>
                  <p className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {previewBucketlisttUrl}
                  </p>
                </div>
              </div>
            </div>
          </FireCard>

          {savedRooms.length > 0 && (
            <FireCard
              delay={0.14}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Compass className="h-4 w-4 text-red-600 dark:text-red-400" />
                  <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                    Switch Active Room
                  </h2>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {savedRooms.map((r) => {
                    const isCurrent = r.id === activeRoomId;
                    return (
                      <motion.button
                        key={r.id}
                        type="button"
                        whileHover={{ x: 4 }}
                        whileTap={{ scale: 0.98 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => onSwitchRoom(r.id)}
                        className="motion-row w-full py-2.5 px-2 -mx-2 rounded-lg flex items-center justify-between gap-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {r.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {r.city} · {r.activity} · Core {r.core_min}/{r.size}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                            isCurrent
                              ? "text-red-600 dark:text-red-400"
                              : "text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {isCurrent ? "Active" : "Open"}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </FireCard>
          )}
        </div>
      </div>
    </div>
  );
}
