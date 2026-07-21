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

function Predictions({ raceNumber, meeting }: { raceNumber: number; meeting: RaceMeeting | null }) {
  if (!meeting) return null;

  const jockeys = ["J. Kah", "W. Pike", "T. Berry", "K. McEvoy", "N. Rawiller", "R. King", "M. Zahra", "D. Oliver"];
  const trainers = ["C. Waller", "G. & A. Williams", "J. Cummings", "Snowden Bros", "M. Smith", "P. Moody", "T. Busuttin", "D. O'Brien"];

  const newHorses: Horse[] = Array.from({ length: 5 }, (_, i) => {
    const offset = (raceNumber + i) % 8;
    return {
      id: Date.now() + i,
      name: `Horse ${i + 1} ${raceNumber}`,
      number: i + 1,
      jockey: jockeys[offset],
      trainer: trainers[offset],
      weight: `${55 + i}kg`,
      form: `${i + 1}-2-4`,
      predictedWin: Math.max(8, 35 - i * 5 - (raceNumber % 3)),
      explanation: `Strong recent form with top jockey. Well suited to ${meeting.track} conditions today.`
    };
  });

  const bestBet = newHorses[0];

  return (
    <div className="bg-gray-900/90 border border-gray-600 rounded-3xl p-8 md:p-10">
      <h3 className="text-3xl font-bold mb-8 text-center text-white">
        Race {raceNumber} — {meeting.track}
      </h3>

      {/* Best Bet */}
      <div className="mb-12 bg-gradient-to-r from-amber-500/10 border border-amber-500/30 rounded-2xl p-8">
        <div className="flex items-center gap-3 mb-4">
          <Award className="text-amber-400 w-8 h-8" />
          <h4 className="text-2xl font-bold text-amber-400">GALLLOPING GURU BEST BET</h4>
        </div>
        <div className="text-3xl font-bold">{bestBet.name} — {bestBet.predictedWin}% Win Probability</div>
        <p className="text-gray-400 mt-1">{bestBet.jockey} • {bestBet.trainer} | Form: {bestBet.form}</p>
        <p className="text-amber-300 mt-3 text-sm">{bestBet.explanation}</p>
      </div>

      {/* Ranked Predictions */}
      <h4 className="text-xl font-semibold mb-6 text-center text-white flex items-center justify-center gap-2">
        <Trophy className="text-amber-400" /> Ranked Predictions
      </h4>

      <div className="space-y-4">
        {newHorses.map((horse, i) => (
          <div key={horse.id} className="flex justify-between items-center bg-gray-800 p-6 rounded-2xl">
            <div className="flex items-center gap-6 flex-1">
              <div className="w-12 h-12 rounded-xl bg-gray-700 flex items-center justify-center text-2xl font-bold text-amber-400">
                {i + 1}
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
  const [selectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [meetings, setMeetings] = useState<RaceMeeting[]>([]);
  const [selectedMeeting, setSelectedMeeting] = useState<RaceMeeting | null>(null);
  const [selectedRaceNumber, setSelectedRaceNumber] = useState<number | null>(null);

  const findMeetings = () => {
    const mockMeetings: RaceMeeting[] = [
      { id: 1, track: "Ipswich", races: 8, time: "1:27 PM", location: "QLD" },
      { id: 2, track: "Northam", races: 7, time: "2:00 PM", location: "WA" },
      { id: 3, track: "Casino", races: 6, time: "1:15 PM", location: "NSW" },
    ];
    setMeetings(mockMeetings);
    setSelectedMeeting(null);
    setSelectedRaceNumber(null);
  };

  const selectMeeting = (meeting: RaceMeeting) => {
    setSelectedMeeting(meeting);
    setSelectedRaceNumber(null);
  };

  const selectRace = (raceNumber: number) => {
    setSelectedRaceNumber(raceNumber);
  };

  return (
    <div className="galloping-bg min-h-screen pb-20">
      {/* Header remains the same */}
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
        {/* Search Form - same as before */}
        <div className="max-w-md mx-auto bg-gray-900/90 border border-gray-600 rounded-3xl p-8 md:p-10 mb-12 text-center">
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

          <button onClick={findMeetings} className="mt-8 px-12 py-4 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-black font-bold text-lg rounded-2xl transition-all active:scale-95">
            FIND RACE MEETINGS
          </button>
        </div>

        {/* Meetings, Races, Predictions */}
        {meetings.length > 0 && (
          <div>
            <h2 className="text-3xl font-bold mb-8 text-center text-white">Race Meetings - {selectedDate}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {meetings.map((meeting) => (
                <div key={meeting.id} onClick={() => selectMeeting(meeting)} className={`p-8 rounded-3xl border cursor-pointer transition-all hover:scale-105 ${selectedMeeting?.id === meeting.id ? 'border-amber-500 bg-gray-800' : 'border-gray-700 hover:border-gray-500'}`}>
                  <h3 className="text-2xl font-bold text-white text-center">{meeting.track}</h3>
                  <p className="text-gray-400 text-center">{meeting.location} • {meeting.races} races</p>
                  <p className="text-amber-400 mt-4 text-center">First race {meeting.time}</p>
                </div>
              ))}
            </div>

            {selectedMeeting && (
              <div className="mt-12">
                <h3 className="text-2xl font-bold mb-6 text-center text-white">Races at {selectedMeeting.track}</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
                  {Array.from({ length: selectedMeeting.races }, (_, i) => (
                    <button key={i} onClick={() => selectRace(i + 1)} className={`p-6 rounded-2xl text-left transition-all border hover:scale-105 ${selectedRaceNumber === i + 1 ? 'border-amber-500 bg-gray-800' : 'border-gray-700 hover:border-gray-500'}`}>
                      <span className="text-amber-400 font-mono block">R{i + 1}</span>
                      <p className="font-medium text-white">Race {i + 1}</p>
                    </button>
                  ))}
                </div>

                {selectedRaceNumber && <Predictions raceNumber={selectedRaceNumber} meeting={selectedMeeting} />}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}