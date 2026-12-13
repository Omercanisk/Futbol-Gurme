import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, updateDoc, onSnapshot, collection, addDoc } from 'firebase/firestore';
import {
  Trophy, Flame, Volume2, VolumeX, Smartphone, RotateCcw, Lightbulb,
  RefreshCw, SkipForward, Share2, Check, X, Lock, HelpCircle,
  BarChart3, User, Swords, Layers, Play, Globe, Copy,
  ChevronRight, Zap, Crown, Bot, Users, Eye, Plus, Minus, Clock,
  LogOut, MessageCircle, Send, Edit3, ArrowLeft, Gamepad2, UserPlus, AlertTriangle
} from 'lucide-react';

// ============================================================================
// 0. FIREBASE INITIALIZATION (OUTSIDE COMPONENT - STRICT RULES)
// ============================================================================
const firebaseConfig = {
  apiKey: "AIzaSyCX7y7rxLoDjPPWQCAvVoxrUkmfuDNLwNM",
  authDomain: "futbol-gurme.firebaseapp.com",
  projectId: "futbol-gurme",
  storageBucket: "futbol-gurme.firebasestorage.app",
  messagingSenderId: "98482235484",
  appId: "1:98482235484:web:154d02c627c82482fe1e99",
  measurementId: "G-TCFJXWSTFZ"
};

const appId = 'futbol-gurme';
const firebaseApp = initializeApp(firebaseConfig); 
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);



// ============================================================================
// 1. VERIFIED 80-PLAYER DATASET & CRITERIA CATALOG
// ============================================================================
const PLAYERS = [
  // --- SÜPER LİG STARS, LEGENDS & TURKISH PLAYERS ---
  { id: 'osimhen', name: 'Victor Osimhen', nationality: 'Nijerya', clubs: ['Galatasaray', 'Napoli', 'Lille', 'Wolfsburg'], trophies: ['SerieA', 'SuperLig'], managers: ['Okan Buruk', 'Luciano Spalletti'], tags: ['2020ler'], position: 'FWD', popularityScore: 86, era: '2020s' },
  { id: 'gundogan', name: 'İlkay Gündoğan', nationality: 'Almanya', clubs: ['Galatasaray', 'Man City', 'Barcelona', 'Borussia Dortmund', 'Nürnberg'], trophies: ['UCL', 'PremierLeague', 'Bundesliga', 'SuperLig'], managers: ['Pep Guardiola', 'Jürgen Klopp', 'Xavi', 'Okan Buruk'], tags: ['Kaptan', '2020ler'], position: 'MID', popularityScore: 85, era: '2020s' },
  { id: 'kerem', name: 'Kerem Aktürkoğlu', nationality: 'Türkiye', clubs: ['Fenerbahçe', 'Benfica', 'Galatasaray'], trophies: ['SuperLig'], managers: ['Okan Buruk', 'Fatih Terim'], tags: ['2020ler'], position: 'FWD', popularityScore: 76, era: '2020s' },
  { id: 'dzeko', name: 'Edin Džeko', nationality: 'Bosna-Hersek', clubs: ['Fenerbahçe', 'Inter', 'Roma', 'Man City', 'Wolfsburg', 'Fiorentina', 'Schalke'], trophies: ['PremierLeague', 'Bundesliga'], managers: ['José Mourinho'], tags: ['100+MilliMac', 'Kaptan'], position: 'FWD', popularityScore: 79, era: '2010s' },
  { id: 'ardaguler', name: 'Arda Güler', nationality: 'Türkiye', clubs: ['Real Madrid', 'Fenerbahçe'], trophies: ['UCL', 'LaLiga'], managers: ['Carlo Ancelotti', 'Jorge Jesus'], tags: ['SolAyak', '2020ler'], position: 'MID', popularityScore: 88, era: '2020s' },
  { id: 'icardi', name: 'Mauro Icardi', nationality: 'Arjantin', clubs: ['Galatasaray', 'PSG', 'Inter', 'Sampdoria'], trophies: ['SuperLig', 'Ligue1'], managers: ['Okan Buruk'], tags: ['Kaptan', '2020ler'], position: 'FWD', popularityScore: 82, era: '2020s' },
  { id: 'muslera', name: 'Fernando Muslera', nationality: 'Uruguay', clubs: ['Galatasaray', 'Lazio'], trophies: ['SuperLig', 'CopaAmerica'], managers: ['Fatih Terim', 'Okan Buruk'], tags: ['100+MilliMac', 'Kaptan'], position: 'GK', popularityScore: 72, era: '2010s' },
  { id: 'calhanoglu', name: 'Hakan Çalhanoğlu', nationality: 'Türkiye', clubs: ['Inter', 'AC Milan', 'Bayer Leverkusen', 'Hamburg'], trophies: ['SerieA'], managers: ['Fatih Terim', 'Şenol Güneş'], tags: ['Kaptan', '2020ler'], position: 'MID', popularityScore: 82, era: '2020s' },
  { id: 'burak', name: 'Burak Yılmaz', nationality: 'Türkiye', clubs: ['Galatasaray', 'Beşiktaş', 'Fenerbahçe', 'Trabzonspor', 'Lille'], trophies: ['SuperLig', 'Ligue1'], managers: ['Fatih Terim', 'Şenol Güneş'], tags: ['Kaptan'], position: 'FWD', popularityScore: 72, era: '2010s' },
  { id: 'ardaturan', name: 'Arda Turan', nationality: 'Türkiye', clubs: ['Galatasaray', 'Atletico Madrid', 'Barcelona', 'Başakşehir'], trophies: ['LaLiga', 'SuperLig', 'EuropaLeague'], managers: ['Diego Simeone', 'Luis Enrique', 'Fatih Terim'], tags: ['100+MilliMac', '2000ler', 'Kaptan'], position: 'MID', popularityScore: 78, era: '2010s' },
  { id: 'sneijder', name: 'Wesley Sneijder', nationality: 'Hollanda', clubs: ['Galatasaray', 'Inter', 'Real Madrid', 'Ajax'], trophies: ['UCL', 'LaLiga', 'SerieA', 'SuperLig'], managers: ['José Mourinho', 'Fatih Terim'], tags: ['100+MilliMac', '2000ler'], position: 'MID', popularityScore: 82, era: '2010s' },
  { id: 'drogba', name: 'Didier Drogba', nationality: 'Fildişi Sahili', clubs: ['Chelsea', 'Galatasaray', 'Marsilya'], trophies: ['UCL', 'PremierLeague', 'SuperLig'], managers: ['José Mourinho', 'Carlo Ancelotti', 'Fatih Terim'], tags: ['100+MilliMac', '2000ler', 'Kaptan'], position: 'FWD', popularityScore: 89, era: '2000s' },
  { id: 'hagi', name: 'Gheorghe Hagi', nationality: 'Romanya', clubs: ['Galatasaray', 'Barcelona', 'Real Madrid', 'Brescia', 'Steaua'], trophies: ['SuperLig', 'EuropaLeague'], managers: ['Fatih Terim'], tags: ['100+MilliMac', 'SolAyak', 'Kaptan'], position: 'MID', popularityScore: 76, era: '90s' },
  { id: 'alex', name: 'Alex de Souza', nationality: 'Brezilya', clubs: ['Fenerbahçe', 'Cruzeiro', 'Palmeiras', 'Parma'], trophies: ['SuperLig', 'CopaAmerica'], managers: [], tags: ['SolAyak', '2000ler', 'Kaptan'], position: 'MID', popularityScore: 75, era: '2000s' },
  { id: 'rcarlos', name: 'Roberto Carlos', nationality: 'Brezilya', clubs: ['Real Madrid', 'Fenerbahçe', 'Inter', 'Corinthians'], trophies: ['WorldCup', 'UCL', 'LaLiga', 'CopaAmerica'], managers: [], tags: ['100+MilliMac', 'SolAyak', '2000ler'], position: 'DEF', popularityScore: 90, era: '2000s' },
  { id: 'quaresma', name: 'Ricardo Quaresma', nationality: 'Portekiz', clubs: ['Beşiktaş', 'Porto', 'Inter', 'Barcelona', 'Chelsea'], trophies: ['Euro', 'UCL', 'SuperLig'], managers: ['José Mourinho', 'Şenol Güneş'], tags: ['2000ler'], position: 'FWD', popularityScore: 75, era: '2010s' },
  { id: 'pepe', name: 'Pepe', nationality: 'Portekiz', clubs: ['Real Madrid', 'Beşiktaş', 'Porto'], trophies: ['Euro', 'UCL', 'LaLiga'], managers: ['José Mourinho', 'Carlo Ancelotti', 'Zinedine Zidane', 'Şenol Güneş'], tags: ['100+MilliMac', '2000ler', 'Kaptan'], position: 'DEF', popularityScore: 82, era: '2010s' },
  { id: 'ozil', name: 'Mesut Özil', nationality: 'Almanya', clubs: ['Real Madrid', 'Arsenal', 'Fenerbahçe', 'Werder Bremen', 'Schalke'], trophies: ['WorldCup', 'LaLiga'], managers: ['José Mourinho', 'Arsène Wenger'], tags: ['SolAyak'], position: 'MID', popularityScore: 88, era: '2010s' },
  { id: 'emre', name: 'Emre Belözoğlu', nationality: 'Türkiye', clubs: ['Galatasaray', 'Fenerbahçe', 'Inter', 'Newcastle', 'Atletico Madrid', 'Başakşehir'], trophies: ['SuperLig', 'EuropaLeague'], managers: ['Fatih Terim', 'Diego Simeone'], tags: ['100+MilliMac', 'SolAyak', '2000ler', 'Kaptan'], position: 'MID', popularityScore: 68, era: '2000s' },
  { id: 'sergen', name: 'Sergen Yalçın', nationality: 'Türkiye', clubs: ['Beşiktaş', 'Galatasaray', 'Fenerbahçe', 'Trabzonspor'], trophies: ['SuperLig'], managers: ['Fatih Terim'], tags: ['SolAyak', '2000ler'], position: 'MID', popularityScore: 42, era: '2000s' },
  { id: 'rustu', name: 'Rüştü Reçber', nationality: 'Türkiye', clubs: ['Fenerbahçe', 'Beşiktaş', 'Barcelona'], trophies: ['SuperLig'], managers: ['Fatih Terim', 'Şenol Güneş'], tags: ['100+MilliMac', '2000ler'], position: 'GK', popularityScore: 44, era: '2000s' },
  { id: 'volkan', name: 'Volkan Demirel', nationality: 'Türkiye', clubs: ['Fenerbahçe'], trophies: ['SuperLig'], managers: [], tags: ['2000ler', 'Kaptan'], position: 'GK', popularityScore: 40, era: '2000s' },
  { id: 'mariogomez', name: 'Mario Gomez', nationality: 'Almanya', clubs: ['Bayern Münih', 'Beşiktaş', 'Stuttgart', 'Fiorentina', 'Wolfsburg'], trophies: ['UCL', 'Bundesliga', 'SuperLig'], managers: ['Şenol Güneş'], tags: ['2000ler'], position: 'FWD', popularityScore: 38, era: '2010s' },
  { id: 'tadic', name: 'Dušan Tadić', nationality: 'Sırbistan', clubs: ['Fenerbahçe', 'Ajax', 'Southampton', 'Twente'], trophies: [], managers: ['José Mourinho'], tags: ['100+MilliMac', 'SolAyak', 'Kaptan'], position: 'MID', popularityScore: 66, era: '2020s' },
  { id: 'mertens', name: 'Dries Mertens', nationality: 'Belçika', clubs: ['Galatasaray', 'Napoli', 'PSV'], trophies: ['SuperLig'], managers: ['Okan Buruk'], tags: ['100+MilliMac'], position: 'FWD', popularityScore: 65, era: '2010s' },
  { id: 'torreira', name: 'Lucas Torreira', nationality: 'Uruguay', clubs: ['Galatasaray', 'Arsenal', 'Atletico Madrid', 'Fiorentina', 'Sampdoria'], trophies: ['SuperLig', 'LaLiga'], managers: ['Okan Buruk', 'Diego Simeone'], tags: ['2020ler'], position: 'MID', popularityScore: 45, era: '2020s' },
  { id: 'anelka', name: 'Nicolas Anelka', nationality: 'Fransa', clubs: ['Real Madrid', 'Arsenal', 'Chelsea', 'PSG', 'Liverpool', 'Man City', 'Fenerbahçe', 'Juventus'], trophies: ['Euro', 'UCL', 'PremierLeague', 'SuperLig'], managers: ['Carlo Ancelotti', 'Arsène Wenger'], tags: ['2000ler'], position: 'FWD', popularityScore: 64, era: '2000s' },
  { id: 'rvp', name: 'Robin van Persie', nationality: 'Hollanda', clubs: ['Arsenal', 'Man United', 'Fenerbahçe', 'Feyenoord'], trophies: ['PremierLeague', 'EuropaLeague'], managers: ['Arsène Wenger', 'Alex Ferguson'], tags: ['100+MilliMac', 'SolAyak', '2000ler', 'Kaptan'], position: 'FWD', popularityScore: 82, era: '2010s' },
  { id: 'falcao', name: 'Radamel Falcao', nationality: 'Kolombiya', clubs: ['Atletico Madrid', 'Porto', 'Monaco', 'Man United', 'Chelsea', 'Galatasaray'], trophies: ['EuropaLeague', 'Ligue1'], managers: ['Diego Simeone', 'Fatih Terim'], tags: ['100+MilliMac', 'Kaptan'], position: 'FWD', popularityScore: 74, era: '2010s' },
  { id: 'nurisahin', name: 'Nuri Şahin', nationality: 'Türkiye', clubs: ['Borussia Dortmund', 'Real Madrid', 'Liverpool', 'Werder Bremen', 'Feyenoord'], trophies: ['Bundesliga', 'LaLiga'], managers: ['Jürgen Klopp', 'José Mourinho'], tags: ['SolAyak'], position: 'MID', popularityScore: 20, era: '2010s' },
  { id: 'hamit', name: 'Hamit Altıntop', nationality: 'Türkiye', clubs: ['Bayern Münih', 'Real Madrid', 'Galatasaray', 'Schalke'], trophies: ['Bundesliga', 'LaLiga', 'SuperLig'], managers: ['José Mourinho', 'Fatih Terim'], tags: ['2000ler'], position: 'MID', popularityScore: 20, era: '2010s' },
  { id: 'nihat', name: 'Nihat Kahveci', nationality: 'Türkiye', clubs: ['Beşiktaş', 'Real Sociedad', 'Villarreal'], trophies: [], managers: ['Fatih Terim'], tags: ['2000ler'], position: 'FWD', popularityScore: 19, era: '2000s' },
  { id: 'ferdi', name: 'Ferdi Kadıoğlu', nationality: 'Türkiye', clubs: ['Brighton', 'Fenerbahçe', 'NEC'], trophies: [], managers: ['Jorge Jesus'], tags: ['2020ler'], position: 'DEF', popularityScore: 44, era: '2020s' },
  { id: 'barisalper', name: 'Barış Alper Yılmaz', nationality: 'Türkiye', clubs: ['Galatasaray'], trophies: ['SuperLig'], managers: ['Okan Buruk'], tags: ['2020ler'], position: 'FWD', popularityScore: 42, era: '2020s' },
  { id: 'atiba', name: 'Atiba Hutchinson', nationality: 'Kanada', clubs: ['Beşiktaş', 'PSV', 'Kopenhag'], trophies: ['SuperLig'], managers: ['Şenol Güneş'], tags: ['100+MilliMac', 'Kaptan'], position: 'MID', popularityScore: 17, era: '2010s' },
  { id: 'talisca', name: 'Anderson Talisca', nationality: 'Brezilya', clubs: ['Beşiktaş', 'Fenerbahçe', 'Benfica', 'Al-Nassr'], trophies: ['SuperLig'], managers: ['Şenol Güneş'], tags: ['SolAyak'], position: 'MID', popularityScore: 43, era: '2020s' },

  // --- GLOBAL LEGENDS & MODERN SUPERSTARS (44 PLAYERS) ---
  { id: 'messi', name: 'Lionel Messi', nationality: 'Arjantin', clubs: ['Barcelona', 'PSG', 'Inter Miami'], trophies: ['UCL', 'WorldCup', 'CopaAmerica', 'BallonDor', 'LaLiga', 'Ligue1'], managers: ['Pep Guardiola', 'Luis Enrique'], tags: ['100+MilliMac', 'SolAyak', '2000ler', 'Kaptan'], position: 'FWD', popularityScore: 100, era: '2010s' },
  { id: 'ronaldo', name: 'Cristiano Ronaldo', nationality: 'Portekiz', clubs: ['Sporting', 'Man United', 'Real Madrid', 'Juventus', 'Al-Nassr'], trophies: ['UCL', 'Euro', 'BallonDor', 'PremierLeague', 'LaLiga', 'SerieA'], managers: ['Alex Ferguson', 'José Mourinho', 'Carlo Ancelotti', 'Zinedine Zidane'], tags: ['100+MilliMac', '2000ler', 'Kaptan'], position: 'FWD', popularityScore: 100, era: '2010s' },
  { id: 'mbappe', name: 'Kylian Mbappé', nationality: 'Fransa', clubs: ['Monaco', 'PSG', 'Real Madrid'], trophies: ['WorldCup', 'Ligue1'], managers: ['Carlo Ancelotti', 'Luis Enrique'], tags: ['Kaptan', '2020ler'], position: 'FWD', popularityScore: 98, era: '2020s' },
  { id: 'haaland', name: 'Erling Haaland', nationality: 'Norveç', clubs: ['Borussia Dortmund', 'Man City', 'Salzburg'], trophies: ['UCL', 'PremierLeague'], managers: ['Pep Guardiola'], tags: ['SolAyak', '2020ler'], position: 'FWD', popularityScore: 96, era: '2020s' },
  { id: 'bellingham', name: 'Jude Bellingham', nationality: 'İngiltere', clubs: ['Borussia Dortmund', 'Real Madrid', 'Birmingham'], trophies: ['UCL', 'LaLiga'], managers: ['Carlo Ancelotti'], tags: ['2020ler'], position: 'MID', popularityScore: 93, era: '2020s' },
  { id: 'vinicius', name: 'Vinícius Júnior', nationality: 'Brezilya', clubs: ['Flamengo', 'Real Madrid'], trophies: ['UCL', 'LaLiga'], managers: ['Zinedine Zidane', 'Carlo Ancelotti'], tags: ['2020ler'], position: 'FWD', popularityScore: 94, era: '2020s' },
  { id: 'modric', name: 'Luka Modrić', nationality: 'Hırvatistan', clubs: ['Dinamo Zagreb', 'Tottenham', 'Real Madrid'], trophies: ['UCL', 'BallonDor', 'LaLiga'], managers: ['José Mourinho', 'Carlo Ancelotti', 'Zinedine Zidane'], tags: ['100+MilliMac', 'Kaptan'], position: 'MID', popularityScore: 93, era: '2010s' },
  { id: 'kroos', name: 'Toni Kroos', nationality: 'Almanya', clubs: ['Bayern Münih', 'Bayer Leverkusen', 'Real Madrid'], trophies: ['UCL', 'WorldCup', 'LaLiga', 'Bundesliga'], managers: ['Pep Guardiola', 'Carlo Ancelotti', 'Zinedine Zidane'], tags: ['100+MilliMac'], position: 'MID', popularityScore: 90, era: '2010s' },
  { id: 'benzema', name: 'Karim Benzema', nationality: 'Fransa', clubs: ['Lyon', 'Real Madrid', 'Al-Ittihad'], trophies: ['UCL', 'BallonDor', 'LaLiga', 'Ligue1'], managers: ['José Mourinho', 'Carlo Ancelotti', 'Zinedine Zidane'], tags: ['2000ler', 'Kaptan'], position: 'FWD', popularityScore: 92, era: '2010s' },
  { id: 'lewandowski', name: 'Robert Lewandowski', nationality: 'Polonya', clubs: ['Borussia Dortmund', 'Bayern Münih', 'Barcelona'], trophies: ['UCL', 'LaLiga', 'Bundesliga'], managers: ['Jürgen Klopp', 'Pep Guardiola', 'Carlo Ancelotti', 'Xavi'], tags: ['100+MilliMac', 'Kaptan'], position: 'FWD', popularityScore: 93, era: '2010s' },
  { id: 'neymar', name: 'Neymar', nationality: 'Brezilya', clubs: ['Santos', 'Barcelona', 'PSG', 'Al-Hilal'], trophies: ['UCL', 'LaLiga', 'Ligue1'], managers: ['Luis Enrique'], tags: ['100+MilliMac', 'Kaptan'], position: 'FWD', popularityScore: 97, era: '2010s' },
  { id: 'suarez', name: 'Luis Suárez', nationality: 'Uruguay', clubs: ['Ajax', 'Liverpool', 'Barcelona', 'Atletico Madrid', 'Inter Miami'], trophies: ['UCL', 'CopaAmerica', 'LaLiga'], managers: ['Luis Enrique', 'Diego Simeone'], tags: ['100+MilliMac'], position: 'FWD', popularityScore: 91, era: '2010s' },
  { id: 'ibrahimovic', name: 'Zlatan Ibrahimović', nationality: 'İsveç', clubs: ['Ajax', 'Juventus', 'Inter', 'Barcelona', 'AC Milan', 'PSG', 'Man United'], trophies: ['LaLiga', 'SerieA', 'Ligue1', 'EuropaLeague'], managers: ['José Mourinho', 'Pep Guardiola', 'Carlo Ancelotti'], tags: ['100+MilliMac', '2000ler', 'Kaptan'], position: 'FWD', popularityScore: 94, era: '2010s' },
  { id: 'debruyne', name: 'Kevin De Bruyne', nationality: 'Belçika', clubs: ['Chelsea', 'Werder Bremen', 'Wolfsburg', 'Man City'], trophies: ['UCL', 'PremierLeague'], managers: ['José Mourinho', 'Pep Guardiola'], tags: ['100+MilliMac', 'Kaptan', '2020ler'], position: 'MID', popularityScore: 92, era: '2020s' },
  { id: 'salah', name: 'Mohamed Salah', nationality: 'Mısır', clubs: ['Chelsea', 'Fiorentina', 'Roma', 'Liverpool'], trophies: ['UCL', 'PremierLeague'], managers: ['José Mourinho', 'Jürgen Klopp'], tags: ['100+MilliMac', 'SolAyak', 'Kaptan', '2020ler'], position: 'FWD', popularityScore: 94, era: '2020s' },
  { id: 'vandijk', name: 'Virgil van Dijk', nationality: 'Hollanda', clubs: ['Celtic', 'Southampton', 'Liverpool'], trophies: ['UCL', 'PremierLeague'], managers: ['Jürgen Klopp'], tags: ['Kaptan', '2020ler'], position: 'DEF', popularityScore: 89, era: '2020s' },
  { id: 'rodri', name: 'Rodri', nationality: 'İspanya', clubs: ['Villarreal', 'Atletico Madrid', 'Man City'], trophies: ['UCL', 'Euro', 'BallonDor', 'PremierLeague'], managers: ['Diego Simeone', 'Pep Guardiola'], tags: ['2020ler'], position: 'MID', popularityScore: 90, era: '2020s' },
  { id: 'yamal', name: 'Lamine Yamal', nationality: 'İspanya', clubs: ['Barcelona'], trophies: ['Euro', 'LaLiga'], managers: ['Xavi'], tags: ['SolAyak', '2020ler'], position: 'FWD', popularityScore: 91, era: '2020s' },
  { id: 'pedri', name: 'Pedri', nationality: 'İspanya', clubs: ['Barcelona'], trophies: ['Euro', 'LaLiga'], managers: ['Xavi'], tags: ['2020ler'], position: 'MID', popularityScore: 86, era: '2020s' },
  { id: 'kane', name: 'Harry Kane', nationality: 'İngiltere', clubs: ['Tottenham', 'Bayern Münih'], trophies: ['Bundesliga'], managers: ['José Mourinho'], tags: ['100+MilliMac', 'Kaptan', '2020ler'], position: 'FWD', popularityScore: 91, era: '2020s' },
  { id: 'griezmann', name: 'Antoine Griezmann', nationality: 'Fransa', clubs: ['Real Sociedad', 'Atletico Madrid', 'Barcelona'], trophies: ['WorldCup', 'EuropaLeague'], managers: ['Diego Simeone'], tags: ['100+MilliMac', 'SolAyak'], position: 'FWD', popularityScore: 89, era: '2010s' },
  { id: 'kante', name: "N'Golo Kanté", nationality: 'Fransa', clubs: ['Leicester', 'Chelsea', 'Al-Ittihad'], trophies: ['WorldCup', 'UCL', 'PremierLeague', 'EuropaLeague'], managers: [], tags: ['2010s'], position: 'MID', popularityScore: 87, era: '2010s' },
  { id: 'ramos', name: 'Sergio Ramos', nationality: 'İspanya', clubs: ['Sevilla', 'Real Madrid', 'PSG'], trophies: ['UCL', 'WorldCup', 'Euro', 'LaLiga', 'Ligue1'], managers: ['José Mourinho', 'Carlo Ancelotti', 'Zinedine Zidane'], tags: ['100+MilliMac', '2000ler', 'Kaptan'], position: 'DEF', popularityScore: 92, era: '2010s' },
  { id: 'pique', name: 'Gerard Piqué', nationality: 'İspanya', clubs: ['Man United', 'Barcelona'], trophies: ['UCL', 'WorldCup', 'Euro', 'PremierLeague', 'LaLiga'], managers: ['Alex Ferguson', 'Pep Guardiola', 'Luis Enrique', 'Xavi'], tags: ['100+MilliMac', '2000ler'], position: 'DEF', popularityScore: 86, era: '2010s' },
  { id: 'iniesta', name: 'Andrés Iniesta', nationality: 'İspanya', clubs: ['Barcelona', 'Vissel Kobe'], trophies: ['UCL', 'WorldCup', 'Euro', 'LaLiga'], managers: ['Pep Guardiola', 'Luis Enrique'], tags: ['100+MilliMac', '2000ler', 'Kaptan'], position: 'MID', popularityScore: 92, era: '2010s' },
  { id: 'xavi', name: 'Xavi Hernández', nationality: 'İspanya', clubs: ['Barcelona', 'Al-Sadd'], trophies: ['UCL', 'WorldCup', 'Euro', 'LaLiga'], managers: ['Pep Guardiola', 'Luis Enrique'], tags: ['100+MilliMac', '2000ler', 'Kaptan'], position: 'MID', popularityScore: 91, era: '2010s' },
  { id: 'ronaldinho', name: 'Ronaldinho', nationality: 'Brezilya', clubs: ['PSG', 'Barcelona', 'AC Milan', 'Flamengo'], trophies: ['UCL', 'WorldCup', 'CopaAmerica', 'BallonDor', 'LaLiga', 'SerieA'], managers: ['Carlo Ancelotti'], tags: ['2000ler'], position: 'FWD', popularityScore: 96, era: '2000s' },
  { id: 'kaka', name: 'Kaká', nationality: 'Brezilya', clubs: ['AC Milan', 'Real Madrid'], trophies: ['UCL', 'WorldCup', 'BallonDor', 'SerieA', 'LaLiga'], managers: ['Carlo Ancelotti', 'José Mourinho'], tags: ['2000ler'], position: 'MID', popularityScore: 90, era: '2000s' },
  { id: 'ronaldo9', name: 'Ronaldo Nazário', nationality: 'Brezilya', clubs: ['PSV', 'Barcelona', 'Inter', 'Real Madrid', 'AC Milan'], trophies: ['WorldCup', 'CopaAmerica', 'BallonDor', 'LaLiga', 'EuropaLeague'], managers: ['Carlo Ancelotti'], tags: ['2000ler'], position: 'FWD', popularityScore: 95, era: '2000s' },
  { id: 'zidane', name: 'Zinedine Zidane', nationality: 'Fransa', clubs: ['Bordeaux', 'Juventus', 'Real Madrid'], trophies: ['UCL', 'WorldCup', 'Euro', 'BallonDor', 'LaLiga', 'SerieA'], managers: ['Carlo Ancelotti'], tags: ['100+MilliMac', '2000ler', 'Kaptan'], position: 'MID', popularityScore: 95, era: '2000s' },
  { id: 'henry', name: 'Thierry Henry', nationality: 'Fransa', clubs: ['Monaco', 'Juventus', 'Arsenal', 'Barcelona'], trophies: ['UCL', 'WorldCup', 'Euro', 'PremierLeague', 'LaLiga'], managers: ['Arsène Wenger', 'Pep Guardiola', 'Carlo Ancelotti'], tags: ['100+MilliMac', '2000ler', 'Kaptan'], position: 'FWD', popularityScore: 92, era: '2000s' },
  { id: 'rooney', name: 'Wayne Rooney', nationality: 'İngiltere', clubs: ['Everton', 'Man United'], trophies: ['UCL', 'PremierLeague', 'EuropaLeague'], managers: ['Alex Ferguson', 'José Mourinho'], tags: ['100+MilliMac', '2000ler', 'Kaptan'], position: 'FWD', popularityScore: 90, era: '2000s' },
  { id: 'gerrard', name: 'Steven Gerrard', nationality: 'İngiltere', clubs: ['Liverpool'], trophies: ['UCL', 'EuropaLeague'], managers: [], tags: ['100+MilliMac', '2000ler', 'Kaptan'], position: 'MID', popularityScore: 88, era: '2000s' },
  { id: 'lampard', name: 'Frank Lampard', nationality: 'İngiltere', clubs: ['West Ham', 'Chelsea', 'Man City'], trophies: ['UCL', 'PremierLeague', 'EuropaLeague'], managers: ['José Mourinho', 'Carlo Ancelotti'], tags: ['100+MilliMac', '2000ler', 'Kaptan'], position: 'MID', popularityScore: 87, era: '2000s' },
  { id: 'buffon', name: 'Gianluigi Buffon', nationality: 'İtalya', clubs: ['Parma', 'Juventus', 'PSG'], trophies: ['WorldCup', 'SerieA', 'Ligue1', 'EuropaLeague'], managers: ['Carlo Ancelotti'], tags: ['100+MilliMac', '2000ler', 'Kaptan'], position: 'GK', popularityScore: 90, era: '2000s' },
  { id: 'neuer', name: 'Manuel Neuer', nationality: 'Almanya', clubs: ['Schalke', 'Bayern Münih'], trophies: ['UCL', 'WorldCup', 'Bundesliga'], managers: ['Pep Guardiola', 'Carlo Ancelotti'], tags: ['100+MilliMac', 'Kaptan'], position: 'GK', popularityScore: 90, era: '2010s' },
  { id: 'courtois', name: 'Thibaut Courtois', nationality: 'Belçika', clubs: ['Atletico Madrid', 'Chelsea', 'Real Madrid'], trophies: ['UCL', 'PremierLeague', 'LaLiga', 'EuropaLeague'], managers: ['Diego Simeone', 'José Mourinho', 'Carlo Ancelotti', 'Zinedine Zidane'], tags: ['100+MilliMac', 'SolAyak'], position: 'GK', popularityScore: 86, era: '2020s' },
  { id: 'casillas', name: 'Iker Casillas', nationality: 'İspanya', clubs: ['Real Madrid', 'Porto'], trophies: ['UCL', 'WorldCup', 'Euro', 'LaLiga'], managers: ['José Mourinho', 'Carlo Ancelotti'], tags: ['100+MilliMac', 'SolAyak', '2000ler', 'Kaptan'], position: 'GK', popularityScore: 89, era: '2000s' },
  { id: 'maldini', name: 'Paolo Maldini', nationality: 'İtalya', clubs: ['AC Milan'], trophies: ['UCL', 'SerieA'], managers: ['Carlo Ancelotti', 'Fatih Terim'], tags: ['100+MilliMac', '2000ler', 'Kaptan'], position: 'DEF', popularityScore: 90, era: '90s' },
  { id: 'pirlo', name: 'Andrea Pirlo', nationality: 'İtalya', clubs: ['Brescia', 'Inter', 'AC Milan', 'Juventus'], trophies: ['UCL', 'WorldCup', 'SerieA'], managers: ['Carlo Ancelotti'], tags: ['100+MilliMac', '2000ler'], position: 'MID', popularityScore: 89, era: '2000s' },
  { id: 'bale', name: 'Gareth Bale', nationality: 'Galler', clubs: ['Southampton', 'Tottenham', 'Real Madrid'], trophies: ['UCL', 'LaLiga'], managers: ['Carlo Ancelotti', 'Zinedine Zidane', 'José Mourinho'], tags: ['100+MilliMac', 'SolAyak', 'Kaptan'], position: 'FWD', popularityScore: 87, era: '2010s' },
  { id: 'hazard', name: 'Eden Hazard', nationality: 'Belçika', clubs: ['Lille', 'Chelsea', 'Real Madrid'], trophies: ['UCL', 'PremierLeague', 'LaLiga', 'Ligue1', 'EuropaLeague'], managers: ['José Mourinho', 'Carlo Ancelotti', 'Zinedine Zidane'], tags: ['100+MilliMac', 'Kaptan'], position: 'FWD', popularityScore: 88, era: '2010s' },
  { id: 'dimaria', name: 'Ángel Di María', nationality: 'Arjantin', clubs: ['Benfica', 'Real Madrid', 'Man United', 'PSG', 'Juventus'], trophies: ['UCL', 'WorldCup', 'CopaAmerica', 'LaLiga', 'Ligue1'], managers: ['José Mourinho', 'Carlo Ancelotti'], tags: ['100+MilliMac', 'SolAyak'], position: 'MID', popularityScore: 89, era: '2010s' },
  { id: 'robben', name: 'Arjen Robben', nationality: 'Hollanda', clubs: ['PSV', 'Chelsea', 'Real Madrid', 'Bayern Münih'], trophies: ['UCL', 'PremierLeague', 'LaLiga', 'Bundesliga'], managers: ['José Mourinho', 'Pep Guardiola', 'Carlo Ancelotti'], tags: ['SolAyak', '2000ler', 'Kaptan'], position: 'FWD', popularityScore: 88, era: '2010s' },
  { id: 'ribery', name: 'Franck Ribéry', nationality: 'Fransa', clubs: ['Galatasaray', 'Marsilya', 'Bayern Münih', 'Fiorentina'], trophies: ['UCL', 'Bundesliga'], managers: ['Pep Guardiola', 'Carlo Ancelotti'], tags: ['2000ler'], position: 'MID', popularityScore: 85, era: '2010s' },
  { id: 'etoo', name: "Samuel Eto'o", nationality: 'Kamerun', clubs: ['Real Madrid', 'Barcelona', 'Inter', 'Chelsea'], trophies: ['UCL', 'LaLiga', 'SerieA'], managers: ['Pep Guardiola', 'José Mourinho'], tags: ['100+MilliMac', '2000ler', 'Kaptan'], position: 'FWD', popularityScore: 86, era: '2000s' },
  { id: 'beckham', name: 'David Beckham', nationality: 'İngiltere', clubs: ['Man United', 'Real Madrid', 'AC Milan', 'PSG'], trophies: ['UCL', 'PremierLeague', 'LaLiga', 'Ligue1'], managers: ['Alex Ferguson', 'Carlo Ancelotti'], tags: ['100+MilliMac', '2000ler', 'Kaptan'], position: 'MID', popularityScore: 94, era: '2000s' },
  { id: 'lautaro', name: 'Lautaro Martínez', nationality: 'Arjantin', clubs: ['Inter'], trophies: ['WorldCup', 'CopaAmerica', 'SerieA'], managers: [], tags: ['Kaptan', '2020ler'], position: 'FWD', popularityScore: 84, era: '2020s' },
  { id: 'alvarez', name: 'Julián Álvarez', nationality: 'Arjantin', clubs: ['Man City', 'Atletico Madrid'], trophies: ['WorldCup', 'CopaAmerica', 'UCL', 'PremierLeague'], managers: ['Pep Guardiola', 'Diego Simeone'], tags: ['2020ler'], position: 'FWD', popularityScore: 84, era: '2020s' },
  { id: 'son', name: 'Son Heung-min', nationality: 'Güney Kore', clubs: ['Hamburg', 'Bayer Leverkusen', 'Tottenham'], trophies: [], managers: ['José Mourinho'], tags: ['100+MilliMac', 'Kaptan', '2020ler'], position: 'FWD', popularityScore: 87, era: '2020s' },
  { id: 'mane', name: 'Sadio Mané', nationality: 'Senegal', clubs: ['Salzburg', 'Southampton', 'Liverpool', 'Bayern Münih', 'Al-Nassr'], trophies: ['UCL', 'PremierLeague', 'Bundesliga'], managers: ['Jürgen Klopp'], tags: ['100+MilliMac'], position: 'FWD', popularityScore: 85, era: '2010s' },
];

