import React, { useEffect, useState } from "react";
import Papa from "papaparse";

export default function Dream11Tracker() {
  const [matches, setMatches] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Papa.parse(
      "https://docs.google.com/spreadsheets/d/e/2PACX-1vR_lUiFH2cmJx0LpNR5Y-y9XtewIiTTAU3X2K9gsjlxezoGiVyPv2tyHsfOyeztgTpaHlJ3GCupc-XA/pub?output=csv",
      {
        download: true,
        header: true,
        skipEmptyLines: true,

        complete: (results) => {
          console.log(results.data);

          const formattedMatches = [];
          const winnings = {};

          results.data.forEach((rawRow, index) => {
            // Clean headers
            const row = {};

            Object.keys(rawRow).forEach((key) => {
              row[key.trim()] =
                rawRow[key];
            });

            const match =
              row["Teams"] ||
              row["Match"];

            if (
              !match ||
              match === "Total Won" ||
              match === "Total Podiums"
            ) {
              return;
            }

            const firstWinner =
              row["1st Winner"] ||
              row["1st(125)"] ||
              "";

            const secondWinner =
              row["2nd Winner"] ||
              row["2nd(70)"] ||
              "";

            const thirdWinner =
              row["3rd Winner"] ||
              row["3rd(45)"] ||
              "";

            const firstAmount = Number(
              row["1st Amount"] || 125
            );

            const secondAmount = Number(
              row["2nd Amount"] || 70
            );

            const thirdAmount = Number(
              row["3rd Amount"] || 45
            );

            formattedMatches.push({
              id: index + 1,
              match,
              firstWinner,
              secondWinner,
              thirdWinner,
              firstAmount,
              secondAmount,
              thirdAmount,
            });

            const addPlayerStats = (
              playersString,
              amount,
              position
            ) => {
              if (!playersString) return;

              const players = playersString
                .split(",")
                .map((p) => p.trim())
                .filter(Boolean);

              players.forEach((player) => {
                if (!winnings[player]) {
                  winnings[player] = {
                    player,
                    totalWon: 0,
                    podiums: 0,
                    firsts: 0,
                    seconds: 0,
                    thirds: 0,
                  };
                }

                winnings[player].totalWon +=
                  amount;

                winnings[player].podiums += 1;

                if (position === 1)
                  winnings[player].firsts += 1;

                if (position === 2)
                  winnings[player].seconds += 1;

                if (position === 3)
                  winnings[player].thirds += 1;
              });
            };

            addPlayerStats(
              firstWinner,
              firstAmount,
              1
            );

            addPlayerStats(
              secondWinner,
              secondAmount,
              2
            );

            addPlayerStats(
              thirdWinner,
              thirdAmount,
              3
            );
          });

          const leaderboardArray = Object.values(
            winnings
          ).sort((a, b) => b.totalWon - a.totalWon);

          setMatches(formattedMatches);
          setLeaderboard(leaderboardArray);

          setLoading(false);
        },

        error: (err) => {
          console.error(err);
          setLoading(false);
        },
      }
    );
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-3xl font-bold">
        Loading Dream11 Data...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">

        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-3xl p-8 shadow-lg">
          <h1 className="text-4xl font-bold">
            Dream11 Winnings Tracker 🏏
          </h1>

          <p className="mt-2 text-lg opacity-90">
            Live Synced with Google Sheets
          </p>
        </div>

        {/* Leaderboard */}
        <div className="bg-white rounded-3xl shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold">
              Leaderboard
            </h2>

            <div className="bg-indigo-100 text-indigo-700 px-4 py-2 rounded-xl font-medium">
              Matches: {matches.length}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100 text-left">
                  <th className="p-4">Rank</th>
                  <th className="p-4">Player</th>
                  <th className="p-4">Total Won</th>
                  <th className="p-4">Podiums</th>
                  <th className="p-4">1st</th>
                  <th className="p-4">2nd</th>
                  <th className="p-4">3rd</th>
                </tr>
              </thead>

              <tbody>
                {leaderboard.map((item, index) => (
                  <tr
                    key={item.player}
                    className="border-b hover:bg-gray-50"
                  >
                    <td className="p-4 font-bold">
                      #{index + 1}
                    </td>

                    <td className="p-4 font-semibold">
                      {item.player}
                    </td>

                    <td className="p-4 text-green-600 font-bold">
                      ₹{item.totalWon}
                    </td>

                    <td className="p-4">
                      {item.podiums}
                    </td>

                    <td className="p-4">
                      🥇 {item.firsts}
                    </td>

                    <td className="p-4">
                      🥈 {item.seconds}
                    </td>

                    <td className="p-4">
                      🥉 {item.thirds}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Match History */}
        <div className="bg-white rounded-3xl shadow-md p-6">
          <h2 className="text-2xl font-semibold mb-6">
            Match History
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100 text-left">
                  <th className="p-4">Match</th>
                  <th className="p-4">🥇 1st Place</th>
                  <th className="p-4">🥈 2nd Place</th>
                  <th className="p-4">🥉 3rd Place</th>
                </tr>
              </thead>

              <tbody>
                {matches.map((match) => (
                  <tr
                    key={match.id}
                    className="border-b hover:bg-gray-50"
                  >
                    <td className="p-4 font-semibold">
                      {match.match}
                    </td>

                    <td className="p-4">
                      {match.firstWinner}
                      <div className="text-green-600 font-bold">
                        ₹{match.firstAmount}
                      </div>
                    </td>

                    <td className="p-4">
                      {match.secondWinner || "-"}
                      <div className="text-green-600 font-bold">
                        ₹{match.secondAmount}
                      </div>
                    </td>

                    <td className="p-4">
                      {match.thirdWinner}
                      <div className="text-green-600 font-bold">
                        ₹{match.thirdAmount}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}