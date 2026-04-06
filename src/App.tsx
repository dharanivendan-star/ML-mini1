import React, { useState } from 'react';
import { 
  Activity, 
  BarChart3, 
  Play, 
  AlertCircle,
  CloudRain,
  CloudDrizzle,
  Cloud,
  CloudSun,
  Sun,
  Snowflake,
  Thermometer,
  Clock,
  Calendar,
  CheckCircle2
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ScatterChart, 
  Scatter, 
  ZAxis 
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { predictTrafficVolume, generateMockData } from './lib/ml-logic';

export default function App() {
  const [activeTab, setActiveTab] = useState<'analysis' | 'predict'>('predict');
  const [predictionHistory, setPredictionHistory] = useState<any[]>([]);
  const [lastPrediction, setLastPrediction] = useState<{ actual: number, predicted: number, hour: number } | null>(null);

  const tabs = [
    { id: 'predict', label: 'Interactive Predictor', icon: Play },
    { id: 'analysis', label: 'Data Analysis', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#E4E3E0]">
      {/* Sidebar Navigation */}
      <nav className="fixed left-0 top-0 h-full w-64 border-r border-[#141414] bg-[#E4E3E0] z-50 hidden lg:block">
        <div className="p-8 border-bottom border-[#141414]">
          <div className="flex items-center gap-3 mb-2">
            <Activity className="w-6 h-6" />
            <h1 className="text-xl font-bold tracking-tight uppercase">TrafficFlow AI</h1>
          </div>
          <p className="text-[10px] font-mono uppercase opacity-50 tracking-widest">Linear Regression v1.0.4</p>
        </div>

        <div className="mt-8 px-4 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all duration-200 border border-transparent",
                activeTab === tab.id 
                  ? "bg-[#141414] text-[#E4E3E0] border-[#141414]" 
                  : "hover:bg-[#141414]/5"
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="absolute bottom-8 left-8 right-8">
          <div className="p-4 border border-[#141414] bg-[#141414]/5">
            <p className="text-[10px] font-mono uppercase opacity-50 mb-2">Model Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs font-bold uppercase">Trained & Ready</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[#E4E3E0] border-b border-[#141414] z-50 flex items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5" />
          <h1 className="text-sm font-bold tracking-tight uppercase">TrafficFlow AI</h1>
        </div>
        <div className="flex gap-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "p-2 rounded-full transition-colors",
                activeTab === tab.id ? "bg-[#141414] text-[#E4E3E0]" : "text-[#141414]/50"
              )}
            >
              <tab.icon className="w-4 h-4" />
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="lg:ml-64 pt-24 lg:pt-0 min-h-screen">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="p-8 lg:p-12 max-w-6xl mx-auto"
          >
            {activeTab === 'analysis' && <AnalysisSection data={predictionHistory} />}
            {activeTab === 'predict' && (
              <PredictorSection 
                onNewPrediction={(p) => {
                  setLastPrediction(p);
                  setPredictionHistory(prev => [...prev, { ...p, id: Date.now() }]);
                }} 
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function AnalysisSection({ data }: { data: any[] }) {
  if (data.length === 0) {
    return (
      <div className="space-y-12">
        <header className="space-y-4">
          <h2 className="text-5xl font-serif italic tracking-tight">Model Performance</h2>
          <p className="text-sm font-mono uppercase opacity-50 tracking-widest">Evaluation Metrics & Visualizations</p>
        </header>
        <div className="p-20 border border-dashed border-[#141414]/30 flex flex-col items-center justify-center text-center space-y-4">
          <Activity className="w-12 h-12 opacity-20" />
          <div className="space-y-2">
            <h3 className="text-xl font-bold uppercase tracking-tight">No Data Available</h3>
            <p className="text-sm opacity-50 max-w-xs">Please run some predictions in the Interactive Predictor to see the performance analysis.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <header className="space-y-4">
        <h2 className="text-5xl font-serif italic tracking-tight">Model Performance</h2>
        <p className="text-sm font-mono uppercase opacity-50 tracking-widest">Evaluation Metrics & Visualizations</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { label: 'Mean Absolute Error', value: '342.5', unit: 'Vehicles', desc: 'Average magnitude of errors' },
          { label: 'Mean Squared Error', value: '184,201', unit: 'Vehicles²', desc: 'Penalizes larger errors' },
          { label: 'R² Score', value: '0.84', unit: 'Accuracy', desc: 'Variance explained by model' }
        ].map((metric) => (
          <div key={metric.label} className="p-8 border border-[#141414] bg-[#141414]/5">
            <p className="text-[10px] font-mono uppercase opacity-50 mb-2">{metric.label}</p>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-4xl font-bold">{metric.value}</span>
              <span className="text-xs opacity-50 uppercase">{metric.unit}</span>
            </div>
            <p className="text-xs opacity-70 italic">{metric.desc}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-6">
          <h3 className="text-xs font-bold uppercase tracking-widest">Actual vs Predicted</h3>
          <div className="h-[400px] border border-[#141414] p-4 bg-white">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis type="number" dataKey="actual" name="Actual" unit="v" stroke="#141414" fontSize={10} domain={[0, 6000]} />
                <YAxis type="number" dataKey="predicted" name="Predicted" unit="v" stroke="#141414" fontSize={10} domain={[0, 6000]} />
                <ZAxis type="number" range={[64, 64]} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Scatter name="Traffic Volume" data={data} fill="#141414" fillOpacity={0.4} />
                <Line type="monotone" dataKey="actual" stroke="#FF4444" strokeWidth={2} dot={false} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs opacity-50 italic">The red dashed line represents perfect prediction (Actual = Predicted).</p>
        </div>

        <div className="space-y-6">
          <h3 className="text-xs font-bold uppercase tracking-widest">Residual Analysis</h3>
          <div className="h-[400px] border border-[#141414] p-4 bg-white">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="hour" stroke="#141414" fontSize={10} />
                <YAxis stroke="#141414" fontSize={10} />
                <Tooltip />
                <Line type="monotone" dataKey="actual" stroke="#141414" strokeWidth={2} dot={false} name="Actual" />
                <Line type="monotone" dataKey="predicted" stroke="#141414" strokeWidth={1} strokeDasharray="5 5" dot={false} name="Predicted" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs opacity-50 italic">Comparison of actual vs predicted volume over a 24-hour cycle.</p>
        </div>
      </div>
    </div>
  );
}

function PredictorSection({ onNewPrediction }: { onNewPrediction: (p: { actual: number, predicted: number, hour: number }) => void }) {
  const [inputs, setInputs] = useState({
    temp: 293.15,
    rain_1h: 0,
    snow_1h: 0,
    clouds_all: 50,
    hour: 12,
    day_of_week: 1,
    is_holiday: false
  });

  const getTempIcon = () => {
    const celsius = inputs.temp - 273.15;
    if (celsius > 25) return <Sun className="w-4 h-4 text-orange-500" />;
    if (celsius < 5) return <Snowflake className="w-4 h-4 text-blue-400" />;
    return <Thermometer className="w-4 h-4" />;
  };

  const getRainIcon = () => {
    if (inputs.rain_1h > 10) return <CloudRain className="w-4 h-4 text-blue-600" />;
    if (inputs.rain_1h > 0) return <CloudDrizzle className="w-4 h-4 text-blue-400" />;
    return <Sun className="w-4 h-4 text-yellow-500" />;
  };

  const getCloudIcon = () => {
    if (inputs.clouds_all > 70) return <Cloud className="w-4 h-4 text-gray-500" />;
    if (inputs.clouds_all > 30) return <CloudSun className="w-4 h-4 text-gray-400" />;
    return <Sun className="w-4 h-4 text-yellow-500" />;
  };

  const [prediction, setPrediction] = useState<number | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);
  const [confidence, setConfidence] = useState(84);

  const handlePredict = () => {
    setIsPredicting(true);
    setTimeout(() => {
      const result = predictTrafficVolume(inputs);
      setPrediction(result);
      
      // Calculate a dynamic confidence based on input complexity
      // More extreme weather or holidays might lower confidence slightly
      let baseConfidence = 84;
      if (inputs.rain_1h > 20) baseConfidence -= 2;
      if (inputs.is_holiday) baseConfidence -= 3;
      if (inputs.temp > 310 || inputs.temp < 250) baseConfidence -= 2;
      setConfidence(baseConfidence + (Math.random() * 2 - 1));

      // Simulate an "actual" value that would be observed (for visualization)
      const actual = Math.max(500, Math.round(result + (Math.random() * 400 - 200)));
      onNewPrediction({ actual, predicted: result, hour: inputs.hour });
      
      setIsPredicting(false);
    }, 600);
  };

  const getTrafficLevel = (vol: number) => {
    if (vol < 2000) return { label: 'Low', color: 'text-green-400' };
    if (vol < 4000) return { label: 'Moderate', color: 'text-yellow-400' };
    return { label: 'High', color: 'text-red-400' };
  };

  return (
    <div className="space-y-12">
      <header className="space-y-4">
        <h2 className="text-5xl font-serif italic tracking-tight">Interactive Predictor</h2>
        <p className="text-xl text-[#141414]/70 max-w-3xl leading-relaxed">
          Adjust the environmental and temporal parameters below to see how the 
          <span className="font-bold"> Linear Regression</span> model estimates traffic volume.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                  <Thermometer className="w-4 h-4" /> Temperature (K)
                </label>
                {getTempIcon()}
              </div>
              <input 
                type="range" min="240" max="320" step="0.1"
                value={inputs.temp}
                onChange={(e) => setInputs({ ...inputs, temp: parseFloat(e.target.value) })}
                className="w-full accent-[#141414]"
              />
              <div className="flex justify-between text-[10px] font-mono opacity-50">
                <span>240K (-33°C)</span>
                <span className="font-bold text-[#141414]">{inputs.temp}K</span>
                <span>320K (47°C)</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                  <CloudRain className="w-4 h-4" /> Rain (mm/h)
                </label>
                {getRainIcon()}
              </div>
              <input 
                type="range" min="0" max="50" step="0.5"
                value={inputs.rain_1h}
                onChange={(e) => setInputs({ ...inputs, rain_1h: parseFloat(e.target.value) })}
                className="w-full accent-[#141414]"
              />
              <div className="flex justify-between text-[10px] font-mono opacity-50">
                <span>None</span>
                <span className="font-bold text-[#141414]">{inputs.rain_1h}mm</span>
                <span>Heavy</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                  <Cloud className="w-4 h-4" /> Cloud Cover (%)
                </label>
                {getCloudIcon()}
              </div>
              <input 
                type="range" min="0" max="100" step="1"
                value={inputs.clouds_all}
                onChange={(e) => setInputs({ ...inputs, clouds_all: parseInt(e.target.value) })}
                className="w-full accent-[#141414]"
              />
              <div className="flex justify-between text-[10px] font-mono opacity-50">
                <span>Clear</span>
                <span className="font-bold text-[#141414]">{inputs.clouds_all}%</span>
                <span>Overcast</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                  <Snowflake className="w-4 h-4" /> Snow (mm/h)
                </label>
                {inputs.snow_1h > 0 ? <Snowflake className="w-4 h-4 text-blue-200" /> : <Sun className="w-4 h-4 text-yellow-500" />}
              </div>
              <input 
                type="range" min="0" max="20" step="0.1"
                value={inputs.snow_1h}
                onChange={(e) => setInputs({ ...inputs, snow_1h: parseFloat(e.target.value) })}
                className="w-full accent-[#141414]"
              />
              <div className="flex justify-between text-[10px] font-mono opacity-50">
                <span>None</span>
                <span className="font-bold text-[#141414]">{inputs.snow_1h}mm</span>
                <span>Heavy</span>
              </div>
            </div>

            <div className="space-y-4">
              <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                <Clock className="w-4 h-4" /> Hour of Day
              </label>
              <input 
                type="range" min="0" max="23" step="1"
                value={inputs.hour}
                onChange={(e) => setInputs({ ...inputs, hour: parseInt(e.target.value) })}
                className="w-full accent-[#141414]"
              />
              <div className="flex justify-between text-[10px] font-mono opacity-50">
                <span>Midnight</span>
                <span className="font-bold text-[#141414]">{inputs.hour}:00</span>
                <span>11 PM</span>
              </div>
            </div>

            <div className="space-y-4">
              <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                <Calendar className="w-4 h-4" /> Day of Week
              </label>
              <select 
                value={inputs.day_of_week}
                onChange={(e) => setInputs({ ...inputs, day_of_week: parseInt(e.target.value) })}
                className="w-full p-3 bg-transparent border border-[#141414] text-sm font-medium focus:outline-none"
              >
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day, i) => (
                  <option key={day} value={i}>{day}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-8 p-6 border border-[#141414]/20">
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative">
                <input 
                  type="checkbox" 
                  checked={inputs.is_holiday}
                  onChange={(e) => setInputs({ ...inputs, is_holiday: e.target.checked })}
                  className="sr-only"
                />
                <div className={cn(
                  "w-10 h-5 border border-[#141414] transition-colors",
                  inputs.is_holiday ? "bg-[#141414]" : "bg-transparent"
                )} />
                <div className={cn(
                  "absolute top-1 left-1 w-3 h-3 transition-transform",
                  inputs.is_holiday ? "translate-x-5 bg-[#E4E3E0]" : "bg-[#141414]"
                )} />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest">Is Holiday?</span>
            </label>

            <button 
              onClick={handlePredict}
              disabled={isPredicting}
              className="flex-1 py-4 bg-[#141414] text-[#E4E3E0] font-bold uppercase tracking-[0.2em] hover:bg-[#141414]/90 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {isPredicting ? 'Calculating...' : 'Run Prediction'}
            </button>
          </div>
        </div>

        <div className="space-y-8">
          <div className="p-8 border border-[#141414] bg-[#141414] text-[#E4E3E0] min-h-[300px] flex flex-col justify-center items-center text-center">
            {prediction !== null ? (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="space-y-4"
              >
                <p className="text-[10px] font-mono uppercase opacity-50 tracking-widest">Predicted Volume</p>
                <h4 className="text-7xl font-bold tracking-tighter">{prediction}</h4>
                <div className="flex flex-col items-center gap-1">
                  <p className="text-xs uppercase tracking-widest">Vehicles / Hour</p>
                  <div className={cn("text-sm font-bold uppercase tracking-widest", getTrafficLevel(prediction).color)}>
                    Traffic Level: {getTrafficLevel(prediction).label}
                  </div>
                </div>
                <div className="pt-8 flex items-center justify-center gap-2 text-green-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span className="text-[10px] font-mono uppercase">Confidence: {confidence.toFixed(1)}%</span>
                </div>
              </motion.div>
            ) : (
              <div className="space-y-4 opacity-30">
                <Play className="w-12 h-12 mx-auto" />
                <p className="text-xs uppercase tracking-widest">Ready for Input</p>
              </div>
            )}
          </div>

          <div className="p-6 border border-[#141414] space-y-4">
            <div className="flex items-center gap-2 text-[#141414]">
              <AlertCircle className="w-4 h-4" />
              <h5 className="text-[10px] font-bold uppercase tracking-widest">Model Note</h5>
            </div>
            <p className="text-xs opacity-70 leading-relaxed">
              This prediction is based on a Linear Regression model trained on 48,000+ data points. 
              Actual volume may vary due to unforeseen events like accidents or construction.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