const CRITERIA = [
  { id: 'c_rm', type: 'club', value: 'Real Madrid', label: 'Real Madrid', badge: '👑', difficulty: 1, packs: ['avrupa', 'ucl', '2000s'] },
  { id: 'c_bar', type: 'club', value: 'Barcelona', label: 'Barcelona', badge: '🔵', difficulty: 1, packs: ['avrupa', 'ucl', '2000s'] },
  { id: 'c_gs', type: 'club', value: 'Galatasaray', label: 'Galatasaray', badge: '🦁', difficulty: 1, packs: ['superlig', '2000s'] },
  { id: 'c_fb', type: 'club', value: 'Fenerbahçe', label: 'Fenerbahçe', badge: '🐤', difficulty: 1, packs: ['superlig', '2000s'] },
  { id: 'c_bjk', type: 'club', value: 'Beşiktaş', label: 'Beşiktaş', badge: '🦅', difficulty: 2, packs: ['superlig'] },
  { id: 'c_int', type: 'club', value: 'Inter', label: 'Inter', badge: '🐍', difficulty: 1, packs: ['avrupa', 'ucl', '2000s'] },
  { id: 'c_mil', type: 'club', value: 'AC Milan', label: 'AC Milan', badge: '🔴', difficulty: 2, packs: ['avrupa', 'ucl', '2000s'] },
  { id: 'c_juv', type: 'club', value: 'Juventus', label: 'Juventus', badge: '🦓', difficulty: 2, packs: ['avrupa', 'ucl', '2000s'] },
  { id: 'c_che', type: 'club', value: 'Chelsea', label: 'Chelsea', badge: '💙', difficulty: 1, packs: ['avrupa', 'ucl', '2000s'] },
  { id: 'c_liv', type: 'club', value: 'Liverpool', label: 'Liverpool', badge: '🔥', difficulty: 2, packs: ['avrupa', 'ucl', '2000s'] },
  { id: 'c_mu', type: 'club', value: 'Man United', label: 'Man. United', badge: '😈', difficulty: 2, packs: ['avrupa', 'ucl', '2000s'] },
  { id: 'c_mc', type: 'club', value: 'Man City', label: 'Man. City', badge: '🩵', difficulty: 2, packs: ['avrupa', 'ucl'] },
  { id: 'c_psg', type: 'club', value: 'PSG', label: 'PSG', badge: '🗼', difficulty: 1, packs: ['avrupa', 'ucl'] },
  { id: 'c_bay', type: 'club', value: 'Bayern Münih', label: 'Bayern Münih', badge: '🍺', difficulty: 2, packs: ['avrupa', 'ucl'] },
  { id: 'c_ars', type: 'club', value: 'Arsenal', label: 'Arsenal', badge: '🎯', difficulty: 2, packs: ['avrupa', '2000s'] },
  { id: 'c_atm', type: 'club', value: 'Atletico Madrid', label: 'Atlético', badge: '🛡️', difficulty: 2, packs: ['avrupa', 'ucl'] },

  { id: 'n_tr', type: 'nationality', value: 'Türkiye', label: 'Türkiye', badge: '🇹🇷', difficulty: 1, packs: ['milli', 'superlig'] },
  { id: 'n_br', type: 'nationality', value: 'Brezilya', label: 'Brezilya', badge: '🇧🇷', difficulty: 1, packs: ['milli', '2000s'] },
  { id: 'n_es', type: 'nationality', value: 'İspanya', label: 'İspanya', badge: '🇪🇸', difficulty: 1, packs: ['milli', 'ucl'] },
  { id: 'n_fr', type: 'nationality', value: 'Fransa', label: 'Fransa', badge: '🇫🇷', difficulty: 1, packs: ['milli', '2000s'] },
  { id: 'n_de', type: 'nationality', value: 'Almanya', label: 'Almanya', badge: '🇩🇪', difficulty: 2, packs: ['milli', 'ucl'] },
  { id: 'n_ar', type: 'nationality', value: 'Arjantin', label: 'Arjantin', badge: '🇦🇷', difficulty: 2, packs: ['milli'] },
  { id: 'n_en', type: 'nationality', value: 'İngiltere', label: 'İngiltere', badge: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', difficulty: 2, packs: ['milli', 'avrupa'] },
  { id: 'n_pt', type: 'nationality', value: 'Portekiz', label: 'Portekiz', badge: '🇵🇹', difficulty: 2, packs: ['milli', 'superlig'] },

  { id: 't_ucl', type: 'trophy', value: 'UCL', label: 'Şamp. Ligi', badge: '🏆', difficulty: 1, packs: ['ucl', 'avrupa'] },
  { id: 't_wc', type: 'trophy', value: 'WorldCup', label: 'Dünya Kupası', badge: '🌍', difficulty: 1, packs: ['milli', '2000s'] },
  { id: 't_sl', type: 'trophy', value: 'SuperLig', label: 'Süper Lig', badge: '⭐', difficulty: 1, packs: ['superlig'] },
  { id: 't_ll', type: 'trophy', value: 'LaLiga', label: 'La Liga', badge: '🥇', difficulty: 1, packs: ['avrupa', 'ucl'] },
  { id: 't_pl', type: 'trophy', value: 'PremierLeague', label: 'Premier Lig', badge: '🦁', difficulty: 1, packs: ['avrupa', 'ucl'] },
  { id: 't_sa', type: 'trophy', value: 'SerieA', label: 'Serie A', badge: '🇮🇹', difficulty: 2, packs: ['avrupa', '2000s'] },
  { id: 't_uel', type: 'trophy', value: 'EuropaLeague', label: 'Avrupa Ligi', badge: '🏅', difficulty: 2, packs: ['avrupa', 'superlig', '2000s'] },
  { id: 't_euro', type: 'trophy', value: 'Euro', label: 'EURO Şamp.', badge: '🇪🇺', difficulty: 2, packs: ['milli'] },
  { id: 't_bdo', type: 'trophy', value: 'BallonDor', label: "Ballon d'Or", badge: '✨', difficulty: 3, packs: ['ucl', 'avrupa'] },
  { id: 't_bun', type: 'trophy', value: 'Bundesliga', label: 'Bundesliga', badge: '🇩🇪', difficulty: 2, packs: ['avrupa', 'ucl'] },

  { id: 'm_mou', type: 'manager', value: 'José Mourinho', label: 'J. Mourinho', badge: '📋', difficulty: 1, packs: ['avrupa', 'ucl', 'superlig'] },
  { id: 'm_anc', type: 'manager', value: 'Carlo Ancelotti', label: 'C. Ancelotti', badge: '🤨', difficulty: 1, packs: ['avrupa', 'ucl', '2000s'] },
  { id: 'm_pep', type: 'manager', value: 'Pep Guardiola', label: 'P. Guardiola', badge: '🧠', difficulty: 1, packs: ['avrupa', 'ucl'] },
  { id: 'm_ft', type: 'manager', value: 'Fatih Terim', label: 'Fatih Terim', badge: '🦅', difficulty: 1, packs: ['superlig'] },
  { id: 'm_ob', type: 'manager', value: 'Okan Buruk', label: 'Okan Buruk', badge: '📋', difficulty: 2, packs: ['superlig'] },
  { id: 'm_sg', type: 'manager', value: 'Şenol Güneş', label: 'Şenol Güneş', badge: '☀️', difficulty: 2, packs: ['superlig'] },
  { id: 'm_zz', type: 'manager', value: 'Zinedine Zidane', label: 'Z. Zidane', badge: '🎩', difficulty: 2, packs: ['ucl', 'avrupa'] },

  { id: 'g_100', type: 'tag', value: '100+MilliMac', label: '100+ Milli Maç', badge: '💯', difficulty: 1, packs: ['milli', 'ucl', '2000s'] },
  { id: 'g_left', type: 'tag', value: 'SolAyak', label: 'Sol Ayak', badge: '🦶', difficulty: 1, packs: ['avrupa', 'superlig', 'milli'] },
  { id: 'g_2000', type: 'tag', value: '2000ler', label: "2000'ler", badge: '📼', difficulty: 1, packs: ['2000s', 'avrupa'] },
  { id: 'g_cap', type: 'tag', value: 'Kaptan', label: 'Kaptan', badge: '©️', difficulty: 1, packs: ['avrupa', 'superlig', 'milli'] },
];

const THEMATIC_PACKS = [
  { id: 'superlig', name: 'Süper Lig Özel', desc: 'GS, FB, BJK, Fatih Terim, Okan Buruk & yıldızlar', icon: '🇹🇷', gradient: 'from-amber-500/20 to-red-500/10 border-amber-500/30' },
  { id: 'avrupa', name: 'Avrupa Devleri', desc: 'Real Madrid, Barça, Milan, Liverpool ve devler', icon: '🌍', gradient: 'from-blue-500/20 to-indigo-500/10 border-blue-500/30' },
  { id: '2000s', name: "2000'ler Nostalji", desc: 'Unutulmaz 2000ler ikonları ve efsaneleri', icon: '📼', gradient: 'from-purple-500/20 to-pink-500/10 border-purple-500/30' },
  { id: 'ucl', name: 'Şampiyonlar Ligi', desc: 'Devler Ligi kupasını kaldıran elit isimler', icon: '🏆', gradient: 'from-sky-500/20 to-cyan-500/10 border-sky-500/30' },
  { id: 'milli', name: 'Milli Takımlar', desc: 'Dünya Kupası, EURO, 100+ Milli Maç yıldızları', icon: '🏳️', gradient: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30' },
];

// Per-Mode Specific Rules Catalog (opened via small "Kurallar" button inside each mode)
const MODE_RULES = {
  online: {
    title: 'Online Oda Kuralları',
    items: [
      'Oda kodunu arkadaşlarınla veya grup sohbetinde paylaş; herkes aynı anda birebir aynı tablo ve futbolcu sırasıyla yarışır.',
      'Her futbolcu için 5 saniye karar süren vardır; 5 saniyede hamle yapmazsan otomatik sonraki futbolcuya geçer.',
      'İstediğin zaman üstteki Çıkış butonuna basıp onaylayarak oyundan ayrılabilirsin.',
      'Doğru ve yanlışlar maç içinde gizlidir. Yanlış koyduğun karenin kriterine uyan başka futbolcu bir daha desteden gelmez.',
      'Oyun sonunda tüm oda üyeleri canlı sıralanır; 1. övülür, diğerleri esprili şekilde gömülür!',
    ],
  },
  daily: {
    title: 'Günün Tablosu Kuralları',
    items: [
      'Her gün 00:00’da tüm online oyunculara birebir aynı 4x4 tablo ve aynı futbolcu sırası gelir.',
      'Her futbolcu için 5 saniye geri sayım vardır; süre biterse otomatik sonraki futbolcuya geçilir.',
      'İstediğin zaman Çıkış butonuna basıp onaylayarak maçtan çıkabilirsin.',
      'Doğru/yanlış maç sonunda açıklanır. Yanlış koyduğun karenin kriterine uyan futbolcu devamında gelmez.',
      'Skorun anında canlı online günlük sıralamaya kaydedilir.',
    ],
  },
  classic: {
    title: 'Serbest Mod Kuralları',
    items: [
      '3x3 Hızlı veya 4x4 Standart ızgarada Kolay, Orta veya Zor seviyede yarış.',
      'Ekrana gelen her futbolcuyu 5 saniye içinde uygun kareye yerleştir veya pas geç; süre dolarsa otomatik atlar.',
      'İstediğin zaman üstteki Çıkış butonuna basıp onaylayarak oyundan çıkabilirsin.',
      'Yanlış yerleştirdiğin karenin kriterine uyan futbolcular kalan desteden otomatik temizlenir.',
      'Doğru +100, Seri Çarpanı (x1.2–x2.0), Bingo +300 ve Nadirlik bonusu kazanırsın.',
    ],
  },
  pack: {
    title: 'Tematik Paket Kuralları',
    items: [
      'Seçtiğin temaya (Süper Lig, Avrupa Devleri, 2000’ler, UCL, Milli Takımlar) özel kriterler gelir.',
      'Her futbolcu için 5 saniye seçim süren vardır; süre dolduğunda otomatik sonraki isme geçer.',
      'Doğru/yanlış bilgisi oyun sonuna kadar gizli kalır; istersen onaylayarak oyundan çıkabilirsin.',
      'Yanlış cevap verilen karenin kriteriyle eşleşen futbolcular kalan desteden elenir.',
    ],
  },
  duel: {
    title: 'Düello Modu Kuralları',
    items: [
      'Bot’a karşı veya aynı cihazda 2–4 kişi ortak 4x4 tabloda sırayla hamle yapar.',
      'Her futbolcu için 5 saniye süren vardır; 5 saniyede seçemezsen otomatik sıradaki futbolcuya ve rakibe geçer.',
      'Doldurulan kare kilitlenir; doğru/yanlış sonuçları maç bittiğinde tek seferde açıklanır.',
      'İstediğin zaman Çıkış butonuna basıp onaylayarak düellodan çıkabilirsin.',
    ],
  },
};

// ============================================================================
// 2. PRAISES (#1) & ROASTS (2., 3., LAST)
// ============================================================================
const WINNER_PRAISES = [
  '{name}, Pep Guardiola seni aramış, taktik tahtasını sana emanet ediyormuş!',
  '{name}, bu futbol zekasıyla VAR odasında tek başına üç maç yönetirsin!',
  '{name}, halı sahada topu ayağına alınca rakipler şimdiden formasını katlıyor!',
  '{name}, UEFA Pro Lisans kargoya verilmiş, kapıyı aç!',
  '{name}, Transfermarkt senin futbol bilgini görünce sunucuları kapattı!',
  '{name}, bu skorla Şampiyonlar Ligi müziği telefonun çaldığında otomatik başlar!',
  '{name}, kafanın içi resmen canlı futbol ansiklopedisi, helal olsun!',
  '{name}, Mourinho bile bu performansın önünde ceketini ilikler!',
  '{name}, 90+4’te röveşata ile gelen galibiyet gibi tertemiz bir birincilik!',
  '{name}, sen bu masanın tartışmasız teknik direktörüsün!',
  '{name}, Ballon d’Or jürisi seni arıyor, oy kullanman lazımmış!',
  '{name}, rakiplerine sahayı dar ettin, resmen tek kale maç oynadın!',
];

const SECOND_PLACE_ROASTS = [
  '{name}, ikincilik de iyidir ama 90+5’te direkte patlayan şut gibi iç yakar!',
  '{name}, neredeyse oluyordu ama "neredeyse" ile kupa vermiyorlar maalesef!',
  '{name}, finalde penaltı kaçıran yıldız gibi kaldın, geçmiş olsun!',
  '{name}, bir adım daha atsan şampiyon olacaktın ama kondisyon 80’de bitti!',
  '{name}, ikinci olmak güzel ama birinciye çay ısmarlama sırası sende!',
];

const MID_PACK_ROASTS = [
  '{name}, ofsayt kuralını hâlâ internetten bakarak mı çözüyorsun?',
  '{name}, senin taktik tahtan ters dönmüş, kendi kalene şut çekiyorsun!',
  '{name}, futbol bilgin PES 2013’te Roberto Carlos’u forvete koymaktan ibaret gibi...',
  '{name}, maçı galiba radyo parazitinden takip etmişsin!',
  '{name}, bu performansla ancak hazırlık maçında 88’de oyuna girersin!',
  '{name}, bazı isimleri tamamen gözünü kapatıp sallamışsın gibi duruyor!',
];

const LAST_PLACE_ROASTS = [
  '{name}, bu performansla bırak Şampiyonlar Ligi’ni, mahalle maçında kaleye bile geçemezsin!',
  '{name}, bu skorla kulübede su şişesi dağıtmak bile riskli!',
  '{name}, topu görsen karpuz sanıp bıçak isteyeceksin gibi bir maç oldu!',
  '{name}, acilen 2 haftalık yoğun futbol özet kampına alınman lazım!',
  '{name}, sen bu oyunu herhalde basketbol kurallarıyla oynadın!',
  '{name}, taraftarlar şimdiden "yönetim istifa" pankartı açtı!',
];

function getPraiseForWinner(name, seedNum = 0) {
  const idx = Math.abs(seedNum + name.length * 7) % WINNER_PRAISES.length;
  return WINNER_PRAISES[idx].replace('{name}', name);
}

function getRoastForRank(name, rankIdx, totalPlayers, usedSet, seedNum = 0) {
  let pool = MID_PACK_ROASTS;
  if (rankIdx === 1) pool = SECOND_PLACE_ROASTS;
  else if (rankIdx === totalPlayers - 1) pool = LAST_PLACE_ROASTS;

  for (let offset = 0; offset < pool.length; offset++) {
    const candidate = pool[Math.abs(seedNum + rankIdx * 5 + offset) % pool.length];
    if (!usedSet.has(candidate)) {
      usedSet.add(candidate);
      return candidate.replace('{name}', name);
    }
  }
  return pool[0].replace('{name}', name);
}

const FALLBACK_RIVALS = ['Kaan', 'Efe', 'Zeynep', 'Mert', 'Emre', 'Selin'];
const PLAYER_COLORS = ['#10B981', '#38BDF8', '#F59E0B', '#EC4899', '#A855F7', '#F97316'];

const RANKS = [
  { name: 'Amatör', min: 0, color: '#9CA3AF' },
  { name: '2. Lig', min: 2500, color: '#38BDF8' },
  { name: 'Süper Lig', min: 7500, color: '#10B981' },
  { name: 'Avrupa Ligi', min: 15000, color: '#F97316' },
  { name: 'Şampiyonlar Ligi Efsanesi', min: 30000, color: '#F59E0B' },
];

const ACHIEVEMENTS_DEF = [
  { id: 'flawless', title: 'Kusursuz Maç', desc: '0 hata ve 0 jokerle 16/16 Tam Tablo', icon: '💎' },
  { id: 'speed_demon', title: 'Hız Şeytanı', desc: '60 saniyenin altında 16/16 Tam Tablo', icon: '⚡' },
  { id: 'superlig_guru', title: 'Süper Lig Gurusu', desc: 'Süper Lig paketinde 3 kez Tam Tablo', icon: '🇹🇷' },
  { id: 'weekly_streak', title: 'Haftalık Disiplin', desc: '7 gün üst üste Günün Tablosu tamamlama', icon: '🔥' },
  { id: 'hidden_gem', title: 'Gizli Cevher', desc: 'Nadirlik skoru 80+ olan 10 oyuncu yerleştirme', icon: '🌟' },
];

// ============================================================================
// 3. SOUND & HAPTIC ENGINE
// ============================================================================
let audioCtx = null;
function getAudioCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

function playSound(type, enabled) {
  if (!enabled) return;
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'neutral') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.05);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === 'tick') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(680, now);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (type === 'skip') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.06);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (type === 'reveal') {
      [440, 554.37, 659.25, 880].forEach((f, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, now + idx * 0.09);
        g.gain.setValueAtTime(0.11, now + idx * 0.09);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.32);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(now + idx * 0.09);
        o.stop(now + idx * 0.09 + 0.34);
      });
    }
  } catch {}
}

