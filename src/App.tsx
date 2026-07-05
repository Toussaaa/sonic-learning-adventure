import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Menu, 
  Home, 
  Award, 
  Volume2, 
  VolumeX, 
  ChevronRight, 
  Check, 
  Star, 
  Sparkles, 
  Lock, 
  RotateCcw,
  BookOpen,
  HelpCircle,
  HelpCircle as QuestionIcon,
  Play
} from 'lucide-react';
import { ASSETS } from './assets';
import { SOUNDS } from './sound';
import { 
  GameView, 
  LevelProgress, 
  COLOR_RUN_OPTIONS, 
  WORD_WORKSHOP_PUZZLES, 
  EMERALDS_DATA 
} from './types';

export default function App() {
  // Navigation & UI States
  const [currentView, setCurrentView] = useState<GameView>('home');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  
  // Overall Player Stats
  const [stats, setStats] = useState<LevelProgress>({
    level: 5,
    stars: 12,
    maxStars: 20,
    score: 450
  });

  // Trophies state
  const [unlockedEmeralds, setUnlockedEmeralds] = useState<string[]>(['green', 'red']);

  // --- Mini-game 1: Course aux Couleurs (Color Run) ---
  const [colorTarget, setColorTarget] = useState(COLOR_RUN_OPTIONS[1]); // Default BLUE
  const [colorScore, setColorScore] = useState(450);
  const [sonicState, setSonicState] = useState<'idle' | 'running' | 'jumping' | 'correct' | 'incorrect'>('idle');
  const [colorRunMessage, setColorRunMessage] = useState<string | null>(null);

  // --- Mini-game 2: Atelier des Mots (Word Workshop) ---
  const [wordIndex, setWordIndex] = useState(0);
  const [placedLetter, setPlacedLetter] = useState<string | null>(null);
  const [wordFeedback, setWordFeedback] = useState<'none' | 'success' | 'error'>('none');
  const [tailsGreeting, setTailsGreeting] = useState('SALUT L\'AMI !');

  // --- Mini-game 3: Quête des Nombres (Number Quest) ---
  const [countedEmeralds, setCountedEmeralds] = useState<number[]>([]); // Array of tapped emerald IDs
  const [numberTarget, setNumberTarget] = useState(5); // Goal to count
  const [numberSuccess, setNumberSuccess] = useState(false);

  // Play a sound helper checking state
  const triggerSound = (action: keyof typeof SOUNDS) => {
    if (soundEnabled) {
      SOUNDS[action]();
    }
  };

  // Switch views cleanly and trigger a ring cue
  const navigateTo = (view: GameView) => {
    setCurrentView(view);
    setDrawerOpen(false);
    triggerSound('ring');
  };

  // Sparkle ambient sound effect for visual engagement
  const handleTrophyTap = (color: string) => {
    triggerSound('sparkle');
    // If locked, allow kids to "unlock" them by tapping for fun!
    if (!unlockedEmeralds.includes(color)) {
      setUnlockedEmeralds(prev => [...prev, color]);
      setStats(prev => ({ ...prev, stars: Math.min(prev.maxStars, prev.stars + 1) }));
    }
  };

  // --- Color Run Core Logic ---
  const handleRingTap = (ringId: string) => {
    if (ringId === colorTarget.id) {
      setSonicState('correct');
      triggerSound('ring');
      setColorScore(prev => prev + 50);
      setStats(prev => ({ ...prev, score: prev.score + 50 }));
      setColorRunMessage("GÉNIAL ! Tu as attrapé l'anneau " + colorTarget.name + " ! +50 Points !");
      
      // Auto progress to another target color after 2 seconds
      setTimeout(() => {
        const nextOptions = COLOR_RUN_OPTIONS.filter(o => o.id !== colorTarget.id);
        const randomTarget = nextOptions[Math.floor(Math.random() * nextOptions.length)];
        setColorTarget(randomTarget);
        setSonicState('idle');
        setColorRunMessage(null);
      }, 2200);
    } else {
      setSonicState('incorrect');
      triggerSound('tryAgain');
      setColorRunMessage("Oups ! Ce n'est pas l'anneau " + colorTarget.name + ". Réessaye !");
      setTimeout(() => {
        setSonicState('idle');
      }, 1000);
    }
  };

  // Sonic jumps!
  const triggerSonicJump = () => {
    if (sonicState === 'idle') {
      setSonicState('jumping');
      triggerSound('jump');
      setTimeout(() => {
        setSonicState('idle');
      }, 600);
    }
  };

  // --- Word Workshop Core Logic ---
  const currentPuzzle = WORD_WORKSHOP_PUZZLES[wordIndex];
  
  const handleTileTap = (letter: string) => {
    setPlacedLetter(letter);
    setWordFeedback('none');
    triggerSound('tapLetter');
    setTailsGreeting("Super choix !");
  };

  const handleClearSlot = () => {
    setPlacedLetter(null);
    setWordFeedback('none');
    triggerSound('tapLetter');
  };

  const handleCheckWord = () => {
    if (!placedLetter) {
      setTailsGreeting("Choisis une lettre en bas d'abord !");
      triggerSound('tryAgain');
      return;
    }

    const expectedLetter = currentPuzzle.word[currentPuzzle.missingIndex];
    if (placedLetter === expectedLetter) {
      setWordFeedback('success');
      triggerSound('victory');
      setTailsGreeting("INCROYABLE ! Tu as épelé le mot !");
      setStats(prev => ({ 
        ...prev, 
        stars: Math.min(prev.maxStars, prev.stars + 2),
        score: prev.score + 100 
      }));
    } else {
      setWordFeedback('error');
      triggerSound('tryAgain');
      setTailsGreeting("Pas tout à fait ! Réessaye !");
    }
  };

  const handleNextWord = () => {
    setWordIndex((prev) => (prev + 1) % WORD_WORKSHOP_PUZZLES.length);
    setPlacedLetter(null);
    setWordFeedback('none');
    setTailsGreeting("SALUT L'AMI !");
    triggerSound('ring');
  };

  // --- Number Quest Core Logic ---
  const handleEmeraldTap = (id: number) => {
    if (countedEmeralds.includes(id)) return; // already counted
    setCountedEmeralds(prev => [...prev, id]);
    triggerSound('sparkle');
  };

  const handleCheckNumber = (num: number) => {
    if (num === numberTarget && countedEmeralds.length === numberTarget) {
      setNumberSuccess(true);
      triggerSound('victory');
      setStats(prev => ({ 
        ...prev, 
        stars: Math.min(prev.maxStars, prev.stars + 3),
        score: prev.score + 150 
      }));
    } else if (countedEmeralds.length < numberTarget) {
      triggerSound('tryAgain');
      alert("Continue de chercher ! Il y a encore des Émeraudes cachées dans la caverne !");
    } else {
      triggerSound('tryAgain');
      alert("Essaye de les compter une par une d'abord en tapant dessus !");
    }
  };

  const handleResetNumberQuest = () => {
    setCountedEmeralds([]);
    setNumberSuccess(false);
    // Randomize next target between 3, 4, 5
    const targets = [3, 4, 5];
    const newTarget = targets[Math.floor(Math.random() * targets.length)];
    setNumberTarget(newTarget);
    triggerSound('ring');
  };

  return (
    <div className="bg-background text-on-background font-sans min-h-screen flex flex-col overflow-x-hidden pb-24 select-none">
      
      {/* Top Header App Bar */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 md:px-8 h-16 bg-primary text-white rounded-b-2xl border-b-4 border-primary-container shadow-[0_4px_0_0_rgba(0,0,0,0.25)]">
        <div className="flex items-center gap-3">
          <button 
            id="btn-toggle-menu"
            onClick={() => { setDrawerOpen(!drawerOpen); triggerSound('ring'); }} 
            className="hover:scale-110 active:scale-95 transition-transform p-1 rounded-lg hover:bg-white/10"
          >
            <Menu className="w-6 h-6 text-white" />
          </button>
          
          <h1 className="font-extrabold text-lg md:text-2xl italic uppercase tracking-tighter text-secondary-container">
            Sonic Learning Adventure
          </h1>
        </div>

        <div className="flex items-center gap-4">
          {/* Sound Toggle */}
          <button 
            id="btn-toggle-sound"
            onClick={() => setSoundEnabled(!soundEnabled)} 
            className="p-1.5 rounded-full bg-primary-container/50 border border-white/20 hover:scale-105 active:scale-95 transition-transform text-white"
            title={soundEnabled ? "Couper le son" : "Activer le son"}
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-gray-300" />}
          </button>

          {/* User Profile Avatar */}
          <div 
            onClick={() => navigateTo('home')}
            className="w-10 h-10 rounded-full border-2 border-secondary-container overflow-hidden hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            <img 
              src={ASSETS.avatars.studentProfile} 
              alt="Profil de l'élève" 
              className="w-full h-full object-cover" 
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </header>

      {/* Side Navigation Level Select Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            {/* Backdrop */}
            <motion.div 
              id="drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm"
            />

            {/* Sidebar content */}
            <motion.aside 
              id="sidebar-drawer"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 h-full w-80 bg-background z-[70] border-r-4 border-primary shadow-2xl flex flex-col p-6"
            >
              {/* Drawer Header Profile */}
              <div className="flex items-center gap-4 mb-8 p-3 bg-primary/5 rounded-2xl border-2 border-primary/10">
                <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center overflow-hidden border border-primary/20">
                  <img 
                    src={ASSETS.avatars.sonicGame} 
                    alt="Sonic" 
                    className="w-10 h-10 object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-primary">Sonic</h3>
                  <p className="text-sm font-semibold text-on-surface-variant">Vitesse Maxi • Niveau 5</p>
                </div>
              </div>

              {/* Sidebar Menu Links */}
              <nav className="flex flex-col gap-3">
                <button 
                  id="menu-link-home"
                  onClick={() => navigateTo('home')}
                  className={`flex items-center gap-4 p-4 rounded-xl font-bold transition-all border-b-4 ${currentView === 'home' ? 'bg-primary text-white border-primary-container' : 'text-on-surface-variant hover:bg-surface-container border-transparent'}`}
                >
                  <Home className="w-5 h-5" />
                  <span>Accueil principal</span>
                </button>

                <button 
                  id="menu-link-color-run"
                  onClick={() => navigateTo('color-run')}
                  className={`flex items-center gap-4 p-4 rounded-xl font-bold transition-all border-b-4 ${currentView === 'color-run' ? 'bg-primary text-white border-primary-container' : 'text-on-surface-variant hover:bg-surface-container border-transparent'}`}
                >
                  <span className="material-symbols-outlined">palette</span>
                  <span>Course aux Couleurs</span>
                </button>

                <button 
                  id="menu-link-word-workshop"
                  onClick={() => navigateTo('word-workshop')}
                  className={`flex items-center gap-4 p-4 rounded-xl font-bold transition-all border-b-4 ${currentView === 'word-workshop' ? 'bg-primary text-white border-primary-container' : 'text-on-surface-variant hover:bg-surface-container border-transparent'}`}
                >
                  <span className="material-symbols-outlined">abc</span>
                  <span>Atelier des Mots</span>
                </button>

                <button 
                  id="menu-link-number-quest"
                  onClick={() => navigateTo('number-quest')}
                  className={`flex items-center gap-4 p-4 rounded-xl font-bold transition-all border-b-4 ${currentView === 'number-quest' ? 'bg-primary text-white border-primary-container' : 'text-on-surface-variant hover:bg-surface-container border-transparent'}`}
                >
                  <span className="material-symbols-outlined">calculate</span>
                  <span>Quête des Nombres</span>
                </button>

                <button 
                  id="menu-link-rewards"
                  onClick={() => navigateTo('rewards')}
                  className={`flex items-center gap-4 p-4 rounded-xl font-bold transition-all border-b-4 ${currentView === 'rewards' ? 'bg-primary text-white border-primary-container' : 'text-on-surface-variant hover:bg-surface-container border-transparent'}`}
                >
                  <span className="material-symbols-outlined">workspace_premium</span>
                  <span>Trophées & Émeraudes</span>
                </button>
              </nav>

              {/* Sidebar Footer Hints */}
              <div className="mt-auto p-4 bg-secondary-fixed/30 border border-secondary/20 rounded-2xl text-center text-xs font-semibold text-secondary-fixed-variant">
                <Sparkles className="w-4 h-4 text-secondary mx-auto mb-1 animate-bounce" />
                <p>Ramasse des étoiles pour passer au niveau supérieur !</p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 mt-16 px-4 md:px-8 py-6 w-full max-w-5xl mx-auto flex flex-col">
        
        <AnimatePresence mode="wait">
          {/* VIEW 1: HOME DASHBOARD */}
          {currentView === 'home' && (
            <motion.div 
              key="view-home"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col gap-6"
            >
              
              {/* Level Progress Header Widget */}
              <div className="bg-surface p-4 md:p-6 rounded-3xl border-4 border-primary shadow-[0_6px_0_0_rgba(0,0,0,0.15)] flex flex-col md:flex-row justify-between items-center gap-4 relative overflow-hidden z-10">
                <div className="flex-1 w-full">
                  <div className="flex justify-between items-end mb-2">
                    <span className="font-extrabold text-xl md:text-2xl text-primary">Progression Niveau {stats.level}</span>
                    <div className="flex items-center gap-1.5 text-secondary font-black">
                      <Star className="w-5 h-5 fill-secondary-container text-secondary" />
                      <span className="text-lg">{stats.stars} / {stats.maxStars}</span>
                    </div>
                  </div>

                  {/* Supersonic Progress Track */}
                  <div className="h-6 w-full bg-surface-container-highest rounded-full border-2 border-outline-variant relative overflow-hidden">
                    <motion.div 
                      className="h-full bg-secondary-container"
                      initial={{ width: 0 }}
                      animate={{ width: `${(stats.stars / stats.maxStars) * 100}%` }}
                      transition={{ type: 'spring', damping: 20 }}
                    />
                    
                    {/* Sliding Sonic Indicator Head */}
                    <div 
                      style={{ left: `calc(${(stats.stars / stats.maxStars) * 100}% - 14px)` }}
                      className="absolute top-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-2 border-primary bg-primary-fixed flex items-center justify-center transition-all duration-300"
                    >
                      <span className="material-symbols-outlined text-sm font-extrabold text-primary">bolt</span>
                    </div>
                  </div>
                </div>

                {/* Header Score Tracker Card */}
                <div className="shrink-0 flex items-center gap-3 bg-white px-5 py-3 rounded-2xl border-2 border-primary/20 shadow-inner w-full md:w-auto justify-center">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Award className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">SCORE GLOBAL</p>
                    <p className="text-xl font-extrabold text-primary">{stats.score} XP</p>
                  </div>
                </div>
              </div>

              {/* Green Hill Vibes Backdrop Section */}
              <div className="relative w-full h-48 md:h-64 rounded-3xl overflow-hidden border-4 border-outline-variant shadow-lg flex items-end">
                <img 
                  src={ASSETS.backgrounds.greenHillZone} 
                  alt="Green Hill Zone" 
                  className="absolute inset-0 w-full h-full object-cover z-0"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/60 via-transparent to-transparent z-10" />
                
                {/* Embedded dynamic elements inside the backdrop */}
                <div className="relative z-20 p-6 text-white flex flex-col md:flex-row items-center justify-between w-full gap-4">
                  <div className="flex items-center gap-3">
                    <img 
                      src={ASSETS.avatars.sonicRightHead} 
                      alt="Sonic Mascot" 
                      className="w-14 h-14 object-contain animate-bounce"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h4 className="font-extrabold text-lg md:text-xl text-yellow-300 drop-shadow">En avant l'aventure !</h4>
                      <p className="text-sm font-medium drop-shadow-sm max-w-sm">Prépare-toi à battre des records avec tes amis Sonic, Tails et Knuckles !</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Games Selection Bento Grid */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-6 h-6 text-primary" />
                  <h3 className="font-extrabold text-xl md:text-2xl text-primary">Choisis ta mission de vitesse</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Game 1 Card: Course aux Couleurs (Sonic's choice) */}
                  <div 
                    id="card-game-color-run"
                    onClick={() => navigateTo('color-run')}
                    className="bg-white rounded-3xl border-4 border-primary shadow-[0_6px_0_0_#001a41] p-6 flex flex-col items-center text-center group hover:-translate-y-2 hover:shadow-[0_10px_0_0_#001a41] transition-all cursor-pointer"
                  >
                    <div className="w-28 h-28 mb-4 rounded-full bg-primary-fixed p-1 border-2 border-primary overflow-hidden">
                      <img 
                        src={ASSETS.characters.sonicCard} 
                        alt="Sonic color run" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <h4 className="font-extrabold text-xl text-primary mb-1">Course aux Couleurs</h4>
                    <p className="text-sm text-on-surface-variant font-medium mb-4 flex-1">Associe les couleurs à une vitesse supersonique !</p>
                    <div className="bg-secondary-container text-on-secondary-container px-4 py-1.5 rounded-full font-bold text-xs uppercase shadow-[0_2px_0_0_#6e5700]">
                      Choix de Sonic
                    </div>
                  </div>

                  {/* Game 2 Card: Atelier des Mots (Tails' project) */}
                  <div 
                    id="card-game-word-workshop"
                    onClick={() => navigateTo('word-workshop')}
                    className="bg-white rounded-3xl border-4 border-secondary shadow-[0_6px_0_0_#584400] p-6 flex flex-col items-center text-center group hover:-translate-y-2 hover:shadow-[0_10px_0_0_#584400] transition-all cursor-pointer"
                  >
                    <div className="w-28 h-28 mb-4 rounded-full bg-secondary-fixed p-1 border-2 border-secondary overflow-hidden">
                      <img 
                        src={ASSETS.characters.tailsCard} 
                        alt="Tails word workshop" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <h4 className="font-extrabold text-xl text-secondary mb-1">Atelier des Mots</h4>
                    <p className="text-sm text-on-surface-variant font-medium mb-4 flex-1">Construis des mots et invente de superbes histoires !</p>
                    <div className="bg-primary-fixed text-on-primary-fixed px-4 py-1.5 rounded-full font-bold text-xs uppercase shadow-[0_2px_0_0_#004494]">
                      Atelier de Tails
                    </div>
                  </div>

                  {/* Game 3 Card: Quête des Nombres (Knuckles' challenge) */}
                  <div 
                    id="card-game-number-quest"
                    onClick={() => navigateTo('number-quest')}
                    className="bg-white rounded-3xl border-4 border-tertiary shadow-[0_6px_0_0_#3f0015] p-6 flex flex-col items-center text-center group hover:-translate-y-2 hover:shadow-[0_10px_0_0_#3f0015] transition-all cursor-pointer"
                  >
                    <div className="w-28 h-28 mb-4 rounded-full bg-tertiary-fixed p-1 border-2 border-tertiary overflow-hidden">
                      <img 
                        src={ASSETS.characters.knucklesCard} 
                        alt="Knuckles number quest" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <h4 className="font-extrabold text-xl text-tertiary mb-1">Quête des Nombres</h4>
                    <p className="text-sm text-on-surface-variant font-medium mb-4 flex-1">Fracasse les rochers de mathématiques avec style !</p>
                    <div className="bg-surface-variant text-on-surface-variant px-4 py-1.5 rounded-full font-bold text-xs uppercase border border-outline-variant">
                      Défi de Knuckles
                    </div>
                  </div>

                </div>
              </div>

              {/* Big central CTA "PLAY LEVEL 6" */}
              <div className="flex justify-center my-4">
                <button 
                  id="btn-play-level-6"
                  onClick={() => { triggerSound('jump'); alert("Prépare-toi ! Le niveau 6 est en cours de chargement ! Amuse-toi d'abord avec les 3 mini-jeux."); }}
                  className="btn-sonic-press w-full max-w-md py-5 rounded-2xl bg-primary hover:bg-primary-container text-white font-extrabold text-2xl uppercase italic tracking-tighter shadow-[0_8px_0_0_#001a41] flex items-center justify-center gap-3 transition-all"
                >
                  <Play className="w-8 h-8 fill-white" />
                  <span>JOUER AU NIVEAU 6</span>
                </button>
              </div>

              {/* Recent Emerald Trophies section */}
              <div className="flex flex-col gap-3 mt-4">
                <div className="flex items-center gap-2">
                  <Award className="w-6 h-6 text-tertiary" />
                  <h3 className="font-extrabold text-xl md:text-2xl text-primary">Émeraudes récoltées</h3>
                </div>

                <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar scroll-smooth">
                  
                  {/* Green Emerald */}
                  <div 
                    id="trophy-green-emerald"
                    onClick={() => handleTrophyTap('green')}
                    className={`min-w-[130px] aspect-square rounded-2xl border-2 border-outline-variant flex flex-col items-center justify-center gap-2 p-3 bg-white shadow-md cursor-pointer transition-all ${unlockedEmeralds.includes('green') ? 'scale-100' : 'opacity-40 scale-95 hover:opacity-70'}`}
                  >
                    <span className="material-symbols-outlined text-green-500 text-5xl ring-float" style={{ animationDelay: '0s', fontVariationSettings: "'FILL' 1" }}>diamond</span>
                    <span className="font-bold text-xs text-on-surface">Émeraude Verte</span>
                  </div>

                  {/* Red Emerald */}
                  <div 
                    id="trophy-red-emerald"
                    onClick={() => handleTrophyTap('red')}
                    className={`min-w-[130px] aspect-square rounded-2xl border-2 border-outline-variant flex flex-col items-center justify-center gap-2 p-3 bg-white shadow-md cursor-pointer transition-all ${unlockedEmeralds.includes('red') ? 'scale-100' : 'opacity-40 scale-95 hover:opacity-70'}`}
                  >
                    <span className="material-symbols-outlined text-error text-5xl ring-float" style={{ animationDelay: '0.2s', fontVariationSettings: "'FILL' 1" }}>diamond</span>
                    <span className="font-bold text-xs text-on-surface">Émeraude Rouge</span>
                  </div>

                  {/* Blue Emerald */}
                  <div 
                    id="trophy-blue-emerald"
                    onClick={() => handleTrophyTap('blue')}
                    className={`min-w-[130px] aspect-square rounded-2xl border-2 border-outline-variant flex flex-col items-center justify-center gap-2 p-3 bg-white shadow-md cursor-pointer transition-all ${unlockedEmeralds.includes('blue') ? 'scale-100' : 'opacity-40 scale-95 hover:opacity-70'}`}
                  >
                    {unlockedEmeralds.includes('blue') ? (
                      <span className="material-symbols-outlined text-primary text-5xl ring-float" style={{ animationDelay: '0.4s', fontVariationSettings: "'FILL' 1" }}>diamond</span>
                    ) : (
                      <Lock className="w-8 h-8 text-outline" />
                    )}
                    <span className="font-bold text-xs text-on-surface">{unlockedEmeralds.includes('blue') ? 'Émeraude Bleue' : 'Verrouillé'}</span>
                  </div>

                  {/* Yellow Emerald */}
                  <div 
                    id="trophy-yellow-emerald"
                    onClick={() => handleTrophyTap('yellow')}
                    className={`min-w-[130px] aspect-square rounded-2xl border-2 border-outline-variant flex flex-col items-center justify-center gap-2 p-3 bg-white shadow-md cursor-pointer transition-all ${unlockedEmeralds.includes('yellow') ? 'scale-100' : 'opacity-40 scale-95 hover:opacity-70'}`}
                  >
                    {unlockedEmeralds.includes('yellow') ? (
                      <span className="material-symbols-outlined text-yellow-500 text-5xl ring-float" style={{ animationDelay: '0.6s', fontVariationSettings: "'FILL' 1" }}>diamond</span>
                    ) : (
                      <Lock className="w-8 h-8 text-outline" />
                    )}
                    <span className="font-bold text-xs text-on-surface">{unlockedEmeralds.includes('yellow') ? 'Émeraude Jaune' : 'Verrouillé'}</span>
                  </div>

                  {/* Purple Emerald */}
                  <div 
                    id="trophy-purple-emerald"
                    onClick={() => handleTrophyTap('purple')}
                    className={`min-w-[130px] aspect-square rounded-2xl border-2 border-outline-variant flex flex-col items-center justify-center gap-2 p-3 bg-white shadow-md cursor-pointer transition-all ${unlockedEmeralds.includes('purple') ? 'scale-100' : 'opacity-40 scale-95 hover:opacity-70'}`}
                  >
                    {unlockedEmeralds.includes('purple') ? (
                      <span className="material-symbols-outlined text-purple-600 text-5xl ring-float" style={{ animationDelay: '0.8s', fontVariationSettings: "'FILL' 1" }}>diamond</span>
                    ) : (
                      <Lock className="w-8 h-8 text-outline" />
                    )}
                    <span className="font-bold text-xs text-on-surface">{unlockedEmeralds.includes('purple') ? 'Émeraude Violette' : 'Verrouillé'}</span>
                  </div>

                </div>
              </div>

            </motion.div>
          )}

          {/* VIEW 2: GAME 1 - COURSE AUX COULEURS */}
          {currentView === 'color-run' && (
            <motion.div 
              key="view-color-run"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              className="flex flex-col gap-6"
            >
              
              {/* Back button */}
              <button 
                id="btn-color-run-back"
                onClick={() => navigateTo('home')}
                className="self-start flex items-center gap-1.5 font-bold text-primary hover:underline"
              >
                <ChevronRight className="w-5 h-5 rotate-180" />
                <span>Retour à l'accueil</span>
              </button>

              {/* Game Prompt Cards */}
              <div className="w-full max-w-lg mx-auto bg-surface-container-high rounded-3xl p-6 border-4 border-primary shadow-[0_6px_0_0_rgba(0,62,135,0.3)] text-center">
                <p className="text-sm font-extrabold text-on-surface-variant uppercase tracking-wider mb-1">MISSION ULTRA-RAPIDE</p>
                <h2 className="text-3xl font-black text-primary mb-3">
                  Trouve l'anneau <span className={`underline uppercase ${colorTarget.id === 'red' ? 'text-error' : colorTarget.id === 'blue' ? 'text-primary' : colorTarget.id === 'yellow' ? 'text-yellow-600' : 'text-green-600'}`}>{colorTarget.name === 'BLUE' ? 'BLEU' : colorTarget.name === 'RED' ? 'ROUGE' : colorTarget.name === 'YELLOW' ? 'JAUNE' : 'VERT'}</span> !
                </h2>
                
                <div className="flex justify-center items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                  <span className="font-black text-on-surface-variant tracking-wider uppercase">Score de Course : {colorScore}</span>
                </div>
              </div>

              {/* Feedback Alert Overlay */}
              {colorRunMessage && (
                <motion.div 
                  id="color-run-feedback"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-full max-w-lg mx-auto text-center p-3 rounded-2xl bg-secondary-container border-2 border-secondary text-on-secondary-container font-black"
                >
                  {colorRunMessage}
                </motion.div>
              )}

              {/* Active Arena: The Runway Grid */}
              <div className="flex-1 w-full max-w-2xl mx-auto relative game-canvas flex flex-col justify-end pt-12 pb-16 min-h-[400px]">
                
                {/* 4 Floating Rings Row */}
                <div className="absolute top-4 left-0 right-0 grid grid-cols-4 gap-3 px-4 z-20">
                  {COLOR_RUN_OPTIONS.map((option, index) => {
                    const FrenchName = option.name === 'RED' ? 'ROUGE' : option.name === 'BLUE' ? 'BLEU' : option.name === 'YELLOW' ? 'JAUNE' : 'VERT';
                    return (
                      <button 
                        key={option.id}
                        onClick={() => handleRingTap(option.id)}
                        style={{ animationDelay: `${index * 0.15}s` }}
                        className="flex flex-col items-center gap-1.5 ring-float group focus:outline-none focus:ring-2 focus:ring-primary rounded-xl p-1"
                      >
                        {/* Interactive Ring Sphere */}
                        <div className={`w-16 h-16 md:w-24 md:h-24 rounded-full border-[8px] ${option.colorClass} flex items-center justify-center ${option.bgColorClass} group-hover:scale-110 active:scale-95 transition-all shadow-md`}>
                          <div className={`w-8 h-8 md:w-14 md:h-14 rounded-full border-4 border-dashed ${option.colorClass}/35`} />
                        </div>
                        <span className={`font-black text-sm uppercase tracking-wide ${option.textColor}`}>{FrenchName}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Ground Runway Layer */}
                <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-emerald-800/10 to-transparent rounded-3xl pointer-events-none" />

                {/* Sonic Animated Character Platform */}
                <div className="relative w-full h-56 flex flex-col justify-end items-center">
                  
                  {/* Jump and Speed effects */}
                  <AnimatePresence>
                    {sonicState === 'jumping' && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1.2 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        className="absolute bottom-28 z-30 bg-secondary-container text-on-secondary-container font-extrabold px-3 py-1 rounded-full text-xs shadow-lg"
                      >
                        BOOM SPIN DASH !
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Interactive container */}
                  <div 
                    onClick={triggerSonicJump}
                    className={`relative z-20 cursor-pointer active:scale-90 transition-all duration-150 flex flex-col items-center`}
                  >
                    {/* Blue Trail speed lines */}
                    <div className="sonic-trail absolute bottom-0 left-1/2 -translate-x-1/2 w-28 h-48 z-0 opacity-45" />

                    {/* Sonic Image Frame */}
                    <motion.div 
                      className="relative w-40 h-40 md:w-48 md:h-48"
                      animate={
                        sonicState === 'jumping' ? { y: -120, rotate: 360 } :
                        sonicState === 'correct' ? { scale: [1, 1.1, 1] } :
                        sonicState === 'incorrect' ? { x: [-10, 10, -10, 10, 0] } :
                        {}
                      }
                      transition={{ duration: sonicState === 'jumping' ? 0.6 : 0.4 }}
                    >
                      <img 
                        src={ASSETS.characters.sonicColorRun} 
                        alt="Sonic active character" 
                        className="w-full h-full object-contain drop-shadow-[0_8px_8px_rgba(0,62,135,0.4)]"
                        referrerPolicy="no-referrer"
                      />
                    </motion.div>

                    {/* Speech bubble or Action Indicator */}
                    <div className="absolute -top-10 bg-secondary-container text-on-secondary-container font-black px-4 py-1.5 rounded-full shadow-[0_4px_0_0_#6e5700] animate-bounce text-xs">
                      {sonicState === 'correct' ? "BIEN JOUÉ !" : sonicState === 'incorrect' ? "OUPS !" : "TAPOTE-MOI !"}
                    </div>
                  </div>

                </div>

                {/* Large Action "GO" button */}
                <div className="flex justify-center mt-6">
                  <button 
                    id="btn-color-run-go"
                    onClick={triggerSonicJump}
                    className="button-3d-press bg-primary hover:bg-primary-container text-white font-extrabold px-12 py-3.5 rounded-2xl shadow-[0_6px_0_0_#001a41] flex items-center gap-2 uppercase tracking-widest"
                  >
                    <span className="material-symbols-outlined text-yellow-300">bolt</span>
                    <span>SAUTER !</span>
                  </button>
                </div>

              </div>

            </motion.div>
          )}

          {/* VIEW 3: GAME 2 - ATELIER DES MOTS */}
          {currentView === 'word-workshop' && (
            <motion.div 
              key="view-word-workshop"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col gap-6"
            >
              
              {/* Back button */}
              <button 
                id="btn-word-workshop-back"
                onClick={() => navigateTo('home')}
                className="self-start flex items-center gap-1.5 font-bold text-primary hover:underline"
              >
                <ChevronRight className="w-5 h-5 rotate-180" />
                <span>Retour à l'accueil</span>
              </button>

              {/* Word Workshop Header Arena */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center w-full">
                
                {/* Left side: Tails dialog block */}
                <div className="flex flex-col items-center md:items-start text-center md:text-left gap-4">
                  <div className="relative w-44 h-44 shrink-0">
                    <img 
                      src={ASSETS.characters.tailsWorkshop} 
                      alt="Tails Mascot" 
                      className="w-full h-full object-contain animate-bounce-slow"
                      referrerPolicy="no-referrer"
                    />
                    {/* Retro Dialog bubble */}
                    <div className="absolute -top-3 -right-6 bg-secondary-container text-on-secondary-container px-4 py-2 rounded-2xl font-black shadow-lg border-2 border-secondary rotate-12 text-sm">
                      {tailsGreeting}
                    </div>
                  </div>
                  <div>
                    <h2 className="text-3xl font-black text-secondary leading-none uppercase">Atelier des Mots</h2>
                    <p className="text-on-surface-variant font-semibold mt-1">Regarde l'image et aide Tails à épeler le mot correct !</p>
                  </div>
                </div>

                {/* Right side: Active Word-o-Matic Box */}
                <div className="bg-surface-container rounded-3xl p-6 border-4 border-primary shadow-[0_8px_0_0_#003e87] flex flex-col items-center gap-6">
                  
                  {/* Picture screen */}
                  <div className="w-full bg-white rounded-2xl p-4 border-2 border-outline-variant flex justify-center items-center h-48 relative shadow-inner overflow-hidden">
                    <img 
                      src={currentPuzzle.pictureUrl} 
                      alt="Cible de devinette" 
                      className="max-h-full object-contain transition-all hover:scale-105 duration-200"
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Small helpful hint tool */}
                    <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-primary/10 px-2 py-1 rounded-full text-xs font-bold text-primary">
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>{currentPuzzle.hint}</span>
                    </div>
                  </div>

                  {/* Spelling Slots Row */}
                  <div className="flex justify-center items-center gap-3">
                    {currentPuzzle.word.split('').map((char, index) => {
                      const isMissing = index === currentPuzzle.missingIndex;
                      
                      if (isMissing) {
                        return (
                          <div 
                            key={`slot-${index}`}
                            id="word-missing-slot"
                            onClick={handleClearSlot}
                            className={`w-16 h-20 rounded-2xl border-4 ${placedLetter ? 'border-primary bg-primary-fixed-dim/30 text-primary' : 'border-dashed border-primary bg-primary/5 text-primary/35'} flex items-center justify-center text-4xl font-black slot-inner-shadow cursor-pointer hover:scale-105 active:scale-95 transition-all`}
                          >
                            {placedLetter || '?'}
                          </div>
                        );
                      } else {
                        return (
                          <div 
                            key={`slot-${index}`}
                            className="w-16 h-20 bg-surface-container-highest rounded-2xl border-b-4 border-outline flex items-center justify-center text-4xl font-black text-on-surface"
                          >
                            {char}
                          </div>
                        );
                      }
                    })}
                  </div>

                </div>

              </div>

              {/* Letter Tiles Selector Bank */}
              <div className="w-full max-w-xl mx-auto flex flex-col gap-3 mt-4">
                <p className="text-center font-bold text-sm text-on-surface-variant uppercase tracking-wider">TAPOTE UNE LETTRE POUR REMPLIR LE VIDE :</p>
                
                <div className="bg-secondary-fixed-dim/15 rounded-3xl p-6 border-4 border-dashed border-secondary flex flex-wrap justify-center gap-3">
                  {currentPuzzle.tiles.map((letter) => {
                    const isSelected = placedLetter === letter;
                    return (
                      <button 
                        key={`tile-${letter}`}
                        onClick={() => handleTileTap(letter)}
                        className={`w-14 h-14 text-2xl font-black rounded-2xl tile-3d border-2 flex items-center justify-center cursor-pointer ${isSelected ? 'bg-primary text-white border-primary shadow-[0_6px_0_0_#001a41]' : 'bg-secondary-container text-on-secondary-container border-secondary shadow-[0_6px_0_0_#f1c100]'}`}
                      >
                        {letter}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action and verification block */}
              <div className="flex flex-col items-center gap-4 mt-4">
                {wordFeedback === 'success' ? (
                  <div className="flex flex-col items-center gap-3 bg-green-50 p-4 rounded-2xl border-2 border-green-500 max-w-sm text-center">
                    <p className="font-extrabold text-green-700">GÉNIAL ! Le mot est correct ! 🎉</p>
                    <button 
                      id="btn-word-next"
                      onClick={handleNextWord}
                      className="bg-green-600 hover:bg-green-700 text-white font-extrabold px-6 py-2 rounded-xl text-sm uppercase tracking-wider transition-colors"
                    >
                      Mot Suivant
                    </button>
                  </div>
                ) : (
                  <button 
                    id="btn-word-check"
                    onClick={handleCheckWord}
                    className="sonic-button-3d bg-primary text-white px-10 py-4 rounded-full font-bold text-xl uppercase tracking-widest flex items-center gap-3 shadow-[0_4px_0_0_#001a41] hover:scale-102"
                  >
                    <Check className="w-6 h-6" />
                    <span>Vérifier le mot !</span>
                  </button>
                )}

                {wordFeedback === 'error' && (
                  <p className="text-error font-black text-sm animate-pulse">Oups, ce n'est pas la bonne lettre. Réessaye !</p>
                )}
              </div>

            </motion.div>
          )}

          {/* VIEW 4: GAME 3 - QUÊTE DES NOMBRES */}
          {currentView === 'number-quest' && (
            <motion.div 
              key="view-number-quest"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col gap-6"
            >
              
              {/* Back button */}
              <button 
                id="btn-number-quest-back"
                onClick={() => navigateTo('home')}
                className="self-start flex items-center gap-1.5 font-bold text-primary hover:underline"
              >
                <ChevronRight className="w-5 h-5 rotate-180" />
                <span>Retour à l'accueil</span>
              </button>

              {/* Header Info */}
              <div className="flex flex-col md:flex-row items-center gap-6 mt-2">
                <div className="relative w-32 h-32 md:w-40 md:h-40 shrink-0 bg-tertiary rounded-full border-4 border-on-tertiary-container shadow-xl overflow-hidden">
                  <img 
                    src={ASSETS.characters.knucklesQuest} 
                    alt="Knuckles Profile" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                
                <div className="text-center md:text-left">
                  <h2 className="text-2xl md:text-3.5xl font-black text-primary leading-tight">La Quête des Nombres de Knuckles</h2>
                  <div className="bg-primary-container text-white px-6 py-2 rounded-2xl border-b-4 border-on-primary-fixed inline-block mt-2 font-extrabold text-lg">
                    Peux-tu compter {numberTarget} Émeraudes du Chaos ?
                  </div>
                </div>
              </div>

              {/* Subterranean cavern play zone */}
              <div className="relative w-full aspect-video md:aspect-[21/9] bg-inverse-surface rounded-3xl border-4 border-primary overflow-hidden shadow-2xl">
                
                {/* Underworld backdrop */}
                <img 
                  src={ASSETS.backgrounds.undergroundCave} 
                  alt="Crystal Cave" 
                  className="absolute inset-0 w-full h-full object-cover opacity-70 z-0"
                  referrerPolicy="no-referrer"
                />

                {/* Sparkling interactable emeralds */}
                <div className="relative z-10 w-full h-full">
                  {EMERALDS_DATA.slice(0, numberTarget).map((emerald) => {
                    const isTapped = countedEmeralds.includes(emerald.id);
                    return (
                      <button 
                        key={`emerald-${emerald.id}`}
                        onClick={() => handleEmeraldTap(emerald.id)}
                        style={emerald.style}
                        className={`emerald-tap absolute w-14 h-14 md:w-20 md:h-20 transition-all duration-300 hover:scale-115 active:scale-95 focus:outline-none ${isTapped ? 'active pointer-events-none' : ''}`}
                      >
                        <img 
                          src={emerald.imgUrl} 
                          alt="Chaos Emerald" 
                          className="w-full h-full object-contain"
                          referrerPolicy="no-referrer"
                        />
                        
                        {/* Sparkle overlay icon when tapped */}
                        {isTapped && (
                          <div className="absolute inset-0 sparkle flex items-center justify-center">
                            <Star className="w-8 h-8 text-yellow-300 fill-yellow-300 animate-spin" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Score badge indicator */}
                <div className="absolute top-4 right-4 z-20">
                  <div className="bg-secondary-container text-on-secondary-container px-6 py-1.5 rounded-full border-b-4 border-secondary font-black text-2xl shadow-lg">
                    {countedEmeralds.length}
                  </div>
                </div>

              </div>

              {/* Interactive Knuckles Progress track */}
              <div className="flex flex-col gap-1 w-full">
                <div className="flex justify-between text-xs font-bold text-on-surface-variant">
                  <span>DÉBUT DE LA COMPILATION</span>
                  <span>ÉMERAUDES : {countedEmeralds.length} / {numberTarget}</span>
                </div>
                
                <div className="w-full h-4 bg-surface-container-highest rounded-full relative flex items-center overflow-hidden border border-outline-variant">
                  <div 
                    className="h-full bg-primary transition-all duration-500" 
                    style={{ width: `${(countedEmeralds.length / numberTarget) * 100}%` }} 
                  />
                  
                  {/* Sliding Knuckles Head */}
                  <div 
                    style={{ left: `calc(${(countedEmeralds.length / numberTarget) * 100}% - 14px)` }}
                    className="absolute w-8 h-8 rounded-full border border-tertiary bg-white flex items-center justify-center transition-all duration-500 overflow-hidden"
                  >
                    <img 
                      src={ASSETS.characters.knucklesTrackerHead} 
                      alt="Knuckles Marker" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
              </div>

              {/* Row of physical number submissions */}
              <div className="flex flex-col items-center gap-3 mt-2">
                <p className="font-extrabold text-sm text-on-surface-variant uppercase tracking-wider">TAPOTE LE BON CHIFFRE POUR RÉPONDRE :</p>
                
                <div className="grid grid-cols-5 gap-3 w-full max-w-md">
                  {[1, 2, 3, 4, 5].map((num) => {
                    const isTargetNumber = num === numberTarget;
                    const isCorrectSubmit = countedEmeralds.length === numberTarget && isTargetNumber;
                    
                    return (
                      <button 
                        key={`num-btn-${num}`}
                        onClick={() => handleCheckNumber(num)}
                        className={`sonic-btn aspect-square rounded-2xl flex items-center justify-center font-black text-2xl border-4 transition-all hover:scale-105 active:translate-y-1.5 active:shadow-none ${isTargetNumber ? 'bg-secondary-container text-on-secondary-container border-secondary shadow-[0_6px_0_0_#6e5700]' : 'bg-surface-container text-primary border-primary shadow-[0_6px_0_0_#001a41]'}`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* KNUCKLES SUCCESS CELEBRATION MODAL */}
              <AnimatePresence>
                {numberSuccess && (
                  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <motion.div 
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.9, opacity: 0 }}
                      className="bg-white rounded-[32px] p-6 max-w-sm w-full border-4 border-primary shadow-2xl text-center flex flex-col items-center"
                    >
                      <div className="w-28 h-28 mb-4">
                        <img 
                          src={ASSETS.items.celebrationEmerald} 
                          alt="Succès" 
                          className="w-full h-full object-contain animate-bounce"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <h3 className="font-black text-2xl text-primary uppercase mb-2">INCROYABLE !</h3>
                      <p className="font-semibold text-on-surface-variant text-sm mb-6 leading-relaxed">
                        Tu as compté les {numberTarget} Émeraudes avec Knuckles ! Tu es aussi vif et malin que Sonic !
                      </p>
                      
                      <button 
                        id="btn-number-quest-play-again"
                        onClick={handleResetNumberQuest}
                        className="sonic-btn w-full bg-primary hover:bg-primary-container text-white py-3.5 rounded-2xl font-bold uppercase tracking-wider shadow-[0_4px_0_0_#001a41]"
                      >
                        Rejouer avec un autre chiffre !
                      </button>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>

            </motion.div>
          )}

          {/* VIEW 5: REWARDS GALLERY */}
          {currentView === 'rewards' && (
            <motion.div 
              key="view-rewards"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-6"
            >
              <button 
                id="btn-rewards-back"
                onClick={() => navigateTo('home')}
                className="self-start flex items-center gap-1.5 font-bold text-primary hover:underline"
              >
                <ChevronRight className="w-5 h-5 rotate-180" />
                <span>Retour à l'accueil</span>
              </button>

              <div className="text-center">
                <span className="material-symbols-outlined text-yellow-500 text-5xl animate-spin" style={{ fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
                <h2 className="text-3xl font-black text-primary uppercase mt-1">Galerie des Trophées</h2>
                <p className="text-on-surface-variant font-medium mt-1">Découvre les Émeraudes du Chaos que tu as remportées en jouant !</p>
              </div>

              {/* Showcase box */}
              <div className="bg-white rounded-3xl p-6 border-4 border-primary shadow-xl grid grid-cols-2 md:grid-cols-5 gap-4">
                
                {/* 1. Green */}
                <div 
                  onClick={() => handleTrophyTap('green')}
                  className="flex flex-col items-center p-4 rounded-2xl border-2 border-emerald-300 hover:bg-emerald-50/50 cursor-pointer transition-all hover:scale-105"
                >
                  <img src={EMERALDS_DATA[0].imgUrl} alt="Emerald" className="w-16 h-16 object-contain ring-float" referrerPolicy="no-referrer" />
                  <span className="font-extrabold text-sm mt-2 text-green-700">Verte</span>
                  <div className="mt-1 text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">Déverrouillé</div>
                </div>

                {/* 2. Red */}
                <div 
                  onClick={() => handleTrophyTap('red')}
                  className="flex flex-col items-center p-4 rounded-2xl border-2 border-red-300 hover:bg-red-50/50 cursor-pointer transition-all hover:scale-105"
                >
                  <img src={EMERALDS_DATA[1].imgUrl} alt="Emerald" className="w-16 h-16 object-contain ring-float" style={{ animationDelay: '0.2s' }} referrerPolicy="no-referrer" />
                  <span className="font-extrabold text-sm mt-2 text-red-700">Rouge</span>
                  <div className="mt-1 text-xs font-bold text-red-800 bg-red-100 px-2 py-0.5 rounded-full">Déverrouillé</div>
                </div>

                {/* 3. Blue */}
                <div 
                  onClick={() => handleTrophyTap('blue')}
                  className="flex flex-col items-center p-4 rounded-2xl border-2 border-blue-300 hover:bg-blue-50/50 cursor-pointer transition-all hover:scale-105"
                >
                  {unlockedEmeralds.includes('blue') ? (
                    <>
                      <img src={EMERALDS_DATA[2].imgUrl} alt="Emerald" className="w-16 h-16 object-contain ring-float" style={{ animationDelay: '0.4s' }} referrerPolicy="no-referrer" />
                      <span className="font-extrabold text-sm mt-2 text-blue-700">Bleue</span>
                      <div className="mt-1 text-xs font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded-full">Déverrouillé</div>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 flex items-center justify-center bg-gray-100 rounded-full border"><Lock className="w-8 h-8 text-gray-400" /></div>
                      <span className="font-bold text-sm mt-2 text-gray-400">Bleue</span>
                      <div className="mt-1 text-xs font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">Robuste</div>
                    </>
                  )}
                </div>

                {/* 4. Yellow */}
                <div 
                  onClick={() => handleTrophyTap('yellow')}
                  className="flex flex-col items-center p-4 rounded-2xl border-2 border-yellow-300 hover:bg-yellow-50/50 cursor-pointer transition-all hover:scale-105"
                >
                  {unlockedEmeralds.includes('yellow') ? (
                    <>
                      <img src={EMERALDS_DATA[3].imgUrl} alt="Emerald" className="w-16 h-16 object-contain ring-float" style={{ animationDelay: '0.6s' }} referrerPolicy="no-referrer" />
                      <span className="font-extrabold text-sm mt-2 text-yellow-700">Jaune</span>
                      <div className="mt-1 text-xs font-bold text-yellow-800 bg-yellow-100 px-2 py-0.5 rounded-full">Déverrouillé</div>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 flex items-center justify-center bg-gray-100 rounded-full border"><Lock className="w-8 h-8 text-gray-400" /></div>
                      <span className="font-bold text-sm mt-2 text-gray-400">Jaune</span>
                      <div className="mt-1 text-xs font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">Robuste</div>
                    </>
                  )}
                </div>

                {/* 5. Purple */}
                <div 
                  onClick={() => handleTrophyTap('purple')}
                  className="flex flex-col items-center p-4 rounded-2xl border-2 border-purple-300 hover:bg-purple-50/50 cursor-pointer transition-all hover:scale-105"
                >
                  {unlockedEmeralds.includes('purple') ? (
                    <>
                      <img src={EMERALDS_DATA[4].imgUrl} alt="Emerald" className="w-16 h-16 object-contain ring-float" style={{ animationDelay: '0.8s' }} referrerPolicy="no-referrer" />
                      <span className="font-extrabold text-sm mt-2 text-purple-700">Violette</span>
                      <div className="mt-1 text-xs font-bold text-purple-800 bg-purple-100 px-2 py-0.5 rounded-full">Déverrouillé</div>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 flex items-center justify-center bg-gray-100 rounded-full border"><Lock className="w-8 h-8 text-gray-400" /></div>
                      <span className="font-bold text-sm mt-2 text-gray-400">Violette</span>
                      <div className="mt-1 text-xs font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">Robuste</div>
                    </>
                  )}
                </div>

              </div>

              {/* Instructions on how to earn emeralds */}
              <div className="bg-secondary-fixed/20 p-5 rounded-2xl border-2 border-secondary text-on-secondary-container">
                <h4 className="font-extrabold text-lg mb-1 flex items-center gap-1">
                  <Sparkles className="w-5 h-5 text-secondary animate-pulse" />
                  <span>Comment obtenir toutes les Émeraudes ?</span>
                </h4>
                <p className="text-sm font-semibold leading-relaxed">
                  Joue à l'Atelier des Mots ou à la Quête des Nombres pour débloquer de magnifiques Émeraudes du Chaos ! Chaque émeraude débloquée te rapporte des points bonus et fait monter ton score global d'aventurier !
                </p>
              </div>

            </motion.div>
          )}

        </AnimatePresence>

      </main>

      {/* Bottom Sticky Navigation Bar */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-4 pt-2 bg-surface-container rounded-t-2xl border-t-4 border-surface-variant shadow-[0_-4px_0_0_rgba(0,0,0,0.1)]">
        
        {/* Home Button link */}
        <button 
          id="nav-link-home"
          onClick={() => navigateTo('home')}
          className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${currentView === 'home' ? 'bg-primary text-white scale-100 shadow-[0_4px_0_0_#001a41]' : 'text-on-surface-variant hover:bg-surface-container-high'}`}
        >
          <Home className="w-6 h-6" />
          <span className="text-xs font-bold mt-1">Accueil</span>
        </button>

        {/* Level Progress Indicator Link */}
        <button 
          id="nav-link-games"
          onClick={() => navigateTo('rewards')}
          className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${currentView === 'rewards' ? 'bg-primary text-white scale-100 shadow-[0_4px_0_0_#001a41]' : 'text-on-surface-variant hover:bg-surface-container-high'}`}
        >
          <Award className="w-6 h-6" />
          <span className="text-xs font-bold mt-1">Trophées</span>
        </button>

        {/* Quick shortcut to last played Game View */}
        <button 
          id="nav-link-quickplay"
          onClick={() => navigateTo('color-run')}
          className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${currentView === 'color-run' || currentView === 'word-workshop' || currentView === 'number-quest' ? 'bg-primary text-white scale-100 shadow-[0_4px_0_0_#001a41]' : 'text-on-surface-variant hover:bg-surface-container-high'}`}
        >
          <span className="material-symbols-outlined text-2xl">sports_esports</span>
          <span className="text-xs font-bold mt-1">Mini-Jeux</span>
        </button>

      </nav>

    </div>
  );
}
