import PageTitle from "@/components/common/PageTitle";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCustomQuery } from "@/hooks/useCustomQuery";

import { guitarPracticeQueryOptions } from "../queries/guitarPracticeQueries";

function formatDuration(seconds: number | null) {
  if (seconds == null || seconds <= 0) {
    return "—";
  }
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  return `${hours} h ${minutes % 60} min`;
}

function GuitarTabPracticeHistoryPage() {
  const { query } = useCustomQuery(guitarPracticeQueryOptions.history());
  const sessions = query.data ?? [];

  return (
    <>
      <PageTitle title="Practice history" />
      {query.isPending ? (
        <p className="text-muted-foreground">Loading history…</p>
      ) : sessions.length === 0 ? (
        <p className="text-muted-foreground">No completed sessions yet.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Last song</TableHead>
              <TableHead>Duration</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sessions.map((session) => (
              <TableRow key={session.id}>
                <TableCell>
                  {session.sessionDate ??
                    session.finishedOnUtc?.slice(0, 10) ??
                    "—"}
                </TableCell>
                <TableCell>{session.sourceLabel}</TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium">{session.currentSongName}</p>
                    <p className="text-sm text-muted-foreground">
                      {session.currentArtistName}
                    </p>
                  </div>
                </TableCell>
                <TableCell>{formatDuration(session.durationSeconds)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </>
  );
}

export default GuitarTabPracticeHistoryPage;
