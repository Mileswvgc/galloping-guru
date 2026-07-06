'use client';

import { useState } from 'react';
import { Calendar, Trophy, Award } from 'lucide-react';
import { format } from 'date-fns';

type RaceMeeting = {
  id: number;
  track: string;
  races: number;
  time: string;
  location: string;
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

export default function Home() {
  const [selectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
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
    setSelectedMeeting(null);
    setSelectedRaceNumber(null);
    setHorses([]);
    setBestBet(null);

    try {
      // Try public source
      const response = await fetch(`https://api.punters.com.au/v1/meetings?date=${selectedDate}&country=au`);
      if (response.ok) {
        const data = await response.json();
        const realMeetings = data.map((m: any, index: number) => ({
          id: index,
          track: m.venue || m.name,
          races: m.races || 8,
          time: m.firstRace || "1:00 PM",
          location: m.state || "Australia",
        }));
        setMeetings(realMeetings.length > 0 ? realMeetings : getMockMeetings());
      } else {
        throw new Error('API failed');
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
    { id: 3, track: "Casino", races: 6, time: "1:15 PM", location: "NSW" },
  ];

  const selectMeeting = (meeting: RaceMeeting) => {
    setSelectedMeeting(meeting);
    setSelectedRaceNumber(null);
    setHorses([]);
    setBestBet(null);
  };

  const selectRace = (raceNumber: number) => {
    setSelectedRaceNumber(raceNumber);

    const jockeys = ["J. Kah", "W. Pike", "T. Berry", "K. McEvoy", "N. Rawiller", "R. King", "M. Zahra", "D. Oliver"];
    const trainers = ["C. Waller", "G. & A. Williams", "J. Cummings", "Snowden Bros", "M. Smith", "P. Moody", "T. Busuttin", "D. O'Brien"];

    const newHorses: Horse[] = [
      { id: Date.now() + 1, name: `Power Strike ${raceNumber}`, number: 1, jockey: jockeys[raceNumber % 8], trainer: trainers[raceNumber % 8], weight: "58kg", form: "1-2-4", predictedWin: 35 - (raceNumber % 5), explanation: "Excellent recent form, top jockey, perfectly suited to the distance and track conditions." },
      { id: Date.now() + 2, name: `Thunder Bolt ${raceNumber}`, number: 4, jockey: jockeys[(raceNumber + 1) % 8], trainer: trainers[(raceNumber + 1) % 8], weight: "57kg", form: "2-1-5", predictedWin: 27 - (raceNumber % 4), explanation: "Strong draw and consistent performer. Good speed figures on this surface." },
      { id: Date.now() + 3, name: `Royal Flame ${raceNumber}`, number: 2, jockey: jockeys[(raceNumber + 2) % 8], trainer: trainers[(raceNumber + 2) % 8], weight: "59kg", form: "3-4-1", predictedWin: 18, explanation: "Light weight advantage but needs to improve on recent runs." },
      { id: Date.now() + 4, name: `Golden Gift ${raceNumber}`, number: 7, jockey: jockeys[(raceNumber + 3) % 8], trainer: trainers[(raceNumber + 3) % 8], weight: "56kg", form: "4-3-2", predictedWin: 13, explanation: "Good jockey but the wide draw is a disadvantage today." },
      { id: Date.now() + 5, name: `Shadow Runner ${raceNumber}`, number: 5, jockey: jockeys[(raceNumber + 4) % 8], trainer: trainers[(raceNumber + 4) % 8], weight: "55kg", form: "5-6-4", predictedWin: 9, explanation: "Needs a big improvement to be competitive in this race." },
    ];

    setHorses(newHorses);
    setBestBet(newHorses[0]);
  };
  
  return (
    <div className="galloping-bg min-h-screen pb-20">
      {/* Header */}
      <header className="border-b border-gray-700 bg-black/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center text-3xl shadow-lg">🐎</div>
            <div>
              <h1 className="text-4xl font-bold tracking-tight text-white">Galloping Guru</h1>
              <p className="text-amber-400">Australia Horse Racing Predictions</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-emerald-400">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div> LIVE
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-6 py-12">
        {/* Search Form */}
        <div style={{ textAlign: 'center', maxWidth: '400px', margin: '0 auto' }} className="bg-gray-900/90 border border-gray-600 rounded-3xl p-8 md:p-10 mb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="block text-sm font-medium mb-3 text-gray-300">Race Meeting Date</label>
              <input type="date" value={selectedDate} className="w-full bg-gray-800 border border-gray-600 rounded-2xl px-6 py-5 text-white" readOnly />
            </div>
            <div>
              <label className="block text-sm font-medium mb-3 text-gray-300">Country</label>
              <div className="bg-gray-800 border border-gray-600 rounded-2xl px-6 py-5 text-white">🇦🇺 Australia</div>
            </div>
          </div>

          <button 
            onClick={findMeetings}
            style={{ margin: '2rem auto 0', display: 'block' }}
            className="px-12 py-4 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-black font-bold text-lg rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-95"
          >
            FIND RACE MEETINGS
          </button>
        </div>

        {/* Meetings */}
        {meetings.length > 0 && (
          <div className="mb-12">
            <h2 style={{ textAlign: 'center' }} className="text-3xl font-bold mb-8 text-white">Race Meetings - {selectedDate}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {meetings.map((meeting) => (
                <div
                  key={meeting.id}
                  onClick={() => selectMeeting(meeting)}
                  className={`p-8 rounded-3xl border cursor-pointer transition-all hover:scale-105 ${selectedMeeting?.id === meeting.id ? 'border-amber-500 bg-gray-800 shadow-lg' : 'border-gray-700 hover:border-gray-500'}`}
                >
                  <h3 className="text-2xl font-bold text-white text-center">{meeting.track}</h3>
                  <p className="text-gray-400 text-center">{meeting.location} • {meeting.races} races</p>
                  <p className="text-amber-400 mt-4 text-center">First race {meeting.time}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Races */}
        {selectedMeeting && (
          <div>
            <h3 style={{ textAlign: 'center' }} className="text-2xl font-bold mb-6 text-white">Races at {selectedMeeting.track}</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
              {Array.from({ length: selectedMeeting.races }, (_, i) => (
                <button
                  key={i}
                  onClick={() => selectRace(i + 1)}
                  className={`p-6 rounded-2xl text-left transition-all border hover:scale-105 ${selectedRaceNumber === i + 1 ? 'border-amber-500 bg-gray-800' : 'border-gray-700 hover:border-gray-500'}`}
                >
                  <span className="text-amber-400 font-mono block">R{i + 1}</span>
                  <p className="font-medium text-white">Race {i + 1}</p>
                </button>
              ))}
            </div>

            {/* Predictions */}
            {selectedRaceNumber && (
              <div className="bg-gray-900/90 border border-gray-600 rounded-3xl p-8 md:p-10">
                <h3 style={{ textAlign: 'center' }} className="text-3xl font-bold mb-8 text-white">Race {selectedRaceNumber} — {selectedMeeting.track}</h3>

                <div className="mb-12 bg-gradient-to-r from-amber-500/10 border border-amber-500/30 rounded-2xl p-8">
                  <div className="flex items-center gap-3 mb-4">
                    <Award className="text-amber-400 w-8 h-8" />
                    <h4 className="text-2xl font-bold text-amber-400">GALLLOPING GURU BEST BET</h4>
                  </div>
                  <div className="text-3xl font-bold">Power Strike {selectedRaceNumber} — 35% Win Probability</div>
                  <p className="text-gray-400 mt-1">J. Kah • C. Waller | Form: 1-2-4</p>
                  <p className="text-amber-300 mt-3 text-sm">Excellent recent form, top jockey, perfectly suited to the distance and track conditions.</p>
                </div>

                <h4 style={{ textAlign: 'center' }} className="text-xl font-semibold mb-6 text-white">
                  <Trophy className="text-amber-400" /> Ranked Predictions
                </h4>

                <div className="space-y-4">
                  {Array.from({ length: 5 }, (_, i) => (
                    <div key={i} className="flex justify-between items-center bg-gray-800 p-6 rounded-2xl">
                      <div className="flex items-center gap-6 flex-1">
                        <div className="w-12 h-12 rounded-xl bg-gray-700 flex items-center justify-center text-2xl font-bold text-amber-400">
                          {i + 1}
                        </div>
                        <div>
                          <div className="text-xl font-semibold">Horse {i + 1} {selectedRaceNumber}</div>
                          <div className="text-sm text-gray-400">Jockey {i + 1} • Trainer {i + 1}</div>
                          <div className="text-xs text-gray-500">Form: {i + 1}-2-4</div>
                          <p className="text-xs text-gray-400 mt-1">Strong recent form and top jockey. Perfectly suited to today's conditions at {selectedMeeting.track}.</p>
                        </div>
                      </div>
                      <div className="text-right ml-6">
                        <div className="text-3xl font-bold text-amber-400">{35 - i * 5}%</div>
                        <div className="text-xs text-gray-500">Win Prob.</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}