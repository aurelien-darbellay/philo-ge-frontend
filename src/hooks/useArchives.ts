import { useEffect, useState } from "react";
import { api } from "../api";
import type { PublicCycle, PublicEvent } from "../types";

type ArchivesState = {
  cycles: PublicCycle[];
  events: PublicEvent[];
  loading: boolean;
  failed: boolean;
};

function localDateValue(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function useArchives(): ArchivesState {
  const [state, setState] = useState<ArchivesState>({ cycles: [], events: [], loading: true, failed: false });

  useEffect(() => {
    let active = true;
    const today = localDateValue(new Date());

    // The archive database is small, so both range endpoints are fetched once
    // over the full history and everything else (view switching, search) is
    // resolved client-side. Events that are still running today belong to the
    // Programme, so only events that have already ended are archived.
    void Promise.all([api.cycles("1970-01-01", today), api.events("1970-01-01", today)])
      .then(([cycleResponse, eventResponse]) => {
        if (active) {
          setState({
            cycles: [...cycleResponse.cycles]
              .sort((left, right) => (right.starts_on ?? right.ends_on ?? "").localeCompare(left.starts_on ?? left.ends_on ?? "") || right.id - left.id),
            events: eventResponse.events
              .filter((event) => (event.ends_at ?? event.starts_at).slice(0, 10) < today)
              .sort((left, right) => right.starts_at.localeCompare(left.starts_at) || right.id - left.id),
            loading: false,
            failed: false,
          });
        }
      })
      .catch(() => {
        if (active) setState({ cycles: [], events: [], loading: false, failed: true });
      });

    return () => {
      active = false;
    };
  }, []);

  return state;
}
