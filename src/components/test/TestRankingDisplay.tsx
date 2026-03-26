import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Medal, Award, Clock, Target } from 'lucide-react';
import { getTestRankings, getUserTestRank } from '@/db/api';
import { Skeleton } from '@/components/ui/skeleton';

interface TestRankingDisplayProps {
  testId: string;
  userId: string;
  showRankings: boolean;
}

export function TestRankingDisplay({ testId, userId, showRankings }: TestRankingDisplayProps) {
  const [rankings, setRankings] = useState<any[]>([]);
  const [userRank, setUserRank] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadRankings = async () => {
      if (!showRankings) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const [rankingsData, userRankData] = await Promise.all([
          getTestRankings(testId),
          getUserTestRank(testId, userId),
        ]);
        setRankings(rankingsData);
        setUserRank(userRankData);
      } catch (error) {
        console.error('Error loading rankings:', error);
      } finally {
        setLoading(false);
      }
    };

    loadRankings();
  }, [testId, userId, showRankings]);

  if (!showRankings) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">Rankings are not available for this test</p>
        </CardContent>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Test Rankings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3, 4, 5].map(i => (
            <Skeleton key={i} className="h-16 w-full bg-muted" />
          ))}
        </CardContent>
      </Card>
    );
  }

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-6 h-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-400" />;
    if (rank === 3) return <Award className="w-6 h-6 text-amber-600" />;
    return null;
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return <Badge className="bg-yellow-500 hover:bg-yellow-600">🏆 Rank 1</Badge>;
    if (rank === 2) return <Badge className="bg-gray-400 hover:bg-gray-500">🥈 Rank 2</Badge>;
    if (rank === 3) return <Badge className="bg-amber-600 hover:bg-amber-700">🥉 Rank 3</Badge>;
    return <Badge variant="secondary">Rank {rank}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* User's Rank Card */}
      {userRank && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Your Rank
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {getRankIcon(userRank.rank)}
                {getRankBadge(userRank.rank)}
                <div>
                  <p className="font-semibold">Score: {userRank.score}/{userRank.total_marks}</p>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {userRank.time_taken_minutes ? `${userRank.time_taken_minutes.toFixed(1)} minutes` : 'N/A'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-primary">#{userRank.rank}</p>
                <p className="text-sm text-muted-foreground">out of {rankings.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Rankings Table */}
      <Card>
        <CardHeader>
          <CardTitle>Top Performers</CardTitle>
        </CardHeader>
        <CardContent>
          {rankings.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No rankings available yet</p>
          ) : (
            <div className="space-y-3">
              {rankings.map((ranking) => (
                <div
                  key={ranking.id}
                  className={`flex items-center justify-between p-4 rounded-lg border ${
                    ranking.user_id === userId
                      ? 'bg-primary/5 border-primary'
                      : 'bg-muted/30'
                  }`}
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-12 text-center">
                      {getRankIcon(ranking.rank) || (
                        <span className="text-lg font-bold text-muted-foreground">
                          #{ranking.rank}
                        </span>
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">
                        {ranking.user?.username || 'Anonymous'}
                        {ranking.user_id === userId && (
                          <Badge variant="outline" className="ml-2">You</Badge>
                        )}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Target className="w-3 h-3" />
                          {ranking.score}/{ranking.total_marks} marks
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {ranking.time_taken_minutes ? `${ranking.time_taken_minutes.toFixed(1)} min` : 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div>
                    {getRankBadge(ranking.rank)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