function vibrate(pattern, enabled) {
  if (!enabled) return;
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(pattern);
  } catch {}
}

// ============================================================================
// 4. CORE GAME ENGINE
// ============================================================================
function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 5; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleRng(arr, rng = Math.random) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function copyTextToClipboard(text) {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function formatClockTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function matchesCriterion(player, criterion) {
  if (!player || !criterion) return false;
  switch (criterion.type) {
    case 'club': return player.clubs.includes(criterion.value);
    case 'nationality': return player.nationality === criterion.value;
    case 'trophy': return player.trophies.includes(criterion.value);
    case 'manager': return player.managers.includes(criterion.value);
    case 'tag': return player.tags.includes(criterion.value);
    default: return false;
  }
}

function getRarityBonus(player) {
  return Math.max(0, Math.round((100 - player.popularityScore) * 2));
}

function getComboMult(streak) {
  if (streak >= 8) return 2.0;
  if (streak >= 5) return 1.5;
  if (streak >= 3) return 1.2;
  return 1.0;
}

function hasPerfectMatching(cells, deck) {
  const adj = cells.map((cell) =>
    deck.map((p, idx) => (matchesCriterion(p, cell) ? idx : -1)).filter((idx) => idx !== -1)
  );
  const matchR = new Array(deck.length).fill(-1);
  function bpm(u, seen) {
    for (const v of adj[u]) {
      if (!seen[v]) {
        seen[v] = true;
        if (matchR[v] < 0 || bpm(matchR[v], seen)) {
          matchR[v] = u;
          return true;
        }
      }
    }
    return false;
  }
  let matched = 0;
  for (let u = 0; u < cells.length; u++) {
    if (bpm(u, new Array(deck.length).fill(false))) matched++;
  }
  return matched === cells.length;
}

function generateSolvableBoardAndDeck({ size = 4, difficulty = 'orta', packId = null, seedStr = null }) {
  const rng = seedStr ? mulberry32(hashString(seedStr)) : Math.random;
  const totalCells = size * size;
  const deckTarget = size === 4 ? 38 : 24;

  let pool = [...CRITERIA];
  if (packId) {
    const packC = CRITERIA.filter((c) => c.packs && c.packs.includes(packId));
    const rest = CRITERIA.filter((c) => !packC.includes(c));
    pool = packC.length >= totalCells ? packC : [...packC, ...rest];
  } else if (difficulty === 'kolay') {
    pool = CRITERIA.filter((c) => c.difficulty <= 2);
  } else if (difficulty === 'zor') {
    pool = [...CRITERIA].sort((a, b) => b.difficulty - a.difficulty);
  }

  const validPool = pool.filter((c) => PLAYERS.filter((p) => matchesCriterion(p, c)).length >= 4);

  for (let attempt = 0; attempt < 40; attempt++) {
    const selectedCriteria = shuffleRng(validPool, rng).slice(0, totalCells);
    if (selectedCriteria.length < totalCells) continue;

    const deckIds = new Set();
    const deck = [];
    const shuffledPlayers = shuffleRng(PLAYERS, rng);

    let feasible = true;
    for (const cell of selectedCriteria) {
      const existing = deck.filter((p) => matchesCriterion(p, cell)).length;
      const needed = Math.max(0, 2 - existing);
      if (needed > 0) {
        const cands = shuffledPlayers.filter((p) => !deckIds.has(p.id) && matchesCriterion(p, cell));
        if (cands.length < needed) { feasible = false; break; }
        for (let i = 0; i < needed; i++) {
          deck.push(cands[i]);
          deckIds.add(cands[i].id);
        }
      }
    }
    if (!feasible || deck.length > deckTarget) continue;

    const restPlayers = shuffledPlayers.filter((p) => !deckIds.has(p.id));
    for (const p of restPlayers) {
      if (deck.length >= deckTarget) break;
      if (selectedCriteria.some((c) => matchesCriterion(p, c))) {
        deck.push(p);
        deckIds.add(p.id);
      }
    }
    for (const p of restPlayers) {
      if (deck.length >= deckTarget) break;
      if (!deckIds.has(p.id)) {
        deck.push(p);
        deckIds.add(p.id);
      }
    }

    if (hasPerfectMatching(selectedCriteria, deck)) {
      return {
        board: selectedCriteria.map((criterion, index) => ({
          index,
          criterion,
          player: null,
          isCorrect: null,
          placedBy: null,
          timeSpent: 0,
          rarityPoints: 0,
          usedJoker: false,
        })),
        deck: shuffleRng(deck, rng),
      };
    }
  }

  const fallbackC = validPool.slice(0, totalCells);
  return {
    board: fallbackC.map((criterion, index) => ({
      index, criterion, player: null, isCorrect: null, placedBy: null, timeSpent: 0, rarityPoints: 0, usedJoker: false,
    })),
    deck: shuffleRng(PLAYERS, rng).slice(0, deckTarget),
  };
}

// Wrong-answer deck filter: prevents any future footballer from matching a wrongly-filled cell's criterion
function filterDeckAfterWrongPlacement(currentDeck, nextIndex, wronglyFilledCriteria, updatedBoard) {
  const past = currentDeck.slice(0, nextIndex);
  const upcoming = currentDeck.slice(nextIndex);

  const keptUpcoming = upcoming.filter(
    (p) => !wronglyFilledCriteria.some((crit) => matchesCriterion(p, crit))
  );
  const removedCount = upcoming.length - keptUpcoming.length;
  if (removedCount === 0) return currentDeck;

  const usedIds = new Set([...past.map((p) => p.id), ...keptUpcoming.map((p) => p.id)]);
  const emptyCriteria = updatedBoard.filter((c) => !c.player).map((c) => c.criterion);

  const eligiblePool = PLAYERS.filter(
    (p) => !usedIds.has(p.id) && !wronglyFilledCriteria.some((crit) => matchesCriterion(p, crit))
  );

  const matchingEmpty = shuffleRng(eligiblePool.filter((p) => emptyCriteria.some((c) => matchesCriterion(p, c))));
  const nonMatching = shuffleRng(eligiblePool.filter((p) => !emptyCriteria.some((c) => matchesCriterion(p, c))));
  const replacements = [...matchingEmpty, ...nonMatching].slice(0, removedCount);

  return [...past, ...shuffleRng([...keptUpcoming, ...replacements])];
}

function getBingoLines(size) {
  const lines = [];
  for (let r = 0; r < size; r++) {
    const row = [];
    for (let c = 0; c < size; c++) row.push(r * size + c);
    lines.push(row);
  }
  for (let c = 0; c < size; c++) {
    const col = [];
    for (let r = 0; r < size; r++) col.push(r * size + c);
    lines.push(col);
  }
  const d1 = [], d2 = [];
  for (let i = 0; i < size; i++) {
    d1.push(i * size + i);
    d2.push(i * size + (size - 1 - i));
  }
  lines.push(d1, d2);
  return lines;
}

// ============================================================================
// 5. DEFAULT PROFILE & HELPERS
// ============================================================================
const DEFAULT_PROFILE = {
  playerName: 'Oyuncu',
  totalGames: 0,
  fullHouses: 0,
  totalCorrect: 0,
  totalMistakes: 0,
  highScore: 0,
  careerPoints: 0,
  currentStreak: 0,
  bestStreak: 0,
  lastDailyDate: null,
  dailyResults: {},
  superLigFullHouses: 0,
  rarePicks80Plus: 0,
  achievements: [],
  settings: { sound: true, haptics: true },
};

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getRank(pts) {
  let cur = RANKS[0], next = RANKS[1];
  for (let i = 0; i < RANKS.length; i++) {
    if (pts >= RANKS[i].min) { cur = RANKS[i]; next = RANKS[i + 1] || null; }
  }
  return { cur, next };
}

// ============================================================================
// 6. CONFETTI OVERLAY
// ============================================================================
function ConfettiOverlay({ trigger }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    if (!trigger) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
    canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
    const colors = ['#10B981', '#F59E0B', '#6366F1', '#38BDF8', '#F3F4F6'];
    const parts = Array.from({ length: 65 }, () => ({
      x: canvas.width / 2 + (Math.random() - 0.5) * 140,
      y: canvas.height * 0.25,
      vx: (Math.random() - 0.5) * 11,
      vy: (Math.random() - 0.85) * 12 - 3,
      sz: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * 360,
      vr: (Math.random() - 0.5) * 12,
      life: 1,
    }));
    let raf;
    const step = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      parts.forEach((p) => {
        if (p.life <= 0) return;
        alive = true;
        p.x += p.vx; p.y += p.vy; p.vy += 0.34; p.rot += p.vr; p.life -= 0.017;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.sz / 2, -p.sz / 2, p.sz, p.sz * 0.6);
        ctx.restore();
      });
      if (alive) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [trigger]);
  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-50" />;
}

