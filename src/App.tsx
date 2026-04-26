import { useState, useMemo } from 'react';
import { Settings, Copy, CheckCircle2, ChevronRight, Calculator, List, Sparkles, Box, Code2, Database } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { gensList } from './gensList';

// Helper to reliably generate numeric IDs
function generateIdStr() {
  return Math.floor(Math.random() * 90000000000) + 10000000000;
}

function formatGenName(id: string) {
  let name = id.replace(/^msc:/, '').replace(/_gen$/, '');
  return name.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') + ' Gen';
}

const PAGE_SIZE = 80;
const TOTAL_PAGES = Math.ceil(gensList.length / PAGE_SIZE);

export default function App() {
  const [activePage, setActivePage] = useState<number>(0);
  const [shopBody, setShopBody] = useState('Select a generator to purchase');
  const [scoreboard, setScoreboard] = useState('money');
  
  const [basePrice, setBasePrice] = useState(100);
  const [priceStep, setPriceStep] = useState(50);
  const [priceScaleMode, setPriceScaleMode] = useState<'linear' | 'exponential'>('linear');

  const [copied, setCopied] = useState(false);

  // Generate pricing for the entire list
  const allButtons = useMemo(() => {
    return gensList.map((genId, index) => {
      const name = formatGenName(genId);
      
      let price = basePrice;
      if (index > 0) {
        if (priceScaleMode === 'linear') {
          price = basePrice + (index * priceStep);
        } else {
          price = Math.round(basePrice * Math.pow(priceStep, index));
        }
      }

      return {
        text: name,
        subtext: `$${price.toLocaleString()}`, 
        action: `/give @p ${genId} 1`,
        actions: [`/give @p ${genId} 1`],
        iconOverrides: [],
        requiredTag: "",
        buyButtonEnabled: true,
        disabled: false,
        buyButtonPrice: price,
        buyButtonScoreboard: scoreboard,
        id: generateIdStr()
      };
    });
  }, [basePrice, priceStep, priceScaleMode, scoreboard]);

  // Generate the current JSON page
  const generatedShopJSON = useMemo(() => {
    const startIndex = activePage * PAGE_SIZE;
    const endIndex = startIndex + PAGE_SIZE;
    const pageButtons = allButtons.slice(startIndex, endIndex);
    
    // Format title and script event dynamically
    // e.g. "Gens 1" and "Gens1"
    const pageNum = activePage + 1;
    const shopName = `Gens ${pageNum}`;
    const scriptevent = `Gens${pageNum}`;

    const data = {
      name: shopName,
      body: shopBody,
      layout: 4,
      type: 0,
      buttons: pageButtons,
      subuis: {},
      scriptevent: scriptevent,
      cancel: "",
      folder: null,
      theme: 68,
      paperdoll: true
    };

    return JSON.stringify(data, null, 2);
  }, [allButtons, activePage, shopBody]);

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedShopJSON);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 font-sans p-4 md:p-6 lg:p-8 flex flex-col xl:flex-row gap-6 relative overflow-hidden selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center isolate overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 rounded-full blur-[120px] mix-blend-screen" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-600/10 rounded-full blur-[120px] mix-blend-screen" />
      </div>

      {/* Sidebar Configuration */}
      <motion.aside 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="w-full xl:w-80 flex-shrink-0 flex flex-col gap-6 glass-panel rounded-3xl p-6 z-10 sticky top-6 self-start max-h-[calc(100vh-3rem)] overflow-y-auto custom-scrollbar"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-white/5">
          <div className="bg-gradient-to-br from-indigo-500 to-purple-500 p-2 rounded-xl shadow-lg shadow-indigo-500/20">
            <Sparkles className="text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight leading-tight">UI Generator</h1>
            <p className="text-xs text-neutral-400 font-medium">Bedrock Shop UI</p>
          </div>
        </div>

        <div className="flex flex-col gap-5 flex-1">
          {/* Main Info */}
          <section className="space-y-4">
            <h2 className="text-[11px] font-bold text-neutral-500 uppercase tracking-widest flex items-center gap-1.5 pl-1">
              <Database className="w-3.5 h-3.5" /> Context
            </h2>
            
            <div className="space-y-4 bg-black/20 p-4 rounded-2xl border border-white/5">
              <div className="space-y-1.5 group">
                <label className="text-xs font-semibold text-neutral-400 group-focus-within:text-indigo-400 transition-colors pl-1">
                  Description / Body
                </label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={shopBody}
                    onChange={(e) => setShopBody(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl py-2.5 px-3 text-sm text-neutral-100 input-ring focus:ring-indigo-500/30 placeholder-neutral-600" 
                    placeholder="E.g. Select an item..."
                  />
                </div>
              </div>

              <div className="space-y-1.5 group">
                <label className="text-xs font-semibold text-neutral-400 group-focus-within:text-indigo-400 transition-colors pl-1">
                  Scoreboard Objective
                </label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={scoreboard}
                    onChange={(e) => setScoreboard(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl py-2.5 px-3 text-sm text-neutral-100 input-ring focus:ring-indigo-500/30 placeholder-neutral-600 font-mono" 
                    placeholder="money"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Pricing Config */}
          <section className="space-y-4">
            <h2 className="text-[11px] font-bold text-neutral-500 uppercase tracking-widest flex items-center gap-1.5 pl-1">
               <Calculator className="w-3.5 h-3.5" /> Economy
            </h2>

            <div className="space-y-4 bg-black/20 p-4 rounded-2xl border border-white/5">
              <div className="space-y-1.5 group">
                <label className="text-xs font-semibold text-neutral-400 group-focus-within:text-emerald-400 transition-colors pl-1">
                  Base Price
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 font-mono text-sm">$</span>
                  <input 
                    type="number"
                    min="0"
                    value={basePrice}
                    onChange={(e) => setBasePrice(Number(e.target.value))}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl py-2.5 pl-7 pr-3 text-sm text-neutral-100 input-ring focus:ring-emerald-500/30 font-mono" 
                  />
                </div>
              </div>

              <div className="space-y-1.5 group">
                <label className="text-xs font-semibold text-neutral-400 group-focus-within:text-emerald-400 transition-colors pl-1">
                  Scaling Function
                </label>
                <select 
                  value={priceScaleMode}
                  onChange={(e) => setPriceScaleMode(e.target.value as any)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl py-2.5 px-3 text-sm text-neutral-100 input-ring focus:ring-emerald-500/30 appearance-none font-medium"
                >
                  <option value="linear">Linear progression</option>
                  <option value="exponential">Exponential (steep)</option>
                </select>
              </div>

              <div className="space-y-1.5 group">
                <label className="text-xs font-semibold text-neutral-400 group-focus-within:text-emerald-400 transition-colors pl-1 flex items-center justify-between">
                  <span>{priceScaleMode === 'linear' ? 'Increment (+)' : 'Multiplier (x)'}</span>
                </label>
                <input 
                  type="number"
                  step={priceScaleMode === 'linear' ? "50" : "0.1"}
                  value={priceStep}
                  onChange={(e) => setPriceStep(Number(e.target.value))}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl py-2.5 px-3 text-sm text-neutral-100 input-ring focus:ring-emerald-500/30 font-mono" 
                />
              </div>
            </div>
          </section>
          
          <div className="mt-auto pt-4 flex gap-2 justify-center text-xs text-neutral-500 font-mono">
            <span>{gensList.length} total blocks</span>
            <span>&bull;</span>
            <span>{TOTAL_PAGES} generated pages</span>
          </div>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <motion.main 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex-1 flex flex-col min-w-0 glass-panel border border-white/10 rounded-3xl overflow-hidden relative z-10"
      >
        <header className="flex flex-col xl:flex-row xl:items-center justify-between px-6 py-5 bg-white/[0.02] border-b border-white/5 gap-4 backdrop-blur-md">
          
          <div className="flex flex-wrap items-center gap-1.5 bg-black/20 p-1.5 rounded-2xl border border-white/5 relative z-20">
            {Array.from({ length: TOTAL_PAGES }).map((_, i) => {
              const start = i * PAGE_SIZE + 1;
              const end = Math.min((i + 1) * PAGE_SIZE, gensList.length);
              const isActive = activePage === i;
              
              return (
                <button
                  key={i}
                  onClick={() => setActivePage(i)}
                  className={`relative px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 flex items-center gap-2 overflow-hidden ${
                    isActive ? 'text-white' : 'text-neutral-400 hover:text-neutral-200 hover:bg-white/5'
                  }`}
                >
                  {isActive && (
                    <motion.div 
                      layoutId="activeTabBadge" 
                      className="absolute inset-0 bg-neutral-800 rounded-xl -z-10 shadow-[0_0_15px_rgba(255,255,255,0.05)] border border-white/10" 
                    />
                  )}
                  <Box className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'opacity-70'}`} />
                  Gens {i + 1}
                  <span className={`text-[10px] ml-1 px-1.5 py-0.5 rounded-md font-mono ${isActive ? 'bg-indigo-500/20 text-indigo-300' : 'bg-neutral-800 text-neutral-500'}`}>
                    {start}-{end}
                  </span>
                </button>
              );
            })}
          </div>
          
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleCopy}
            className={`flex items-center justify-center gap-2.5 px-6 py-2.5 rounded-xl text-sm font-bold transition-all relative overflow-hidden group ${
              copied 
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.2)]' 
                : 'bg-white text-neutral-950 border border-white/80 hover:bg-neutral-100 shadow-[0_0_20px_rgba(255,255,255,0.2)]'
            }`}
          >
            {copied ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <Copy className="w-4 h-4 group-hover:scale-110 transition-transform" />
            )}
            {copied ? 'Copied to Clipboard!' : 'Copy Code'}
          </motion.button>
        </header>
        
        <div className="flex-1 bg-[#09090b] relative">
          <div className="absolute inset-0 px-6 py-6 overflow-auto custom-scrollbar">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePage}
                initial={{ opacity: 0, scale: 0.98, filter: 'blur(4px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 1.02, filter: 'blur(4px)' }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="min-w-full"
              >
                <div className="flex items-center gap-2 mb-4 text-xs font-mono text-neutral-500">
                  <Code2 className="w-4 h-4 text-indigo-400/50" />
                  <span>// Automatically generated UI code for Gens {activePage + 1}</span>
                </div>
                <pre className="text-[13px] sm:text-sm font-mono leading-relaxed text-indigo-100/90 w-full whitespace-pre font-light">
                  <code dangerouslySetInnerHTML={{ 
                    __html: generatedShopJSON
                      // Extremely simple syntax highlighting for JSON
                      .replace(/"(.*?)":/g, '<span class="text-indigo-300">"$1"</span>:')
                      .replace(/: "(.*?)"/g, ': <span class="text-emerald-300">"$1"</span>')
                      .replace(/: (\d+)/g, ': <span class="text-amber-300">$1</span>')
                      .replace(/: (true|false|null)/g, ': <span class="text-pink-400">$1</span>')
                  }}></code>
                </pre>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.main>

    </div>
  );
}

