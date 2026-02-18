
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  AlertTriangle, 
  LayoutDashboard, 
  Droplets, 
  Wind, 
  Trash2, 
  BrainCircuit, 
  X, 
  CheckCircle2, 
  RefreshCw, 
  Cpu, 
  Link2, 
  Activity, 
  Terminal, 
  ShieldAlert, 
  Zap, 
  HeartPulse,
  Thermometer,
  CloudRain,
  Gauge,
  Truck,
  ShieldCheck,
  MapPin,
  Clock,
  Wifi,
  WifiOff,
  Code2,
  Info,
  ShieldQuestion,
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { LOCATIONS, INITIAL_ALERTS, TREND_HISTORY } from './constants';
import { HygieneData, Alert, AlertSeverity, ResolutionStatus } from './types';
import { getAIInsights } from './services/geminiService';
import { fetchModelPredictions, simulateModelInference, ModelResponse } from './services/inferenceService';

const App: React.FC = () => {
  const [sensor, setSensor] = useState<HygieneData>(LOCATIONS[0]);
  const [alerts, setAlerts] = useState<Alert[]>(INITIAL_ALERTS);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'alerts' | 'integration' | 'command'>('dashboard');
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);
  
  // Integration State
  const [modelEndpoint, setModelEndpoint] = useState(() => localStorage.getItem('hygiene_model_url') || "http://localhost:5000/predict");
  const [isSyncing, setIsSyncing] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'live' | 'simulated' | 'error'>('simulated');
  const [trafficLog, setTrafficLog] = useState<{timestamp: string, data: any, type: 'IN' | 'ERR'}[]>([]);
  const [lastFetchError, setLastFetchError] = useState<string | null>(null);

  const getHygieneTheme = (score: number) => {
    if (score < 40) return { bg: 'bg-rose-600', border: 'border-rose-500', light: 'bg-rose-50', label: 'CRITICAL', text: 'text-rose-600' };
    if (score < 60) return { bg: 'bg-amber-500', border: 'border-amber-400', light: 'bg-amber-50', label: 'ATTENTION', text: 'text-amber-600' };
    return { bg: 'bg-emerald-600', border: 'border-emerald-500', light: 'bg-emerald-50', label: 'OPTIMAL', text: 'text-emerald-600' };
  };

  const getOdorTheme = (level: number) => {
    if (level > 7) return { bg: 'bg-rose-600', border: 'border-rose-500', light: 'bg-rose-50', label: 'TOXIC', text: 'text-rose-600' };
    if (level > 4) return { bg: 'bg-amber-500', border: 'border-amber-400', light: 'bg-amber-50', label: 'FOUL', text: 'text-amber-600' };
    return { bg: 'bg-emerald-600', border: 'border-emerald-500', light: 'bg-emerald-50', label: 'CLEAN', text: 'text-emerald-600' };
  };

  const hygieneTheme = getHygieneTheme(sensor.hygieneScore);
  const odorTheme = getOdorTheme(sensor.odorLevel);

  const getOverallStatus = () => {
    if (sensor.odorLevel > 7 || sensor.hygieneScore < 40) return { label: 'INTERVENTION REQUIRED', color: 'text-rose-700 bg-rose-100', dot: 'bg-rose-600' };
    if (sensor.odorLevel > 4 || sensor.hygieneScore < 60) return { label: 'MONITORING CAUTION', color: 'text-amber-700 bg-amber-100', dot: 'bg-amber-600' };
    return { label: 'SECTOR CLEAR', color: 'text-emerald-700 bg-emerald-100', dot: 'bg-emerald-600' };
  };

  const syncWithModel = async () => {
    setIsSyncing(true);
    setLastFetchError(null);
    try {
      const predictions = await fetchModelPredictions(modelEndpoint);
      const pred = predictions[0];
      if (pred) {
        setTrafficLog(prev => [{ timestamp: new Date().toLocaleTimeString(), data: pred, type: 'IN' as const }, ...prev].slice(0, 15));
        setSensor(prev => ({
          ...prev,
          ...pred,
          wasteFillLevel: pred.wasteLevel,
          lastUpdated: new Date().toISOString()
        }));
        setConnectionStatus('live');
        localStorage.setItem('hygiene_model_url', modelEndpoint);
      }
    } catch (err: any) {
      setConnectionStatus('error');
      setLastFetchError(err.message);
      setTrafficLog(prev => [{ timestamp: new Date().toLocaleTimeString(), data: { error: err.message }, type: 'ERR' as const }, ...prev].slice(0, 15));
      const simulated = simulateModelInference()[0];
      setSensor(prev => ({ ...prev, ...simulated, lastUpdated: new Date().toISOString() }));
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    const interval = setInterval(syncWithModel, 8000);
    return () => clearInterval(interval);
  }, [modelEndpoint]);

  const handleDispatchTeam = () => {
    setIsDispatching(true);
    setTimeout(() => {
      setIsDispatching(false);
      const newAlert: Alert = {
        id: `DISP-${Date.now()}`,
        locationId: sensor.id,
        locationName: sensor.location,
        timestamp: new Date().toISOString(),
        type: 'Maintenance',
        description: 'Authority Dispatch: Rapid Response Team sent to sector.',
        severity: AlertSeverity.NORMAL,
        status: ResolutionStatus.IN_PROGRESS
      };
      setAlerts(prev => [newAlert, ...prev]);
    }, 1200);
  };

  const handleExportReport = async () => {
    setIsAiLoading(true);
    setIsAIModalOpen(true);
    const insight = await getAIInsights([sensor], alerts);
    setAiInsight(`MUNICIPAL AUTHORITY COMMAND BRIEF\nGenerated: ${new Date().toLocaleString()}\n\n${insight}`);
    setIsAiLoading(false);
  };

  const overallStatus = getOverallStatus();

  return (
    <div className="flex h-screen bg-[#F0F4F8] overflow-hidden text-slate-900 font-sans">
      {/* Tactical Sidebar */}
      <aside className="w-72 bg-[#0F172A] flex flex-col hidden md:flex border-r border-slate-800">
        <div className="p-8 border-b border-slate-800 bg-[#020617]">
          <div className="flex items-center gap-3 text-indigo-400 mb-2">
            <ShieldCheck className="w-8 h-8" />
            <span className="text-xl font-black tracking-tighter text-white uppercase italic">City Command</span>
          </div>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]">Hygiene Intelligence Hub</p>
        </div>
        
        <nav className="flex-1 p-6 space-y-2">
          <NavButton active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard />} label="Command Overview" />
          <NavButton active={activeTab === 'alerts'} onClick={() => setActiveTab('alerts')} icon={<AlertTriangle />} label="Incident Logs" />
          <NavButton active={activeTab === 'command'} onClick={() => setActiveTab('command')} icon={<Truck />} label="Resource Dispatch" />
          <NavButton active={activeTab === 'integration'} onClick={() => setActiveTab('integration')} icon={<Activity />} label="Technical Gateway" />
        </nav>

        <div className="p-6 border-t border-slate-800 bg-[#020617]">
          <button onClick={handleExportReport} className="w-full group flex items-center justify-center gap-3 px-4 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl transition-all shadow-xl shadow-indigo-900/40">
            <BrainCircuit className="w-5 h-5" />
            <span className="font-black text-xs uppercase tracking-widest">AI Strategic Audit</span>
          </button>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="flex-1 overflow-y-auto relative flex flex-col">
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-xl border-b border-slate-200 px-10 py-5 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <MapPin className="w-4 h-4 text-indigo-500" />
                <h1 className="text-xl font-black text-slate-800 uppercase tracking-tight">Node Cluster: {sensor.id}</h1>
              </div>
              <div className="flex gap-3">
                 <span className={`flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black tracking-widest border shadow-sm ${overallStatus.color}`}>
                   <div className={`w-2 h-2 rounded-full ${overallStatus.dot} animate-pulse`}></div>
                   {overallStatus.label}
                 </span>
                 <span className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold bg-slate-50 border border-slate-100 px-3 py-1 rounded-full uppercase tracking-tighter">
                    <Clock className="w-3 h-3" /> Sync: {new Date(sensor.lastUpdated).toLocaleTimeString()}
                 </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black tracking-widest border ${connectionStatus === 'live' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'}`}>
              {connectionStatus === 'live' ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
              {connectionStatus === 'live' ? 'COMMAND LINK ACTIVE' : 'COMMAND LINK BROKEN'}
            </div>
            <button onClick={syncWithModel} className={`p-3 rounded-2xl transition-all shadow-sm ${isSyncing ? 'bg-indigo-50 text-indigo-600 animate-spin' : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-200'}`}>
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </header>

        <div className="p-10 space-y-10 max-w-7xl mx-auto w-full">
          {activeTab === 'dashboard' && (
            <>
              {/* Primary Command Metrics */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <MetricCard icon={<Droplets />} label="Public Hygiene Score" value={`${sensor.hygieneScore}%`} theme={hygieneTheme} delta="+3.1%" />
                <MetricCard icon={<Wind />} label="Atmospheric Odor" value={sensor.odorLevel.toFixed(1)} theme={odorTheme} delta="-0.2" />
                <MetricCard icon={<Trash2 />} label="Resource Saturation" value={`${sensor.wasteFillLevel}%`} theme={{bg:'bg-slate-800', border:'border-slate-300', light:'bg-slate-100', text: 'text-slate-800'}} delta="+12%" />
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Trend Intelligence */}
                <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl shadow-slate-200/50 h-[500px]">
                   <div className="flex justify-between items-center mb-10">
                     <div>
                       <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Predictive Volatility</h3>
                       <p className="text-xs text-slate-500 font-medium">Real-time mapping of sector atmospheric stability</p>
                     </div>
                     <div className="flex gap-6">
                        <div className="flex items-center gap-2.5"><div className="w-3 h-3 rounded-full bg-indigo-600 shadow-sm shadow-indigo-200"></div><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hygiene</span></div>
                        <div className="flex items-center gap-2.5"><div className="w-3 h-3 rounded-full bg-pink-500 shadow-sm shadow-pink-200"></div><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Odor</span></div>
                     </div>
                   </div>
                   <div className="h-full w-full pb-20">
                     <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={TREND_HISTORY}>
                         <defs>
                           <linearGradient id="colorH" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.15}/>
                             <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                           </linearGradient>
                         </defs>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                         <XAxis dataKey="time" stroke="#cbd5e1" fontSize={10} tickLine={false} axisLine={false} fontWeight="bold" />
                         <YAxis stroke="#cbd5e1" fontSize={10} tickLine={false} axisLine={false} fontWeight="bold" />
                         <Tooltip />
                         <Area type="monotone" dataKey="hygiene" stroke="#4f46e5" strokeWidth={4} fill="url(#colorH)" name="Hygiene" animationDuration={2000} />
                         <Area type="monotone" dataKey="odor" stroke="#f43f5e" strokeWidth={4} fill="none" name="Odor" animationDuration={2500} />
                       </AreaChart>
                     </ResponsiveContainer>
                   </div>
                </div>

                {/* Authority Decision Support */}
                <div className="bg-[#0F172A] p-10 rounded-[3.5rem] shadow-2xl text-white flex flex-col justify-between border border-slate-700 relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-8 opacity-5"><TrendingUp className="w-32 h-32" /></div>
                   <div className="space-y-10 relative z-10">
                      <div className="flex items-center gap-4">
                         <div className="p-4 bg-indigo-600 rounded-3xl shadow-lg shadow-indigo-900/50"><HeartPulse className="w-8 h-8" /></div>
                         <div>
                            <h3 className="text-2xl font-black tracking-tight">Sector Health</h3>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Global Indexing</p>
                         </div>
                      </div>
                      <div className="space-y-8">
                        <AuthorityMetric label="Odor Escalation Risk" value={Math.min(100, sensor.odorLevel * 12)} color="bg-rose-500" />
                        <AuthorityMetric label="Crew Readiness" value={sensor.hygieneScore} color="bg-indigo-500" />
                        <AuthorityMetric label="Compliance Audit" value={98} color="bg-emerald-500" />
                      </div>
                   </div>
                   <button 
                     onClick={handleDispatchTeam} 
                     disabled={isDispatching}
                     className="w-full py-5 bg-white text-[#0F172A] font-black rounded-[2rem] text-xs uppercase tracking-[0.2em] hover:bg-indigo-50 transition-all flex items-center justify-center gap-3 mt-12 shadow-xl shadow-white/10"
                   >
                     {isDispatching ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Truck className="w-5 h-5" />}
                     {isDispatching ? 'Initiating Dispatch...' : 'Authorize Crew Dispatch'}
                   </button>
                </div>
              </div>

              {/* Critical Alert Banner */}
              {sensor.odorLevel > 5 && (
                <div className="bg-rose-600 text-white p-8 rounded-[3rem] flex items-center justify-between animate-in fade-in slide-in-from-bottom-8 shadow-2xl shadow-rose-900/30">
                  <div className="flex items-center gap-6">
                    <div className="p-4 bg-white/20 rounded-2xl border border-white/20"><AlertTriangle className="w-8 h-8" /></div>
                    <div>
                      <h4 className="font-black text-lg uppercase tracking-wider mb-1 leading-tight">Sector Intervention Required</h4>
                      <p className="text-xs font-bold text-rose-100 uppercase tracking-widest opacity-80">Atmospheric volatility detected - Odor Index {sensor.odorLevel.toFixed(1)}</p>
                    </div>
                  </div>
                  <button onClick={handleDispatchTeam} className="px-10 py-4 bg-white text-rose-600 font-black rounded-[1.5rem] text-[10px] uppercase tracking-[0.2em] hover:bg-rose-50 transition-all shadow-lg shadow-black/10">Rapid Response</button>
                </div>
              )}
            </>
          )}

          {activeTab === 'integration' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
               <div className="space-y-10">
                 <section className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl shadow-slate-200/50">
                    <div className="flex items-center gap-4 mb-10">
                       <div className="p-5 bg-indigo-600 text-white rounded-3xl shadow-xl shadow-indigo-100"><Link2 className="w-8 h-8" /></div>
                       <div>
                          <h2 className="text-2xl font-black tracking-tight">Technical Gateway</h2>
                          <p className="text-sm text-slate-500 font-medium">BME688 AI-Nose Inference Settings</p>
                       </div>
                    </div>
                    
                    <div className="space-y-8">
                      <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 block">Model Inference Endpoint</label>
                        <input 
                          type="text" 
                          value={modelEndpoint} 
                          onChange={(e) => setModelEndpoint(e.target.value)}
                          placeholder="http://localhost:5000/predict"
                          className="w-full pl-8 pr-6 py-5 bg-slate-50 border border-slate-200 rounded-[2rem] font-mono text-xs focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all shadow-inner"
                        />
                        {lastFetchError && (
                          <div className="mt-6 p-6 bg-rose-50 border border-rose-100 rounded-[2rem] animate-in slide-in-from-top-2">
                             <p className="text-xs text-rose-600 font-black flex items-center gap-2 mb-2 uppercase tracking-tight">
                                <AlertTriangle className="w-4 h-4" /> Connection Terminated
                             </p>
                             <p className="text-[10px] text-rose-500 leading-relaxed font-bold uppercase">{lastFetchError}</p>
                             <div className="mt-4 flex gap-4 text-[9px] font-black uppercase text-rose-400 border-t border-rose-200 pt-3">
                                <span className="flex items-center gap-1"><ChevronRight className="w-3 h-3" /> Check CORS</span>
                                <span className="flex items-center gap-1"><ChevronRight className="w-3 h-3" /> Check HTTPS</span>
                             </div>
                          </div>
                        )}
                      </div>
                      <button onClick={syncWithModel} className="w-full py-6 bg-indigo-600 text-white font-black rounded-[2.5rem] hover:bg-indigo-700 transition-all flex items-center justify-center gap-3 shadow-2xl shadow-indigo-200 uppercase tracking-widest text-xs">
                        {isSyncing ? <RefreshCw className="animate-spin w-5 h-5" /> : <Zap className="w-5 h-5" />}
                        Re-establish Link
                      </button>
                    </div>
                 </section>

                 <section className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl shadow-slate-200/50">
                    <div className="flex items-center gap-3 mb-10 text-slate-800">
                       <ShieldQuestion className="w-7 h-7 text-indigo-600" />
                       <h3 className="text-xl font-black tracking-tight uppercase">Technical Audit</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                        <TechnicalStat label="Core Temp" value={`${sensor.temperature.toFixed(1)}°C`} icon={<Thermometer className="w-5 h-5" />} />
                        <TechnicalStat label="Humidity" value={`${sensor.humidity.toFixed(1)}%`} icon={<CloudRain className="w-5 h-5" />} />
                        <TechnicalStat label="Barometric" value={`${sensor.pressure.toFixed(0)}hPa`} icon={<Gauge className="w-5 h-5" />} />
                        <TechnicalStat label="Gas Res" value={`${(sensor.gasResistance / 1000).toFixed(1)}kΩ`} icon={<Wind className="w-5 h-5" />} />
                    </div>
                 </section>
               </div>

               <section className="bg-[#020617] rounded-[3.5rem] p-10 min-h-[750px] shadow-2xl relative overflow-hidden flex flex-col border border-slate-800">
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-500/5 to-transparent h-60 w-full animate-scanline pointer-events-none"></div>
                  <div className="flex items-center justify-between mb-10 border-b border-slate-800 pb-8 relative z-10">
                     <span className="text-indigo-400 font-mono text-xs font-black tracking-widest uppercase flex items-center gap-4">
                       <Terminal className="w-6 h-6" /> Live Command Stream
                     </span>
                     <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${connectionStatus === 'live' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></div>
                        <span className={`text-[10px] font-black uppercase tracking-widest ${connectionStatus === 'live' ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {connectionStatus}
                        </span>
                     </div>
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-6 relative z-10 font-mono text-[11px] custom-scrollbar pr-4">
                    {trafficLog.length === 0 && <p className="text-slate-700 italic font-bold">Waiting for telemetry packets...</p>}
                    {trafficLog.map((log, i) => (
                      <div key={i} className={`p-6 rounded-[2rem] border transition-all ${log.type === 'ERR' ? 'bg-rose-950/20 border-rose-900 text-rose-400' : 'bg-indigo-950/20 border-indigo-900 text-indigo-300'}`}>
                        <div className="flex justify-between mb-4">
                           <span className="font-black opacity-40 tracking-tighter">[{log.timestamp}] {log.type === 'IN' ? 'MODEL_PAYLOAD' : 'EXCEPTION_LOG'}</span>
                           <span className="text-[10px] bg-white/10 px-3 py-1 rounded-full uppercase font-black tracking-widest">Inbound</span>
                        </div>
                        <pre className="overflow-x-auto text-[10px] leading-relaxed whitespace-pre-wrap">{JSON.stringify(log.data, null, 2)}</pre>
                      </div>
                    ))}
                  </div>
               </section>
            </div>
          )}

          {activeTab === 'alerts' && (
            <div className="space-y-8">
              <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase">Operational Logs</h2>
              <div className="grid grid-cols-1 gap-6">
                  {alerts.map(alert => (
                    <div key={alert.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex items-center justify-between group hover:border-indigo-300 hover:shadow-xl transition-all duration-300">
                       <div className="flex items-center gap-8">
                          <div className={`p-5 rounded-[1.5rem] ${alert.severity === AlertSeverity.CRITICAL ? 'bg-rose-50 text-rose-600' : 'bg-indigo-50 text-indigo-600'}`}>
                             <ShieldAlert className="w-7 h-7" />
                          </div>
                          <div>
                             <h4 className="font-black text-slate-800 text-lg">Sector {alert.locationId} - {alert.type} Alert</h4>
                             <p className="text-sm text-slate-500 font-medium max-w-xl">{alert.description}</p>
                          </div>
                       </div>
                       <div className="text-right">
                          <p className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">{new Date(alert.timestamp).toLocaleTimeString()}</p>
                          {alert.status === ResolutionStatus.RESOLVED ? (
                             <span className="text-emerald-600 font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-2 justify-end bg-emerald-50 px-4 py-2 rounded-full"><CheckCircle2 className="w-4 h-4" /> Log Closed</span>
                          ) : (
                             <button onClick={() => setAlerts(prev => prev.map(a => a.id === alert.id ? {...a, status: ResolutionStatus.RESOLVED} : a))} className="px-6 py-2.5 bg-indigo-600 text-white font-black rounded-xl text-[10px] uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all">Resolve Case</button>
                          )}
                       </div>
                    </div>
                  ))}
               </div>
            </div>
          )}

          {activeTab === 'command' && (
            <div className="bg-white p-24 rounded-[4rem] border border-slate-200 shadow-xl shadow-slate-200/50 text-center max-w-4xl mx-auto mt-16 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-10 opacity-5"><Truck className="w-48 h-48" /></div>
               <div className="w-32 h-32 bg-indigo-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 shadow-inner">
                  <Truck className="w-16 h-16 text-indigo-600" />
               </div>
               <h2 className="text-4xl font-black text-slate-800 mb-6 tracking-tighter uppercase">Rapid Response Authorization</h2>
               <p className="text-slate-500 mb-12 max-w-lg mx-auto leading-relaxed font-medium">Verify AI-Nose volatility patterns before authorizing municipal crew deployment. Resource allocation is currently set to 'Aggressive Interference' for Cluster Alpha.</p>
               <button onClick={handleDispatchTeam} disabled={isDispatching} className="px-16 py-6 bg-indigo-600 text-white font-black rounded-[2rem] uppercase tracking-[0.2em] hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-200">
                  {isDispatching ? 'Transmitting Auth Code...' : 'Authorize Tactical Deployment'}
               </button>
            </div>
          )}
        </div>
      </main>

      {/* AI Intelligence Modal */}
      {isAIModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-8 bg-slate-900/90 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-white rounded-[4rem] w-full max-w-3xl shadow-2xl overflow-hidden border border-white/20">
            <div className="p-12 border-b border-slate-100 flex items-center justify-between bg-indigo-600 text-white">
              <div className="flex items-center gap-5">
                <BrainCircuit className="w-12 h-12" />
                <div>
                    <h2 className="text-3xl font-black tracking-tighter uppercase leading-tight">Strategic Intelligence Audit</h2>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-200 opacity-80">Authority Level Access Only</p>
                </div>
              </div>
              <button onClick={() => setIsAIModalOpen(false)} className="p-4 hover:bg-white/10 rounded-full transition-all"><X className="w-8 h-8" /></button>
            </div>
            <div className="p-16">
              {isAiLoading ? (
                <div className="flex flex-col items-center py-24 space-y-8">
                  <div className="relative">
                     <RefreshCw className="w-16 h-16 text-indigo-600 animate-spin" />
                     <div className="absolute inset-0 bg-indigo-600/10 blur-xl rounded-full"></div>
                  </div>
                  <p className="text-slate-800 font-black text-sm tracking-[0.3em] uppercase animate-pulse">Processing Multi-Modal Data...</p>
                </div>
              ) : (
                <div className="bg-slate-50 p-12 rounded-[3rem] border border-slate-200 text-slate-800 leading-relaxed text-sm whitespace-pre-line shadow-inner max-h-[500px] overflow-y-auto custom-scrollbar">
                  {aiInsight}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes scanline { 0% { transform: translateY(-100%); } 100% { transform: translateY(800%); } }
        .animate-scanline { animation: scanline 20s linear infinite; }
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(99, 102, 241, 0.3); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
      `}</style>
    </div>
  );
};

// UI Sub-Components

const TechnicalStat: React.FC<{ label: string, value: string, icon: any }> = ({ label, value, icon }) => (
  <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 shadow-sm transition-all hover:bg-white hover:shadow-md">
    <div className="flex items-center gap-3 text-slate-400 mb-3">
       {icon}
       <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
    </div>
    <p className="text-2xl font-black text-slate-800">{value}</p>
  </div>
);

const NavButton: React.FC<{ active: boolean, onClick: () => void, icon: any, label: string }> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-5 px-6 py-5 rounded-[1.5rem] transition-all duration-300 ${active ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-950/50' : 'text-slate-500 hover:bg-slate-800/50 hover:text-white'}`}>
    <span className="w-6 h-6">{icon}</span>
    <span className="font-black text-sm tracking-tight uppercase tracking-wider">{label}</span>
  </button>
);

const MetricCard: React.FC<{ icon: any, label: string, value: string, theme: any, delta: string }> = ({ icon, label, value, theme, delta }) => (
  <div className={`p-10 rounded-[3.5rem] bg-white border-2 transition-all duration-700 relative overflow-hidden flex flex-col justify-between h-64 shadow-xl shadow-slate-200/50 ${theme.border}`}>
    <div className={`absolute top-0 right-0 w-48 h-48 ${theme.light} rounded-full -mr-20 -mt-20 opacity-40 blur-[80px]`}></div>
    <div className="flex justify-between items-start relative z-10">
      <div className={`p-5 rounded-[1.5rem] ${theme.bg} text-white shadow-2xl`}>{icon}</div>
      <span className="flex items-center gap-1.5 text-[11px] font-black text-indigo-600 bg-indigo-50 px-4 py-1.5 rounded-full uppercase tracking-widest shadow-sm">
        <TrendingUp className="w-3 h-3" /> {delta}
      </span>
    </div>
    <div className="relative z-10">
      <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.25em] mb-3">{label}</p>
      <h4 className="text-5xl font-black text-slate-800 tracking-tighter">{value}</h4>
    </div>
  </div>
);

const AuthorityMetric: React.FC<{ label: string, value: number, color: string }> = ({ label, value, color }) => (
  <div className="space-y-4">
    <div className="flex justify-between items-end">
      <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest leading-none">{label}</p>
      <p className="text-xl font-black text-white leading-none">{Math.round(value)}%</p>
    </div>
    <div className="h-2.5 w-full bg-slate-800/50 rounded-full overflow-hidden border border-slate-700/50">
      <div className={`h-full rounded-full transition-all duration-1500 ease-out ${color} shadow-[0_0_10px_rgba(255,255,255,0.1)]`} style={{ width: `${value}%` }} />
    </div>
  </div>
);

export default App;