// ============================================================================
// 7. ERROR BOUNDARY & DESKTOP GATE
// ============================================================================
class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message ? String(error.message) : 'Beklenmeyen bir hata oluştu.' };
  }
  componentDidCatch(error) {
    console.error('Futbol Gurme ErrorBoundary:', error);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0D0F12] text-[#F3F4F6] flex items-center justify-center p-6">
          <div className="max-w-sm w-full bg-[#161920] border border-white/[0.08] rounded-3xl p-6 text-center space-y-4">
            <div className="text-3xl">⚽</div>
            <h2 className="text-lg font-extrabold">Bir Hata Oluştu</h2>
            <p className="text-xs text-[#9CA3AF]">{this.state.message}</p>
            <button
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="w-full py-3 rounded-xl bg-emerald-500 text-black font-extrabold text-sm"
            >
              Oyunu Yeniden Başlat
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function DesktopGate({ onEnablePreview }) {
  return (
    <div className="min-h-screen bg-[#0D0F12] text-[#F3F4F6] flex items-center justify-center p-6">
      <div className="max-w-sm w-full bg-[#161920] border border-white/[0.08] rounded-3xl p-8 text-center space-y-6 shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-indigo-500/20 border border-white/10 flex items-center justify-center mx-auto">
          <Smartphone className="w-8 h-8 text-emerald-400" />
        </div>
        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
            Online Mobil Web Oyunu
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight">Futbol Gurme</h1>
          <p className="text-sm text-[#9CA3AF] leading-relaxed">
            Bu oyun sadece telefondan web tarayıcısı üzerinden online oynanmak üzere tasarlanmıştır.
          </p>
        </div>
        <div className="pt-2 border-t border-white/[0.08]">
          <button
            onClick={onEnablePreview}
            className="w-full py-2.5 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.08] text-xs font-medium text-[#9CA3AF] hover:text-white transition"
          >
            Mobil Önizleme Çerçevesinde Aç (390px)
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 8. MAIN ONLINE MOBILE APPLICATION
// ============================================================================
function MobileBingoApp() {
  // --- Auth & Online Cloud State ---
  const [user, setUser] = useState(null);
  const [isOnlineReady, setIsOnlineReady] = useState(false);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [onlineScores, setOnlineScores] = useState([]);
  const [allRooms, setAllRooms] = useState([]);
  const [activeRoomCode, setActiveRoomCode] = useState(null);
  const [activeRoom, setActiveRoom] = useState(null);

  // --- Groups & Live Chat State ---
  const [allGroups, setAllGroups] = useState([]);
  const [allGroupMessages, setAllGroupMessages] = useState([]);
  const [activeGroupCode, setActiveGroupCode] = useState(null);
  const [newGroupName, setNewGroupName] = useState('');
  const [joinGroupCodeInput, setJoinGroupCodeInput] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [groupGamePackId, setGroupGamePackId] = useState('');
  const [roomTargetGroupCode, setRoomTargetGroupCode] = useState('');

  // --- Navigation & UI Modals ---
  const [navTab, setNavTab] = useState('play'); // 'play' | 'groups' | 'profile'
  const [screen, setScreen] = useState('home'); // 'home' | 'group_chat' | 'lobby' | 'game' | 'summary'
  const [toast, setToast] = useState(null);
  const [confettiCount, setConfettiCount] = useState(0);
  const [rulesModalMode, setRulesModalMode] = useState(null); // null | 'online' | 'daily' | 'classic' | 'pack' | 'duel'
  const [exitConfirmOpen, setExitConfirmOpen] = useState(false);

  // Setup Sheets
  const [setupModal, setSetupModal] = useState(null); // null | 'online' | 'classic' | 'packs' | 'duel' | 'name' | 'create_group' | 'join_group' | 'group_game'
  const [tempName, setTempName] = useState('Oyuncu');
  const [nameError, setNameError] = useState('');
  const [classicSize, setClassicSize] = useState(4);
  const [classicDiff, setClassicDiff] = useState('orta');
  const [duelModeType, setDuelModeType] = useState('bot');
  const [duelNames, setDuelNames] = useState(['Oyuncu', 'Oyuncu 2']);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [roomPackId, setRoomPackId] = useState('');

  // --- Active Match State ---
  const [matchMeta, setMatchMeta] = useState({
    mode: 'daily',
    title: 'Günün Tablosu',
    packId: null,
    size: 4,
    participants: [{ name: 'Oyuncu', isBot: false, color: PLAYER_COLORS[0] }],
    seedKey: null,
    boardKey: null,
    roomCode: null,
  });
  const [board, setBoard] = useState([]);
  const [deck, setDeck] = useState([]);
  const [deckIdx, setDeckIdx] = useState(0);
  const [wrongCriteria, setWrongCriteria] = useState([]);
  const [turnIdx, setTurnIdx] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [cardShownAt, setCardShownAt] = useState(() => Date.now());
  const [cardTimeLeftMs, setCardTimeLeftMs] = useState(5000); // STRICT 5-SECOND COUNTDOWN PER FOOTBALLER
  const [moveLog, setMoveLog] = useState([]);
  const [jokers, setJokers] = useState({ undo: true, hint: true, swap: true });
  const [usedAnyJoker, setUsedAnyJoker] = useState(false);
  const [undoSnapshot, setUndoSnapshot] = useState(null);
  const [hintCell, setHintCell] = useState(null);
  const [swapMode, setSwapMode] = useState(false);
  const [dragOverCell, setDragOverCell] = useState(null);

  // Reveal & Summary
  const [revealing, setRevealing] = useState(false);
  const [summaryData, setSummaryData] = useState(null);
  const [reviewOpen, setReviewOpen] = useState(false);

  // Midnight countdown & Refs
  const [midnightStr, setMidnightStr] = useState('');
  const revealTimerRef = useRef(null);
  const timeoutHandledForIdxRef = useRef(-1);
  const lastTickSecRef = useRef(5);
  const roomAutoStartedRef = useRef(null);
  const pausedRemainingMsRef = useRef(null);
  const chatEndRef = useRef(null);

  const showToast = useCallback((text) => {
    setToast({ text, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    return () => {
      if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
    };
  }, []);

  // ============================================================================
  // FIREBASE AUTH (RULE 3: AUTH FIRST IN USEEFFECT [])
  // ============================================================================
  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth init failed:', err);
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) setIsOnlineReady(true);
    });
    return () => unsub();
  }, []);

  // ============================================================================
  // FIRESTORE REAL-TIME LISTENERS (RULE 1 & RULE 2: STRICT PATHS, NO ORDERBY/WHERE)
  // ============================================================================
  useEffect(() => {
    if (!user || !db) return;

    // 1. User's private profile document
    const profileRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
    const unsubProfile = onSnapshot(
      profileRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setProfile((prev) => ({
            ...DEFAULT_PROFILE,
            ...prev,
            ...data,
            settings: { ...DEFAULT_PROFILE.settings, ...(data.settings || {}) },
          }));
        }
      },
      (err) => console.error('Profile listener error:', err)
    );

    // 2. Public match scores (live online leaderboard)
    const scoresRef = collection(db, 'artifacts', appId, 'public', 'data', 'match_scores');
    const unsubScores = onSnapshot(
      scoresRef,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setOnlineScores(list);
      },
      (err) => console.error('Scores listener error:', err)
    );

    // 3. Public online rooms
    const roomsRef = collection(db, 'artifacts', appId, 'public', 'data', 'online_rooms');
    const unsubRooms = onSnapshot(
      roomsRef,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ code: d.id, ...d.data() }))
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setAllRooms(list);
      },
      (err) => console.error('Rooms listener error:', err)
    );

    // 4. Public friend groups
    const groupsRef = collection(db, 'artifacts', appId, 'public', 'data', 'groups');
    const unsubGroups = onSnapshot(
      groupsRef,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ code: d.id, ...d.data() }))
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setAllGroups(list);
      },
      (err) => console.error('Groups listener error:', err)
    );

    // 5. Public group chat messages
    const messagesRef = collection(db, 'artifacts', appId, 'public', 'data', 'group_messages');
    const unsubMessages = onSnapshot(
      messagesRef,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        setAllGroupMessages(list);
      },
      (err) => console.error('Group messages listener error:', err)
    );

    return () => {
      unsubProfile();
      unsubScores();
      unsubRooms();
      unsubGroups();
      unsubMessages();
    };
  }, [user]);

  const saveProfileToCloud = useCallback(async (updatedProfile) => {
    if (!user || !db) return;
    try {
      const profileRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
      await setDoc(profileRef, updatedProfile, { merge: true });
    } catch (err) {
      console.error('Save profile error:', err);
    }
  }, [user]);

  // Midnight countdown for Daily Challenge
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const tom = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
      const diff = Math.max(0, Math.floor((tom - now) / 1000));
      const h = Math.floor(diff / 3600);
      const m = Math.floor((diff % 3600) / 60);
      setMidnightStr(`${String(h).padStart(2, '0')}s ${String(m).padStart(2, '0')}d`);
    };
    tick();
    const i = setInterval(tick, 30000);
    return () => clearInterval(i);
  }, []);

  // Match elapsed timer (pauses while exit confirmation modal is open)
  useEffect(() => {
    if (screen !== 'game' || revealing || exitConfirmOpen) return;
    const i = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(i);
  }, [screen, revealing, exitConfirmOpen]);

  // Derived online lists & active group data
  const openRooms = useMemo(
    () => allRooms.filter((r) => r.status === 'waiting').slice(0, 8),
    [allRooms]
  );

  const roomsByCode = useMemo(() => {
    const map = {};
    allRooms.forEach((r) => { map[r.code] = r; });
    return map;
  }, [allRooms]);

  const myGroups = useMemo(() => {
    if (!user) return [];
    return allGroups.filter((g) => g.members && g.members[user.uid]);
  }, [allGroups, user]);

  const activeGroup = useMemo(
    () => allGroups.find((g) => g.code === activeGroupCode) || null,
    [allGroups, activeGroupCode]
  );

  const activeGroupMessages = useMemo(
    () => allGroupMessages.filter((m) => m.groupCode === activeGroupCode),
    [allGroupMessages, activeGroupCode]
  );

  // Auto-scroll group chat when new messages arrive
  useEffect(() => {
    if (screen === 'group_chat' && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [screen, activeGroupMessages.length]);

  // ============================================================================
  // NAME CHANGE HANDLER (VALIDATED + SYNCS TO PROFILE & JOINED GROUPS)
  // ============================================================================
  const openNameModal = () => {
    setTempName(profile.playerName || '');
    setNameError('');
    setSetupModal('name');
  };

  const handleSaveName = async () => {
    const clean = tempName.trim().replace(/\s+/g, ' ');
    if (clean.length < 2) {
      setNameError('İsmin en az 2 karakter olmalıdır.');
      return;
    }
    if (clean.length > 18) {
      setNameError('İsmin en fazla 18 karakter olabilir.');
      return;
    }
    const next = { ...profile, playerName: clean };
    setProfile(next);
    setNameError('');
    setSetupModal(null);
    await saveProfileToCloud(next);

    // Also update display name in all groups the user belongs to
    if (user && db) {
      myGroups.forEach((g) => {
        const gRef = doc(db, 'artifacts', appId, 'public', 'data', 'groups', g.code);
        updateDoc(gRef, { [`members.${user.uid}.name`]: clean }).catch(() => {});
      });
    }
    showToast(`Oyuncu adın "${clean}" olarak güncellendi!`);
  };

  // ============================================================================
  // START MATCH
  // ============================================================================
  const startMatch = useCallback(({ mode, size = 4, difficulty = 'orta', packId = null, participants = null, seedStr = null, roomCode = null }) => {
    if (revealTimerRef.current) {
      clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }

    const finalSeed = seedStr || (mode === 'daily' ? `DAILY_${getTodayKey()}` : `MATCH_${Date.now()}_${Math.random()}`);
    const boardKey =
      roomCode ? `ROOM_${roomCode}`
      : mode === 'daily' ? `DAILY_${getTodayKey()}`
      : mode === 'pack' ? `PACK_${packId || 'all'}`
      : `CLASSIC_${size}_${difficulty}`;

    const { board: b, deck: d } = generateSolvableBoardAndDeck({ size, difficulty, packId, seedStr: finalSeed });

    const parts = participants || [{ name: profile.playerName || 'Oyuncu', isBot: false, color: PLAYER_COLORS[0] }];
    const title =
      mode === 'online' ? `Online Oda #${roomCode}`
      : mode === 'daily' ? 'Günün Tablosu'
      : mode === 'pack' ? (THEMATIC_PACKS.find((p) => p.id === packId)?.name || 'Tematik Paket')
      : mode === 'duel' ? (parts.some((p) => p.isBot) ? '1v1 Bot Düellosu' : `${parts.length} Kişilik Düello`)
      : `Serbest ${size}x${size}`;

    setMatchMeta({ mode, title, packId, size, participants: parts, seedKey: finalSeed, boardKey, roomCode });
    setBoard(b);
    setDeck(d);
    setDeckIdx(0);
    setWrongCriteria([]);
    setTurnIdx(0);
    setElapsedSec(0);
    setCardShownAt(Date.now());
    setCardTimeLeftMs(5000);
    timeoutHandledForIdxRef.current = -1;
    lastTickSecRef.current = 5;
    setMoveLog([]);
    setJokers({ undo: true, hint: true, swap: true });
    setUsedAnyJoker(false);
    setUndoSnapshot(null);
    setHintCell(null);
    setSwapMode(false);
    setRevealing(false);
    setSummaryData(null);
    setReviewOpen(false);
    setExitConfirmOpen(false);
    setSetupModal(null);
    setRulesModalMode(null);
    setScreen('game');
  }, [profile.playerName]);

  // ============================================================================
  // EXIT MATCH WITH CONFIRMATION (PAUSES TIMER WHILE MODAL IS OPEN)
  // ============================================================================
  const handleRequestExit = () => {
    if (revealing) return;
    pausedRemainingMsRef.current = cardTimeLeftMs;
    setExitConfirmOpen(true);
  };

  const handleCancelExit = () => {
    const rem = pausedRemainingMsRef.current ?? cardTimeLeftMs;
    setCardShownAt(Date.now() - (5000 - rem));
    pausedRemainingMsRef.current = null;
    setExitConfirmOpen(false);
  };

  const handleConfirmExit = () => {
    if (revealTimerRef.current) {
      clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    pausedRemainingMsRef.current = null;
    setExitConfirmOpen(false);
    setRevealing(false);
    setRulesModalMode(null);
    setActiveRoomCode(null);
    setScreen(activeGroupCode ? 'group_chat' : 'home');
    showToast('Oyundan çıkıldı.');
  };

  // ============================================================================
  // ACTIVE ONLINE ROOM REAL-TIME LISTENER
  // ============================================================================
  useEffect(() => {
    if (!user || !db || !activeRoomCode) {
      setActiveRoom(null);
      return;
    }
    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'online_rooms', activeRoomCode);
    const unsub = onSnapshot(
      roomRef,
      (snap) => {
        if (!snap.exists()) return;
        const data = { code: snap.id, ...snap.data() };
        setActiveRoom(data);

        // Automatically launch the game for all players in the room when host starts!
        if (data.status === 'playing' && screen === 'lobby' && roomAutoStartedRef.current !== data.code) {
          roomAutoStartedRef.current = data.code;
          startMatch({
            mode: 'online',
            size: data.size || 4,
            packId: data.packId || null,
            seedStr: data.seedStr,
            roomCode: data.code,
          });
        }
      },
      (err) => console.error('Active room listener error:', err)
    );
    return () => unsub();
  }, [user, activeRoomCode, screen, startMatch]);

  // Create Online Room (optionally posts live game invite card to a Group Chat)
  const handleCreateOnlineRoom = async (targetGroupOverride = null, packOverride = null) => {
    if (!user || !db) {
      showToast('Online sunucuya bağlanılıyor, lütfen bekle...');
      return;
    }
    const chosenGroup = targetGroupOverride !== null ? targetGroupOverride : roomTargetGroupCode;
    const chosenPack = packOverride !== null ? packOverride : roomPackId;
    const packObj = THEMATIC_PACKS.find((pk) => pk.id === chosenPack);
    const packName = packObj ? packObj.name : 'Karışık Standart (4x4)';

    const code = generateRoomCode();
    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'online_rooms', code);
    const playerName = profile.playerName || 'Oyuncu';
    const roomData = {
      code,
      hostUid: user.uid,
      hostName: playerName,
      status: 'waiting',
      size: 4,
      packId: chosenPack || null,
      packName,
      groupCode: chosenGroup || null,
      seedStr: `ONLINE_${code}_${Date.now()}`,
      createdAt: Date.now(),
      players: {
        [user.uid]: {
          uid: user.uid,
          name: playerName,
          score: 0,
          correct: 0,
          wrong: 0,
          bingos: 0,
          finished: false,
          joinedAt: Date.now(),
        },
      },
    };
    try {
      await setDoc(roomRef, roomData);

      // Share directly inside the Group Chat so everyone in the group sees & joins!
      if (chosenGroup) {
        const messagesRef = collection(db, 'artifacts', appId, 'public', 'data', 'group_messages');
        await addDoc(messagesRef, {
          groupCode: chosenGroup,
          senderUid: user.uid,
          senderName: playerName,
          type: 'game_invite',
          text: `${playerName} grup için yeni bir oyun kurdu!`,
          roomCode: code,
          packName,
          createdAt: Date.now(),
        });
      }

      roomAutoStartedRef.current = null;
      setActiveRoomCode(code);
      setSetupModal(null);
      setScreen('lobby');
      if (chosenGroup) {
        showToast('Oyun kuruldu ve grup sohbetinde paylaşıldı!');
      }
    } catch (err) {
      console.error('Create room error:', err);
      showToast('Oda oluşturulamadı.');
    }
  };

  // Join Online Room
  const handleJoinOnlineRoom = async (codeRaw) => {
    if (!user || !db) {
      showToast('Online bağlantı bekleniyor...');
      return;
    }
    const code = codeRaw.trim().toUpperCase();
    if (code.length < 4) {
      showToast('Geçerli bir oda kodu gir.');
      return;
    }
    const existingRoom = roomsByCode[code];
    if (existingRoom && existingRoom.status !== 'waiting') {
      showToast('Bu odadaki maç zaten başlamış.');
      return;
    }
    try {
      const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'online_rooms', code);
      const playerName = profile.playerName || 'Oyuncu';
      await updateDoc(roomRef, {
        [`players.${user.uid}`]: {
          uid: user.uid,
          name: playerName,
          score: 0,
          correct: 0,
          wrong: 0,
          bingos: 0,
          finished: false,
          joinedAt: Date.now(),
        },
      });
      roomAutoStartedRef.current = null;
      setActiveRoomCode(code);
      setSetupModal(null);
      setJoinCodeInput('');
      setScreen('lobby');
    } catch (err) {
      console.error('Join room error:', err);
      showToast('Oda bulunamadı veya maç zaten başladı.');
    }
  };

  const handleHostStartRoom = async () => {
    if (!activeRoom || !user || !db || activeRoom.hostUid !== user.uid) return;
    try {
      const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'online_rooms', activeRoom.code);
      await updateDoc(roomRef, { status: 'playing', startedAt: Date.now() });
    } catch (err) {
      console.error('Start room error:', err);
      showToast('Oyun başlatılamadı.');
    }
  };

  // ============================================================================
  // FRIEND GROUPS & REAL-TIME CHAT HANDLERS
  // ============================================================================
  const handleCreateGroup = async () => {
    if (!user || !db) {
      showToast('Online bağlantı bekleniyor...');
      return;
    }
    const cleanName = newGroupName.trim().replace(/\s+/g, ' ');
    if (cleanName.length < 2) {
      showToast('Grup adı en az 2 karakter olmalıdır.');
      return;
    }
    const code = generateRoomCode();
    const playerName = profile.playerName || 'Oyuncu';
    try {
      const groupRef = doc(db, 'artifacts', appId, 'public', 'data', 'groups', code);
      await setDoc(groupRef, {
        code,
        name: cleanName,
        createdBy: user.uid,
        createdByName: playerName,
        createdAt: Date.now(),
        members: {
          [user.uid]: {
            uid: user.uid,
            name: playerName,
            joinedAt: Date.now(),
          },
        },
      });
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'group_messages'), {
        groupCode: code,
        senderUid: 'system',
        senderName: 'Sistem',
        type: 'system',
        text: `${playerName}, "${cleanName}" grubunu kurdu! Davet kodu: #${code}`,
        createdAt: Date.now(),
      });
      setNewGroupName('');
      setSetupModal(null);
      setActiveGroupCode(code);
      setNavTab('groups');
      setScreen('group_chat');
      showToast(`"${cleanName}" grubu kuruldu!`);
    } catch (err) {
      console.error('Create group error:', err);
      showToast('Grup oluşturulamadı.');
    }
  };

  const handleJoinGroup = async (codeRaw) => {
    if (!user || !db) {
      showToast('Online bağlantı bekleniyor...');
      return;
    }
    const code = codeRaw.trim().toUpperCase();
    if (code.length < 4) {
      showToast('Geçerli bir grup kodu gir.');
      return;
    }
    const found = allGroups.find((g) => g.code === code);
    if (!found) {
      showToast('Bu koda sahip bir grup bulunamadı.');
      return;
    }
    const playerName = profile.playerName || 'Oyuncu';
    try {
      const alreadyMember = Boolean(found.members && found.members[user.uid]);
      if (!alreadyMember) {
        const groupRef = doc(db, 'artifacts', appId, 'public', 'data', 'groups', code);
        await updateDoc(groupRef, {
          [`members.${user.uid}`]: {
            uid: user.uid,
            name: playerName,
            joinedAt: Date.now(),
          },
        });
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'group_messages'), {
          groupCode: code,
          senderUid: 'system',
          senderName: 'Sistem',
          type: 'system',
          text: `${playerName} gruba katıldı!`,
          createdAt: Date.now(),
        });
      }
      setJoinGroupCodeInput('');
      setSetupModal(null);
      setActiveGroupCode(code);
      setNavTab('groups');
      setScreen('group_chat');
      showToast(`"${found.name}" grubuna katıldın!`);
    } catch (err) {
      console.error('Join group error:', err);
      showToast('Gruba katılınamadı.');
    }
  };

  const handleSendGroupMessage = async (e) => {
    if (e) e.preventDefault();
    if (!user || !db || !activeGroupCode) return;
    const text = chatInput.trim();
    if (!text) return;
    setChatInput('');
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'group_messages'), {
        groupCode: activeGroupCode,
        senderUid: user.uid,
        senderName: profile.playerName || 'Oyuncu',
        type: 'text',
        text,
        createdAt: Date.now(),
      });
    } catch (err) {
      console.error('Send group message error:', err);
      showToast('Mesaj gönderilemedi.');
    }
  };

  // ============================================================================
  // FINALIZE MATCH, UPLOAD TO FIRESTORE & BUILD LEADERBOARD
  // ============================================================================
  const finalizeMatch = useCallback((finalBoard, finalMoveLog, finalDeckIdx, finalDeckLen, finalElapsed, finalUsedJoker) => {
    setRevealing(true);
    setRulesModalMode(null);
    playSound('reveal', profile.settings.sound);
    vibrate([30, 30, 60], profile.settings.haptics);

    const sz = matchMeta.size;
    const allLines = getBingoLines(sz);
    const isMultiLocal = matchMeta.participants.length > 1;
    const remainingCards = Math.max(0, finalDeckLen - finalDeckIdx);

    const participantResults = matchMeta.participants.map((part, pIdx) => {
      let pts = 0;
      let streak = 0;
      let maxStreak = 0;
      let correctCount = 0;
      let wrongCount = 0;
      let mvp = null;

      finalMoveLog.forEach((mv) => {
        if (mv.placedBy !== pIdx) return;
        if (mv.type === 'place') {
          if (mv.isCorrect) {
            streak += 1;
            maxStreak = Math.max(maxStreak, streak);
            correctCount += 1;
            const mult = getComboMult(streak);
            const fast = mv.timeSpent <= 3.0 ? 25 : 0;
            const rarity = getRarityBonus(mv.player);
            const movePts = Math.round(100 * mult) + fast + rarity;
            pts += movePts;
            if (!mvp || movePts > mvp.points) {
              mvp = { player: mv.player, criterion: finalBoard[mv.cellIdx]?.criterion.label, points: movePts, rarity };
            }
          } else {
            streak = 0;
            wrongCount += 1;
          }
        } else if (mv.type === 'skip') {
          if (mv.hadValidCell) streak = 0;
        }
      });

      const completedBingos = allLines.filter((line) =>
        line.every((idx) => {
          const c = finalBoard[idx];
          return c && c.player && c.isCorrect && (!isMultiLocal || c.placedBy === pIdx);
        })
      );

      pts += completedBingos.length * 300;
      const isFullHouse = !isMultiLocal && correctCount === finalBoard.length;
      if (isFullHouse) pts += 1000 + remainingCards * 50;

      return {
        uid: pIdx === 0 ? (user?.uid || 'local') : `p_${pIdx}`,
        name: part.name,
        isBot: part.isBot,
        score: pts,
        correct: correctCount,
        wrong: wrongCount,
        bingos: completedBingos.length,
        bingoLines: completedBingos,
        maxStreak,
        isFullHouse,
        mvp,
        isCurrentUser: pIdx === 0 && !part.isBot,
      };
    });

    const primary = participantResults[0];

    // Push result to Firestore (Online Room + Public Online Scores)
    if (user && db) {
      if (matchMeta.roomCode) {
        const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'online_rooms', matchMeta.roomCode);
        updateDoc(roomRef, {
          [`players.${user.uid}`]: {
            uid: user.uid,
            name: primary.name,
            score: primary.score,
            correct: primary.correct,
            wrong: primary.wrong,
            bingos: primary.bingos,
            finished: true,
            finishedAt: Date.now(),
          },
        }).catch((err) => console.error('Update room score error:', err));
      }

      if (!isMultiLocal) {
        const scoresRef = collection(db, 'artifacts', appId, 'public', 'data', 'match_scores');
        addDoc(scoresRef, {
          uid: user.uid,
          name: primary.name,
          boardKey: matchMeta.boardKey || 'GENERAL',
          mode: matchMeta.mode,
          score: primary.score,
          correct: primary.correct,
          wrong: primary.wrong,
          bingos: primary.bingos,
          createdAt: Date.now(),
        }).catch((err) => console.error('Publish score error:', err));
      }
    }

    const emojiGrid = [];
    for (let r = 0; r < sz; r++) {
      let row = '';
      for (let c = 0; c < sz; c++) {
        const cell = finalBoard[r * sz + c];
        row += !cell || !cell.player ? '⬛' : cell.isCorrect ? '🟩' : '🟥';
      }
      emojiGrid.push(row);
    }

    const reviewItems = [];
    finalBoard.forEach((cell) => {
      if (cell.player && !cell.isCorrect) {
        const examples = PLAYERS.filter((p) => matchesCriterion(p, cell.criterion)).slice(0, 3).map((p) => p.name);
        reviewItems.push({ type: 'wrong', player: cell.player.name, cellLabel: cell.criterion.label, examples });
      }
    });
    finalMoveLog.forEach((mv) => {
      if (mv.type === 'skip' && mv.hadValidCell) {
        reviewItems.push({ type: 'skip', player: mv.player.name, validLabels: mv.validLabels || [] });
      }
    });

    // Update Profile & Persist to Cloud
    setProfile((prev) => {
      const next = { ...prev };
      next.totalGames += 1;
      if (primary.isFullHouse) next.fullHouses += 1;
      next.totalCorrect += primary.correct;
      next.totalMistakes += primary.wrong;
      next.highScore = Math.max(next.highScore, primary.score);
      next.careerPoints += primary.score;

      if (matchMeta.mode === 'pack' && matchMeta.packId === 'superlig' && primary.isFullHouse) {
        next.superLigFullHouses += 1;
      }
      const rare80 = finalBoard.filter((c) => c.player && c.isCorrect && c.player.popularityScore <= 20).length;
      next.rarePicks80Plus += rare80;

      const today = getTodayKey();
      const prevDaily = next.dailyResults || {};
      if (matchMeta.mode === 'daily' && !prevDaily[today]) {
        next.dailyResults = {
          ...prevDaily,
          [today]: { score: primary.score, correct: primary.correct, total: finalBoard.length },
        };
        const y = new Date(); y.setDate(y.getDate() - 1);
        const yKey = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
        next.currentStreak = next.lastDailyDate === yKey ? next.currentStreak + 1 : 1;
        next.bestStreak = Math.max(next.bestStreak, next.currentStreak);
        next.lastDailyDate = today;
      }

      const achs = new Set(next.achievements || []);
      if (primary.isFullHouse && finalBoard.length === 16 && primary.wrong === 0 && !finalUsedJoker) achs.add('flawless');
      if (primary.isFullHouse && finalBoard.length === 16 && finalElapsed < 60) achs.add('speed_demon');
      if (next.superLigFullHouses >= 3) achs.add('superlig_guru');
      if (next.bestStreak >= 7) achs.add('weekly_streak');
      if (next.rarePicks80Plus >= 10) achs.add('hidden_gem');
      next.achievements = Array.from(achs);

      saveProfileToCloud(next);
      return next;
    });

    setConfettiCount((c) => c + 1);

    if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
    revealTimerRef.current = setTimeout(() => {
      setSummaryData({
        board: finalBoard,
        participantResults,
        primary,
        emojiGrid,
        reviewItems,
        elapsed: finalElapsed,
        isMultiLocal,
        roomCode: matchMeta.roomCode,
        boardKey: matchMeta.boardKey,
        seedNum: Date.now() % 1000,
      });
      setRevealing(false);
      setScreen('summary');
    }, 1350);
  }, [matchMeta, user, profile.settings, saveProfileToCloud]);

  // ============================================================================
  // BLIND PLACEMENT & SKIP HANDLERS
  // ============================================================================
  const handleCellPlace = useCallback((cellIdx, isBotAction = false) => {
    if (screen !== 'game' || revealing) return;
    const activePart = matchMeta.participants[turnIdx];
    if (activePart?.isBot && !isBotAction) return;

    const cell = board[cellIdx];
    const currentPlayer = deck[deckIdx];
    if (!cell || cell.player || !currentPlayer) return;

    if (swapMode) {
      const remaining = deck.slice(deckIdx);
      const usedCIds = new Set(board.map((c) => c.criterion.id));
      const cands = CRITERIA.filter(
        (c) => !usedCIds.has(c.id) && !wrongCriteria.some((wc) => wc.id === c.id) && remaining.some((p) => matchesCriterion(p, c))
      );
      if (cands.length === 0) {
        showToast('Uygun yeni kriter bulunamadı.');
        setSwapMode(false);
        return;
      }
      const rep = cands[Math.floor(Math.random() * cands.length)];
      setBoard((prev) => prev.map((c, i) => (i === cellIdx ? { ...c, criterion: rep, usedJoker: true } : c)));
      setSwapMode(false);
      setJokers((j) => ({ ...j, swap: false }));
      setUsedAnyJoker(true);
      playSound('neutral', profile.settings.sound);
      showToast(`Kare "${rep.label}" olarak değiştirildi!`);
      return;
    }

    setUndoSnapshot({ board, deck, deckIdx, wrongCriteria, turnIdx, moveLog });

    const isCorrect = matchesCriterion(currentPlayer, cell.criterion);
    const timeSpent = (Date.now() - cardShownAt) / 1000;

    playSound('neutral', profile.settings.sound);
    vibrate(15, profile.settings.haptics);

    const updatedBoard = board.map((c, idx) =>
      idx === cellIdx
        ? {
            ...c,
            player: currentPlayer,
            isCorrect,
            placedBy: turnIdx,
            timeSpent,
            rarityPoints: isCorrect ? getRarityBonus(currentPlayer) : 0,
          }
        : c
    );

    const nextIdx = deckIdx + 1;
    let nextWrongCriteria = wrongCriteria;
    let nextDeck = deck;

    if (!isCorrect) {
      nextWrongCriteria = [...wrongCriteria, cell.criterion];
      nextDeck = filterDeckAfterWrongPlacement(deck, nextIdx, nextWrongCriteria, updatedBoard);
    }

    const updatedLog = [
      ...moveLog,
      { type: 'place', player: currentPlayer, cellIdx, isCorrect, placedBy: turnIdx, timeSpent },
    ];

    setBoard(updatedBoard);
    setDeck(nextDeck);
    setWrongCriteria(nextWrongCriteria);
    setMoveLog(updatedLog);
    setHintCell(null);

    const allFilled = updatedBoard.every((c) => Boolean(c.player));
    if (allFilled || nextIdx >= nextDeck.length) {
      finalizeMatch(updatedBoard, updatedLog, nextIdx, nextDeck.length, elapsedSec, usedAnyJoker);
    } else {
      setDeckIdx(nextIdx);
      setCardShownAt(Date.now());
      setCardTimeLeftMs(5000);
      lastTickSecRef.current = 5;
      if (matchMeta.participants.length > 1) {
        setTurnIdx((t) => (t + 1) % matchMeta.participants.length);
      }
    }
  }, [screen, revealing, matchMeta.participants, turnIdx, board, deck, deckIdx, swapMode, wrongCriteria, cardShownAt, moveLog, elapsedSec, usedAnyJoker, profile.settings, showToast, finalizeMatch]);

  const handleSkip = useCallback((isAutoOrBot = false, reasonText = null) => {
    if (screen !== 'game' || revealing) return;
    const activePart = matchMeta.participants[turnIdx];
    if (activePart?.isBot && !isAutoOrBot) return;
    const currentPlayer = deck[deckIdx];
    if (!currentPlayer) return;

    setUndoSnapshot({ board, deck, deckIdx, wrongCriteria, turnIdx, moveLog });
    playSound('skip', profile.settings.sound);
    vibrate(10, profile.settings.haptics);
    if (reasonText) showToast(reasonText);

    const validOpen = board.filter((c) => !c.player && matchesCriterion(currentPlayer, c.criterion));
    const updatedLog = [
      ...moveLog,
      {
        type: 'skip',
        player: currentPlayer,
        placedBy: turnIdx,
        hadValidCell: validOpen.length > 0,
        validLabels: validOpen.map((c) => c.criterion.label),
      },
    ];
    setMoveLog(updatedLog);
    setHintCell(null);

    const nextIdx = deckIdx + 1;
    if (nextIdx >= deck.length) {
      finalizeMatch(board, updatedLog, nextIdx, deck.length, elapsedSec, usedAnyJoker);
    } else {
      setDeckIdx(nextIdx);
      setCardShownAt(Date.now());
      setCardTimeLeftMs(5000);
      lastTickSecRef.current = 5;
      if (matchMeta.participants.length > 1) {
        setTurnIdx((t) => (t + 1) % matchMeta.participants.length);
      }
    }
  }, [screen, revealing, matchMeta.participants, turnIdx, board, deck, deckIdx, wrongCriteria, moveLog, elapsedSec, usedAnyJoker, profile.settings, showToast, finalizeMatch]);

  // ============================================================================
  // STRICT 5-SECOND COUNTDOWN PER FOOTBALLER (AUTO-ADVANCE ON TIMEOUT)
  // ============================================================================
  useEffect(() => {
    if (screen !== 'game' || revealing || exitConfirmOpen || !deck[deckIdx]) return;

    const interval = setInterval(() => {
      const elapsed = Date.now() - cardShownAt;
      const remaining = Math.max(0, 5000 - elapsed);
      setCardTimeLeftMs(remaining);

      const ceilSec = Math.ceil(remaining / 1000);
      if (ceilSec < lastTickSecRef.current && ceilSec > 0 && ceilSec <= 2) {
        lastTickSecRef.current = ceilSec;
        playSound('tick', profile.settings.sound);
      }

      if (remaining <= 0 && timeoutHandledForIdxRef.current !== deckIdx) {
        timeoutHandledForIdxRef.current = deckIdx;
        handleSkip(true, '⏱ Süre doldu! Sıradaki futbolcuya geçildi.');
      }
    }, 80);

    return () => clearInterval(interval);
  }, [screen, revealing, exitConfirmOpen, deck, deckIdx, cardShownAt, profile.settings.sound, handleSkip]);

  // Bot Turn Logic (Duel Mode - acts within 1.4s before 5s expires)
  useEffect(() => {
    if (screen !== 'game' || revealing || exitConfirmOpen) return;
    const activePart = matchMeta.participants[turnIdx];
    if (!activePart?.isBot) return;
    const t = setTimeout(() => {
      const p = deck[deckIdx];
      if (!p) return;
      const validOpen = board.filter((c) => !c.player && matchesCriterion(p, c.criterion));
      if (validOpen.length > 0 && Math.random() < 0.82) {
        handleCellPlace(validOpen[Math.floor(Math.random() * validOpen.length)].index, true);
      } else {
        handleSkip(true);
      }
    }, 1350);
    return () => clearTimeout(t);
  }, [screen, revealing, matchMeta.participants, turnIdx, deck, deckIdx, board, handleCellPlace, handleSkip]);

  // Jokers
  const handleUndo = () => {
    if (!jokers.undo || !undoSnapshot || revealing) return;
    setBoard(undoSnapshot.board);
    setDeck(undoSnapshot.deck);
    setDeckIdx(undoSnapshot.deckIdx);
    setWrongCriteria(undoSnapshot.wrongCriteria);
    setTurnIdx(undoSnapshot.turnIdx);
    setMoveLog(undoSnapshot.moveLog);
    setCardShownAt(Date.now());
    setCardTimeLeftMs(5000);
    timeoutHandledForIdxRef.current = -1;
    setUndoSnapshot(null);
    setJokers((j) => ({ ...j, undo: false }));
    setUsedAnyJoker(true);
    playSound('neutral', profile.settings.sound);
    showToast('Son hamle geri alındı.');
  };

  const handleHint = () => {
    if (!jokers.hint || revealing) return;
    const p = deck[deckIdx];
    if (!p) return;
    const validOpen = board.filter((c) => !c.player && matchesCriterion(p, c.criterion));
    setJokers((j) => ({ ...j, hint: false }));
    setUsedAnyJoker(true);
    if (validOpen.length === 0) {
      showToast('Bu oyuncu hiçbir açık kareye uymuyor, Pas Geç!');
      return;
    }
    const chosen = validOpen[Math.floor(Math.random() * validOpen.length)];
    setHintCell(chosen.index);
    playSound('neutral', profile.settings.sound);
    setTimeout(() => setHintCell(null), 2000);
  };

  // ============================================================================
  // LIVE REACTIVE LEADERBOARD COMPUTATION FOR SUMMARY SCREEN
  // ============================================================================
  const liveSummaryLeaderboard = useMemo(() => {
    if (!summaryData) return [];

    let rawList = [];

    if (summaryData.roomCode && activeRoom && activeRoom.players) {
      // Live Online Room Players (real players!)
      rawList = Object.values(activeRoom.players).map((p) => ({
        uid: p.uid,
        name: p.name,
        score: p.score || 0,
        correct: p.correct || 0,
        finished: Boolean(p.finished),
        isCurrentUser: user && p.uid === user.uid,
      }));
    } else if (summaryData.isMultiLocal) {
      rawList = summaryData.participantResults.map((p) => ({ ...p, finished: true }));
    } else {
      // Live Online Scores from Firestore matching this boardKey
      const sameBoard = onlineScores.filter((s) => s.boardKey === summaryData.boardKey);
      const bestByUid = new Map();
      sameBoard.forEach((s) => {
        const key = s.uid || s.name;
        const prev = bestByUid.get(key);
        if (!prev || s.score > prev.score) {
          bestByUid.set(key, {
            uid: s.uid,
            name: s.name,
            score: s.score,
            correct: s.correct || 0,
            finished: true,
            isCurrentUser: user && s.uid === user.uid,
          });
        }
      });

      const myKey = user?.uid || 'local';
      const existingMe = bestByUid.get(myKey);
      if (!existingMe || summaryData.primary.score >= existingMe.score) {
        bestByUid.set(myKey, {
          uid: myKey,
          name: summaryData.primary.name,
          score: summaryData.primary.score,
          correct: summaryData.primary.correct,
          finished: true,
          isCurrentUser: true,
        });
      }

      rawList = Array.from(bestByUid.values());

      // If fewer than 3 online players have finished this board yet, supplement with seeded league rivals
      // so the player always sees the 1st / 2nd / 3rd + roast format right away
      if (rawList.length < 3) {
        const usedNames = new Set(rawList.map((x) => x.name));
        const avail = FALLBACK_RIVALS.filter((n) => !usedNames.has(n));
        const needed = 3 - rawList.length;
        const offsets = [210, -160, -340];
        for (let i = 0; i < needed && i < avail.length; i++) {
          const rScore = Math.max(150, Math.round((summaryData.primary.score + offsets[i]) / 10) * 10);
          rawList.push({
            uid: `rival_${i}`,
            name: avail[i],
            score: rScore,
            correct: Math.max(2, Math.min(16, Math.round(rScore / 150))),
            finished: true,
            isCurrentUser: false,
          });
        }
      }
    }

    rawList.sort((a, b) => {
      if (a.finished !== b.finished) return a.finished ? -1 : 1;
      return b.score - a.score;
    });

    const usedRoasts = new Set();
    const seedNum = summaryData.seedNum || 42;
    return rawList.map((entry, idx) => ({
      ...entry,
      rank: idx + 1,
      comment: !entry.finished
        ? 'Maçı hâlâ oynuyor, sonucu canlı güncellenecek...'
        : idx === 0
        ? getPraiseForWinner(entry.name, seedNum)
        : getRoastForRank(entry.name, idx, rawList.length, usedRoasts, seedNum),
    }));
  }, [summaryData, activeRoom, onlineScores, user]);

  const handleShare = () => {
    if (!summaryData || !liveSummaryLeaderboard.length) return;
    const winner = liveSummaryLeaderboard[0];
    const text = `⚽ Futbol Gurme Online — ${matchMeta.title}\n🏆 1. ${winner.name} (${winner.score} Puan)\n💬 "${winner.comment}"\n\n${summaryData.emojiGrid.join('\n')}`;
    const ok = copyTextToClipboard(text);
    showToast(ok ? 'Sonuç panoya kopyalandı!' : 'Kopyalanamadı.');
  };

  const currentPlayer = deck[deckIdx] || null;
  const filledCount = board.filter((c) => Boolean(c.player)).length;
  const todayResult = (profile.dailyResults || {})[getTodayKey()];
  const rankInfo = getRank(profile.careerPoints || 0);
  const secondsDisplay = Math.ceil(cardTimeLeftMs / 1000);
  const timerPct = Math.max(0, Math.min(100, (cardTimeLeftMs / 5000) * 100));

  return (
    <div
      className="relative w-full h-full bg-[#0D0F12] text-[#F3F4F6] flex flex-col overflow-hidden select-none"
      style={{ touchAction: 'manipulation' }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; background: #0D0F12; }
        .tabular { font-variant-numeric: tabular-nums; }
        @keyframes flipCard {
          0% { transform: perspective(500px) rotateY(-85deg) scale(0.94); opacity: 0.5; }
          100% { transform: perspective(500px) rotateY(0deg) scale(1); opacity: 1; }
        }
        .animate-flip { animation: flipCard 0.36s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
      `}</style>

      <ConfettiOverlay trigger={confettiCount} />

      {/* Toast */}
      {toast && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-50 w-[88%] max-w-xs px-4 py-2.5 rounded-2xl bg-[#1E2433]/95 backdrop-blur-xl border border-white/15 text-xs font-semibold text-center shadow-2xl">
          {toast.text}
        </div>
      )}

      {/* ================================================================= */}
      {/* SCREEN 1: HOME / GROUPS / PROFILE                                 */}
      {/* ================================================================= */}
      {screen === 'home' && (
        <>
          <div className="flex-1 overflow-y-auto px-4 pt-4 pb-24 space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                  <Trophy className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h1 className="text-base font-extrabold tracking-tight leading-none">Futbol Gurme</h1>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className={`w-2 h-2 rounded-full ${isOnlineReady ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                    <span className="text-[11px] text-[#9CA3AF]">
                      {isOnlineReady ? 'Online Bağlı' : 'Bağlanıyor...'}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={openNameModal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#161920] hover:bg-white/[0.08] border border-white/[0.1] text-xs font-semibold active:scale-95 transition"
                title="İsim Değiştir"
              >
                <User className="w-3.5 h-3.5 text-emerald-400" />
                <span className="max-w-[90px] truncate">{profile.playerName}</span>
                <Edit3 className="w-3 h-3 text-[#9CA3AF]" />
              </button>
            </div>

            {/* TAB: OYNA */}
            {navTab === 'play' && (
              <div className="space-y-3">
                {/* 1. ONLINE ODA (LIVE MULTIPLAYER) */}
                <div className="relative rounded-2xl bg-gradient-to-br from-indigo-500/25 via-[#161920] to-[#161920] border border-indigo-400/40 p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      onClick={() => { setRoomTargetGroupCode(''); setSetupModal('online'); }}
                      className="flex-1 text-left space-y-1 active:opacity-80"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/25 text-indigo-200 flex items-center gap-1">
                          <Globe className="w-3 h-3" /> Canlı Online Oda
                        </span>
                        {openRooms.length > 0 && (
                          <span className="text-[10px] text-emerald-400 font-semibold">{openRooms.length} Açık Oda</span>
                        )}
                      </div>
                      <div className="text-lg font-extrabold text-white">Arkadaşlarınla Online Oyna</div>
                      <div className="text-xs text-[#9CA3AF]">Oda kur, kodla katıl veya grubuna davet at!</div>
                    </button>
                    <button
                      onClick={() => setRulesModalMode('online')}
                      className="px-2 py-1 rounded-lg bg-white/[0.07] text-[10px] font-semibold text-[#9CA3AF] flex items-center gap-1 shrink-0"
                    >
                      <HelpCircle className="w-3 h-3" /> Kurallar
                    </button>
                  </div>
                </div>

                {/* 2. GÜNÜN TABLOSU */}
                <div className="rounded-2xl bg-gradient-to-br from-emerald-500/20 via-[#161920] to-[#161920] border border-emerald-500/35 p-4 flex items-center justify-between gap-2">
                  <button
                    onClick={() => startMatch({ mode: 'daily', size: 4 })}
                    className="flex-1 text-left space-y-1 active:opacity-80"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                        {todayResult ? 'Bugün Oynandı' : 'Günlük Online'}
                      </span>
                      <span className="text-[10px] text-[#9CA3AF] tabular">{midnightStr}</span>
                    </div>
                    <div className="text-base font-extrabold text-white">Günün Tablosu (4x4)</div>
                    <div className="text-xs text-[#9CA3AF]">Herkese aynı tablo • 5 sn / futbolcu</div>
                  </button>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <button
                      onClick={() => setRulesModalMode('daily')}
                      className="px-2 py-1 rounded-lg bg-white/[0.07] text-[10px] font-semibold text-[#9CA3AF] flex items-center gap-1"
                    >
                      <HelpCircle className="w-3 h-3" /> Kurallar
                    </button>
                    <button
                      onClick={() => startMatch({ mode: 'daily', size: 4 })}
                      className="w-9 h-9 rounded-xl bg-emerald-500 text-black flex items-center justify-center"
                    >
                      <Play className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                </div>

                {/* 3. SERBEST MOD */}
                <div className="p-3.5 rounded-2xl bg-[#161920] border border-white/[0.08] flex items-center justify-between gap-2">
                  <button
                    onClick={() => setSetupModal('classic')}
                    className="flex-1 flex items-center gap-3 text-left"
                  >
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center shrink-0">
                      <Zap className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">Serbest Mod</div>
                      <div className="text-[11px] text-[#9CA3AF]">3x3 veya 4x4 • Kolay / Orta / Zor</div>
                    </div>
                  </button>
                  <button
                    onClick={() => setRulesModalMode('classic')}
                    className="p-2 rounded-lg bg-white/[0.05] text-[#9CA3AF]"
                    title="Kurallar"
                  >
                    <HelpCircle className="w-4 h-4" />
                  </button>
                </div>

                {/* 4. TEMATİK PAKETLER */}
                <div className="p-3.5 rounded-2xl bg-[#161920] border border-white/[0.08] flex items-center justify-between gap-2">
                  <button
                    onClick={() => setSetupModal('packs')}
                    className="flex-1 flex items-center gap-3 text-left"
                  >
                    <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                      <Layers className="w-5 h-5 text-amber-400" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">Tematik Paketler</div>
                      <div className="text-[11px] text-[#9CA3AF]">Süper Lig, Avrupa Devleri, 2000'ler...</div>
                    </div>
                  </button>
                  <button
                    onClick={() => setRulesModalMode('pack')}
                    className="p-2 rounded-lg bg-white/[0.05] text-[#9CA3AF]"
                    title="Kurallar"
                  >
                    <HelpCircle className="w-4 h-4" />
                  </button>
                </div>

                {/* 5. DÜELLO MODU */}
                <div className="p-3.5 rounded-2xl bg-[#161920] border border-white/[0.08] flex items-center justify-between gap-2">
                  <button
                    onClick={() => {
                      setDuelNames([profile.playerName || 'Oyuncu 1', 'Oyuncu 2']);
                      setSetupModal('duel');
                    }}
                    className="flex-1 flex items-center gap-3 text-left"
                  >
                    <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center shrink-0">
                      <Swords className="w-5 h-5 text-sky-400" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">Düello Modu</div>
                      <div className="text-[11px] text-[#9CA3AF]">Bot'a Karşı veya Aynı Cihazda 2–4 Kişi</div>
                    </div>
                  </button>
                  <button
                    onClick={() => setRulesModalMode('duel')}
                    className="p-2 rounded-lg bg-white/[0.05] text-[#9CA3AF]"
                    title="Kurallar"
                  >
                    <HelpCircle className="w-4 h-4" />
                  </button>
                </div>

                {/* QUICK SHORTCUT TO FRIEND GROUPS */}
                <button
                  onClick={() => setNavTab('groups')}
                  className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/10 to-indigo-500/10 border border-white/[0.08] flex items-center justify-between gap-2 text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                      <MessageCircle className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">Arkadaş Grupları & Sohbet</div>
                      <div className="text-[11px] text-[#9CA3AF]">
                        {myGroups.length > 0 ? `${myGroups.length} aktif grubun var • Sohbet et & oyun kur` : 'Grup kur, mesajlaş ve tek tıkla oyun başlat'}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#9CA3AF]" />
                </button>
              </div>
            )}

            {/* TAB: GRUPLAR & SOHBET */}
            {navTab === 'groups' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => { setNewGroupName(''); setSetupModal('create_group'); }}
                    className="py-3 px-3 rounded-2xl bg-emerald-500 text-black font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/15 active:scale-95 transition"
                  >
                    <Plus className="w-4 h-4" /> Yeni Grup Kur
                  </button>
                  <button
                    onClick={() => { setJoinGroupCodeInput(''); setSetupModal('join_group'); }}
                    className="py-3 px-3 rounded-2xl bg-[#161920] border border-white/[0.1] text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
                  >
                    <UserPlus className="w-4 h-4 text-indigo-400" /> Kodla Katıl
                  </button>
                </div>

                {myGroups.length === 0 ? (
                  <div className="bg-[#161920] border border-white/[0.08] rounded-2xl p-6 text-center space-y-2.5">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center mx-auto">
                      <MessageCircle className="w-6 h-6 text-indigo-400" />
                    </div>
                    <div className="text-sm font-extrabold">Henüz bir grubun yok</div>
                    <p className="text-xs text-[#9CA3AF] leading-relaxed">
                      Arkadaşlarınla özel bir grup kur, sohbet et ve sohbetin içinden tek tıkla herkesin katılabileceği online oyun başlat!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF] px-1">
                      Gruplarım ({myGroups.length})
                    </div>
                    {myGroups.map((g) => {
                      const gMsgs = allGroupMessages.filter((m) => m.groupCode === g.code);
                      const lastMsg = gMsgs[gMsgs.length - 1];
                      const memberCount = Object.keys(g.members || {}).length;
                      const activeGameCount = gMsgs.filter(
                        (m) => m.type === 'game_invite' && roomsByCode[m.roomCode]?.status === 'waiting'
                      ).length;

                      return (
                        <button
                          key={g.code}
                          onClick={() => { setActiveGroupCode(g.code); setScreen('group_chat'); }}
                          className="w-full text-left p-3.5 rounded-2xl bg-[#161920] border border-white/[0.08] hover:border-indigo-400/40 active:scale-[0.99] transition flex items-center justify-between gap-3"
                        >
                          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500/25 to-emerald-500/20 border border-white/10 flex items-center justify-center font-black text-base text-white shrink-0">
                            {g.name.slice(0, 1).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-extrabold text-white truncate">{g.name}</span>
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/[0.06] text-[#9CA3AF]">
                                #{g.code}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#9CA3AF] truncate mt-0.5">
                              {lastMsg
                                ? lastMsg.type === 'game_invite'
                                  ? `🎮 ${lastMsg.senderName} oyun kurdu (${lastMsg.packName || '4x4'})`
                                  : lastMsg.type === 'system'
                                  ? lastMsg.text
                                  : `${lastMsg.senderName}: ${lastMsg.text}`
                                : 'Henüz mesaj yok'}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <span className="text-[10px] text-[#9CA3AF] flex items-center gap-1">
                              <Users className="w-3 h-3" /> {memberCount}
                            </span>
                            {activeGameCount > 0 && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                                Oyun Var!
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB: PROFİL & SKOR */}
            {navTab === 'profile' && (
              <div className="space-y-4">
                {/* Dedicated Name Management Card */}
                <div className="bg-[#161920] border border-white/[0.08] rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                      <User className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#9CA3AF]">Görünen Oyuncu Adın</div>
                      <div className="text-base font-extrabold text-white truncate">{profile.playerName}</div>
                    </div>
                  </div>
                  <button
                    onClick={openNameModal}
                    className="px-3 py-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.1] text-xs font-bold flex items-center gap-1.5 shrink-0"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-emerald-400" /> Değiştir
                  </button>
                </div>

                <div className="bg-[#161920] border border-white/[0.08] rounded-2xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
                      <Crown className="w-5 h-5 text-amber-400" />
                    </div>
                    <div>
                      <div className="text-[11px] text-[#9CA3AF]">Lig Kademesi</div>
                      <div className="text-base font-extrabold" style={{ color: rankInfo.cur.color }}>{rankInfo.cur.name}</div>
                      <div className="text-[11px] text-[#9CA3AF] tabular">{profile.careerPoints} Kariyer Puanı</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-extrabold text-amber-400 tabular flex items-center justify-end gap-1">
                      <Flame className="w-4 h-4" /> {profile.currentStreak}
                    </div>
                    <div className="text-[10px] text-[#9CA3AF]">Günlük Seri</div>
                  </div>
                </div>

                {/* Full Online User ID for Multi-User Discoverability */}
                {user && (
                  <div className="bg-[#161920] border border-white/[0.08] rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[10px] text-[#9CA3AF]">Online Oyuncu ID</div>
                      <div className="text-[11px] font-mono text-white/80 break-all">{user.uid}</div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { l: 'Maç', v: profile.totalGames },
                    { l: 'Doğruluk', v: `%${profile.totalCorrect + profile.totalMistakes ? Math.round((profile.totalCorrect / (profile.totalCorrect + profile.totalMistakes)) * 100) : 100}` },
                    { l: 'En Yüksek', v: profile.highScore },
                  ].map((s, i) => (
                    <div key={i} className="bg-[#161920] border border-white/[0.08] rounded-xl p-3 text-center">
                      <div className="text-base font-extrabold tabular">{s.v}</div>
                      <div className="text-[10px] text-[#9CA3AF]">{s.l}</div>
                    </div>
                  ))}
                </div>

                <div className="bg-[#161920] border border-white/[0.08] rounded-2xl p-4 space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#9CA3AF]">Başarım Rozetleri</div>
                  {ACHIEVEMENTS_DEF.map((a) => {
                    const ok = (profile.achievements || []).includes(a.id);
                    return (
                      <div key={a.id} className={`p-2.5 rounded-xl border flex items-center gap-3 ${ok ? 'bg-amber-500/10 border-amber-500/30' : 'bg-[#0D0F12] border-white/[0.05] opacity-50'}`}>
                        <span className="text-lg">{a.icon}</span>
                        <div className="flex-1">
                          <div className="text-xs font-bold">{a.title}</div>
                          <div className="text-[10px] text-[#9CA3AF]">{a.desc}</div>
                        </div>
                        {ok && <Check className="w-4 h-4 text-amber-400" />}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 3-TAB BOTTOM NAV: OYNA | GRUPLAR | PROFİL */}
          <nav className="absolute bottom-0 inset-x-0 bg-[#0D0F12]/95 backdrop-blur-xl border-t border-white/[0.08] px-4 py-2.5 flex justify-around">
            {[
              { id: 'play', label: 'Oyna', icon: Play },
              { id: 'groups', label: 'Gruplar', icon: MessageCircle },
              { id: 'profile', label: 'Profil & Skor', icon: BarChart3 },
            ].map((t) => {
              const Icon = t.icon;
              const active = navTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setNavTab(t.id)}
                  className={`flex flex-col items-center gap-1 px-4 py-1 rounded-xl text-[11px] font-semibold transition ${
                    active ? 'text-emerald-400' : 'text-[#9CA3AF]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {t.label}
                </button>
              );
            })}
          </nav>
        </>
      )}

      {/* ================================================================= */}
      {/* SCREEN 1.2: FRIEND GROUP CHAT & IN-CHAT GAME LAUNCHER             */}
      {/* ================================================================= */}
      {screen === 'group_chat' && activeGroup && (
        <div className="h-full flex flex-col bg-[#0D0F12]">
          {/* Chat Header */}
          <div className="shrink-0 px-3 py-2.5 bg-[#161920] border-b border-white/[0.08] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                onClick={() => { setScreen('home'); setNavTab('groups'); }}
                className="w-9 h-9 rounded-xl bg-white/[0.06] flex items-center justify-center shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-white truncate">{activeGroup.name}</div>
                <button
                  onClick={() => {
                    const ok = copyTextToClipboard(activeGroup.code);
                    showToast(ok ? `Grup davet kodu (#${activeGroup.code}) kopyalandı!` : `Kod: ${activeGroup.code}`);
                  }}
                  className="text-[10px] text-[#9CA3AF] flex items-center gap-1"
                >
                  <span>{Object.keys(activeGroup.members || {}).length} üye</span>
                  <span>•</span>
                  <span className="font-mono text-indigo-300">#{activeGroup.code}</span>
                  <Copy className="w-2.5 h-2.5 text-indigo-300" />
                </button>
              </div>
            </div>

            <button
              onClick={() => { setGroupGamePackId(''); setSetupModal('group_game'); }}
              className="px-3 py-2 rounded-xl bg-emerald-500 text-black font-extrabold text-xs flex items-center gap-1.5 shrink-0 shadow-md shadow-emerald-500/20 active:scale-95 transition"
            >
              <Gamepad2 className="w-4 h-4" /> Oyun Kur
            </button>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5">
            {activeGroupMessages.map((msg) => {
              const isMine = user && msg.senderUid === user.uid;

              if (msg.type === 'system') {
                return (
                  <div key={msg.id} className="text-center py-1">
                    <span className="inline-block px-3 py-1 rounded-full bg-white/[0.05] text-[10px] text-[#9CA3AF]">
                      {msg.text}
                    </span>
                  </div>
                );
              }

              if (msg.type === 'game_invite') {
                const roomObj = roomsByCode[msg.roomCode];
                const isWaiting = !roomObj || roomObj.status === 'waiting';
                const pCount = roomObj?.players ? Object.keys(roomObj.players).length : 1;

                return (
                  <div key={msg.id} className="py-1">
                    <div className="rounded-2xl bg-gradient-to-br from-indigo-500/20 via-[#161920] to-emerald-500/15 border border-indigo-400/40 p-3.5 space-y-2.5 shadow-lg">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <Gamepad2 className="w-4 h-4 text-emerald-400" />
                          <span className="text-xs font-extrabold text-white">Grup Oyunu Kuruldu!</span>
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/30 text-indigo-200">
                          #{msg.roomCode}
                        </span>
                      </div>

                      <div className="text-xs text-[#D1D5DB]">
                        <span className="font-bold text-white">{msg.senderName}</span> bir oda açtı •{' '}
                        <span className="text-amber-300 font-semibold">{msg.packName || 'Karışık Standart (4x4)'}</span>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-[11px] text-[#9CA3AF] flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${isWaiting ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                          {isWaiting ? `Lobide ${pCount} kişi bekliyor` : 'Maç başladı / tamamlandı'}
                        </span>

                        {isWaiting ? (
                          <button
                            onClick={() => handleJoinOnlineRoom(msg.roomCode)}
                            className="px-3.5 py-2 rounded-xl bg-emerald-500 text-black font-extrabold text-xs flex items-center gap-1 active:scale-95 transition"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" /> Oyuna Katıl
                          </button>
                        ) : (
                          <span className="px-2.5 py-1.5 rounded-xl bg-white/[0.06] text-[10px] font-bold text-[#9CA3AF]">
                            Kapandı
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                  {!isMine && (
                    <span className="text-[10px] font-semibold text-[#9CA3AF] px-1.5 mb-0.5">
                      {msg.senderName}
                    </span>
                  )}
                  <div
                    className={`max-w-[80%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed break-words ${
                      isMine
                        ? 'bg-emerald-500 text-black font-medium rounded-br-md'
                        : 'bg-[#161920] border border-white/[0.08] text-[#F3F4F6] rounded-bl-md'
                    }`}
                  >
                    <div>{msg.text}</div>
                    <div className={`text-[9px] text-right mt-0.5 tabular ${isMine ? 'text-black/60' : 'text-[#9CA3AF]'}`}>
                      {formatClockTime(msg.createdAt)}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={chatEndRef} />
          </div>

          {/* Message Input Bar */}
          <form
            onSubmit={handleSendGroupMessage}
            className="shrink-0 p-2.5 bg-[#161920] border-t border-white/[0.08] flex items-center gap-2"
          >
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Gruba mesaj yaz..."
              className="flex-1 bg-[#0D0F12] border border-white/[0.1] rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={!chatInput.trim()}
              className="w-10 h-10 rounded-xl bg-emerald-500 disabled:opacity-40 text-black flex items-center justify-center shrink-0 active:scale-95 transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* ================================================================= */}
      {/* SCREEN 1.5: ONLINE WAITING ROOM LOBBY                             */}
      {/* ================================================================= */}
      {screen === 'lobby' && activeRoom && (
        <div className="h-full flex flex-col justify-between p-4 gap-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                const targetGrp = activeRoom.groupCode || activeGroupCode;
                setActiveRoomCode(null);
                if (targetGrp) {
                  setActiveGroupCode(targetGrp);
                  setScreen('group_chat');
                } else {
                  setScreen('home');
                }
              }}
              className="px-3 py-1.5 rounded-xl bg-[#161920] border border-white/[0.08] text-xs font-semibold"
            >
              Odadan Ayrıl
            </button>
            <button
              onClick={() => setRulesModalMode('online')}
              className="px-2.5 py-1.5 rounded-xl bg-[#161920] border border-white/[0.08] text-xs text-[#9CA3AF] flex items-center gap-1"
            >
              <HelpCircle className="w-3.5 h-3.5" /> Kurallar
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4">
            <div className="bg-gradient-to-br from-indigo-500/20 to-[#161920] border border-indigo-400/35 rounded-2xl p-5 text-center space-y-2">
              <div className="text-[11px] uppercase tracking-widest text-indigo-300 font-bold">Online Oda Kodu</div>
              <div className="text-4xl font-black tracking-[0.2em] text-white tabular">{activeRoom.code}</div>
              {activeRoom.packName && (
                <div className="text-xs text-amber-300 font-semibold">{activeRoom.packName}</div>
              )}
              <button
                onClick={() => {
                  const ok = copyTextToClipboard(activeRoom.code);
                  showToast(ok ? 'Oda kodu kopyalandı!' : `Kod: ${activeRoom.code}`);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 text-xs font-semibold"
              >
                <Copy className="w-3.5 h-3.5" /> Kodu Kopyala
              </button>
            </div>

            <div className="bg-[#161920] border border-white/[0.08] rounded-2xl p-4 space-y-2.5">
              <div className="text-xs font-bold text-[#9CA3AF] flex items-center justify-between">
                <span>Odadaki Oyuncular ({Object.keys(activeRoom.players || {}).length})</span>
                <span className="text-emerald-400">Canlı</span>
              </div>
              {Object.values(activeRoom.players || {}).map((p) => (
                <div key={p.uid} className="flex items-center justify-between py-2 border-b border-white/[0.05] last:border-0 text-sm">
                  <span className="font-bold flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    {p.name}
                    {p.uid === activeRoom.hostUid && <span className="text-[10px] text-amber-400">(Kurucu)</span>}
                  </span>
                  <span className="text-[11px] text-[#9CA3AF]">Hazır</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            {user && activeRoom.hostUid === user.uid ? (
              <button
                onClick={handleHostStartRoom}
                className="w-full py-3.5 rounded-2xl bg-emerald-500 text-black font-extrabold text-sm shadow-lg shadow-emerald-500/20"
              >
                Herkes İçin Maçı Başlat
              </button>
            ) : (
              <div className="text-center py-3 rounded-2xl bg-[#161920] border border-white/[0.08] text-xs text-[#9CA3AF]">
                Oda kurucusunun maçı başlatması bekleniyor...
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SCREEN 2: ACTIVE GAMEPLAY (EXIT WITH CONFIRMATION + 5s COUNTDOWN) */}
      {/* ================================================================= */}
      {screen === 'game' && (
        <div className="h-full flex flex-col justify-between px-3 py-2.5 gap-2">
          {/* ZONE 1: TOP BAR (EXIT BUTTON WITH CONFIRMATION + RULES BUTTON) */}
          <div className="flex items-center justify-between gap-2 shrink-0">
            <button
              onClick={handleRequestExit}
              className="px-2.5 h-9 rounded-xl bg-[#161920] hover:bg-red-500/15 border border-white/[0.08] hover:border-red-500/35 flex items-center gap-1 text-[11px] font-bold text-[#D1D5DB] active:scale-95 transition"
            >
              <LogOut className="w-3.5 h-3.5 text-red-400" /> Çık
            </button>
            <div className="text-center flex-1 min-w-0">
              <div className="text-xs font-bold truncate">{matchMeta.title}</div>
              <div className="text-[11px] text-[#9CA3AF] tabular flex items-center justify-center gap-2">
                <span>⏱ {formatTime(elapsedSec)}</span>
                <span>📦 {filledCount}/{board.length}</span>
                <span>🃏 {Math.max(0, deck.length - deckIdx)}</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setRulesModalMode(matchMeta.mode)}
                className="h-9 px-2 rounded-xl bg-[#161920] border border-white/[0.08] flex items-center justify-center gap-1 text-[10px] font-semibold text-[#9CA3AF]"
              >
                <HelpCircle className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  const next = { ...profile, settings: { ...profile.settings, sound: !profile.settings.sound } };
                  setProfile(next);
                  saveProfileToCloud(next);
                }}
                className="w-9 h-9 rounded-xl bg-[#161920] border border-white/[0.08] flex items-center justify-center"
              >
                {profile.settings.sound ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-red-400" />}
              </button>
            </div>
          </div>

          {/* ZONE 2: CENTRAL PLAYER SPOTLIGHT CARD + 5-SECOND COUNTDOWN */}
          <div
            draggable={!revealing && Boolean(currentPlayer)}
            onDragStart={(e) => currentPlayer && e.dataTransfer.setData('text/plain', currentPlayer.id)}
            className="shrink-0 bg-gradient-to-b from-[#1E2433] to-[#161920] border border-indigo-400/30 rounded-2xl p-3 shadow-xl relative overflow-hidden"
          >
            {/* 5-Second Live Depleting Progress Bar */}
            {!revealing && currentPlayer && (
              <div className="absolute top-0 inset-x-0 h-1.5 bg-white/[0.06]">
                <div
                  className={`h-full transition-all duration-75 ${
                    secondsDisplay <= 2 ? 'bg-red-500' : secondsDisplay <= 3 ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                  style={{ width: `${timerPct}%` }}
                />
              </div>
            )}

            {revealing ? (
              <div className="py-5 text-center space-y-1">
                <div className="text-xs font-bold uppercase tracking-widest text-amber-400 animate-pulse">
                  Sonuçlar Açıklanıyor...
                </div>
                <div className="text-lg font-extrabold text-white">Doğrular ve Yanlışlar Açılıyor!</div>
              </div>
            ) : currentPlayer ? (
              <>
                <div className="flex items-start justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300">
                      {currentPlayer.position}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/[0.07] text-[#9CA3AF]">
                      {currentPlayer.era}
                    </span>
                  </div>

                  {/* Prominent 5-Second Countdown Pill */}
                  <div
                    className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black tabular border ${
                      secondsDisplay <= 2
                        ? 'bg-red-500/20 border-red-500/50 text-red-300 animate-pulse'
                        : 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" /> {secondsDisplay} sn
                  </div>
                </div>

                <div className="text-center py-1">
                  <div className="text-2xl sm:text-[28px] font-black text-white tracking-tight leading-tight">
                    {currentPlayer.name}
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-1.5 mt-1.5">
                  <button
                    onClick={() => handleSkip(false)}
                    className="py-2 rounded-xl bg-white/[0.08] active:bg-white/[0.15] text-[11px] font-bold flex items-center justify-center gap-1"
                  >
                    <SkipForward className="w-3.5 h-3.5" /> Pas
                  </button>
                  <button
                    onClick={handleUndo}
                    disabled={!jokers.undo || !undoSnapshot}
                    className="py-2 rounded-xl bg-[#0D0F12] border border-white/[0.08] disabled:opacity-35 text-[11px] font-semibold flex items-center justify-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-sky-400" /> Geri
                  </button>
                  <button
                    onClick={handleHint}
                    disabled={!jokers.hint}
                    className="py-2 rounded-xl bg-[#0D0F12] border border-white/[0.08] disabled:opacity-35 text-[11px] font-semibold flex items-center justify-center gap-1"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-amber-400" /> İpucu
                  </button>
                  <button
                    onClick={() => {
                      if (!jokers.swap) return;
                      setSwapMode((s) => !s);
                      if (!swapMode) showToast('Değiştirmek istediğin boş kareye dokun.');
                    }}
                    disabled={!jokers.swap}
                    className={`py-2 rounded-xl border disabled:opacity-35 text-[11px] font-semibold flex items-center justify-center gap-1 ${
                      swapMode ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' : 'bg-[#0D0F12] border-white/[0.08]'
                    }`}
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-emerald-400" /> Değiş
                  </button>
                </div>
              </>
            ) : null}
          </div>

          {/* ZONE 3: BINGO GRID */}
          <div className="flex-1 flex items-center justify-center min-h-0">
            <div className={`w-full grid gap-1.5 ${matchMeta.size === 3 ? 'grid-cols-3 max-w-[320px]' : 'grid-cols-4'}`}>
              {board.map((cell) => {
                const isFilled = Boolean(cell.player);
                const isHinted = hintCell === cell.index;
                const isDragOver = dragOverCell === cell.index;
                const owner = cell.placedBy !== null ? matchMeta.participants[cell.placedBy] : null;

                let cellStyle = 'bg-[#161920] border-white/[0.08] active:scale-95';
                if (isFilled) {
                  if (revealing) {
                    cellStyle = cell.isCorrect
                      ? 'animate-flip bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : 'animate-flip bg-red-500/20 border-red-400 text-red-200';
                  } else {
                    cellStyle = 'animate-flip bg-[#1E2433] border-[#6366F1]/45';
                  }
                } else if (isHinted) {
                  cellStyle = 'bg-amber-500/20 border-amber-400 ring-2 ring-amber-400/40';
                } else if (isDragOver || swapMode) {
                  cellStyle = 'bg-indigo-500/15 border-indigo-400';
                }

                return (
                  <button
                    key={cell.index}
                    onClick={() => handleCellPlace(cell.index, false)}
                    onDragOver={(e) => { if (!isFilled) { e.preventDefault(); setDragOverCell(cell.index); } }}
                    onDragLeave={() => setDragOverCell(null)}
                    onDrop={(e) => { e.preventDefault(); setDragOverCell(null); handleCellPlace(cell.index, false); }}
                    className={`aspect-square rounded-xl p-1 flex flex-col items-center justify-center text-center border transition-all relative ${cellStyle}`}
                  >
                    {isFilled ? (
                      <>
                        {matchMeta.participants.length > 1 && owner && (
                          <span className="absolute top-1 right-1 w-2 h-2 rounded-full" style={{ backgroundColor: owner.color }} />
                        )}
                        <div className="text-[10px] font-extrabold text-white leading-tight line-clamp-2">
                          {cell.player.name}
                        </div>
                        <div className="text-[8px] text-[#9CA3AF] mt-0.5 truncate max-w-full">
                          {cell.criterion.label}
                        </div>
                        {!revealing && <Lock className="w-2.5 h-2.5 text-indigo-400/70 mt-0.5" />}
                      </>
                    ) : (
                      <>
                        <div className="text-base leading-none mb-0.5">{cell.criterion.badge}</div>
                        <div className="text-[10px] font-bold text-[#F3F4F6] leading-tight line-clamp-2">
                          {cell.criterion.label}
                        </div>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ZONE 4: MATCH STATUS STRIP */}
          <div className="shrink-0 bg-[#161920] border border-white/[0.08] rounded-xl px-3 py-2 flex items-center justify-between gap-2">
            {matchMeta.participants.length > 1 ? (
              <>
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: matchMeta.participants[turnIdx]?.color }} />
                  <span className="text-xs font-bold truncate">Sıra: {matchMeta.participants[turnIdx]?.name}</span>
                </div>
                <span className="text-[11px] text-indigo-300 font-semibold">Gizli Sonuç</span>
              </>
            ) : (
              <>
                <span className="text-[11px] text-[#9CA3AF]">Doğru/yanlış maç sonunda açılır</span>
                <span className="text-[11px] text-indigo-300 font-semibold">Gizli Sonuç</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SCREEN 4: END-OF-GAME SUMMARY (HUGE #1 TOP + SUBTLE 2., 3. BELOW) */}
      {/* ================================================================= */}
      {screen === 'summary' && summaryData && (
        <div className="h-full overflow-y-auto px-4 py-5 space-y-5 pb-10">
          {/* HUGE #1 CHAMPION HERO AT THE VERY TOP */}
          {liveSummaryLeaderboard[0] && (
            <div className="text-center pt-2 pb-5 border-b border-white/[0.08] space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-[11px] font-extrabold uppercase tracking-widest text-amber-300">
                <Crown className="w-3.5 h-3.5" /> 1. ŞAMPİYON • {liveSummaryLeaderboard[0].score} PUAN
              </div>
              <h1 className="text-4xl font-black tracking-tight text-white leading-none break-words">
                {liveSummaryLeaderboard[0].name}
              </h1>
              <p className="text-sm font-medium text-amber-200/90 leading-relaxed max-w-xs mx-auto">
                “{liveSummaryLeaderboard[0].comment}”
              </p>
            </div>
          )}

          {/* 2., 3. AND SUBSEQUENT PLAYERS IN PLAIN, SUBTLE NORMAL TEXT GOING DOWN */}
          {liveSummaryLeaderboard.length > 1 && (
            <div className="divide-y divide-white/[0.06] px-1">
              {liveSummaryLeaderboard.slice(1).map((entry) => (
                <div key={`${entry.rank}_${entry.uid || entry.name}`} className="py-2.5 space-y-0.5">
                  <div className="flex items-baseline justify-between gap-2 text-sm font-normal text-[#D1D5DB]">
                    <span className="truncate">
                      <span className="text-[#9CA3AF] mr-1.5 tabular">{entry.rank}.</span>
                      {entry.name}
                      {entry.isCurrentUser && <span className="text-xs text-emerald-400/80 ml-1">(Sen)</span>}
                    </span>
                    <span className="text-xs text-[#9CA3AF] tabular shrink-0">
                      {entry.finished ? `${entry.score} puan` : 'Oynuyor...'}
                    </span>
                  </div>
                  <p className="text-xs font-normal text-[#9CA3AF] leading-relaxed pl-5">
                    {entry.comment}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Compact Board Emoji Summary */}
          <div className="bg-[#161920] border border-white/[0.08] rounded-2xl p-3.5 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold">Senin Tablo Özeti</div>
              <div className="text-[11px] text-[#9CA3AF] mt-0.5 tabular">
                Doğru: <span className="text-emerald-400 font-semibold">{summaryData.primary.correct}</span> •
                Yanlış: <span className="text-red-400 font-semibold">{summaryData.primary.wrong}</span>
              </div>
            </div>
            <div className="font-mono text-base leading-tight tracking-widest">
              {summaryData.emojiGrid.map((r, i) => <div key={i}>{r}</div>)}
            </div>
          </div>

          {/* Expandable Review Mode */}
          {summaryData.reviewItems.length > 0 && (
            <div className="bg-[#161920] border border-white/[0.08] rounded-2xl overflow-hidden">
              <button
                onClick={() => setReviewOpen((o) => !o)}
                className="w-full px-4 py-3 text-xs font-bold flex items-center justify-between"
              >
                <span className="flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-sky-400" /> Hatalar & Kaçırılanlar ({summaryData.reviewItems.length})
                </span>
                <ChevronRight className={`w-4 h-4 transition-transform ${reviewOpen ? 'rotate-90' : ''}`} />
              </button>
              {reviewOpen && (
                <div className="px-4 pb-3 space-y-2 border-t border-white/[0.06] pt-2.5">
                  {summaryData.reviewItems.map((it, i) => (
                    <div key={i} className="text-xs space-y-0.5 pb-2 border-b border-white/[0.05] last:border-0 last:pb-0">
                      <div className="font-semibold text-white">
                        {it.player}{' '}
                        <span className={it.type === 'wrong' ? 'text-red-400' : 'text-amber-400'}>
                          {it.type === 'wrong' ? `→ ${it.cellLabel} (Yanlış)` : '(Pas / Süre Bitti)'}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#9CA3AF]">
                        {it.type === 'wrong'
                          ? `Buraya uyanlar: ${it.examples.join(', ')}`
                          : `Uyduğu kareler: ${it.validLabels.join(', ')}`}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              onClick={handleShare}
              className="py-3 rounded-2xl bg-[#161920] border border-white/[0.1] text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Share2 className="w-4 h-4" /> Paylaş
            </button>
            <button
              onClick={() => {
                const backToGroup = activeRoom?.groupCode || activeGroupCode;
                setActiveRoomCode(null);
                if (backToGroup) {
                  setActiveGroupCode(backToGroup);
                  setScreen('group_chat');
                } else {
                  setScreen('home');
                }
              }}
              className="py-3 rounded-2xl bg-emerald-500 text-black text-xs font-extrabold flex items-center justify-center gap-1.5"
            >
              <Play className="w-4 h-4 fill-current" /> {activeRoom?.groupCode ? 'Gruba Dön' : 'Ana Menü'}
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* EXIT CONFIRMATION MODAL (CUSTOM IN-APP DIALOG)                    */}
      {/* ================================================================= */}
      {exitConfirmOpen && (
        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xs bg-[#161920] border border-white/[0.12] rounded-3xl p-5 space-y-4 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6 text-red-400" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-extrabold text-white">Oyundan Çıkmak İstiyor musun?</h3>
              <p className="text-xs text-[#9CA3AF] leading-relaxed">
                Oyundan çıkmak istediğinize emin misiniz? Mevcut maçtaki ilerlemen kaydedilmeyecek.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                onClick={handleCancelExit}
                className="py-2.5 rounded-xl bg-white/[0.08] text-xs font-bold text-white active:scale-95 transition"
              >
                Devam Et
              </button>
              <button
                onClick={handleConfirmExit}
                className="py-2.5 rounded-xl bg-red-500 text-white text-xs font-extrabold active:scale-95 transition"
              >
                Evet, Çık
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* PER-MODE RULES MODAL (OPENED BY SMALL RULES BUTTON)               */}
      {/* ================================================================= */}
      {rulesModalMode && MODE_RULES[rulesModalMode] && (
        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#161920] border border-white/[0.12] rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-emerald-400 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4" /> {MODE_RULES[rulesModalMode].title}
              </h3>
              <button onClick={() => setRulesModalMode(null)} className="p-1.5 rounded-lg bg-white/5">
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="space-y-2.5 text-xs text-[#D1D5DB] leading-relaxed">
              {MODE_RULES[rulesModalMode].items.map((line, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-emerald-400 font-bold">•</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <button
              onClick={() => setRulesModalMode(null)}
              className="w-full py-2.5 rounded-xl bg-white/10 text-xs font-bold text-white"
            >
              Anladım
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* BOTTOM SHEET SETUP MODALS                                         */}
      {/* ================================================================= */}
      {setupModal && (
        <div className="absolute inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-end">
          <div className="w-full bg-[#161920] border-t border-white/[0.12] rounded-t-3xl p-5 space-y-4 max-h-[84%] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">
                {setupModal === 'name' && 'Oyuncu Adını Değiştir'}
                {setupModal === 'online' && 'Online Oda Kur / Katıl'}
                {setupModal === 'classic' && 'Serbest Mod Ayarları'}
                {setupModal === 'packs' && 'Tematik Paket Seç'}
                {setupModal === 'duel' && 'Düello Modu'}
                {setupModal === 'create_group' && 'Yeni Arkadaş Grubu Kur'}
                {setupModal === 'join_group' && 'Grup Koduyla Katıl'}
                {setupModal === 'group_game' && 'Grup İçin Oyun Kur'}
              </h3>
              <div className="flex items-center gap-1.5">
                {['online', 'classic', 'packs', 'duel'].includes(setupModal) && (
                  <button
                    onClick={() => setRulesModalMode(setupModal === 'packs' ? 'pack' : setupModal)}
                    className="px-2 py-1 rounded-lg bg-white/5 text-[10px] text-[#9CA3AF] flex items-center gap-1"
                  >
                    <HelpCircle className="w-3 h-3" /> Kurallar
                  </button>
                )}
                <button onClick={() => setSetupModal(null)} className="p-1.5 rounded-lg bg-white/5">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {setupModal === 'name' && (
              <div className="space-y-3">
                <p className="text-xs text-[#9CA3AF]">
                  Liderlik tablosunda, online odalarda ve arkadaş gruplarında görünecek ismini belirle.
                </p>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-[#9CA3AF]">
                    <span>Yeni Oyuncu Adı</span>
                    <span className="tabular">{tempName.trim().length}/18</span>
                  </div>
                  <input
                    autoFocus
                    maxLength={18}
                    value={tempName}
                    onChange={(e) => { setTempName(e.target.value); if (nameError) setNameError(''); }}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleSaveName(); }}
                    placeholder="Örn: KaptanEfe"
                    className="w-full bg-[#0D0F12] border border-white/[0.14] rounded-xl px-3.5 py-3 text-sm font-semibold text-white outline-none focus:border-emerald-500"
                  />
                  {nameError && <div className="text-[11px] text-red-400 font-medium">{nameError}</div>}
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => setSetupModal(null)}
                    className="py-3 rounded-xl bg-white/[0.06] text-xs font-bold text-[#D1D5DB]"
                  >
                    Vazgeç
                  </button>
                  <button
                    onClick={handleSaveName}
                    className="py-3 rounded-xl bg-emerald-500 text-black font-extrabold text-sm"
                  >
                    Kaydet
                  </button>
                </div>
              </div>
            )}

            {setupModal === 'create_group' && (
              <div className="space-y-3">
                <p className="text-xs text-[#9CA3AF]">
                  Grubuna bir isim ver; oluşan davet kodunu arkadaşlarınla paylaşarak hep birlikte sohbet edip oyun oynayın.
                </p>
                <input
                  autoFocus
                  maxLength={28}
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleCreateGroup(); }}
                  placeholder="Örn: Halı Saha Tayfa"
                  className="w-full bg-[#0D0F12] border border-white/[0.14] rounded-xl px-3.5 py-3 text-sm text-white outline-none focus:border-emerald-500"
                />
                <button
                  onClick={handleCreateGroup}
                  className="w-full py-3.5 rounded-xl bg-emerald-500 text-black font-extrabold text-sm"
                >
                  Grubu Oluştur
                </button>
              </div>
            )}

            {setupModal === 'join_group' && (
              <div className="space-y-3">
                <p className="text-xs text-[#9CA3AF]">
                  Arkadaşının paylaştığı 5 haneli grup kodunu girerek gruba katıl.
                </p>
                <input
                  autoFocus
                  maxLength={6}
                  value={joinGroupCodeInput}
                  onChange={(e) => setJoinGroupCodeInput(e.target.value.toUpperCase())}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleJoinGroup(joinGroupCodeInput); }}
                  placeholder="ÖRN: K9P2M"
                  className="w-full bg-[#0D0F12] border border-white/[0.14] rounded-xl px-3.5 py-3 text-sm font-mono uppercase tracking-widest text-white outline-none focus:border-emerald-500"
                />
                <button
                  onClick={() => handleJoinGroup(joinGroupCodeInput)}
                  className="w-full py-3.5 rounded-xl bg-indigo-500 text-white font-extrabold text-sm"
                >
                  Gruba Katıl
                </button>
              </div>
            )}

            {setupModal === 'group_game' && activeGroup && (
              <div className="space-y-3.5">
                <p className="text-xs text-[#9CA3AF]">
                  Kurduğun oyun <span className="text-white font-semibold">{activeGroup.name}</span> sohbetinde otomatik olarak paylaşılacak ve gruptakiler tek dokunuşla katılabilecek.
                </p>
                <div className="space-y-1.5">
                  <div className="text-xs text-[#9CA3AF]">Oyun Paketi Seç</div>
                  <select
                    value={groupGamePackId}
                    onChange={(e) => setGroupGamePackId(e.target.value)}
                    className="w-full bg-[#0D0F12] border border-white/[0.12] rounded-xl px-3 py-3 text-xs text-white outline-none"
                  >
                    <option value="">Karışık Standart (4x4)</option>
                    {THEMATIC_PACKS.map((pk) => (
                      <option key={pk.id} value={pk.id}>{pk.name}</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={() => handleCreateOnlineRoom(activeGroup.code, groupGamePackId)}
                  className="w-full py-3.5 rounded-xl bg-emerald-500 text-black font-extrabold text-sm flex items-center justify-center gap-1.5"
                >
                  <Gamepad2 className="w-4 h-4" /> Oyunu Kur ve Sohbette Paylaş
                </button>
              </div>
            )}

            {setupModal === 'online' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="text-xs text-[#9CA3AF]">Yeni Online Oda Kur</div>
                  <select
                    value={roomPackId}
                    onChange={(e) => setRoomPackId(e.target.value)}
                    className="w-full bg-[#0D0F12] border border-white/[0.12] rounded-xl px-3 py-2.5 text-xs text-white outline-none"
                  >
                    <option value="">Karışık Standart (4x4)</option>
                    {THEMATIC_PACKS.map((pk) => (
                      <option key={pk.id} value={pk.id}>{pk.name}</option>
                    ))}
                  </select>
                  {myGroups.length > 0 && (
                    <select
                      value={roomTargetGroupCode}
                      onChange={(e) => setRoomTargetGroupCode(e.target.value)}
                      className="w-full bg-[#0D0F12] border border-white/[0.12] rounded-xl px-3 py-2.5 text-xs text-white outline-none"
                    >
                      <option value="">Grup Sohbetinde Paylaşma (Sadece Kod)</option>
                      {myGroups.map((g) => (
                        <option key={g.code} value={g.code}>📢 "{g.name}" Sohbetinde Paylaş</option>
                      ))}
                    </select>
                  )}
                  <button
                    onClick={() => handleCreateOnlineRoom()}
                    className="w-full py-3 rounded-xl bg-indigo-500 text-white font-extrabold text-xs"
                  >
                    Yeni Oda Oluştur
                  </button>
                </div>

                <div className="border-t border-white/[0.08] pt-3 space-y-2">
                  <div className="text-xs text-[#9CA3AF]">Oda Koduyla Katıl</div>
                  <div className="flex gap-2">
                    <input
                      value={joinCodeInput}
                      onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                      placeholder="ÖRN: A7K9P"
                      maxLength={6}
                      className="flex-1 bg-[#0D0F12] border border-white/[0.12] rounded-xl px-3 py-2.5 text-sm font-mono uppercase outline-none focus:border-emerald-500"
                    />
                    <button
                      onClick={() => handleJoinOnlineRoom(joinCodeInput)}
                      className="px-4 rounded-xl bg-emerald-500 text-black font-extrabold text-xs"
                    >
                      Katıl
                    </button>
                  </div>
                </div>

                {openRooms.length > 0 && (
                  <div className="border-t border-white/[0.08] pt-3 space-y-2">
                    <div className="text-xs text-[#9CA3AF]">Açık Online Odalar</div>
                    {openRooms.map((rm) => (
                      <button
                        key={rm.code}
                        onClick={() => handleJoinOnlineRoom(rm.code)}
                        className="w-full p-2.5 rounded-xl bg-[#0D0F12] border border-white/[0.08] flex items-center justify-between text-xs"
                      >
                        <span className="font-bold">#{rm.code} • {rm.hostName}</span>
                        <span className="text-emerald-400 font-semibold">
                          {Object.keys(rm.players || {}).length} Kişi →
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {setupModal === 'classic' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="text-xs text-[#9CA3AF]">Izgara Boyutu</div>
                  <div className="grid grid-cols-2 gap-2">
                    {[3, 4].map((sz) => (
                      <button
                        key={sz}
                        onClick={() => setClassicSize(sz)}
                        className={`py-2.5 rounded-xl text-xs font-bold border ${classicSize === sz ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' : 'bg-[#0D0F12] border-white/[0.08]'}`}
                      >
                        {sz}x{sz} {sz === 3 ? 'Hızlı' : 'Standart'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="text-xs text-[#9CA3AF]">Zorluk</div>
                  <div className="grid grid-cols-3 gap-2">
                    {['kolay', 'orta', 'zor'].map((d) => (
                      <button
                        key={d}
                        onClick={() => setClassicDiff(d)}
                        className={`py-2.5 rounded-xl text-xs font-bold capitalize border ${classicDiff === d ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' : 'bg-[#0D0F12] border-white/[0.08]'}`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => startMatch({ mode: 'classic', size: classicSize, difficulty: classicDiff })}
                  className="w-full py-3.5 rounded-xl bg-emerald-500 text-black font-extrabold text-sm"
                >
                  Oyunu Başlat
                </button>
              </div>
            )}

            {setupModal === 'packs' && (
              <div className="space-y-2.5">
                {THEMATIC_PACKS.map((pk) => (
                  <button
                    key={pk.id}
                    onClick={() => startMatch({ mode: 'pack', size: 4, packId: pk.id })}
                    className={`w-full text-left p-3.5 rounded-2xl bg-gradient-to-r ${pk.gradient} border flex items-center gap-3`}
                  >
                    <span className="text-2xl">{pk.icon}</span>
                    <div className="flex-1">
                      <div className="text-sm font-bold">{pk.name}</div>
                      <div className="text-[11px] text-[#9CA3AF]">{pk.desc}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-white/60" />
                  </button>
                ))}
              </div>
            )}

            {setupModal === 'duel' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setDuelModeType('bot')}
                    className={`py-2.5 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${duelModeType === 'bot' ? 'bg-sky-500/20 border-sky-400 text-sky-300' : 'bg-[#0D0F12] border-white/[0.08]'}`}
                  >
                    <Bot className="w-4 h-4" /> Bot'a Karşı
                  </button>
                  <button
                    onClick={() => setDuelModeType('local')}
                    className={`py-2.5 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${duelModeType === 'local' ? 'bg-sky-500/20 border-sky-400 text-sky-300' : 'bg-[#0D0F12] border-white/[0.08]'}`}
                  >
                    <Users className="w-4 h-4" /> 2–4 Kişi Sıralı
                  </button>
                </div>

                {duelModeType === 'local' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
                      <span>Oyuncular ({duelNames.length})</span>
                      <div className="flex gap-1.5">
                        {duelNames.length > 2 && (
                          <button onClick={() => setDuelNames((n) => n.slice(0, -1))} className="p-1 rounded bg-white/10"><Minus className="w-3.5 h-3.5" /></button>
                        )}
                        {duelNames.length < 4 && (
                          <button onClick={() => setDuelNames((n) => [...n, `Oyuncu ${n.length + 1}`])} className="p-1 rounded bg-white/10"><Plus className="w-3.5 h-3.5" /></button>
                        )}
                      </div>
                    </div>
                    {duelNames.map((nm, idx) => (
                      <input
                        key={idx}
                        value={nm}
                        onChange={(e) => setDuelNames((arr) => arr.map((v, i) => (i === idx ? e.target.value : v)))}
                        className="w-full bg-[#0D0F12] border border-white/[0.1] rounded-xl px-3 py-2 text-xs outline-none focus:border-sky-400"
                      />
                    ))}
                  </div>
                )}

                <button
                  onClick={() => {
                    const participants =
                      duelModeType === 'bot'
                        ? [
                            { name: profile.playerName || 'Oyuncu', isBot: false, color: PLAYER_COLORS[0] },
                            { name: 'GurmeBot', isBot: true, color: PLAYER_COLORS[1] },
                          ]
                        : duelNames.map((nm, idx) => ({
                            name: nm.trim() || `Oyuncu ${idx + 1}`,
                            isBot: false,
                            color: PLAYER_COLORS[idx % PLAYER_COLORS.length],
                          }));
                    startMatch({ mode: 'duel', size: 4, participants });
                  }}
                  className="w-full py-3.5 rounded-xl bg-sky-500 text-black font-extrabold text-sm"
                >
                  Düelloyu Başlat
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [viewportW, setViewportW] = useState(() => (typeof window !== 'undefined' ? window.innerWidth : 390));
  const [forceMobilePreview, setForceMobilePreview] = useState(false);

  useEffect(() => {
    document.title = 'Futbol Gurme';
    const onResize = () => setViewportW(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isMobileViewport = viewportW <= 540;

  return (
    <AppErrorBoundary>
      {!isMobileViewport && !forceMobilePreview ? (
        <DesktopGate onEnablePreview={() => setForceMobilePreview(true)} />
      ) : isMobileViewport ? (
        <div className="w-full h-[100dvh] overflow-hidden bg-[#0D0F12]">
          <MobileBingoApp />
        </div>
      ) : (
        <div className="min-h-screen bg-[#060709] flex flex-col items-center justify-center p-4 gap-3">
          <div className="w-[390px] h-[844px] max-h-[92vh] rounded-[44px] border-[8px] border-[#1F242E] shadow-2xl overflow-hidden relative bg-[#0D0F12]">
            <MobileBingoApp />
          </div>
          <button
            onClick={() => setForceMobilePreview(false)}
            className="text-xs text-[#9CA3AF] hover:text-white transition"
          >
            Masaüstü Bilgilendirme Ekranına Dön
          </button>
        </div>
      )}
    </AppErrorBoundary>
  );
}