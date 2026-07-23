'use client';

import { useState } from 'react';
import { Trophy, Award, ArrowLeft, Home as HomeIcon } from 'lucide-react';
import { format } from 'date-fns';

type RaceMeeting = {
  id: number;
  track: string;
  races: number;
  time: string;
  location: string;
  slug?: string;
  countryCode?: string;
};

type Horse = {
  id: number;
  name: string;
  number: number;
  jockey: string;
  trainer: string;
  weight: string;
  form: string;
  predictedWin: number;
  explanation: string;
};

function Predictions({ raceNumber, meeting, horses, bestBet }: { 
  raceNumber: number; 
  meeting: RaceMeeting | null;
  horses: Horse[];
  bestBet: Horse | null;
}) {
  if (!meeting || horses.length === 0) {
    return <div className="text-center text-gray-400 py-12">Loading predictions...</div>;
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }} className="bg-zinc-900/90 border border-zinc-700 rounded-3xl p-8 md:p-10">
      <h3 style={{ textAlign: 'center' }} className="text-3xl font-bold mb-8 text-white">
        Race {raceNumber} — {meeting.track}
      </h3>

      {bestBet && (
        <div style={{ textAlign: 'center' }} className="mb-12 bg-gradient-to-r from-amber-500/10 border border-amber-500/30 rounded-2xl p-8">
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '16px' }}>
            <Award className="text-amber-400 w-8 h-8" />
            <h4 className="text-2xl font-bold text-amber-400">TRACK PROPHET BEST BET</h4>
          </div>
          <div className="text-3xl font-bold">{bestBet.name} — {bestBet.predictedWin}% Win Probability</div>
          <p className="text-gray-400 mt-1">{bestBet.jockey} • {bestBet.trainer} | Form: {bestBet.form}</p>
          <p className="text-amber-300 mt-3 text-sm">{bestBet.explanation}</p>
        </div>
      )}

      <h4 style={{ textAlign: 'center' }} className="text-xl font-semibold mb-6 text-white flex items-center justify-center gap-2">
        <Trophy className="text-amber-400" /> Ranked Predictions
      </h4>

      <div className="space-y-4" style={{ maxWidth: '1000px', margin: '0 auto' }}>
        {horses.map((horse, i) => (
          <div key={horse.id} className="flex justify-between items-center bg-zinc-800 p-6 rounded-2xl">
            <div className="flex items-center gap-6 flex-1">
              <div className="w-12 h-12 rounded-xl bg-zinc-700 flex items-center justify-center text-2xl font-bold text-amber-400">
                {horse.number}
              </div>
              <div>
                <div className="text-xl font-semibold">{horse.name}</div>
                <div className="text-sm text-gray-400">{horse.jockey} • {horse.trainer}</div>
                <div className="text-xs text-gray-500">Form: {horse.form}</div>
                <p className="text-xs text-gray-400 mt-1">{horse.explanation}</p>
              </div>
            </div>
            <div className="text-right ml-6">
              <div className="text-3xl font-bold text-amber-400">{horse.predictedWin}%</div>
              <div className="text-xs text-gray-500">Win Prob.</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedCountry, setSelectedCountry] = useState<'au' | 'all'>('au');
  const [meetings, setMeetings] = useState<RaceMeeting[]>([]);
  const [selectedMeeting, setSelectedMeeting] = useState<RaceMeeting | null>(null);
  const [selectedRaceNumber, setSelectedRaceNumber] = useState<number | null>(null);
  const [horses, setHorses] = useState<Horse[]>([]);
  const [bestBet, setBestBet] = useState<Horse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

    const findMeetings = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/meetings?date=${selectedDate}&country=${selectedCountry}`);
      if (!response.ok) throw new Error('Failed');

      const data = await response.json();

            const realMeetings: any[] = data.meetings?.map((m: any, index: number) => ({
        id: index,
        track: m.track || m.venue || "Unknown Track",
        races: m.races?.length || 8,
        time: m.races?.[0]?.time || m.firstRaceTime || "1:00 PM",
        location: m.country?.toUpperCase() === "AU" ? "Australia" : (m.country || "International"),
        slug: m.slug,
        countryCode: m.country
      })) || [];

      if (selectedCountry === 'au') {
        const filtered = realMeetings.filter(m => m.countryCode?.toUpperCase() === 'AU');
        setMeetings(filtered.length > 0 ? filtered : getMockMeetings());
      } else {
        setMeetings(realMeetings.length > 0 ? realMeetings : getMockMeetings());
      }
    } catch (err) {
      setError("Using sample data (real API call failed)");
      setMeetings(getMockMeetings());
    } finally {
      setLoading(false);
    }
  };

  const getMockMeetings = (): RaceMeeting[] => [
    { id: 1, track: "Ipswich", races: 8, time: "1:27 PM", location: "QLD" },
    { id: 2, track: "Northam", races: 7, time: "2:00 PM", location: "WA" },
  ];

  const goHome = () => {
    setMeetings([]);
    setSelectedMeeting(null);
    setSelectedRaceNumber(null);
    setHorses([]);
    setBestBet(null);
  };

  const goBack = () => {
    if (selectedRaceNumber !== null) {
      setSelectedRaceNumber(null);
      setHorses([]);
      setBestBet(null);
    } else if (selectedMeeting !== null) {
      setSelectedMeeting(null);
    }
  };

  const selectMeeting = (meeting: RaceMeeting) => {
    setSelectedMeeting(meeting);
    setSelectedRaceNumber(null);
    setHorses([]);
    setBestBet(null);
  };

  const selectRace = async (raceNumber: number) => {
    if (!selectedMeeting?.slug) return;

    setSelectedRaceNumber(raceNumber);
    setHorses([]);
    setBestBet(null);

    try {
      const response = await fetch(`/api/horses?slug=${selectedMeeting.slug}&raceNumber=${raceNumber}`);
      const data = await response.json();

      if (response.status === 404 || (data.detail && data.detail.includes("Race not found"))) {
        setError(`Race data not available yet for ${selectedMeeting.track} Race ${raceNumber}.`);
        return;
      }

      const realHorses: Horse[] = (data.runners || []).filter((h: any) => !h.scratched).slice(0, 5).map((h: any, index: number) => {
        let score = 12;

        if (h.form) {
          const recent = parseInt(h.form[0]) || 5;
          score += (6 - recent) * 22;
        }

        if (h.barrier) {
          score += Math.max(0, 24 - h.barrier) * 4;
        }

        if (h.weight) {
          score += Math.max(0, 62 - h.weight) * 2.5;
        }

        const topJockeys = ["Kah", "Pike", "Berry", "McEvoy", "Zahra"];
        if (topJockeys.some(j => h.jockey?.toLowerCase().includes(j.toLowerCase()))) {
          score += 25;
        }

        score += (Math.random() * 95) - 47.5;

        const predictedWin = Math.max(5, Math.min(78, Math.floor(score)));

        return {
          id: index,
          name: h.name || `Horse ${index + 1}`,
          number: h.number || index + 1,
          jockey: h.jockey || "Unknown Jockey",
          trainer: h.trainer || "Unknown Trainer",
          weight: `${h.weight}kg`,
          form: h.form || "N/A",
          predictedWin: predictedWin,
          explanation: `Form: ${h.form || 'N/A'} • Barrier ${h.barrier || 'N/A'}`
        };
      });

      realHorses.sort((a, b) => b.predictedWin - a.predictedWin);

      setHorses(realHorses);
      if (realHorses.length > 0) setBestBet(realHorses[0]);
    } catch (err) {
      console.error("Failed to fetch horses", err);
      setError("Race data not available yet.");
      const mockHorses: Horse[] = Array.from({ length: 5 }, (_, i) => ({
        id: Date.now() + i,
        name: `Power Strike ${raceNumber + i}`,
        number: i + 1,
        jockey: ["J. Kah", "W. Pike", "T. Berry"][i % 3],
        trainer: ["C. Waller", "G. Williams", "J. Cummings"][i % 3],
        weight: `${55 + i}kg`,
        form: `${(i + 1)}-2-4`,
        predictedWin: 35 - i * 5,
        explanation: `Strong recent form at ${selectedMeeting.track}.`
      }));
      setHorses(mockHorses);
      setBestBet(mockHorses[0]);
    }
  };

     return (
    <div className="min-h-screen bg-zinc-950 pb-20">
      <header className="border-b border-zinc-800 bg-black/95 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center">
          <div className="flex-1 flex justify-center">
            <img 
              src="/logo.png" 
              alt="Track Prophet Logo" 
              style={{ height: '160px', width: 'auto' }}
            />
          </div>

          <div className="flex items-center gap-3">
            {(selectedMeeting || selectedRaceNumber) && (
              <button 
                onClick={goBack}
                className="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-2xl text-sm flex items-center gap-2 transition-all"
              >
                <ArrowLeft size={16} /> Back
              </button>
            )}

            <button 
              onClick={goHome}
              className="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-2xl text-sm flex items-center gap-2 transition-all"
            >
              <HomeIcon size={16} /> Home
            </button>

            <div className="flex items-center gap-2 text-emerald-400 ml-3">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div> LIVE
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-6 py-12">
        {error && <p className="text-red-400 text-center mb-8">{error}</p>}

        {!selectedMeeting && (
          <div style={{ maxWidth: '420px', margin: '0 auto' }} className="bg-zinc-900 border border-zinc-700 rounded-3xl p-10 text-center">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="block text-sm font-medium mb-3 text-zinc-400">Race Meeting Date</label>
                <input 
                  type="date" 
                  value={selectedDate} 
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl px-6 py-5 text-white focus:border-amber-500 focus:outline-none" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-3 text-zinc-400">Country</label>
                <select 
                  value={selectedCountry} 
                  onChange={(e) => setSelectedCountry(e.target.value as 'au' | 'all')}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl px-6 py-5 text-white focus:border-amber-500 focus:outline-none"
                >
                  <option value="au">🇦🇺 Australia Only</option>
                  <option value="all">🌍 All Countries</option>
                </select>
              </div>
            </div>

            <button 
              onClick={findMeetings}
              disabled={loading}
              style={{ width: '100%', maxWidth: '300px', margin: '2rem auto 0' }}
              className="px-12 py-4 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-black font-bold text-lg rounded-2xl transition-all active:scale-95 disabled:opacity-50"
            >
              {loading ? "LOADING..." : "FIND RACE MEETINGS"}
            </button>
          </div>
        )}

        {meetings.length > 0 && !selectedMeeting && (
          <div>
            <h2 style={{ textAlign: 'center' }} className="text-4xl font-bold mb-10 text-white">Race Meetings - {selectedDate}</h2>
            <div style={{ maxWidth: '1200px', margin: '0 auto' }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {meetings.map((meeting) => (
                <div
                  key={meeting.id}
                  onClick={() => selectMeeting(meeting)}
                  className="p-8 rounded-3xl border border-zinc-700 hover:border-amber-500 cursor-pointer transition-all hover:scale-105 bg-zinc-900"
                >
                  <h3 style={{ textAlign: 'center' }} className="text-3xl font-bold text-white mb-2">{meeting.track}</h3>
                  <p style={{ textAlign: 'center' }} className="text-zinc-400">{meeting.location} • {meeting.races} races</p>
                  <p style={{ textAlign: 'center' }} className="text-amber-400 mt-4 text-lg">First race {meeting.time}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedMeeting && !selectedRaceNumber && (
          <div className="mt-12">
            <h3 style={{ textAlign: 'center' }} className="text-3xl font-bold mb-8 text-white">Races at {selectedMeeting.track}</h3>
            <div style={{ maxWidth: '900px', margin: '0 auto' }} className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
              {Array.from({ length: selectedMeeting.races }, (_, i) => (
                <button
                  key={i}
                  onClick={() => selectRace(i + 1)}
                  className="p-8 rounded-3xl text-left transition-all border border-zinc-700 hover:border-amber-500 hover:scale-105 bg-zinc-900"
                >
                  <span className="text-amber-400 font-mono block text-xl">R{i + 1}</span>
                  <p className="font-medium text-white text-lg mt-1">Race {i + 1}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {selectedRaceNumber && (
          <div className="mt-8">
            <Predictions 
              raceNumber={selectedRaceNumber} 
              meeting={selectedMeeting} 
              horses={horses}
              bestBet={bestBet} 
            />
          </div>
        )}
      </main>
    </div>
  );
} 