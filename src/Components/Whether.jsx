import React, { useEffect, useRef, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Whether = () => {
  const inputRef = useRef();
  const [data, setdata] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  // Expanded gradient backgrounds based on weather condition
  const getWeatherBg = (iconCode) => {
    if (!iconCode) return "from-slate-900 via-slate-800 to-slate-900";
    const code = iconCode.slice(0, 2);
    const map = {
      "01": "from-blue-900 via-indigo-900 to-slate-900", // clear sky
      "02": "from-slate-800 via-slate-700 to-slate-900", // few clouds
      "03": "from-slate-700 via-slate-800 to-slate-900", // scattered clouds
      "04": "from-slate-800 via-gray-800 to-slate-900", // broken clouds
      "09": "from-sky-900 via-slate-800 to-slate-900", // shower rain
      "10": "from-blue-950 via-slate-900 to-slate-950", // rain
      "11": "from-indigo-950 via-purple-950 to-slate-950", // thunderstorm
      "13": "from-slate-300 via-slate-400 to-slate-500", // snow
      "50": "from-slate-600 via-slate-700 to-slate-800", // mist
    };
    return map[code] || map["01"];
  };

  const getAccentColor = (iconCode) => {
    if (!iconCode) return "text-blue-400";
    const code = iconCode.slice(0, 2);
    const accents = {
      "01": "text-yellow-400",
      "02": "text-blue-200",
      "03": "text-slate-300",
      "04": "text-slate-400",
      "09": "text-sky-400",
      "10": "text-blue-500",
      "11": "text-purple-400",
      "13": "text-blue-100",
      "50": "text-slate-300",
    };
    return accents[code] || "text-blue-400";
  };

  const search = async (city) => {
    if (city === "") {
      toast.warn("Please enter a city name!", { icon: "🌍" });
      return;
    }
    setLoading(true);
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${import.meta.env.VITE_WEATHER_API}`;
      const response = await fetch(url);
      const json = await response.json();
      if (!response.ok) {
        toast.error(json.message || "City not found", { icon: "❌" });
        setLoading(false);
        return;
      }
      const icon = `https://openweathermap.org/img/wn/${json.weather[0].icon}@4x.png`;
      setdata({
        humidity: json.main.humidity,
        wind: json.wind.speed,
        temperature: Math.floor(json.main.temp),
        feels_like: Math.floor(json.main.feels_like),
        temp_min: Math.floor(json.main.temp_min),
        temp_max: Math.floor(json.main.temp_max),
        pressure: json.main.pressure,
        visibility: json.visibility
          ? (json.visibility / 1000).toFixed(1)
          : "N/A",
        description: json.weather[0].description,
        location: json.name,
        country: json.sys.country,
        icon: icon,
        iconCode: json.weather[0].icon,
      });
    } catch (error) {
      toast.error("Failed to fetch weather data", { icon: "⚠️" });
      setdata(false);
    }
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") search(inputRef.current.value);
  };

  useEffect(() => {
    search("Delhi");
  }, []);

  const bgGradient = getWeatherBg(data?.iconCode);
  const accentText = getAccentColor(data?.iconCode);

  return (
    <div
      className={`min-h-screen w-full flex items-center justify-center p-4 transition-colors duration-1000 ease-in-out bg-gradient-to-br ${bgGradient} relative overflow-hidden`}
    >
      {/* Decorative Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-white/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-500/10 blur-[120px] pointer-events-none" />

      {/* Main Glass Card */}
      <div className="w-full max-w-md bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[2rem] p-8 shadow-[0_32px_80px_rgba(0,0,0,0.4)] relative z-10 animate-in fade-in zoom-in-95 duration-700">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-4xl inline-block mb-2 animate-sway">🌤️</div>
          <h1 className="text-2xl font-black tracking-tight text-white bg-clip-text text-transparent bg-gradient-to-br from-white to-white/60">
            WeatherNow
          </h1>
          <p className="text-xs font-medium text-white/50 tracking-wider uppercase mt-1">
            Real-time Insights
          </p>
        </div>

        {/* Search */}
        <div
          className={`flex items-center gap-3 bg-white/5 border border-white/10 rounded-full p-2 pl-5 mb-8 transition-all duration-300 ${
            searchFocused
              ? "bg-white/10 border-white/30 ring-4 ring-blue-500/20"
              : "hover:bg-white/10"
          }`}
        >
          <svg
            className="w-4 h-4 text-white/50 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            placeholder="Search for a city..."
            className="flex-1 bg-transparent border-none outline-none text-white text-sm font-medium placeholder:text-white/40 placeholder:font-normal"
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            onKeyDown={handleKeyDown}
          />
          <button
            onClick={() => search(inputRef.current.value)}
            disabled={loading}
            className="w-10 h-10 shrink-0 flex items-center justify-center rounded-full bg-white text-slate-900 border-none cursor-pointer transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 shadow-[0_4px_16px_rgba(255,255,255,0.2)]"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-slate-900/30 border-t-slate-900 rounded-full animate-spin" />
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            )}
          </button>
        </div>

        {/* Dynamic Content area */}
        <div className="min-h-[300px] flex flex-col justify-center">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-4 text-white/60 animate-in fade-in duration-500">
              <div className="w-10 h-10 border-4 border-white/10 border-t-white rounded-full animate-spin" />
              <p className="text-sm font-medium">Fetching atmosphere...</p>
            </div>
          ) : data ? (
            <div className="animate-in slide-in-from-bottom-4 fade-in duration-700 w-full">
              {/* Location */}
              <div className="flex items-center justify-center gap-2 mb-4">
                <svg
                  className="w-4 h-4 text-white/70"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                </svg>
                <span className="text-xl font-bold tracking-tight text-white">
                  {data.location}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-white/10 border border-white/20 text-xs font-semibold text-white/80">
                  {data.country}
                </span>
              </div>

              {/* Temperature */}
              <div className="flex flex-col items-center justify-center mb-6 relative">
                <img
                  src={data.icon}
                  alt={data.description}
                  className="w-32 h-32 drop-shadow-2xl animate-float z-10"
                />
                <div className="flex items-start mt-[-1rem] z-20">
                  <span
                    className={`text-6xl font-black tracking-tighter ${accentText} drop-shadow-md`}
                  >
                    {data.temperature}
                  </span>
                  <span className="text-2xl font-medium text-white/80 mt-2">
                    °C
                  </span>
                </div>
                <div className="text-base font-medium text-white/70 capitalize mt-1 tracking-wide">
                  {data.description}
                </div>
              </div>

              {/* Extra Temp info */}
              <div className="flex items-center justify-center gap-3 bg-black/20 rounded-xl py-2.5 px-4 mb-6 text-sm font-medium text-white/60 border border-white/5">
                <span>
                  Feels like <strong className="text-white/90">{data.feels_like}°</strong>
                </span>
                <span className="opacity-40">•</span>
                <span>
                  <strong className="text-white/80">{data.temp_min}°</strong> /{" "}
                  <strong className="text-white/80">{data.temp_max}°</strong>
                </span>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3">
                <StatCard
                  icon="💧"
                  label="Humidity"
                  value={`${data.humidity}%`}
                  accentText={accentText}
                />
                <StatCard
                  icon="🌬️"
                  label="Wind"
                  value={`${data.wind} m/s`}
                  accentText={accentText}
                />
                <StatCard
                  icon="🔭"
                  label="Visibility"
                  value={`${data.visibility} km`}
                  accentText={accentText}
                />
                <StatCard
                  icon="🧭"
                  label="Pressure"
                  value={`${data.pressure} hPa`}
                  accentText={accentText}
                />
              </div>
            </div>
          ) : (
             <div className="flex flex-col flex-1 items-center justify-center gap-3 text-center animate-in fade-in zoom-in-95 duration-500 min-h-[300px]">
                <div className="text-5xl animate-sway">🌧️</div>
                <p className="text-lg font-bold text-white tracking-tight">
                  No Data Available
                </p>
                <p className="text-sm text-white/50 font-medium">
                  Try searching for a different city
                </p>
              </div>
          )}
        </div>

        <ToastContainer
          position="bottom-center"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="dark"
          toastStyle={{
            borderRadius: "1rem",
            backdropFilter: "blur(24px)",
            background: "rgba(255,255,255,0.1)",
            border: "1px solid rgba(255,255,255,0.2)",
            color: "#fff",
            boxShadow: "0 20px 40px rgba(0,0,0,0.4)"
          }}
        />
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, accentText }) => (
  <div className="flex flex-col gap-1 p-3.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg group">
    <div className="text-xl mb-1 group-hover:scale-110 transition-transform origin-bottom-left">{icon}</div>
    <div className={`text-lg font-black tracking-tight ${accentText}`}>
      {value}
    </div>
    <div className="text-[0.65rem] font-bold text-white/50 uppercase tracking-widest">
      {label}
    </div>
  </div>
);

export default Whether;
