import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Flame, 
  Target, 
  TrendingUp, 
  Plus, 
  Calendar,
  Trophy,
  ChevronRight
} from 'lucide-react';

/**
 * FitTrack Pro: A comprehensive Fitness Tracker
 * Built with React, Tailwind CSS, and LocalStorage
 */

export default function App() {
  // --- State Management ---
  const [fitnessData, setFitnessData] = useState([]);
  const [stepGoal, setStepGoal] = useState(10000);
  const [inputSteps, setInputSteps] = useState('');
  const [inputCalories, setInputCalories] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);

  // --- Initialization & LocalStorage ---
  useEffect(() => {
    const savedData = localStorage.getItem('fitTrack_data');
    const savedGoal = localStorage.getItem('fitTrack_goal');
    
    if (savedData) setFitnessData(JSON.parse(savedData));
    if (savedGoal) setStepGoal(parseInt(savedGoal));
    
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('fitTrack_data', JSON.stringify(fitnessData));
      localStorage.setItem('fitTrack_goal', stepGoal.toString());
    }
  }, [fitnessData, stepGoal, isLoaded]);

  // --- Helper Functions ---
  const getTodayDate = () => new Date().toISOString().split('T')[0];

  const updateDailyMetric = (type, value) => {
    const today = getTodayDate();
    const numValue = parseInt(value);
    
    if (isNaN(numValue) || numValue < 0) return;

    setFitnessData(prev => {
      const existingDayIndex = prev.findIndex(d => d.date === today);
      if (existingDayIndex > -1) {
        const newData = [...prev];
        newData[existingDayIndex] = {
          ...newData[existingDayIndex],
          [type]: (newData[existingDayIndex][type] || 0) + numValue
        };
        return newData;
      } else {
        return [...prev, { 
          date: today, 
          steps: type === 'steps' ? numValue : 0, 
          calories: type === 'calories' ? numValue : 0 
        }];
      }
    });
  };

  const getTodayStats = () => {
    const today = fitnessData.find(d => d.date === getTodayDate());
    return {
      steps: today?.steps || 0,
      calories: today?.calories || 0
    };
  };

  const today = getTodayStats();
  const progressPercent = Math.min(Math.round((today.steps / stepGoal) * 100), 100);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-500 p-2 rounded-lg">
              <Activity className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              FitTrack Pro
            </h1>
          </div>
          <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
            <Calendar className="w-4 h-4" />
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* TOP ROW: Stats Overview */}
        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard 
            title="Steps Today" 
            value={today.steps.toLocaleString()} 
            unit="steps"
            icon={<TrendingUp className="text-emerald-500" />}
            color="border-emerald-100"
          />
          <StatCard 
            title="Calories Burned" 
            value={today.calories.toLocaleString()} 
            unit="kcal"
            icon={<Flame className="text-orange-500" />}
            color="border-orange-100"
          />
          
          {/* Progress Section */}
          <div className="sm:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Target className="text-blue-500 w-5 h-5" />
                <h3 className="font-bold text-slate-700">Daily Goal Progress</h3>
              </div>
              <span className="text-sm font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                {progressPercent}%
              </span>
            </div>
            
            <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden mb-4">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-1000"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>

            <div className="flex justify-between items-center">
              <p className="text-sm text-slate-500">
                <span className="font-bold text-slate-800">{today.steps.toLocaleString()}</span> of {stepGoal.toLocaleString()} steps
              </p>
              {progressPercent >= 100 && (
                <div className="flex items-center gap-1 text-emerald-600 font-bold animate-bounce">
                  <Trophy className="w-4 h-4" />
                  Goal Reached!
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar: Goal Setting */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 h-fit">
          <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
            <Trophy className="text-yellow-500 w-5 h-5" />
            Set Step Goal
          </h3>
          <input 
            type="range" 
            min="1000" 
            max="30000" 
            step="500"
            value={stepGoal}
            onChange={(e) => setStepGoal(parseInt(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500 mb-4"
          />
          <div className="text-center font-black text-3xl text-slate-800 mb-2">
            {stepGoal.toLocaleString()}
          </div>
          <p className="text-center text-xs text-slate-400 uppercase tracking-widest font-bold">Steps per day</p>
        </div>

        {/* Weekly Chart */}
        <div className="md:col-span-3 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-slate-800 text-lg">Weekly Steps Activity</h3>
            <div className="flex items-center gap-1 text-xs font-bold text-slate-400">
              <div className="w-3 h-3 bg-emerald-500 rounded-sm"></div> Steps
            </div>
          </div>
          <WeeklyBarChart data={fitnessData} />
        </div>

        {/* Action Cards: Inputs */}
        <div className="md:col-span-1">
          <InputCard 
            title="Log Steps"
            placeholder="How many steps?"
            value={inputSteps}
            setValue={setInputSteps}
            onAdd={() => { updateDailyMetric('steps', inputSteps); setInputSteps(''); }}
            icon={<TrendingUp className="w-5 h-5 text-emerald-600" />}
            btnColor="bg-emerald-600 hover:bg-emerald-700"
          />
        </div>
        <div className="md:col-span-1">
          <InputCard 
            title="Log Calories"
            placeholder="Calories in kcal..."
            value={inputCalories}
            setValue={setInputCalories}
            onAdd={() => { updateDailyMetric('calories', inputCalories); setInputCalories(''); }}
            icon={<Flame className="w-5 h-5 text-orange-600" />}
            btnColor="bg-orange-600 hover:bg-orange-700"
          />
        </div>
        
        {/* Summary History */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h3 className="font-bold text-slate-800 mb-4">Recent History</h3>
          <div className="space-y-3">
            {fitnessData.slice(-3).reverse().map((day, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase">{day.date === getTodayDate() ? 'Today' : day.date}</p>
                  <p className="font-bold text-slate-700">{day.steps.toLocaleString()} steps</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300" />
              </div>
            ))}
            {fitnessData.length === 0 && <p className="text-sm text-slate-400 italic">No logs yet.</p>}
          </div>
        </div>
      </main>
    </div>
  );
}

// --- Sub-components ---

function StatCard({ title, value, unit, icon, color }) {
  return (
    <div className={`bg-white rounded-2xl shadow-sm border ${color} p-6 flex items-start justify-between`}>
      <div>
        <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
        <h4 className="text-3xl font-black text-slate-800">
          {value} <span className="text-sm font-normal text-slate-400">{unit}</span>
        </h4>
      </div>
      <div className="p-3 rounded-xl bg-slate-50">
        {icon}
      </div>
    </div>
  );
}

function InputCard({ title, placeholder, value, setValue, onAdd, icon, btnColor }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <h3 className="font-bold text-slate-700">{title}</h3>
      </div>
      <div className="flex gap-2">
        <input 
          type="number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="flex-grow bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-slate-200 transition-all"
        />
        <button 
          onClick={onAdd}
          className={`${btnColor} text-white p-2 rounded-xl shadow-lg transition-all active:scale-95`}
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}

function WeeklyBarChart({ data }) {
  const days = [];
  const today = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayData = data.find(item => item.date === dateStr);
    days.push({
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      value: dayData ? dayData.steps : 0,
      isToday: i === 0
    });
  }

  const maxVal = Math.max(...days.map(d => d.value), 5000);
  
  return (
    <div className="flex items-end justify-between h-48 w-full gap-2 pt-4">
      {days.map((day, idx) => {
        const heightPercent = (day.value / maxVal) * 100;
        return (
          <div key={idx} className="flex-grow flex flex-col items-center group">
            <div className="relative w-full flex justify-center items-end h-32">
              <div className="absolute -top-8 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-white text-[10px] py-1 px-2 rounded-md font-bold z-10 whitespace-nowrap">
                {day.value.toLocaleString()} steps
              </div>
              <div 
                className={`w-full max-w-[40px] rounded-t-lg transition-all duration-700 ease-out ${day.isToday ? 'bg-emerald-500' : 'bg-emerald-100 hover:bg-emerald-200'}`}
                style={{ height: `${Math.max(heightPercent, 5)}%` }}
              ></div>
            </div>
            <p className={`mt-3 text-[10px] font-bold uppercase tracking-wider ${day.isToday ? 'text-emerald-600' : 'text-slate-400'}`}>
              {day.label}
            </p>
          </div>
        );
      })}
    </div>
  );
}